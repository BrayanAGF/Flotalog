import { useRef } from "react"
import styles from "../DetalleViaje.module.css"

const PESTANAS = [
    { seccion: "resumen", label: "Resumen", panel: "seccion-resumen" },
    { seccion: "gastos", label: "Gastos", panel: "seccion-gastos" },
    { seccion: "rendimiento", label: "Rendimiento", panel: "seccion-rendimiento" }
]

// Pestañas del detalle móvil. A más de 640px se ocultan y se ven todas las secciones
export function PestanasViaje({ seccion, onChange }) {
    const botonesRef = useRef([])

    const elegir = (indice) => {
        onChange(PESTANAS[indice].seccion)
        botonesRef.current[indice]?.focus()
    }

    const manejarTeclado = (event) => {
        const actual = PESTANAS.findIndex((pestana) => pestana.seccion === seccion)
        const ultimo = PESTANAS.length - 1
        const destinos = {
            ArrowRight: actual === ultimo ? 0 : actual + 1,
            ArrowLeft: actual === 0 ? ultimo : actual - 1,
            Home: 0,
            End: ultimo
        }

        if (!(event.key in destinos)) return
        event.preventDefault()
        elegir(destinos[event.key])
    }

    return (
        <div role="tablist" aria-label="Secciones del viaje" className={`${styles.tabs} ${styles.mobileOnly}`} onKeyDown={manejarTeclado}>
            {PESTANAS.map((pestana, indice) => {
                const activa = pestana.seccion === seccion
                return (
                    <button
                        key={pestana.seccion}
                        ref={(boton) => { botonesRef.current[indice] = boton }}
                        type="button"
                        role="tab"
                        aria-selected={activa}
                        aria-controls={pestana.panel}
                        tabIndex={activa ? 0 : -1}
                        className={activa ? `${styles.tab} ${styles.tabActiva}` : styles.tab}
                        onClick={() => onChange(pestana.seccion)}
                    >
                        {pestana.label}
                    </button>
                )
            })}
        </div>
    )
}
