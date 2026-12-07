import { formatearFecha } from "../../helpers"
import styles from "./EstadoViaje.module.css"

// Chips de estado y tipo de pago de un viaje: los usan Monitor y el detalle de viaje

function Chip({ variante, className, children }) {
    return (
        <span className={`${styles.chip} ${styles[variante]} ${className ?? ""}`}>
            <i aria-hidden="true" />
            {children}
        </span>
    )
}

export function ChipTimbrado({ timbrado, className }) {
    return timbrado === "no_aplica"
        ? <Chip variante="chipNoAplica" className={className}>No aplica</Chip>
        : <Chip variante="chipPendiente" className={className}>Pendiente</Chip>
}

export function ChipFechaPago({ fechaPago, className }) {
    return fechaPago
        ? <Chip variante="chipOk" className={className}>{formatearFecha(fechaPago)}</Chip>
        : <Chip variante="chipPendiente" className={className}>Pendiente</Chip>
}

export function ChipPagado({ pagado, textoPendiente = "Pendiente", className }) {
    return pagado
        ? <Chip variante="chipOk" className={className}>Pagado</Chip>
        : <Chip variante="chipPendiente" className={className}>{textoPendiente}</Chip>
}

// Ícono y texto; quien lo usa pone el contenedor con flex y separación
export function TipoPago({ tipoPago, size = 16 }) {
    const efectivo = tipoPago === "efectivo"

    return (
        <>
            <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#1E2226" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {efectivo
                    ? <><rect x="3" y="6" width="18" height="12" /><circle cx="12" cy="12" r="2.5" /></>
                    : <path d="M4 8h14l-4-4M20 16H6l4 4" />}
            </svg>
            {efectivo ? "Efectivo" : "Transferencia"}
        </>
    )
}
