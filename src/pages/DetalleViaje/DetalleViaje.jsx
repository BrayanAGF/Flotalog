import { Link, useParams } from "react-router"
import { useViajesStore } from "../../stores"
import { DatosViaje } from "./Components/DatosViaje"
import { EncabezadoViaje } from "./Components/EncabezadoViaje"
import { GastosViaje } from "./Components/GastosViaje"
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
            <EncabezadoViaje viaje={viaje} />
            <DatosViaje viaje={viaje} />
            <GastosViaje key={viaje.id} viaje={viaje} />
        </div>
    )
}
