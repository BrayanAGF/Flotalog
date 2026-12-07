const TASA_IVA = 0.16

// Redondea a 2 decimales para evitar residuos de punto flotante
export function calcularIva(importe) {
    return Math.round(importe * TASA_IVA * 100) / 100
}
