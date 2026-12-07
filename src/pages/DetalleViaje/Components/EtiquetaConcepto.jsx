import { colorPorConcepto } from "../conceptosGasto"
import styles from "./GastosViaje.module.css"

export function EtiquetaConcepto({ concepto, className }) {
    return (
        <span className={className ? `${styles.etiqueta} ${className}` : styles.etiqueta}>
            <i style={{ background: colorPorConcepto[concepto] }} aria-hidden="true" />
            {concepto}
        </span>
    )
}
