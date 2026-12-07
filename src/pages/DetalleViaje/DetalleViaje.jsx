import { useState } from "react"
import { Link, useParams } from "react-router"
import { useViajesStore } from "../../stores"
import { DatosViaje } from "./Components/DatosViaje"
import { EncabezadoViaje } from "./Components/EncabezadoViaje"
import { GastosViaje } from "./Components/GastosViaje"
import { PestanasViaje } from "./Components/PestanasViaje"
import styles from "./DetalleViaje.module.css"

export function DetalleViaje() {
    const { id } = useParams()
    const viaje = useViajesStore((state) => state.viajes.find((v) => v.id === Number(id)))
    // Solo tiene efecto a 640px o menos; en escritorio se ven todas las secciones
    const [seccion, setSeccion] = useState("resumen")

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
        <div className={styles.page} data-seccion={seccion}>
            <EncabezadoViaje viaje={viaje} />
            <PestanasViaje seccion={seccion} onChange={setSeccion} />
            <DatosViaje viaje={viaje} />
            <GastosViaje key={viaje.id} viaje={viaje} />
        </div>
    )
}
