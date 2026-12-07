import { useNavigate } from "react-router"
import { formatearFecha, formatearMoneda } from "../../../helpers"
import { Button, ChipFechaPago, ChipPagado, ChipTimbrado, TipoPago } from "../../../ui"
import styles from "../Monitor.module.css"

export function ViajesTarjetas({ viajes, abierto, onAlternar }) {
    const navigate = useNavigate()

    return (
        <ul className={styles.cardList}>
            {viajes.map((viaje) => {
                const expandido = viaje.id === abierto
                const detalleId = `viaje-detalle-${viaje.id}`

                return (
                    <li key={viaje.id}>
                        <button
                            type="button"
                            className={styles.card}
                            aria-expanded={expandido}
                            aria-controls={detalleId}
                            onClick={() => onAlternar(viaje.id)}
                        >
                            <span className={`${styles.cardLine} ${styles.cardMeta}`}>
                                <span>#{viaje.id} · {formatearFecha(viaje.fechaViaje)}</span>
                                <span className={styles.cardChip}>
                                    <ChipPagado pagado={viaje.pagado} textoPendiente="Pago pendiente" className={styles.chipChico} />
                                </span>
                            </span>

                            <span className={`${styles.cardLine} ${styles.cardMain}`}>
                                <span className={styles.route}>
                                    <span className={styles.routeFrom}>{viaje.origen} →</span>
                                    <span className={styles.routeTo}>{viaje.destino}</span>
                                </span>
                                <span className={styles.cardAmounts}>
                                    <span className={styles.cardAmount}>{formatearMoneda(viaje.importe)}</span>
                                    <span className={styles.cardIva}>IVA {formatearMoneda(viaje.iva)}</span>
                                </span>
                            </span>

                            <span className={`${styles.cardLine} ${styles.cardFoot}`}>
                                <span className={styles.payType}>
                                    <TipoPago tipoPago={viaje.tipoPago} size={15} />
                                    {" · "}{viaje.cliente}
                                </span>
                                <svg
                                    className={`${styles.chevron} ${expandido ? styles.chevronOpen : ""}`}
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#1E2226"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    aria-hidden="true"
                                >
                                    <path d="M6 9l6 6 6-6" />
                                </svg>
                            </span>
                        </button>

                        {expandido && (
                            <div id={detalleId} className={styles.cardDetail}>
                                <div className={styles.detailGrid}>
                                    <div className={styles.kv}><span>Chofer</span><span>{viaje.chofer}</span></div>
                                    <div className={styles.kv}><span>Camión</span><span>{viaje.camion}</span></div>
                                    <div className={styles.kv}><span>Contenedor</span><span className={styles.containerCode}>{viaje.contenedor}</span></div>
                                    <div className={styles.kv}><span>Cliente</span><span>{viaje.cliente}</span></div>
                                </div>
                                <div className={styles.detailStatus}>
                                    <div className={styles.kv}><span>Timbrado</span><span><ChipTimbrado timbrado={viaje.timbrado} /></span></div>
                                    <div className={styles.kv}><span>Fecha de pago</span><span><ChipFechaPago fechaPago={viaje.fechaPago} /></span></div>
                                    <div className={styles.kv}><span>Pagado</span><span><ChipPagado pagado={viaje.pagado} /></span></div>
                                </div>
                                <Button className={styles.viewButton} onClick={() => navigate(`/monitor/${viaje.id}`)}>Ver detalle</Button>
                                <div className={styles.detailActions}>
                                    <Button disabled className={styles.detailButton}>Editar viaje</Button>
                                    <Button disabled className={`${styles.detailButton} ${styles.detailButtonOutline}`}>Registrar pago</Button>
                                </div>
                            </div>
                        )}
                    </li>
                )
            })}
        </ul>
    )
}
