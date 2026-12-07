import { useEffect, useRef, useState } from "react"
import { NavLink, Outlet } from "react-router"
import { obtenerIniciales } from "../../helpers"
import { useAuthStore } from "../../stores"
import { Toast } from "../Toast/Toast"
import styles from "./AppLayout.module.css"

export function AppLayout() {
    const usuario = useAuthStore((state) => state.usuario)
    const [menuAbierto, setMenuAbierto] = useState(false)
    const botonMenuRef = useRef(null)

    useEffect(() => {
        if (!menuAbierto) return

        function cerrarConEscape(event) {
            if (event.key === "Escape") {
                setMenuAbierto(false)
                botonMenuRef.current?.focus()
            }
        }

        document.addEventListener("keydown", cerrarConEscape)
        return () => document.removeEventListener("keydown", cerrarConEscape)
    }, [menuAbierto])

    return (
        <div className={styles.page}>
            <div className={`${styles.panel} ${styles.animPanel}`}>
                <header className={`${styles.header} ${styles.animFade} ${styles.d2}`}>
                    <div className={styles.brand}>
                        <span className={styles.logo}>flotalog</span>
                        <span className={styles.tagline}>bitácora · viajes de flotilla</span>
                    </div>

                    <button
                        ref={botonMenuRef}
                        type="button"
                        className={styles.menuButton}
                        aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
                        aria-expanded={menuAbierto}
                        aria-controls="menu-principal"
                        onClick={() => setMenuAbierto(!menuAbierto)}
                    >
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1E2226" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                            <path d="M4 8h16M4 16h16" />
                        </svg>
                    </button>

                    <nav
                        id="menu-principal"
                        aria-label="Principal"
                        className={`${styles.nav} ${menuAbierto ? styles.navOpen : ""}`}
                    >
                        <NavLink to="/monitor" className={styles.navLink} onClick={() => setMenuAbierto(false)}>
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

            <Toast />
        </div>
    )
}
