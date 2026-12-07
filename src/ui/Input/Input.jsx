import styles from "./Input.module.css"

export function Input({ id, label, error, action, icon, ...inputProps }) {
    const errorId = `${id}-error`
    const fieldClassName = [
        styles.field,
        action && styles.fieldWithAction,
        icon && styles.fieldWithIcon
    ].filter(Boolean).join(" ")

    return (
        <div className={styles.wrapper}>
            <label htmlFor={id} className={styles.label}>{label}</label>
            <div className={styles.control}>
                {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
                <input
                    id={id}
                    className={fieldClassName}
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
