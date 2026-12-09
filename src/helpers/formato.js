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

// Arma la fecha con los valores locales; toISOString() usa UTC y por la noche da el día siguiente
export function obtenerFechaHoy() {
    const hoy = new Date()
    const mes = String(hoy.getMonth() + 1).padStart(2, "0")
    const dia = String(hoy.getDate()).padStart(2, "0")
    return `${hoy.getFullYear()}-${mes}-${dia}`
}

const formatoPorcentaje = new Intl.NumberFormat("es-MX", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
})

// Recibe una fracción (0.8222) y devuelve el porcentaje con 1 decimal ("82.2%")
export function formatearPorcentaje(fraccion) {
    return `${formatoPorcentaje.format(fraccion * 100)}%`
}

// Separadores de es-MX con decimales fijos: (2.5333, 2) → "2.53"
export function formatearNumero(numero, decimales = 0) {
    return numero.toLocaleString("es-MX", {
        minimumFractionDigits: decimales,
        maximumFractionDigits: decimales
    })
}

// { marca, modelo, placa } → "International Prostar · JN12345"; sin vehículo → "—"
export function formatearVehiculo(vehiculo) {
    if (!vehiculo) return "—"
    return `${vehiculo.marca} ${vehiculo.modelo} · ${vehiculo.placa}`
}
