import { formatearFecha, formatearMoneda } from "../../../helpers"
import { ChipFechaPago, ChipPagado, ChipTimbrado, TipoPago } from "../../../ui"
import styles from "../DetalleViaje.module.css"

export function DatosViaje({ viaje }) {
    return (
        <section id="seccion-resumen" className={`${styles.section} ${styles.seccionResumen} ${styles.animRise} ${styles.d5}`} aria-labelledby="datos-viaje-titulo">
            <div className={styles.sectionSide}>
                <h2 id="datos-viaje-titulo" className={styles.sectionTitle}>Datos del viaje</h2>
                <p>Lo que registraste al darlo de alta en el monitor.</p>
            </div>

            <div className={styles.sectionBody}>
                <div className={styles.fields}>
                    <div className={styles.fieldsMain}>
                        <div className={styles.kv}><span>Chofer</span><span>{viaje.chofer}</span></div>
                        <div className={styles.kv}><span>Camión</span><span>{viaje.camion}</span></div>
                        <div className={styles.kv}><span>Contenedor</span><span className={styles.containerCode}>{viaje.contenedor}</span></div>
                        <div className={styles.kv}><span>Cliente</span><span>{viaje.cliente}</span></div>
                        <div className={styles.kv}><span>Tipo de pago</span><span className={styles.payType}><TipoPago tipoPago={viaje.tipoPago} /></span></div>
                        <div className={styles.kv}><span>Fecha de viaje</span><span>{formatearFecha(viaje.fechaViaje)}</span></div>
                    </div>
                    <div className={styles.fieldsStatus}>
                        <div className={styles.kv}><span>Timbrado</span><span><ChipTimbrado timbrado={viaje.timbrado} className={styles.chipDetalle} /></span></div>
                        <div className={styles.kv}><span>Fecha de pago</span><span><ChipFechaPago fechaPago={viaje.fechaPago} className={styles.chipDetalle} /></span></div>
                        <div className={styles.kv}><span>Pagado</span><span><ChipPagado pagado={viaje.pagado} className={styles.chipDetalle} /></span></div>
                    </div>
                </div>

                <div className={styles.charge}>
                    <span className={styles.chargeTitle}>Cobro al cliente</span>
                    <div className={styles.sum}><span>Importe</span><span>{formatearMoneda(viaje.importe)}</span></div>
                    <div className={styles.sum}><span>IVA 16%</span><span>{formatearMoneda(viaje.iva)}</span></div>
                    <div className={styles.chargeDivider} />
                    <div className={styles.total}><span>Total</span><span>{formatearMoneda(viaje.importe + viaje.iva)}</span></div>
                </div>
            </div>
        </section>
    )
}
