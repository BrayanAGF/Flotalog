import styles from "./SegmentedControl.module.css"

export function SegmentedControl({ name, legend, value, onChange, options }) {
    return (
        <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>{legend}</legend>
            <div className={styles.group}>
                {options.map((option) => (
                    <label key={option.value} className={styles.option}>
                        <input
                            type="radio"
                            className={styles.radio}
                            name={name}
                            value={option.value}
                            checked={value === option.value}
                            onChange={onChange}
                        />
                        {option.icon && <span className={styles.icon} aria-hidden="true">{option.icon}</span>}
                        {option.label}
                    </label>
                ))}
            </div>
        </fieldset>
    )
}
