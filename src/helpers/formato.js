const formatoMoneda = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN"
})

export function formatearMoneda(numero) {
    return formatoMoneda.format(numero)
}

// Separa la cadena ISO en partes para no convertir la zona horaria
export function formatearFecha(iso) {
    const [anio, mes, dia] = iso.slice(0, 10).split("-")
    return `${dia}/${mes}/${anio}`
}
