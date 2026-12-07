import { formatearMoneda, formatearPorcentaje } from "../../../helpers"
import detalleStyles from "../DetalleViaje.module.css"
import { colorPorConcepto } from "../conceptosGasto"
import { EtiquetaConcepto } from "./EtiquetaConcepto"
import styles from "./GastosViaje.module.css"

export function BarraGastos({ desglose, totalGastos }) {
    return (
        <div className={styles.barra} aria-hidden="true">
            {desglose.map(({ concepto, total }) => (
                <span
                    key={concepto}
                    style={{ width: `${(total / totalGastos) * 100}%`, background: colorPorConcepto[concepto] }}
                />
            ))}
        </div>
    )
}

// Panel "Por concepto" de escritorio
export function PanelGastos({ desglose, totalGastos, totalViaje, utilidad, margen }) {
    return (
        <div className={styles.panel}>
            <span className={styles.panelTitulo}>Por concepto</span>
            <BarraGastos desglose={desglose} totalGastos={totalGastos} />
            <div className={styles.desglose}>
                {desglose.map(({ concepto, total }) => (
                    <div key={concepto} className={detalleStyles.sum}>
                        <EtiquetaConcepto concepto={concepto} className={styles.etiquetaPanel} />
                        <span>{formatearMoneda(total)}</span>
                    </div>
                ))}
            </div>
            <div className={styles.divisor} />
            <div className={detalleStyles.sum}><span>Total del viaje</span><span>{formatearMoneda(totalViaje)}</span></div>
            <div className={detalleStyles.sum}><span>Total de gastos</span><span>− {formatearMoneda(totalGastos)}</span></div>
            <div className={styles.utilidad}>
                <span>Utilidad</span>
                <span className={utilidad < 0 ? styles.negativo : undefined}>{formatearMoneda(utilidad)}</span>
            </div>
            <span className={styles.margen}>{formatearPorcentaje(margen)} del total</span>
        </div>
    )
}

// Totales de la vista móvil, sobre la barra y la lista
export function ResumenGastosMovil({ desglose, totalGastos, utilidad, margen }) {
    return (
        <>
            <div className={styles.resumenMovil}>
                <div className={styles.resumenDato}>
                    <span>Total de gastos</span>
                    <span>{formatearMoneda(totalGastos)}</span>
                </div>
                <div className={`${styles.resumenDato} ${styles.resumenDatoDerecha}`}>
                    <span>Utilidad · {formatearPorcentaje(margen)}</span>
                    <span className={utilidad < 0 ? styles.negativo : undefined}>{formatearMoneda(utilidad)}</span>
                </div>
            </div>
            <BarraGastos desglose={desglose} totalGastos={totalGastos} />
        </>
    )
}
