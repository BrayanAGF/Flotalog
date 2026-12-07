import { useEffect, useId, useRef } from "react"
import styles from "./Modal.module.css"

export function Modal({ open, onClose, eyebrow, title, footer, children }) {
    const dialogRef = useRef(null)
    const titleId = useId()

    useEffect(() => {
        const dialog = dialogRef.current

        if (open && !dialog.open) {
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
                    <header className={styles.header}>
                        <div className={styles.headings}>
                            {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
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
                    <div className={styles.body}>{children}</div>
                    {footer && <footer className={styles.footer}>{footer}</footer>}
                </>
            )}
        </dialog>
    )
}
