import styles from "../Monitor.module.css"

export function Paginacion({ pagina, totalPaginas, onCambiar }) {
    const paginas = Array.from({ length: totalPaginas }, (_, indice) => indice + 1)

    return (
        <nav aria-label="Paginación" className={styles.pagination}>
            <button
                type="button"
                className={styles.pageButton}
                aria-label="Página anterior"
                disabled={pagina === 1}
                onClick={() => onCambiar(pagina - 1)}
            >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                    <path d="M15 6l-6 6 6 6" />
                </svg>
            </button>

            {paginas.map((numero) => (
                <button
                    key={numero}
                    type="button"
                    className={styles.pageButton}
                    aria-label={`Página ${numero}`}
                    aria-current={numero === pagina ? "page" : undefined}
                    onClick={() => onCambiar(numero)}
                >
                    {numero}
                </button>
            ))}

            <button
                type="button"
                className={styles.pageButton}
                aria-label="Página siguiente"
                disabled={pagina === totalPaginas}
                onClick={() => onCambiar(pagina + 1)}
            >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                    <path d="M9 6l6 6-6 6" />
                </svg>
            </button>
        </nav>
    )
}
