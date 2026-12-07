import { useId, useRef } from "react"
import { useFormik } from "formik"
import * as Yup from "yup"
import { obtenerFechaHoy } from "../../../helpers"
import { Button, Input, Select } from "../../../ui"
import { conceptosGasto } from "../conceptosGasto"
import styles from "./GastosViaje.module.css"

const nombresConcepto = conceptosGasto.map((concepto) => concepto.nombre)
const opcionesConcepto = nombresConcepto.map((nombre) => ({ value: nombre, label: nombre }))

const validationSchema = Yup.object({
    Concepto: Yup.string()
        .required("Selecciona un concepto")
        .oneOf(nombresConcepto, "Selecciona un concepto"),
    Descripcion: Yup.string()
        .trim()
        .max(100, "La descripción no puede tener más de 100 caracteres"),
    Fecha: Yup.string().required("La fecha es requerida"),
    Monto: Yup.number()
        // Yup convierte "" en NaN; así el vacío cae en "requerido" y no en "debe ser un número"
        .transform((valor, original) => (typeof original === "string" && original.trim() === "" ? undefined : valor))
        .typeError("El monto debe ser un número")
        .required("El monto es requerido")
        .moreThan(0, "El monto debe ser mayor a 0")
        .test("dos-decimales", "El monto admite máximo 2 decimales", (_, { originalValue }) => !/\.\d{3,}/.test(String(originalValue ?? "")))
})

// Orden visual del formulario, para enfocar el primer campo con error
const ORDEN_CAMPOS = ["Concepto", "Descripcion", "Fecha", "Monto"]

const valoresIniciales = (fecha = obtenerFechaHoy()) => ({
    Concepto: "",
    Descripcion: "",
    Fecha: fecha,
    Monto: ""
})

function Obligatorio({ children }) {
    return <>{children} <span className={styles.obligatorio}>*</span></>
}

// variante "linea": formulario en una fila (escritorio). "hoja": dentro del Modal "Nuevo gasto" (móvil)
export function GastoForm({ onAgregar, variante = "linea" }) {
    const idBase = useId()
    const formRef = useRef(null)

    const formik = useFormik({
        validateOnBlur: false,
        validateOnChange: false,
        initialValues: valoresIniciales(),
        validationSchema,
        onSubmit: (values, { resetForm }) => {
            onAgregar({
                fecha: values.Fecha,
                concepto: values.Concepto,
                descripcion: values.Descripcion.trim(),
                monto: Number(values.Monto)
            })
            // Conserva la fecha usada para capturar varios gastos del mismo día
            resetForm({ values: valoresIniciales(values.Fecha) })
            formRef.current?.elements.namedItem("Concepto")?.focus()
        }
    })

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

    return (
        <form ref={formRef} className={`${styles.formulario} ${variante === "hoja" ? styles.formularioHoja : styles.soloEscritorio}`} onSubmit={enviar} noValidate>
            <Select
                id={`${idBase}-concepto`}
                name="Concepto"
                label={<Obligatorio>Concepto</Obligatorio>}
                placeholder="Selecciona concepto"
                options={opcionesConcepto}
                value={values.Concepto}
                onChange={formik.handleChange}
                error={errors.Concepto}
            />
            <Input
                id={`${idBase}-descripcion`}
                name="Descripcion"
                label="Descripción"
                placeholder="p. ej. Caseta Zapotlanejo"
                value={values.Descripcion}
                onChange={formik.handleChange}
                error={errors.Descripcion}
            />
            <Input
                id={`${idBase}-fecha`}
                name="Fecha"
                type="date"
                label={<Obligatorio>Fecha</Obligatorio>}
                value={values.Fecha}
                onChange={formik.handleChange}
                error={errors.Fecha}
                icon={
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4F555B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="4" y="5" width="16" height="15" />
                        <path d="M4 10h16M9 3v4M15 3v4" />
                    </svg>
                }
            />
            <Input
                id={`${idBase}-monto`}
                name="Monto"
                type="text"
                inputMode="decimal"
                label={<Obligatorio>Monto</Obligatorio>}
                placeholder="0.00"
                icon="$"
                value={values.Monto}
                onChange={formik.handleChange}
                error={errors.Monto}
            />
            <Button type="submit" className={styles.botonAgregar}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" />
                </svg>
                Agregar gasto
            </Button>
        </form>
    )
}
