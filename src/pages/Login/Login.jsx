import { Navigate } from "react-router"
import { useAuthStore } from "../../stores"
import { PantallaCarga } from "../../ui"
import { LoginForm } from "./LoginForm"
import styles from "./Login.module.css"

export function Login() {
    const verificando = useAuthStore((state) => state.verificando)
    const usuario = useAuthStore((state) => state.usuario)

    if (verificando) {
        return <PantallaCarga />
    }

    if (usuario) {
        return <Navigate to="/monitor" replace />
    }

    return (
        <div className={styles.page}>
            <main className={`${styles.panel} ${styles.animPanel}`}>
                <header className={`${styles.header} ${styles.animFade} ${styles.d2}`}>
                    <span className={styles.logo}>flotalog</span>
                    <span className={styles.tagline}>bitácora · viajes de flotilla</span>
                </header>

                <div className={styles.row}>
                    <div className={`${styles.aside} ${styles.kicker} ${styles.animFade} ${styles.d3}`}>Acceso</div>
                    <h1 className={`${styles.main} ${styles.headline}`}>
                        <span className={styles.desktopOnly}>
                            <span className={`${styles.headlineLine} ${styles.animRise} ${styles.d3}`}>Cada viaje,</span>
                            <span className={`${styles.headlineLine} ${styles.animRise} ${styles.d4}`}>
                                cada unidad, registrados
                                <span className={`${styles.accent} ${styles.animPop} ${styles.d8}`}>.</span>
                            </span>
                        </span>
                        <span className={`${styles.mobileOnly} ${styles.headlineLine} ${styles.animRise} ${styles.d4}`}>
                            Cada viaje, registrado
                            <span className={`${styles.accent} ${styles.animPop} ${styles.d8}`}>.</span>
                        </span>
                    </h1>
                </div>

                <div className={`${styles.row} ${styles.rowLines}`} aria-hidden="true">
                    <div className={`${styles.desktopOnly} ${styles.aside} ${styles.divider} ${styles.animDraw} ${styles.d5}`} />
                    <div className={`${styles.main} ${styles.divider} ${styles.animDraw} ${styles.d6}`} />
                </div>

                <div className={`${styles.row} ${styles.rowForm}`}>
                    <div className={`${styles.desktopOnly} ${styles.aside} ${styles.intro} ${styles.animFade} ${styles.d6}`}>
                        <span className={styles.introTitle}>Iniciar sesión</span>
                        <span>Ingresa para registrar salidas, llegadas, kilometraje y combustible.</span>
                    </div>
                    <LoginForm />
                </div>

                <span className={`${styles.mobileOnly} ${styles.noteMobile} ${styles.animFade} ${styles.d9}`}>
                    ¿Sin cuenta? Solicita acceso a tu administrador<span className={styles.accent}>.</span>
                </span>
            </main>
        </div>
    )
}
