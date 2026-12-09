import { useEffect, useRef, useState } from "react"
import { formatearVehiculo } from "../../../helpers"
import { useToastStore } from "../../../stores"
import { Button, Modal } from "../../../ui"
import detalleStyles from "../DetalleViaje.module.css"
import { LecturasForm } from "./LecturasForm"
import styles from "./RendimientoViaje.module.css"
import { VistaRendimiento } from "./VistaRendimiento"
import { VistaRendimientoMovil } from "./VistaRendimientoMovil"

export function RendimientoViaje({ viaje, totalDiesel }) {
    // Todos los viajes arrancan sin lecturas; viven solo mientras el detalle está abierto
    const [lecturas, setLecturas] = useState(null)
    const [editando, setEditando] = useState(false)
    const [hojaAbierta, setHojaAbierta] = useState(false)
    // El botón de escritorio que abre el formulario ("Capturar lecturas" o "Editar lecturas"); solo existe uno a la vez
    const botonAbrirRef = useRef(null)
    const enfocarBotonRef = useRef(false)
    const mostrarToast = useToastStore((state) => state.mostrarToast)

    // El botón vuelve a montarse al cerrar el formulario; el foco se manda después de renderizar
    useEffect(() => {
        if (!enfocarBotonRef.current) return
        enfocarBotonRef.current = false
        botonAbrirRef.current?.focus()
    })

    const cerrarFormulario = () => {
        setEditando(false)
        enfocarBotonRef.current = true
    }

    const guardar = (datos) => {
        setLecturas(datos)
        mostrarToast("Lecturas guardadas.")
        cerrarFormulario()
    }

    const guardarDesdeHoja = (datos) => {
        setLecturas(datos)
        mostrarToast("Lecturas guardadas.")
        setHojaAbierta(false)
    }

    return (
        <section
            id="seccion-rendimiento"
            className={`${detalleStyles.section} ${detalleStyles.seccionRendimiento} ${detalleStyles.animRise} ${detalleStyles.d7}`}
            aria-labelledby="rendimiento-viaje-titulo"
        >
            <div className={detalleStyles.sectionSide}>
                <h2 id="rendimiento-viaje-titulo" className={detalleStyles.sectionTitle}>Rendimiento</h2>
                <p>Lecturas del {formatearVehiculo(viaje.vehiculo)} en este viaje.</p>
            </div>

            <div className={styles.body}>
                <div className={styles.soloEscritorio}>
                    {editando && <LecturasForm lecturas={lecturas} onGuardar={guardar} onCancelar={cerrarFormulario} />}

                    {!editando && lecturas === null && (
                        <div className={styles.vacio}>
                            <p>Este viaje aún no tiene lecturas.</p>
                            <Button ref={botonAbrirRef} className={styles.botonBorde} onClick={() => setEditando(true)}>
                                Capturar lecturas
                            </Button>
                        </div>
                    )}

                    {!editando && lecturas !== null && (
                        <VistaRendimiento
                            lecturas={lecturas}
                            totalDiesel={totalDiesel}
                            botonEditarRef={botonAbrirRef}
                            onEditar={() => setEditando(true)}
                        />
                    )}
                </div>

                <div className={styles.soloMovil}>
                    {lecturas === null
                        ? <p className={styles.vacioMovil}>Este viaje aún no tiene lecturas.</p>
                        : <VistaRendimientoMovil lecturas={lecturas} totalDiesel={totalDiesel} />}
                    <Button className={styles.botonBorde} onClick={() => setHojaAbierta(true)}>
                        {lecturas === null ? "Capturar lecturas" : "Editar lecturas"}
                    </Button>
                </div>
            </div>

            <Modal open={hojaAbierta} onClose={() => setHojaAbierta(false)} title="Lecturas">
                <LecturasForm variante="hoja" lecturas={lecturas} onGuardar={guardarDesdeHoja} />
            </Modal>
        </section>
    )
}
