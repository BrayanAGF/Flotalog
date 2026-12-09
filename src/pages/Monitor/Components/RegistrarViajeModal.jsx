import { useEffect, useId, useRef, useState } from "react"
import { useFormik } from "formik"
import * as Yup from "yup"
import { calcularIva, formatearMoneda, formatearVehiculo, obtenerFechaHoy, obtenerMensajeError } from "../../../helpers"
import { listarChoferes, listarTractocamiones } from "../../../services"
import { useViajesStore } from "../../../stores"
import { Button, Input, Modal, SegmentedControl, Select } from "../../../ui"
import styles from "./RegistrarViajeModal.module.css"

const SOLO_LETRAS = /^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s]+$/

const validationSchema = Yup.object({
    Origen: Yup.string()
        .trim()
        .required("El origen es requerido")
        .max(100, "El origen no puede tener más de 100 caracteres")
        .matches(SOLO_LETRAS, "Solo se permiten letras y espacios"),
    Destino: Yup.string()
        .trim()
        .required("El destino es requerido")
        .max(100, "El destino no puede tener más de 100 caracteres")
        .matches(SOLO_LETRAS, "Solo se permiten letras y espacios"),
    FechaViaje: Yup.string().required("La fecha de viaje es requerida"),
    Chofer: Yup.string().required("Selecciona un chofer"),
    Camion: Yup.string().required("Selecciona un camión"),
    Contenedor: Yup.string()
        .trim()
        .required("El contenedor es requerido")
        .max(30, "El contenedor no puede tener más de 30 caracteres"),
    Cliente: Yup.string()
        .trim()
        .required("El cliente es requerido")
        .max(150, "El cliente no puede tener más de 150 caracteres"),
    Importe: Yup.number()
        // Yup convierte "" en NaN; así el vacío cae en "requerido" y no en "debe ser un número"
        .transform((valor, original) => (typeof original === "string" && original.trim() === "" ? undefined : valor))
        .typeError("El importe debe ser un número")
        .required("El importe es requerido")
        .moreThan(0, "El importe debe ser mayor a 0")
        .test("dos-decimales", "El importe admite máximo 2 decimales", (_, { originalValue }) => !/\.\d{3,}/.test(String(originalValue ?? ""))),
    TipoPago: Yup.string().oneOf(["transferencia", "efectivo"]),
    Facturar: Yup.boolean()
})

// Orden visual del formulario, para enfocar el primer campo con error
const ORDEN_CAMPOS = ["Origen", "Destino", "FechaViaje", "Chofer", "Camion", "Contenedor", "Cliente", "Importe"]

const valoresIniciales = () => ({
    Origen: "Manzanillo",
    Destino: "",
    FechaViaje: obtenerFechaHoy(),
    Chofer: "",
    Camion: "",
    Contenedor: "",
    Cliente: "",
    Importe: "",
    TipoPago: "transferencia",
    Facturar: true
})

// El valor de cada opción es el id en string: así lo maneja el <select>
const opcionesChofer = (choferes) => choferes.map((chofer) => ({ value: String(chofer.id), label: chofer.nombre }))
const opcionesCamion = (camiones) => camiones.map((camion) => ({ value: String(camion.id), label: formatearVehiculo(camion) }))

// Placeholder de un select de catálogo según su estado
const placeholderCatalogo = (cargando, opciones, normal, vacio) => {
    if (cargando) return "Cargando…"
    return opciones.length === 0 ? vacio : normal
}

const opcionesTipoPago = [
    {
        value: "transferencia",
        label: "Transferencia",
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 8h14l-4-4M20 16H6l4 4" />
            </svg>
        )
    },
    {
        value: "efectivo",
        label: "Efectivo",
        icon: (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="6" width="18" height="12" />
                <circle cx="12" cy="12" r="2.5" />
            </svg>
        )
    }
]

function Obligatorio({ children }) {
    return <>{children} <span className={styles.required}>*</span></>
}

