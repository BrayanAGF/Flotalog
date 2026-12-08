import { calcularRendimiento, formatearMoneda, formatearNumero } from "../../../helpers"
import styles from "./RendimientoViaje.module.css"

// Litros enteros sin decimales; con decimales, siempre 2 (330.5 → "330.50")
const formatearLitros = (litros) => formatearNumero(litros, Number.isInteger(litros) ? 0 : 2)

function Fila({ etiqueta, valor, unidad, resaltada = false }) {
    return (
        <div className={resaltada ? `${styles.fila} ${styles.filaResaltada}` : styles.fila}>
            <span className={styles.filaEtiqueta}>{etiqueta}</span>
            <span className={styles.filaValor}>
                {valor}
                {unidad && <span className={styles.filaUnidad}>{unidad}</span>}
            </span>
        </div>
    )
}

// Vista móvil con las lecturas guardadas: km/L grande y una fila por lectura
export function VistaRendimientoMovil({ lecturas, totalDiesel }) {
    const { kmRecorridos, kmPorLitro, costoPorKm } = calcularRendimiento(lecturas, totalDiesel)
    const sinPeso = lecturas.peso === null

    return (
        <>
            <div className={styles.rendimientoMovil}>
                <span className={styles.rendimientoEtiqueta}>Rendimiento de la unidad</span>
                <span className={styles.rendimientoValorMovil}>
                    {formatearNumero(kmPorLitro, 2)}
                    <span className={styles.rendimientoUnidadMovil}>km/L</span>
                </span>
                <span className={styles.formula}>
                    {formatearNumero(kmRecorridos)} km ÷ {formatearLitros(lecturas.litros)} L · {formatearMoneda(costoPorKm)} de diésel por km
                </span>
            </div>

            <div className={styles.lista}>
                <Fila etiqueta="Kilometraje inicial" valor={formatearNumero(lecturas.kmInicial)} unidad="km" />
                <Fila etiqueta="Kilometraje final" valor={formatearNumero(lecturas.kmFinal)} unidad="km" />
                <Fila etiqueta="Kilómetros recorridos" valor={formatearNumero(kmRecorridos)} unidad="km" resaltada />
                <Fila etiqueta="Litros diésel" valor={formatearLitros(lecturas.litros)} unidad="L" />
                <Fila etiqueta="Peso" valor={sinPeso ? "—" : formatearNumero(lecturas.peso)} unidad={sinPeso ? null : "kg"} />
            </div>
        </>
    )
}
