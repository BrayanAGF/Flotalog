import { Link, useParams } from "react-router"
import { formatearFecha } from "../../helpers"
import { useViajesStore } from "../../stores"
import { Button } from "../../ui"
import styles from "./DetalleViaje.module.css"

export function DetalleViaje() {
    const { id } = useParams()
    const viaje = useViajesStore((state) => state.viajes.find((v) => v.id === Number(id)))

    if (!viaje) {
        return (
            <div className={styles.notFound}>
                <p>No encontramos el viaje {id}<span className={styles.accent}>.</span></p>
                <Link to="/monitor" className={styles.backLink}>
                    <span aria-hidden="true">←</span> Monitor de viajes
                </Link>
            </div>
        )
    }

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <Link to="/monitor" className={`${styles.backLink} ${styles.animFade} ${styles.d3}`}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M15 6l-6 6 6 6" />
                    </svg>
                    Monitor de viajes
                </Link>

                <div className={styles.titleRow}>
                    <div className={`${styles.meta} ${styles.animFade} ${styles.d3}`}>
                        <span className={styles.accent}>Viaje {viaje.id}</span>
                        <span className={styles.muted}>{formatearFecha(viaje.fechaViaje)}</span>
                    </div>

                    {/* Un solo h1: la flecha y el punto son decorativos y el " a " oculto hace que se lea "Origen a Destino" */}
                    <h1 className={styles.headline}>
                        <span className={`${styles.headlineText} ${styles.animRise} ${styles.d3}`}>
                            <span className={styles.origin}>
                                {viaje.origen} <span className={styles.arrow} aria-hidden="true">→</span>
                            </span>
                            <span className={styles.srOnly}> a </span>
                            {" "}{viaje.destino}
                        </span>
                        <span className={`${styles.accent} ${styles.animPop} ${styles.d6}`} aria-hidden="true">.</span>
                    </h1>

                    <div className={`${styles.actions} ${styles.animRise} ${styles.d4}`}>
                        <Button disabled className={`${styles.actionButton} ${styles.actionButtonOutline}`}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M4 20h4L19 9l-4-4L4 16v4z" />
                            </svg>
                            Editar viaje
                        </Button>
                        <Button disabled className={styles.actionButton}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="3" y="6" width="18" height="12" />
                                <circle cx="12" cy="12" r="2.5" />
                            </svg>
                            Registrar pago
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
