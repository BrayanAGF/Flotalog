import { useFormik } from "formik"
import * as Yup from "yup"
import { Button, Input } from "../../ui"
import styles from "./Monitor.module.css"

const validationSchema = Yup.object({
    Destino: Yup.string().max(100, "El destino no puede tener más de 100 caracteres")
})

export function Monitor() {
    const formik = useFormik({
        validateOnBlur: false,
        validateOnChange: true,
        initialValues: {
            Destino: ""
        },
        validationSchema,
        onSubmit: () => {}
    })

    return (
        <div className={styles.page}>
            <div className={styles.titleRow}>
                <div className={styles.titleGroup}>
                    <span className={`${styles.aside} ${styles.kicker} ${styles.animFade} ${styles.d3}`}>Operación</span>
                    <h1 className={styles.headline}>
                        <span className={`${styles.headlineText} ${styles.animRise} ${styles.d3}`}>Monitor</span>
                        <span className={`${styles.accent} ${styles.animPop} ${styles.d7}`}>.</span>
                    </h1>
                </div>
                <Button disabled className={`${styles.newButton} ${styles.animRise} ${styles.d4}`}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                    </svg>
                    <span className={styles.newButtonText}>Nuevo viaje</span>
                </Button>
            </div>

            <div className={`${styles.desktopOnly} ${styles.row} ${styles.dividers}`} aria-hidden="true">
                <div className={`${styles.aside} ${styles.divider} ${styles.animDraw} ${styles.d5}`} />
                <div className={`${styles.main} ${styles.divider} ${styles.animDraw} ${styles.d6}`} />
            </div>

            <div className={styles.row}>
                <div className={`${styles.desktopOnly} ${styles.aside} ${styles.intro} ${styles.animFade} ${styles.d6}`}>
                    <span className={styles.introTitle}>Filtrar</span>
                    <span>Busca un viaje por su ciudad de destino.</span>
                </div>
                <form
                    className={`${styles.main} ${styles.search} ${styles.animRise} ${styles.d6}`}
                    onSubmit={formik.handleSubmit}
                    role="search"
                    noValidate
                >
                    <Input
                        id="destino"
                        name="Destino"
                        type="search"
                        label="Destino"
                        placeholder="Buscar por destino"
                        autoComplete="off"
                        value={formik.values.Destino}
                        onChange={formik.handleChange}
                        error={formik.errors.Destino}
                        icon={
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4F555B" strokeWidth="1.8" strokeLinecap="round">
                                <circle cx="11" cy="11" r="7" />
                                <path d="M20 20l-3.5-3.5" />
                            </svg>
                        }
                    />
                </form>
            </div>
        </div>
    )
}
