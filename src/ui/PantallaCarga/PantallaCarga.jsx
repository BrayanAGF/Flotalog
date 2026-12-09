import styles from "./PantallaCarga.module.css"

export function PantallaCarga() {
    return (
        <div className={styles.pantalla}>
            <span className={styles.loader} role="status" aria-label="Cargando" />
        </div>
    )
}
