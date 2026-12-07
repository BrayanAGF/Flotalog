import { useState } from "react"
import { formatearFecha, formatearMoneda, formatearPorcentaje } from "../../../helpers"
import { useToastStore } from "../../../stores"
import detalleStyles from "../DetalleViaje.module.css"
import { GastoForm } from "./GastoForm"
import styles from "./GastosViaje.module.css"

export function GastosViaje({ viaje }) {
    const [gastos, setGastos] = useState([])
    const [ultimoAgregado, setUltimoAgregado] = useState(null)
    const mostrarToast = useToastStore((state) => state.mostrarToast)

    const agregarGasto = (datos) => {
        const id = gastos.reduce((max, gasto) => Math.max(max, gasto.id), 0) + 1
        setGastos([...gastos, { id, ...datos }])
        setUltimoAgregado(id)
        mostrarToast("Gasto agregado.")
    }

    const totalGastos = gastos.reduce((suma, gasto) => suma + gasto.monto, 0)
    const totalViaje = viaje.importe + viaje.iva
    const utilidad = totalViaje - totalGastos
    const margen = totalViaje ? utilidad / totalViaje : 0

    return (
        <section
            id="seccion-gastos"
            className={`${detalleStyles.section} ${detalleStyles.animRise} ${detalleStyles.d6}`}
            aria-labelledby="gastos-viaje-titulo"
        >
            <div className={detalleStyles.sectionSide}>
                <h2 id="gastos-viaje-titulo" className={detalleStyles.sectionTitle}>Gastos</h2>
                <p>Todo lo que costó mover este viaje. Se descuentan del total cobrado.</p>
            </div>

            <div className={styles.body}>
                <GastoForm onAgregar={agregarGasto} />

                <div className={styles.contenido}>
                    <div className={styles.tablaContenedor}>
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
                                        <td className={styles.celdaConcepto}>{gasto.concepto}</td>
                                        <td className={styles.celdaDescripcion}>{gasto.descripcion || "—"}</td>
                                        <td className={`${styles.derecha} ${styles.celdaMonto}`}>{formatearMoneda(gasto.monto)}</td>
                                        <td className={styles.celdaAcciones} />
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {gastos.length === 0 && (
                            <p className={styles.vacio}>
                                Este viaje aún no tiene gastos<span className={detalleStyles.accent}>.</span>
                            </p>
                        )}
                    </div>

                    <div className={styles.panel}>
                        <span className={styles.panelTitulo}>Por concepto</span>
                        <div className={styles.barra} />
                        <div className={styles.divisor} />
                        <div className={detalleStyles.sum}><span>Total del viaje</span><span>{formatearMoneda(totalViaje)}</span></div>
                        <div className={detalleStyles.sum}><span>Total de gastos</span><span>− {formatearMoneda(totalGastos)}</span></div>
                        <div className={styles.utilidad}>
                            <span>Utilidad</span>
                            <span className={utilidad < 0 ? styles.negativo : undefined}>{formatearMoneda(utilidad)}</span>
                        </div>
                        <span className={styles.margen}>{formatearPorcentaje(margen)} del total</span>
                    </div>
                </div>
            </div>
        </section>
    )
}
