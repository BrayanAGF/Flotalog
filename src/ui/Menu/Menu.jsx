import { useEffect, useId, useRef, useState } from "react"
import { Link } from "react-router"
import styles from "./Menu.module.css"

export function Menu({ label, items }) {
    const menuId = useId()
    const botonRef = useRef(null)
    const listaRef = useRef(null)
    const [abierto, setAbierto] = useState(false)

    // Con el menú abierto, el scroll (de la ventana o de la tabla) y el redimensionado lo cierran
    useEffect(() => {
        if (!abierto) return

        const cerrar = () => listaRef.current?.hidePopover()
        window.addEventListener("scroll", cerrar, true)
        window.addEventListener("resize", cerrar)

        return () => {
            window.removeEventListener("scroll", cerrar, true)
            window.removeEventListener("resize", cerrar)
        }
    }, [abierto])

    const opciones = () => [...listaRef.current.querySelectorAll('[role="menuitem"]')]

    // Se coloca bajo el botón, alineado a su borde derecho, justo antes de mostrarse
    const handleBeforeToggle = (event) => {
        if (event.newState !== "open") return

        const rect = botonRef.current.getBoundingClientRect()
        listaRef.current.style.top = `${rect.bottom}px`
        listaRef.current.style.right = `${document.documentElement.clientWidth - rect.right}px`
    }

    const handleToggle = (event) => {
        const estaAbierto = event.newState === "open"
        setAbierto(estaAbierto)
        if (estaAbierto) opciones()[0]?.focus()
    }

    const handleBotonKeyDown = (event) => {
        if (event.key === "ArrowDown" && !abierto) {
            event.preventDefault()
            listaRef.current.showPopover()
        }
    }

    const handleListaKeyDown = (event) => {
        const lista = opciones()
        const actual = lista.indexOf(document.activeElement)
        const enfocar = (indice) => lista[(indice + lista.length) % lista.length].focus()

        switch (event.key) {
            case "ArrowDown":
                event.preventDefault()
                enfocar(actual + 1)
                break
            case "ArrowUp":
                event.preventDefault()
                enfocar(actual - 1)
                break
            case "Home":
                event.preventDefault()
                enfocar(0)
                break
            case "End":
                event.preventDefault()
                enfocar(lista.length - 1)
                break
            case "Escape":
                event.preventDefault()
                listaRef.current.hidePopover()
                botonRef.current.focus()
                break
            case "Tab":
                // Se cierra y el foco vuelve al botón, así Tab sigue desde ahí en el orden normal
                listaRef.current.hidePopover()
                botonRef.current.focus()
                break
        }
    }

    return (
        <>
            <button
                ref={botonRef}
                type="button"
                className={styles.trigger}
                aria-label={label}
                aria-haspopup="menu"
                aria-expanded={abierto}
                aria-controls={menuId}
                popoverTarget={menuId}
                onKeyDown={handleBotonKeyDown}
            >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <circle cx="12" cy="5" r="1.7" />
                    <circle cx="12" cy="12" r="1.7" />
                    <circle cx="12" cy="19" r="1.7" />
                </svg>
            </button>

            <div
                ref={listaRef}
                id={menuId}
                popover="auto"
                role="menu"
                aria-label={label}
                className={styles.list}
                onBeforeToggle={handleBeforeToggle}
                onToggle={handleToggle}
                onKeyDown={handleListaKeyDown}
            >
                {items.map((item) => (
                    <Link
                        key={item.to}
                        to={item.to}
                        role="menuitem"
                        tabIndex={-1}
                        className={styles.item}
                        onClick={() => listaRef.current.hidePopover()}
                    >
                        {item.label}
                    </Link>
                ))}
            </div>
        </>
    )
}
