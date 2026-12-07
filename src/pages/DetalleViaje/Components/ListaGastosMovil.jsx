import { formatearFecha, formatearMoneda } from "../../../helpers"
import { EtiquetaConcepto } from "./EtiquetaConcepto"
import styles from "./GastosViaje.module.css"
import { IconoEliminar, SinGastos } from "./TablaGastos"

// Lista de gastos de la vista móvil. gastos llega ya ordenado; ref recibe el foco tras eliminar
export function ListaGastosMovil({ ref, gastos, onEliminar }) {
    return (
        <div ref={ref} className={styles.lista} tabIndex={-1} role="region" aria-label="Lista de gastos">
            {gastos.length > 0 && (
                <ul className={styles.listaItems}>
                    {gastos.map((gasto) => (
                        <li key={gasto.id} className={styles.listaFila}>
                            <div className={styles.listaTexto}>
                                <EtiquetaConcepto concepto={gasto.concepto} />
                                <span className={styles.listaDetalle}>
                                    {formatearFecha(gasto.fecha)} · {gasto.descripcion || "Sin descripción"}
                                </span>
                            </div>
                            <span className={styles.listaMonto}>{formatearMoneda(gasto.monto)}</span>
                            <button
                                type="button"
                                className={`${styles.botonEliminar} ${styles.listaEliminar}`}
                                aria-label={`Eliminar gasto ${gasto.concepto} de ${formatearMoneda(gasto.monto)}`}
                                onClick={() => onEliminar(gasto)}
                            >
                                <IconoEliminar />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            {gastos.length === 0 && <SinGastos />}
        </div>
    )
}
