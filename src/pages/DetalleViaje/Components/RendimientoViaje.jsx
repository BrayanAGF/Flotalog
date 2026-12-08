import { useEffect, useRef, useState } from "react"
import { calcularRendimiento, formatearMoneda, formatearNumero } from "../../../helpers"
import { useToastStore } from "../../../stores"
import { Button } from "../../../ui"
import detalleStyles from "../DetalleViaje.module.css"
import { LecturasForm } from "./LecturasForm"
import styles from "./RendimientoViaje.module.css"

export function RendimientoViaje({ viaje, totalDiesel }) {
    // Todos los viajes arrancan sin lecturas; viven solo mientras el detalle está abierto
    const [lecturas, setLecturas] = useState(null)
    const [editando, setEditando] = useState(false)
    // El botón que abre el formulario ("Capturar lecturas" o "Editar lecturas"); solo existe uno a la vez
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

    return (
        <section
            id="seccion-rendimiento"
            className={`${detalleStyles.section} ${detalleStyles.animRise} ${detalleStyles.d7}`}
            aria-labelledby="rendimiento-viaje-titulo"
        >
            <div className={detalleStyles.sectionSide}>
                <h2 id="rendimiento-viaje-titulo" className={detalleStyles.sectionTitle}>Rendimiento</h2>
                <p>Lecturas del {viaje.camion} en este viaje.</p>
            </div>

            <div className={styles.body}>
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
        </section>
    )
}

const formatearLitros = (litros) => formatearNumero(litros, Number.isInteger(litros) ? 0 : 2)

function Celda({ etiqueta, valor, unidad, resaltada = false }) {
    return (
        <div className={resaltada ? `${styles.celda} ${styles.celdaResaltada}` : styles.celda}>
            <span className={styles.celdaEtiqueta}>{etiqueta}</span>
            <span className={styles.celdaValor}>
                {valor}
                {unidad && <span className={styles.unidad}>{unidad}</span>}
            </span>
        </div>
    )
}

function VistaRendimiento({ lecturas, totalDiesel, botonEditarRef, onEditar }) {
    const { kmRecorridos, kmPorLitro, litrosPorKm, costoPorKm, toneladasKmPorLitro } = calcularRendimiento(lecturas, totalDiesel)
    const sinPeso = lecturas.peso === null

    return (
        <div className={styles.vista}>
            <div className={styles.celdas}>
                <Celda etiqueta="Kilometraje inicial" valor={formatearNumero(lecturas.kmInicial)} unidad="km" />
                <Celda etiqueta="Kilometraje final" valor={formatearNumero(lecturas.kmFinal)} unidad="km" />
                <Celda etiqueta="Kilómetros recorridos" valor={formatearNumero(kmRecorridos)} unidad="km" resaltada />
                <Celda etiqueta="Litros diésel" valor={formatearLitros(lecturas.litros)} unidad="L" />
                <Celda etiqueta="Peso" valor={sinPeso ? "—" : formatearNumero(lecturas.peso)} unidad={sinPeso ? null : "kg"} />
            </div>

            <div className={styles.filaRendimiento}>
                <div className={styles.rendimiento}>
                    <span className={styles.rendimientoEtiqueta}>Rendimiento de la unidad</span>
                    <span className={styles.rendimientoValor}>
                        {formatearNumero(kmPorLitro, 2)}
                        <span className={styles.rendimientoUnidad}>km/L</span>
                    </span>
                    <span className={styles.formula}>{formatearNumero(kmRecorridos)} km ÷ {formatearLitros(lecturas.litros)} L</span>
                </div>

                <div className={styles.metricas}>
                    <div className={styles.metrica}><span>Diésel por km</span><span>{formatearNumero(litrosPorKm, 2)} L</span></div>
                    <div className={styles.metrica}><span>Costo diésel por km</span><span>{formatearMoneda(costoPorKm)}</span></div>
                    <div className={styles.metrica}>
                        <span>Toneladas · km por litro</span>
                        <span>{toneladasKmPorLitro === null ? "—" : formatearNumero(toneladasKmPorLitro, 1)}</span>
                    </div>
                </div>

                <Button ref={botonEditarRef} className={styles.botonBorde} onClick={onEditar}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 20h4L19 9l-4-4L4 16v4z" />
                    </svg>
                    Editar lecturas
                </Button>
            </div>

            <p className={styles.nota}>El costo por km toma los gastos de Diésel capturados arriba ({formatearMoneda(totalDiesel)}).</p>
        </div>
    )
}
