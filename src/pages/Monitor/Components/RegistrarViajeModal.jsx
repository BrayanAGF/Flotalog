import { useId, useRef } from "react"
import { useFormik } from "formik"
import * as Yup from "yup"
import { calcularIva, formatearMoneda, formatearVehiculo, obtenerFechaHoy } from "../../../helpers"
import { Button, Checkbox, ChipTimbrado, Input, Modal, SegmentedControl, Select } from "../../../ui"
import { useViajesStore } from "../../../stores"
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
        .matches(/^[A-Za-z]{4}\d{7}$/, {
            message: "El contenedor debe tener 4 letras y 7 dígitos (p. ej. WHSU8528069)",
            excludeEmptyString: true
        }),
    Cliente: Yup.string().required("Selecciona un cliente"),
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

// Provisional (SPEC 08, paso 3): las listas salen de los viajes cargados hasta conectar los catálogos en el paso 4
const opcionesUnicas = (viajes, obtenerValor) =>
    [...new Set(viajes.map(obtenerValor))]
        .sort((a, b) => a.localeCompare(b, "es"))
        .map((valor) => ({ value: valor, label: valor }))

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
    const opcionesChofer = opcionesUnicas(viajes.filter((viaje) => viaje.chofer), (viaje) => viaje.chofer.nombre)
    const opcionesCamion = opcionesUnicas(viajes.filter((viaje) => viaje.vehiculo), (viaje) => formatearVehiculo(viaje.vehiculo))
    const opcionesCliente = opcionesUnicas(viajes, (viaje) => viaje.cliente)

    const formik = useFormik({
        validateOnBlur: false,
        validateOnChange: false,
        initialValues: valoresIniciales(),
        validationSchema,
        onSubmit: (values, { resetForm }) => {
            onRegistrar(values)
            resetForm({ values: valoresIniciales() })
        }
    })

    const cerrar = () => {
        formik.resetForm({ values: valoresIniciales() })
        onClose()
    }

    const enviar = async (event) => {
        event.preventDefault()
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
    const timbrado = values.Facturar ? "pendiente" : "no_aplica"

    const acciones = (
        <div className={styles.actions}>
            <Button className={`${styles.footerButton} ${styles.cancelButton}`} onClick={cerrar}>Cancelar</Button>
            <Button type="submit" form={formId} className={`${styles.footerButton} ${styles.submitButton}`}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
                Registrar viaje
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
                        <span className={styles.mobileTimbrado}>
                            Timbrado <ChipTimbrado timbrado={timbrado} />
                        </span>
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
                    <Select
                        id="Chofer"
                        name="Chofer"
                        label={<Obligatorio>Chofer</Obligatorio>}
                        placeholder="Selecciona chofer"
                        options={opcionesChofer}
                        value={values.Chofer}
                        onChange={formik.handleChange}
                        error={errors.Chofer}
                    />
                    <div className={styles.half}>
                        <Select
                            id="Camion"
                            name="Camion"
                            label={<Obligatorio>Camión</Obligatorio>}
                            placeholder="Selecciona camión"
                            options={opcionesCamion}
                            value={values.Camion}
                            onChange={formik.handleChange}
                            error={errors.Camion}
                        />
                    </div>
                    <div className={styles.half}>
                        <Input
                            id="Contenedor"
                            name="Contenedor"
                            label="Contenedor"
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
                        <Select
                            id="Cliente"
                            name="Cliente"
                            label={<Obligatorio>Cliente</Obligatorio>}
                            placeholder="Selecciona cliente"
                            options={opcionesCliente}
                            value={values.Cliente}
                            onChange={formik.handleChange}
                            error={errors.Cliente}
                        />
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
                        {/* <div className={styles.resumenRow}>
                            <dt>Timbrado</dt>
                            <dd><ChipTimbrado timbrado={timbrado} /></dd>
                        </div> */}
                    </dl>
                </section>
            </form>
        </Modal>
    )
}
