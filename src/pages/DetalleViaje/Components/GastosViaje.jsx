import { useEffect, useRef, useState } from "react"
import { desglosarGastos, formatearFecha, formatearMoneda } from "../../../helpers"
import { useToastStore } from "../../../stores"
import { Button, Modal } from "../../../ui"
import detalleStyles from "../DetalleViaje.module.css"
import { GastoForm } from "./GastoForm"
import styles from "./GastosViaje.module.css"
import { ListaGastosMovil } from "./ListaGastosMovil"
import { PanelGastos, ResumenGastosMovil } from "./PanelGastos"
import { TablaGastos } from "./TablaGastos"

export function GastosViaje({ viaje }) {
    const [gastos, setGastos] = useState([])
    const [ultimoAgregado, setUltimoAgregado] = useState(null)
    const [porEliminar, setPorEliminar] = useState(null)
    const [hojaAbierta, setHojaAbierta] = useState(false)
    // La tabla (escritorio) y la lista (móvil) existen las dos; solo una se ve según el ancho
    const tablaRef = useRef(null)
    const listaMovilRef = useRef(null)
    const enfocarListaRef = useRef(false)
    const mostrarToast = useToastStore((state) => state.mostrarToast)

    const agregarGasto = (datos) => {
        const id = gastos.reduce((max, gasto) => Math.max(max, gasto.id), 0) + 1
        setGastos([...gastos, { id, ...datos }])
        setUltimoAgregado(id)
        mostrarToast("Gasto agregado.")
    }

    const agregarDesdeHoja = (datos) => {
        agregarGasto(datos)
        setHojaAbierta(false)
    }

    const cancelarEliminar = () => setPorEliminar(null)

    const confirmarEliminar = () => {
        setGastos(gastos.filter((gasto) => gasto.id !== porEliminar.id))
        setPorEliminar(null)
        mostrarToast("Gasto eliminado.")
        // El botón que abrió el modal ya no existe; el foco se manda a la lista cuando el modal se cierra
        enfocarListaRef.current = true
    }

    // Corre después del efecto del Modal (los efectos de los hijos van primero), que es el que cierra el <dialog>
    useEffect(() => {
        if (!enfocarListaRef.current) return
        enfocarListaRef.current = false
        // Una caja oculta con display: none no tiene offsetParent
        const lista = [tablaRef.current, listaMovilRef.current].find((elemento) => elemento?.offsetParent)
        lista?.focus()
    })

    // Por fecha ascendente; a igual fecha, en orden de captura. Las fechas ISO se comparan como texto
    const gastosOrdenados = [...gastos].sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id - b.id)
    const desglose = desglosarGastos(gastos)

    const totalGastos = gastos.reduce((suma, gasto) => suma + gasto.monto, 0)
    const totalViaje = viaje.importe + viaje.iva
    const utilidad = totalViaje - totalGastos
    const margen = totalViaje ? utilidad / totalViaje : 0

    return (
        <section
            id="seccion-gastos"
            className={`${detalleStyles.section} ${detalleStyles.seccionGastos} ${detalleStyles.animRise} ${detalleStyles.d6}`}
            aria-labelledby="gastos-viaje-titulo"
        >
            <div className={detalleStyles.sectionSide}>
                <h2 id="gastos-viaje-titulo" className={detalleStyles.sectionTitle}>Gastos</h2>
                <p>Todo lo que costó mover este viaje. Se descuentan del total cobrado.</p>
            </div>

            <div className={styles.body}>
                <GastoForm onAgregar={agregarGasto} />

                <div className={`${styles.contenido} ${styles.soloEscritorio}`}>
                    <TablaGastos
                        ref={tablaRef}
                        gastos={gastosOrdenados}
                        ultimoAgregado={ultimoAgregado}
                        onEliminar={setPorEliminar}
                    />
                    <PanelGastos
                        desglose={desglose}
                        totalGastos={totalGastos}
                        totalViaje={totalViaje}
                        utilidad={utilidad}
                        margen={margen}
                    />
                </div>

                <div className={styles.soloMovil}>
                    <ResumenGastosMovil
                        desglose={desglose}
                        totalGastos={totalGastos}
                        utilidad={utilidad}
                        margen={margen}
                    />
                    <ListaGastosMovil ref={listaMovilRef} gastos={gastosOrdenados} onEliminar={setPorEliminar} />
                    <Button className={styles.botonAgregarMovil} onClick={() => setHojaAbierta(true)}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                            <path d="M12 5v14M5 12h14" />
                        </svg>
                        Agregar gasto
                    </Button>
                </div>
            </div>

            <Modal open={hojaAbierta} onClose={() => setHojaAbierta(false)} title="Nuevo gasto">
                <GastoForm variante="hoja" onAgregar={agregarDesdeHoja} />
            </Modal>

            <Modal
                open={porEliminar !== null}
                onClose={cancelarEliminar}
                title="Eliminar gasto"
                footer={
                    <div className={styles.accionesModal}>
                        <Button data-autofocus className={`${styles.botonModal} ${styles.botonModalBorde}`} onClick={cancelarEliminar}>Cancelar</Button>
                        <Button className={styles.botonModal} onClick={confirmarEliminar}>Eliminar</Button>
                    </div>
                }
            >
                {porEliminar && (
                    <p className={styles.textoModal}>
                        Se eliminará el gasto {porEliminar.concepto} de {formatearMoneda(porEliminar.monto)} del {formatearFecha(porEliminar.fecha)}. Esta acción no se puede deshacer.
                    </p>
                )}
            </Modal>
        </section>
    )
}
