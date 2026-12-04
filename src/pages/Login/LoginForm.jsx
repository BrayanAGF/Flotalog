import { Button, Input, PasswordInput } from "../../ui"
import styles from "./Login.module.css"

export function LoginForm() {
    return (
        <form className={`${styles.main} ${styles.form}`} onSubmit={(event) => event.preventDefault()} noValidate>
            <div className={`${styles.fields} ${styles.animRise} ${styles.d6}`}>
                <Input
                    id="correo"
                    name="Correo"
                    type="email"
                    label="Correo electrónico"
                    autoComplete="username"
                    placeholder="nombre@empresa.com"
                />
                <PasswordInput
                    id="password"
                    name="Password"
                    label="Contraseña"
                    autoComplete="current-password"
                    placeholder="••••••••"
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
