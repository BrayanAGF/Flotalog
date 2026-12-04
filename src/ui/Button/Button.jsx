import styles from "./Button.module.css"

export function Button({ loading = false, disabled, type = "button", className, children, ...buttonProps }) {
    return (
        <button
            type={type}
            className={className ? `${styles.button} ${className}` : styles.button}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            {...buttonProps}
        >
            {children}
        </button>
    )
}
