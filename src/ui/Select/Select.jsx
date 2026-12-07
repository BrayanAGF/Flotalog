import styles from "./Select.module.css"

export function Select({ id, label, placeholder, options, error, ...selectProps }) {
    const errorId = `${id}-error`

    return (
        <div className={styles.wrapper}>
            <label htmlFor={id} className={styles.label}>{label}</label>
            <div className={styles.control}>
                <select
                    id={id}
                    className={styles.field}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? errorId : undefined}
                    {...selectProps}
                >
                    {placeholder && <option value="">{placeholder}</option>}
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                </select>
                <svg className={styles.chevron} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1E2226" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 9l6 6 6-6" />
                </svg>
            </div>
            {error && <span id={errorId} className={styles.error}>{error}</span>}
        </div>
    )
}
