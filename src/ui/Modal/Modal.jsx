import { useEffect, useId, useRef } from "react"
import styles from "./Modal.module.css"

const CONSULTA_MOVIL = "(max-width: 640px)"
const UMBRAL_CIERRE = 120
const UMBRAL_ARRASTRE = 6

export function Modal({ open, onClose, eyebrow, eyebrowMobile, title, footer, children }) {
    const dialogRef = useRef(null)
    const arrastreRef = useRef(null)
    const titleId = useId()

    useEffect(() => {
        const dialog = dialogRef.current

        if (open && !dialog.open) {
            dialog.style.transform = ""
            dialog.showModal()
            dialog.querySelector("[data-autofocus]")?.focus()
        } else if (!open && dialog.open) {
            dialog.close()
        }
    }, [open])

    const cancelar = (event) => {
        event.preventDefault()
        onClose()
    }

    // Respaldo: si el navegador cierra el diálogo por su cuenta, el estado de React se sincroniza.
    const sincronizarCierre = () => {
        if (open) onClose()
    }

    // Arrastre para cerrar (solo hoja inferior en móvil), desde el asa y el encabezado.
    const iniciarArrastre = (event) => {
        if (!event.isPrimary || event.button !== 0 || !window.matchMedia(CONSULTA_MOVIL).matches) return
        arrastreRef.current = { pointerId: event.pointerId, inicioY: event.clientY, desplazamiento: 0, activo: false }
    }

    const moverArrastre = (event) => {
        const arrastre = arrastreRef.current
        if (!arrastre || arrastre.pointerId !== event.pointerId) return

        const desplazamiento = Math.max(0, event.clientY - arrastre.inicioY)

        if (!arrastre.activo) {
            if (desplazamiento < UMBRAL_ARRASTRE) return
            arrastre.activo = true
            event.currentTarget.setPointerCapture(event.pointerId)
            dialogRef.current.style.transition = "none"
        }

        arrastre.desplazamiento = desplazamiento
        dialogRef.current.style.transform = `translateY(${desplazamiento}px)`
    }

    const terminarArrastre = (event) => {
        const arrastre = arrastreRef.current
        if (!arrastre || arrastre.pointerId !== event.pointerId) return
        arrastreRef.current = null
        if (!arrastre.activo) return

        const dialog = dialogRef.current
        dialog.style.transition = ""

        if (event.type === "pointerup" && arrastre.desplazamiento > UMBRAL_CIERRE) {
            onClose()
        } else {
            dialog.style.transform = ""
        }
    }

    return (
        <dialog
            ref={dialogRef}
            className={styles.dialog}
            aria-labelledby={titleId}
            onCancel={cancelar}
            onClose={sincronizarCierre}
        >
            {open && (
                <>
                    <div
                        className={styles.top}
                        onPointerDown={iniciarArrastre}
                        onPointerMove={moverArrastre}
                        onPointerUp={terminarArrastre}
                        onPointerCancel={terminarArrastre}
                    >
                        <div className={styles.handle} aria-hidden="true" />
                        <header className={styles.header}>
                            <div className={styles.headings}>
                                {eyebrow && (
                                    <span className={`${styles.eyebrow} ${eyebrowMobile ? styles.eyebrowDesktop : ""}`}>
                                        {eyebrow}
                                    </span>
                                )}
                                {eyebrowMobile && (
                                    <span className={`${styles.eyebrow} ${styles.eyebrowMobile}`}>{eyebrowMobile}</span>
                                )}
                                <h2 id={titleId} className={styles.title}>
                                    {title}<span className={styles.accent}>.</span>
                                </h2>
                            </div>
                            <button type="button" className={styles.close} aria-label="Cerrar" onClick={onClose}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                                    <path d="M6 6l12 12M18 6L6 18" />
                                </svg>
                            </button>
                        </header>
                    </div>
                    <div className={styles.body}>{children}</div>
                    {footer && <footer className={styles.footer}>{footer}</footer>}
                </>
            )}
        </dialog>
    )
}
