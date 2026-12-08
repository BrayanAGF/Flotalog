import { calcularRendimiento, formatearMoneda, formatearNumero } from "../../../helpers"
import { Button } from "../../../ui"
import styles from "./RendimientoViaje.module.css"

// Litros enteros sin decimales; con decimales, siempre 2 (330.5 → "330.50")
const formatearLitros = (litros) => formatearNumero(litros, Number.isInteger(litros) ? 0 : 2)

function Celda({ etiqueta, valor, unidad, resaltada = false }) {
    return (
        <div className={resaltada ? `${styles.celda} ${styles.celdaResaltada}` : styles.celda}>
            <span className={styles.celdaEtiqueta}>{etiqueta}</span>
            <span className={styles.celdaValor}>
                {valor}
                {unidad && <span className={styles.unidad}>{unidad}</span>}
            </span>
        </div>
    )
}

// Vista de escritorio con las lecturas guardadas
export function VistaRendimiento({ lecturas, totalDiesel, botonEditarRef, onEditar }) {
    const { kmRecorridos, kmPorLitro, litrosPorKm, costoPorKm, toneladasKmPorLitro } = calcularRendimiento(lecturas, totalDiesel)
    const sinPeso = lecturas.peso === null

    return (
        <div className={styles.vista}>
            <div className={styles.celdas}>
                <Celda etiqueta="Kilometraje inicial" valor={formatearNumero(lecturas.kmInicial)} unidad="km" />
                <Celda etiqueta="Kilometraje final" valor={formatearNumero(lecturas.kmFinal)} unidad="km" />
                <Celda etiqueta="Kilómetros recorridos" valor={formatearNumero(kmRecorridos)} unidad="km" resaltada />
                <Celda etiqueta="Litros diésel" valor={formatearLitros(lecturas.litros)} unidad="L" />
                <Celda etiqueta="Peso" valor={sinPeso ? "—" : formatearNumero(lecturas.peso)} unidad={sinPeso ? null : "kg"} />
            </div>

            <div className={styles.filaRendimiento}>
                <div className={styles.rendimiento}>
                    <span className={styles.rendimientoEtiqueta}>Rendimiento de la unidad</span>
                    <span className={styles.rendimientoValor}>
                        {formatearNumero(kmPorLitro, 2)}
                        <span className={styles.rendimientoUnidad}>km/L</span>
                    </span>
                    <span className={styles.formula}>{formatearNumero(kmRecorridos)} km ÷ {formatearLitros(lecturas.litros)} L</span>
                </div>

                <div className={styles.metricas}>
                    <div className={styles.metrica}><span>Diésel por km</span><span>{formatearNumero(litrosPorKm, 2)} L</span></div>
                    <div className={styles.metrica}><span>Costo diésel por km</span><span>{formatearMoneda(costoPorKm)}</span></div>
                    <div className={styles.metrica}>
                        <span>Toneladas · km por litro</span>
                        <span>{toneladasKmPorLitro === null ? "—" : formatearNumero(toneladasKmPorLitro, 1)}</span>
                    </div>
                </div>

                <Button ref={botonEditarRef} className={styles.botonBorde} onClick={onEditar}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 20h4L19 9l-4-4L4 16v4z" />
                    </svg>
                    Editar lecturas
                </Button>
            </div>

            <p className={styles.nota}>El costo por km toma los gastos de Diésel capturados arriba ({formatearMoneda(totalDiesel)}).</p>
        </div>
    )
}
