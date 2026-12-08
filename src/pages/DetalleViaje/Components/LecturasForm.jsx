import { useEffect, useId, useRef } from "react"
import { useFormik } from "formik"
import * as Yup from "yup"
import { calcularRendimiento, formatearNumero } from "../../../helpers"
import { Button, Input } from "../../../ui"
import styles from "./RendimientoViaje.module.css"

// Yup convierte "" en NaN; así el vacío cae en "requerido" (u opcional) y no en "debe ser un número"
const vacioAIndefinido = (valor, original) => (typeof original === "string" && original.trim() === "" ? undefined : valor)

const numero = (mensaje) => Yup.number().transform(vacioAIndefinido).typeError(mensaje)

const validationSchema = Yup.object({
    KmInicial: numero("El kilometraje inicial debe ser un número")
        .required("El kilometraje inicial es requerido")
        .integer("El kilometraje debe ser un número entero")
        .min(0, "El kilometraje no puede ser negativo"),
    KmFinal: numero("El kilometraje final debe ser un número")
        .required("El kilometraje final es requerido")
        .integer("El kilometraje debe ser un número entero")
        // Solo se compara si el kilometraje inicial es un número válido
        .test("mayor-al-inicial", "El kilometraje final debe ser mayor al inicial", (valor, { parent }) =>
            !Number.isFinite(parent.KmInicial) || valor == null || valor > parent.KmInicial),
    Litros: numero("Los litros deben ser un número")
        .required("Los litros son requeridos")
        .moreThan(0, "Los litros deben ser mayores a 0")
        .test("dos-decimales", "Los litros admiten máximo 2 decimales", (_, { originalValue }) => !/\.\d{3,}/.test(String(originalValue ?? ""))),
    Peso: numero("El peso debe ser un número")
        .integer("El peso debe ser un número entero")
        .min(0, "El peso no puede ser negativo")
})

// Orden visual del formulario, para enfocar el primer campo con error
const ORDEN_CAMPOS = ["KmInicial", "KmFinal", "Litros", "Peso"]

// Texto vacío no es número: Number("") daría 0
const aNumero = (texto) => (texto.trim() === "" ? NaN : Number(texto))

// "—" en cada valor que todavía no se puede calcular con lo escrito
function calcularVistaPrevia({ KmInicial, KmFinal, Litros }) {
    const kmInicial = aNumero(KmInicial)
    const kmFinal = aNumero(KmFinal)
    const litros = aNumero(Litros)

    if (!Number.isFinite(kmInicial) || !Number.isFinite(kmFinal) || kmFinal <= kmInicial) {
        return { km: "—", kmPorLitro: "—" }
    }

    const km = formatearNumero(kmFinal - kmInicial)

    if (!Number.isFinite(litros) || litros <= 0) {
        return { km, kmPorLitro: "—" }
    }

    const { kmPorLitro } = calcularRendimiento({ kmInicial, kmFinal, litros, peso: null }, 0)
    return { km, kmPorLitro: formatearNumero(kmPorLitro, 2) }
}

function Obligatorio({ children }) {
    return <>{children} <span className={styles.obligatorio}>*</span></>
}

// variante "linea": formulario en línea (escritorio), con "Cancelar". "hoja": dentro del Modal "Lecturas" (móvil), sin "Cancelar"
export function LecturasForm({ lecturas, onGuardar, onCancelar, variante = "linea" }) {
    const idBase = useId()
    const formRef = useRef(null)

    const formik = useFormik({
        validateOnBlur: false,
        validateOnChange: false,
        initialValues: {
            KmInicial: lecturas ? String(lecturas.kmInicial) : "",
            KmFinal: lecturas ? String(lecturas.kmFinal) : "",
            Litros: lecturas ? String(lecturas.litros) : "",
            Peso: lecturas?.peso != null ? String(lecturas.peso) : ""
        },
        validationSchema,
        onSubmit: (values) => {
            onGuardar({
                kmInicial: Number(values.KmInicial),
                kmFinal: Number(values.KmFinal),
                litros: Number(values.Litros),
                peso: values.Peso.trim() === "" ? null : Number(values.Peso)
            })
        }
    })

    // Al abrir el formulario en línea, el foco va a Kilometraje inicial. En la hoja el foco lo maneja el Modal
    useEffect(() => {
        if (variante === "linea") formRef.current.elements.namedItem("KmInicial").focus()
    }, [variante])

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
    const vistaPrevia = calcularVistaPrevia(values)

    return (
        <form ref={formRef} className={variante === "hoja" ? `${styles.formulario} ${styles.formularioHoja}` : styles.formulario} onSubmit={enviar} noValidate>
            <div className={styles.campos}>
                <Input
                    id={`${idBase}-km-inicial`}
                    name="KmInicial"
                    type="text"
                    inputMode="numeric"
                    label={<Obligatorio>Kilometraje inicial (km)</Obligatorio>}
                    placeholder="0"
                    value={values.KmInicial}
                    onChange={formik.handleChange}
                    error={errors.KmInicial}
                />
                <Input
                    id={`${idBase}-km-final`}
                    name="KmFinal"
                    type="text"
                    inputMode="numeric"
                    label={<Obligatorio>Kilometraje final (km)</Obligatorio>}
                    placeholder="0"
                    value={values.KmFinal}
                    onChange={formik.handleChange}
                    error={errors.KmFinal}
                />
                <Input
                    id={`${idBase}-litros`}
                    name="Litros"
                    type="text"
                    inputMode="decimal"
                    label={<Obligatorio>Litros diésel (L)</Obligatorio>}
                    placeholder="0"
                    value={values.Litros}
                    onChange={formik.handleChange}
                    error={errors.Litros}
                />
                <Input
                    id={`${idBase}-peso`}
                    name="Peso"
                    type="text"
                    inputMode="numeric"
                    label="Peso de la carga (kg)"
                    placeholder="0"
                    value={values.Peso}
                    onChange={formik.handleChange}
                    error={errors.Peso}
                />
            </div>

            <div className={styles.pieFormulario}>
                <span className={styles.vistaPrevia}>
                    Recorridos: <b>{vistaPrevia.km} km</b> · Rendimiento: <b>{vistaPrevia.kmPorLitro} km/L</b>
                </span>
                <div className={styles.accionesFormulario}>
                    {variante === "linea" && <Button className={styles.botonBorde} onClick={onCancelar}>Cancelar</Button>}
                    <Button type="submit" className={styles.botonSolido}>Guardar lecturas</Button>
                </div>
            </div>
        </form>
    )
}
