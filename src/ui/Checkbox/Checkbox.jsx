import styles from "./Checkbox.module.css"

export function Checkbox({ id, label, ...inputProps }) {
    return (
        <div className={styles.wrapper}>
            <input id={id} type="checkbox" className={styles.box} {...inputProps} />
            <label htmlFor={id} className={styles.label}>{label}</label>
        </div>
    )
}
