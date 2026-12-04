import { useFormik } from "formik"
import * as Yup from "yup"
import { Button, Input, PasswordInput } from "../../ui"
import styles from "./Login.module.css"

const validationSchema = Yup.object({
    Correo: Yup.string()
        .required("El correo es requerido")
        .email("Ingresa un correo electrónico válido")
        .max(150, "El correo no puede tener más de 150 caracteres"),
    Password: Yup.string()
        .required("La contraseña es requerida")
        .min(8, "La contraseña debe tener al menos 8 caracteres")
        .max(150, "La contraseña no puede tener más de 150 caracteres")
})

export function LoginForm() {
    const enviarLogin = async () => {
        // El envío al backend se conecta en el Paso 6
    }

    const formik = useFormik({
        validateOnBlur: false,
        validateOnChange: false,
        initialValues: {
            Correo: "",
            Password: ""
        },
        validationSchema,
        onSubmit: enviarLogin
    })

    return (
        <form className={`${styles.main} ${styles.form}`} onSubmit={formik.handleSubmit} noValidate>
            <div className={`${styles.fields} ${styles.animRise} ${styles.d6}`}>
                <Input
                    id="correo"
                    name="Correo"
                    type="email"
                    label="Correo electrónico"
                    autoComplete="username"
                    placeholder="nombre@empresa.com"
                    value={formik.values.Correo}
                    onChange={formik.handleChange}
                    error={formik.errors.Correo}
                />
                <PasswordInput
                    id="password"
                    name="Password"
                    label="Contraseña"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={formik.values.Password}
                    onChange={formik.handleChange}
                    error={formik.errors.Password}
                />
            </div>

            <div className={`${styles.actions} ${styles.animRise} ${styles.d8}`}>
                <Button type="submit">
                    Entrar
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 12h16M14 6l6 6-6 6" />
                    </svg>
                </Button>
                <span className={styles.note}>
                    ¿Sin cuenta? Solicita acceso a tu administrador<span className={styles.accent}>.</span>
                </span>
            </div>
        </form>
    )
}
