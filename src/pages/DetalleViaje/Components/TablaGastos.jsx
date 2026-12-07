import { formatearFecha, formatearMoneda } from "../../../helpers"
import detalleStyles from "../DetalleViaje.module.css"
import { EtiquetaConcepto } from "./EtiquetaConcepto"
import styles from "./GastosViaje.module.css"

export function IconoEliminar() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4F555B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />
        </svg>
    )
}

export function SinGastos() {
    return (
        <p className={styles.vacio}>
            Este viaje aún no tiene gastos<span className={detalleStyles.accent}>.</span>
        </p>
    )
}

// gastos llega ya ordenado; ref apunta al contenedor que recibe el foco tras eliminar
export function TablaGastos({ ref, gastos, ultimoAgregado, onEliminar }) {
    return (
        <div ref={ref} className={styles.tablaContenedor} tabIndex={-1} role="region" aria-label="Lista de gastos">
            <table className={styles.tabla}>
                <thead>
                    <tr>
                        <th scope="col">Fecha</th>
                        <th scope="col">Concepto</th>
                        <th scope="col">Descripción</th>
                        <th scope="col" className={styles.derecha}>Monto</th>
                        <th scope="col"><span className={detalleStyles.srOnly}>Acciones</span></th>
                    </tr>
                </thead>
                <tbody>
                    {gastos.map((gasto) => (
                        <tr key={gasto.id} className={gasto.id === ultimoAgregado ? styles.filaNueva : undefined}>
                            <td className={styles.celdaFecha}>{formatearFecha(gasto.fecha)}</td>
                            <td><EtiquetaConcepto concepto={gasto.concepto} /></td>
                            <td className={styles.celdaDescripcion}>{gasto.descripcion || "—"}</td>
                            <td className={`${styles.derecha} ${styles.celdaMonto}`}>{formatearMoneda(gasto.monto)}</td>
                            <td className={styles.celdaAcciones}>
                                <button
                                    type="button"
                                    className={styles.botonEliminar}
                                    aria-label={`Eliminar gasto ${gasto.concepto} de ${formatearMoneda(gasto.monto)}`}
                                    onClick={() => onEliminar(gasto)}
                                >
                                    <IconoEliminar />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {gastos.length === 0 && <SinGastos />}
        </div>
    )
}
