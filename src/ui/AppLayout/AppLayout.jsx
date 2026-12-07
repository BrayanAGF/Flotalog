import { NavLink, Outlet } from "react-router"
import { obtenerIniciales } from "../../helpers"
import { useAuthStore } from "../../stores"
import styles from "./AppLayout.module.css"

export function AppLayout() {
    const usuario = useAuthStore((state) => state.usuario)

    return (
        <div className={styles.page}>
            <div className={`${styles.panel} ${styles.animPanel}`}>
                <header className={`${styles.header} ${styles.animFade} ${styles.d2}`}>
                    <div className={styles.brand}>
                        <span className={styles.logo}>flotalog</span>
                        <span className={styles.tagline}>bitácora · viajes de flotilla</span>
                    </div>

                    <nav aria-label="Principal" className={styles.nav}>
                        <NavLink to="/monitor" className={styles.navLink}>
                            <span className={styles.navDot} aria-hidden="true" />
                            Monitor
                        </NavLink>
                        <span className={styles.navItem}>Camiones</span>
                        <span className={styles.navItem}>Choferes</span>
                        <span className={styles.navItem}>Clientes</span>
                        <span className={styles.navAccount}>
                            <span className={styles.avatar} aria-hidden="true">
                                {obtenerIniciales(usuario?.nombre)}
                            </span>
                            Cuenta
                        </span>
                    </nav>
                </header>

                <main className={styles.content}>
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
