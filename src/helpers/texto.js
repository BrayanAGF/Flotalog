export function obtenerIniciales(nombre) {
    const palabras = (nombre ?? "").trim().split(/\s+/).filter(Boolean)
    if (palabras.length === 0) return "?"
    return palabras
        .slice(0, 2)
        .map((palabra) => palabra[0].toUpperCase())
        .join("")
}

export function normalizarTexto(texto) {
    return (texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
}
