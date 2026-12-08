import { useState } from "react"
import styles from "../DetalleViaje.module.css"
import { DatosViaje } from "./DatosViaje"
import { EncabezadoViaje } from "./EncabezadoViaje"
import { GastosViaje } from "./GastosViaje"
import { PestanasViaje } from "./PestanasViaje"

// Se monta con key={viaje.id}: si cambia el viaje se reinician la pestaña y los gastos
export function ContenidoViaje({ viaje }) {
    // Solo tiene efecto a 640px o menos; en escritorio se ven todas las secciones
    const [seccion, setSeccion] = useState("resumen")
    const [gastos, setGastos] = useState([])

    return (
        <div className={styles.page} data-seccion={seccion}>
            <EncabezadoViaje viaje={viaje} />
            <PestanasViaje seccion={seccion} onChange={setSeccion} />
            <DatosViaje viaje={viaje} />
            <GastosViaje viaje={viaje} gastos={gastos} setGastos={setGastos} />
        </div>
    )
}