export function RegistrarViajeModal({ open, onClose, onRegistrar }) {
    const formId = useId()
    const formRef = useRef(null)
    const viajes = useViajesStore((state) => state.viajes)
    const sugerenciasCliente = [...new Set(viajes.map((viaje) => viaje.cliente))].sort((a, b) => a.localeCompare(b, "es"))

    // Catálogos: null mientras cargan; se piden cada vez que el modal se abre o se pulsa Reintentar
    const [catalogos, setCatalogos] = useState(null)
    const [intento, setIntento] = useState(0)

    useEffect(() => {
        if (!open) return
        let vigente = true
        Promise.all([listarChoferes(), listarTractocamiones()])
            .then(([choferes, camiones]) => {
                if (vigente) setCatalogos({ choferes, camiones })
            })
            .catch((error) => {
                if (vigente) setCatalogos({ error: obtenerMensajeError(error) })
            })
        // Si el modal se cierra antes de responder, se descarta el resultado
        return () => {
            vigente = false
        }
    }, [open, intento])

    const cargandoCatalogos = catalogos === null
    const errorCatalogos = catalogos?.error ?? null
    const catalogosListos = !cargandoCatalogos && !errorCatalogos
    const choferes = catalogosListos ? opcionesChofer(catalogos.choferes) : []
    const camiones = catalogosListos ? opcionesCamion(catalogos.camiones) : []

    const reintentar = () => {
        setCatalogos(null)
        setIntento((valor) => valor + 1)
    }

    const formik = useFormik({
        validateOnBlur: false,
        validateOnChange: false,
        initialValues: valoresIniciales(),
        validationSchema,
        onSubmit: async (values, { resetForm }) => {
            try {
                await onRegistrar(values)
            } catch {
                // Quien registra ya avisó del error; el formulario conserva lo capturado
                return
            }
            resetForm({ values: valoresIniciales() })
            setCatalogos(null)
        }
    })

    const cerrar = () => {
        formik.resetForm({ values: valoresIniciales() })
        setCatalogos(null)
        onClose()
    }

    const enviar = async (event) => {
        event.preventDefault()
        // Enter en un campo también envía: evita un segundo POST mientras el primero sigue en curso
        if (formik.isSubmitting) return
        const errores = await formik.validateForm()
        const primerCampo = ORDEN_CAMPOS.find((campo) => errores[campo])

        if (primerCampo) {
            formRef.current.elements.namedItem(primerCampo)?.focus()
            return
        }

        formik.submitForm()
    }

    const { values, errors } = formik
    const importeNumero = Number(values.Importe)
    const importe = Number.isFinite(importeNumero) && importeNumero > 0 ? importeNumero : 0
    const iva = values.Facturar ? calcularIva(importe) : 0
    const total = importe + iva

    const acciones = (
        <div className={styles.actions}>
            <Button className={`${styles.footerButton} ${styles.cancelButton}`} onClick={cerrar}>Cancelar</Button>
            <Button
                type="submit"
                form={formId}
                disabled={!catalogosListos}
                loading={formik.isSubmitting}
                className={`${styles.footerButton} ${styles.submitButton}`}
            >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
                {formik.isSubmitting ? "Registrando…" : "Registrar viaje"}
            </Button>
        </div>
    )

    // Ambos pies se renderizan y se alternan con CSS
    const footer = (
        <>
            <div className={styles.footerDesktop}>
                <p className={styles.note}>
                    <span className={styles.required}>*</span> Obligatorio. Fecha de pago y Pagado inician como Pendiente.
                </p>
                {acciones}
            </div>
            <div className={styles.footerMobile}>
                <div className={styles.mobileSummary}>
                    <div className={styles.mobileTaxes}>
                        <span>IVA {formatearMoneda(iva)}</span>
                    </div>
                    <div className={styles.mobileTotal}>
                        <span>Total</span>
                        <strong>{formatearMoneda(total)}</strong>
                    </div>
                </div>
                {acciones}
            </div>
        </>
    )

    return (
        <Modal
            open={open}
            onClose={cerrar}
            eyebrow="Operación · Nuevo registro"
            eyebrowMobile="Nuevo registro"
            title="Registrar viaje"
            footer={footer}
        >
            <form id={formId} ref={formRef} className={styles.form} onSubmit={enviar} noValidate>
                <section className={styles.section} aria-labelledby={`${formId}-ruta`}>
                    <div className={styles.sectionHead}>
                        <h3 id={`${formId}-ruta`} className={styles.sectionTitle}><span className={styles.sectionNumber}>01</span>Ruta</h3>
                        <p className={styles.sectionText}>De dónde sale, a dónde va y cuándo.</p>
                    </div>
                    <Input
                        id="Origen"
                        name="Origen"
                        label={<Obligatorio>Origen</Obligatorio>}
                        autoComplete="off"
                        value={values.Origen}
                        onChange={formik.handleChange}
                        error={errors.Origen}
                    />
                    <Input
                        id="Destino"
                        name="Destino"
                        label={<Obligatorio>Destino</Obligatorio>}
                        placeholder="Ciudad de destino"
                        autoComplete="off"
                        value={values.Destino}
                        onChange={formik.handleChange}
                        error={errors.Destino}
                        data-autofocus
                    />
                    <Input
                        id="FechaViaje"
                        name="FechaViaje"
                        type="date"
                        label={<Obligatorio>Fecha de viaje</Obligatorio>}
                        value={values.FechaViaje}
                        onChange={formik.handleChange}
                        error={errors.FechaViaje}
                        icon={
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4F555B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="4" y="5" width="16" height="15" />
                                <path d="M4 10h16M9 3v4M15 3v4" />
                            </svg>
                        }
                    />
                </section>

                <section className={styles.section} aria-labelledby={`${formId}-unidad`}>
                    <div className={styles.sectionHead}>
                        <h3 id={`${formId}-unidad`} className={styles.sectionTitle}><span className={styles.sectionNumber}>02</span>Unidad</h3>
                        <p className={styles.sectionText}>Quién maneja y con qué equipo.</p>
                    </div>
                    {errorCatalogos && (
                        <div className={styles.errorCatalogos} role="alert">
                            <p>{errorCatalogos}</p>
                            <Button className={styles.retryButton} onClick={reintentar}>Reintentar</Button>
                        </div>
                    )}
                    <Select
                        id="Chofer"
                        name="Chofer"
                        label={<Obligatorio>Chofer</Obligatorio>}
                        placeholder={placeholderCatalogo(cargandoCatalogos, choferes, "Selecciona chofer", "Sin choferes activos")}
                        options={choferes}
                        disabled={!catalogosListos}
                        value={values.Chofer}
                        onChange={formik.handleChange}
                        error={errors.Chofer}
                    />
                    <div className={styles.half}>
                        <Select
                            id="Camion"
                            name="Camion"
                            label={<Obligatorio>Camión</Obligatorio>}
                            placeholder={placeholderCatalogo(cargandoCatalogos, camiones, "Selecciona camión", "Sin tractocamiones registrados")}
                            options={camiones}
                            disabled={!catalogosListos}
                            value={values.Camion}
                            onChange={formik.handleChange}
                            error={errors.Camion}
                        />
                    </div>
                    <div className={styles.half}>
                        <Input
                            id="Contenedor"
                            name="Contenedor"
                            label={<Obligatorio>Contenedor</Obligatorio>}
                            placeholder="p. ej. WHSU8528069"
                            autoComplete="off"
                            value={values.Contenedor}
                            onChange={formik.handleChange}
                            error={errors.Contenedor}
                        />
                    </div>
                </section>

                <section className={`${styles.section} ${styles.sectionCobro}`} aria-labelledby={`${formId}-cobro`}>
                    <div className={styles.sectionHead}>
                        <h3 id={`${formId}-cobro`} className={styles.sectionTitle}><span className={styles.sectionNumber}>03</span>Cobro</h3>
                        <p className={styles.sectionText}>El IVA se calcula al 16% cuando el viaje se factura.</p>
                    </div>
                    <div className={styles.cliente}>
                        <Input
                            id="Cliente"
                            name="Cliente"
                            label={<Obligatorio>Cliente</Obligatorio>}
                            placeholder="Nombre del cliente"
                            autoComplete="off"
                            list={`${formId}-clientes`}
                            value={values.Cliente}
                            onChange={formik.handleChange}
                            error={errors.Cliente}
                        />
                        <datalist id={`${formId}-clientes`}>
                            {sugerenciasCliente.map((cliente) => <option key={cliente} value={cliente} />)}
                        </datalist>
                    </div>
                    <div className={styles.importe}>
                        <Input
                            id="Importe"
                            name="Importe"
                            type="text"
                            inputMode="decimal"
                            label={<Obligatorio>Importe (sin IVA)</Obligatorio>}
                            placeholder="0.00"
                            autoComplete="off"
                            icon="$"
                            value={values.Importe}
                            onChange={formik.handleChange}
                            error={errors.Importe}
                        />
                    </div>
                    <div className={styles.tipoPago}>
                        <SegmentedControl
                            name="TipoPago"
                            legend="Tipo de pago"
                            value={values.TipoPago}
                            onChange={formik.handleChange}
                            options={opcionesTipoPago}
                        />
                    </div>
                   {/*  <div className={styles.facturar}>
                        <Checkbox
                            id="Facturar"
                            name="Facturar"
                            label="Facturar este viaje (genera timbrado e IVA)"
                            checked={values.Facturar}
                            onChange={formik.handleChange}
                        />
                    </div> */}
                    <dl className={styles.resumen} aria-label="Resumen">
                        <span className={styles.resumenTitle} aria-hidden="true">Resumen</span>
                        <div className={styles.resumenRow}>
                            <dt>Importe</dt>
                            <dd>{formatearMoneda(importe)}</dd>
                        </div>
                        <div className={`${styles.resumenRow} ${styles.resumenMuted}`}>
                            <dt>IVA 16%</dt>
                            <dd>{formatearMoneda(iva)}</dd>
                        </div>
                        <div className={`${styles.resumenRow} ${styles.resumenTotal}`}>
                            <dt>Total</dt>
                            <dd>{formatearMoneda(total)}</dd>
                        </div>
                    </dl>
                </section>
            </form>
        </Modal>
    )
}
