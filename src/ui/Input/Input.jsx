import styles from "./Input.module.css"

export function Input({ id, label, error, action, ...inputProps }) {
    const errorId = `${id}-error`

    return (
        <div className={styles.wrapper}>
            <label htmlFor={id} className={styles.label}>{label}</label>
            <div className={styles.control}>
                <input
                    id={id}
                    className={`${styles.field} ${action ? styles.fieldWithAction : ""}`}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? errorId : undefined}
                    {...inputProps}
                />
                {action && (
                    <button
                        type="button"
                        className={styles.action}
                        onClick={action.onClick}
                        aria-label={action.ariaLabel}
                    >
                        {action.text}
                    </button>
                )}
            </div>
            {error && <span id={errorId} className={styles.error}>{error}</span>}
        </div>
    )
}
