import { useEffect } from "react"
import { useToastStore } from "../../stores"
import styles from "./Toast.module.css"

const DURACION = 5000

export function Toast() {
    const toast = useToastStore((state) => state.toast)
    const ocultarToast = useToastStore((state) => state.ocultarToast)
    const toastId = toast?.id

    useEffect(() => {
        if (!toastId) return
        const temporizador = setTimeout(ocultarToast, DURACION)
        return () => clearTimeout(temporizador)
    }, [toastId, ocultarToast])

    // El contenedor con role="status" siempre está en el DOM para que el lector de pantalla anuncie el mensaje
    return (
        <div role="status" className={styles.region}>
            {toast && (
                <div key={toast.id} className={styles.toast}>
                    <svg className={styles.check} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                    <span className={styles.message}>{toast.mensaje}</span>
                    <button type="button" className={styles.close} aria-label="Cerrar aviso" onClick={ocultarToast}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                            <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                    </button>
                </div>
            )}
        </div>
    )
}
