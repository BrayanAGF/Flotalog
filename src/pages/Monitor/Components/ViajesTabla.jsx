import { formatearFecha, formatearMoneda, formatearVehiculo } from "../../../helpers"
import { ChipFechaPago, ChipPagado, Menu, TipoPago } from "../../../ui"
import styles from "../Monitor.module.css"

export function ViajesTabla({ viajes }) {
    return (
        <div className={styles.tableScroll}>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th scope="col">ID</th>
                        <th scope="col">Origen</th>
                        <th scope="col">Destino</th>
                        <th scope="col">Fecha de viaje</th>
                        <th scope="col" className={styles.num}>Importe</th>
                        <th scope="col" className={styles.num}>IVA</th>
                        <th scope="col">Tipo de pago</th>
                        <th scope="col">Chofer</th>
                        <th scope="col">Camión</th>
                        <th scope="col">Contenedor</th>
                        <th scope="col">Cliente</th>
                        <th scope="col">Fecha de pago</th>
                        <th scope="col">Pagado</th>
                        <th scope="col"><span className={styles.srOnly}>Acciones</span></th>
                    </tr>
                </thead>
                <tbody>
                    {viajes.map((viaje) => (
                        <tr key={viaje.id}>
                            <td className={`${styles.nw} ${styles.muted}`}>{viaje.id}</td>
                            <td>{viaje.origen}</td>
                            <td className={styles.strong}>{viaje.destino}</td>
                            <td className={styles.nw}>{formatearFecha(viaje.fecha_inicio)}</td>
                            <td className={`${styles.num} ${styles.amount}`}>{viaje.costos ? formatearMoneda(viaje.costos.importe) : "—"}</td>
                            <td className={`${styles.num} ${viaje.costos?.iva === 0 ? styles.zero : ""}`}>{viaje.costos ? formatearMoneda(viaje.costos.iva) : "—"}</td>
                            <td className={styles.nw}>
                                {viaje.costos
                                    ? (
                                        <span className={styles.payType}>
                                            <TipoPago tipoPago={viaje.costos.tipo_pago} />
                                        </span>
                                    )
                                    : "—"}
                            </td>
                            <td>{viaje.chofer?.nombre ?? "—"}</td>
                            <td>{formatearVehiculo(viaje.vehiculo)}</td>
                            <td className={`${styles.nw} ${styles.container}`}>{viaje.contenedor}</td>
                            <td>{viaje.cliente}</td>
                            <td><ChipFechaPago fechaPago={viaje.costos?.fecha_pago} /></td>
                            <td><ChipPagado pagado={viaje.costos?.pagado} /></td>
                            <td className={styles.actionsCell}>
                                <Menu label={`Acciones del viaje ${viaje.id}`} items={[{ label: "Ver detalle", to: `/monitor/${viaje.id}` }]} />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
