import { useEffect, useState } from "react"
import { useFormik } from "formik"
import * as Yup from "yup"
import { calcularIva, normalizarTexto, obtenerMensajeError } from "../../helpers"
import { crearViaje, listarViajes } from "../../services"
import { useToastStore, useViajesStore } from "../../stores"
import { Button, Input } from "../../ui"
import { Paginacion } from "./Components/Paginacion"
import { RegistrarViajeModal } from "./Components/RegistrarViajeModal"
import { ViajesTabla } from "./Components/ViajesTabla"
import { ViajesTarjetas } from "./Components/ViajesTarjetas"
import styles from "./Monitor.module.css"

const validationSchema = Yup.object({
    Destino: Yup.string().max(100, "El destino no puede tener más de 100 caracteres")
})

const opcionesFilas = [10, 25, 50]

export function Monitor() {
    const [pagina, setPagina] = useState(1)
    const [filasPorPagina, setFilasPorPagina] = useState(10)
    const [abierto, setAbierto] = useState(null)
    const viajes = useViajesStore((state) => state.viajes)
    const agregarViaje = useViajesStore((state) => state.agregarViaje)
    const establecerViajes = useViajesStore((state) => state.establecerViajes)
    const [cargando, setCargando] = useState(true)
    const [modalAbierto, setModalAbierto] = useState(false)
    const mostrarToast = useToastStore((state) => state.mostrarToast)

    useEffect(() => {
        let vigente = true
        listarViajes()
            .then((viajesCargados) => {
                if (vigente) establecerViajes(viajesCargados)
            })
            .catch((error) => {
                if (vigente) mostrarToast(obtenerMensajeError(error))
            })
            .finally(() => {
                if (vigente) setCargando(false)
            })
        // Si el Monitor se desmonta antes de responder, se descarta el resultado
        return () => {
            vigente = false
        }
    }, [establecerViajes, mostrarToast])

    const formik = useFormik({
        validateOnBlur: false,
        validateOnChange: true,
        initialValues: {
            Destino: ""
        },
        validationSchema,
        onSubmit: () => {}
    })

    const busqueda = normalizarTexto(formik.values.Destino)
    const viajesFiltrados = viajes.filter((viaje) => normalizarTexto(viaje.destino).includes(busqueda))
    const totalPaginas = Math.ceil(viajesFiltrados.length / filasPorPagina)
    const inicio = (pagina - 1) * filasPorPagina
    const viajesPagina = viajesFiltrados.slice(inicio, inicio + filasPorPagina)

    const cambiarDestino = (event) => {
        formik.handleChange(event)
        setPagina(1)
    }

    const alternarTarjeta = (id) => {
        setAbierto(abierto === id ? null : id)
    }

    const cambiarFilasPorPagina = (event) => {
        setFilasPorPagina(Number(event.target.value))
        setPagina(1)
    }

    // Si falla, avisa y relanza: el modal sigue abierto y conserva lo capturado
    const registrarViaje = async (values) => {
        const importe = Number(values.Importe)
        const datos = {
            origen: values.Origen.trim(),
            destino: values.Destino.trim(),
            fecha_inicio: values.FechaViaje,
            id_chofer: Number(values.Chofer),
            id_vehiculo: Number(values.Camion),
            contenedor: values.Contenedor.trim().toUpperCase(),
            cliente: values.Cliente.trim(),
            importe,
            iva: values.Facturar ? calcularIva(importe) : 0,
            tipo_pago: values.TipoPago
        }

        try {
            const viaje = await crearViaje(datos)
            // Limpiar el buscador y volver a la página 1 garantiza que el viaje nuevo se vea primero
            agregarViaje(viaje)
            formik.resetForm()
            setPagina(1)
            setModalAbierto(false)
            mostrarToast(`Viaje ${viaje.id} registrado.`)
        } catch (error) {
            mostrarToast(obtenerMensajeError(error))
            throw error
        }
    }

    return (
        <div className={styles.page}>
            <div className={styles.titleRow}>
                <div className={styles.titleGroup}>
                    <span className={`${styles.aside} ${styles.kicker} ${styles.animFade} ${styles.d3}`}>Operación</span>
                    <h1 className={styles.headline}>
                        <span className={`${styles.headlineText} ${styles.animRise} ${styles.d3}`}>Monitor</span>
                        <span className={`${styles.accent} ${styles.animPop} ${styles.d7}`}>.</span>
                    </h1>
                </div>
                <Button onClick={() => setModalAbierto(true)} className={`${styles.newButton} ${styles.animRise} ${styles.d4}`}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                    </svg>
                    <span className={styles.newButtonText}>Nuevo viaje</span>
                </Button>
            </div>

            <div className={`${styles.desktopOnly} ${styles.row} ${styles.dividers}`} aria-hidden="true">
                <div className={`${styles.aside} ${styles.divider} ${styles.animDraw} ${styles.d5}`} />
                <div className={`${styles.main} ${styles.divider} ${styles.animDraw} ${styles.d6}`} />
            </div>

            <div className={styles.row}>
                <div className={`${styles.desktopOnly} ${styles.aside} ${styles.intro} ${styles.animFade} ${styles.d6}`}>
                    <span className={styles.introTitle}>Filtrar</span>
                    <span>Busca un viaje por su ciudad de destino.</span>
                </div>
                <form
                    className={`${styles.main} ${styles.search} ${styles.animRise} ${styles.d6}`}
                    onSubmit={formik.handleSubmit}
                    role="search"
                    noValidate
                >
                    <Input
                        id="destino"
                        name="Destino"
                        type="search"
                        label="Destino"
                        placeholder="Buscar por destino"
                        autoComplete="off"
                        value={formik.values.Destino}
                        onChange={cambiarDestino}
                        error={formik.errors.Destino}
                        icon={
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4F555B" strokeWidth="1.8" strokeLinecap="round">
                                <circle cx="11" cy="11" r="7" />
                                <path d="M20 20l-3.5-3.5" />
                            </svg>
                        }
                    />
                </form>
            </div>

            <div className={`${styles.results} ${styles.animRise} ${styles.d7}`}>
                <div className={styles.desktopOnly}>
                    <ViajesTabla viajes={viajesPagina} />
                </div>
                <div className={styles.mobileOnly}>
                    <ViajesTarjetas viajes={viajesPagina} abierto={abierto} onAlternar={alternarTarjeta} />
                </div>

                {!cargando && viajesFiltrados.length === 0 && (
                    <p className={styles.empty}>
                        Ningún viaje coincide con ese destino<span className={styles.accent}>.</span>
                    </p>
                )}

                {totalPaginas > 0 && (
                    <div className={styles.footer}>
                        <div className={`${styles.desktopOnly} ${styles.rowsPerPage}`}>
                            <label htmlFor="filas-por-pagina">Filas por página:</label>
                            <div className={styles.selectWrapper}>
                                <select
                                    id="filas-por-pagina"
                                    className={styles.select}
                                    value={filasPorPagina}
                                    onChange={cambiarFilasPorPagina}
                                >
                                    {opcionesFilas.map((opcion) => (
                                        <option key={opcion} value={opcion}>{opcion}</option>
                                    ))}
                                </select>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1E2226" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                    <path d="M6 9l6 6 6-6" />
                                </svg>
                            </div>
                        </div>
                        <Paginacion pagina={pagina} totalPaginas={totalPaginas} onCambiar={setPagina} />
                    </div>
                )}
            </div>

            <RegistrarViajeModal
                open={modalAbierto}
                onClose={() => setModalAbierto(false)}
                onRegistrar={registrarViaje}
            />
        </div>
    )
}
