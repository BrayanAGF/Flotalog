// Catálogo fijo de conceptos de gasto. Se elimina cuando exista un catálogo real en el backend
export const conceptosGasto = [
    { nombre: "Diésel", color: "#1E2226" },
    { nombre: "Casetas", color: "#00798A" },
    { nombre: "Viáticos", color: "#B4530A" },
    { nombre: "Maniobras", color: "#7C8AA0" },
    { nombre: "Reparaciones", color: "#5B3F8C" },
    { nombre: "Pensión", color: "#A3A9AE" },
    { nombre: "Otro", color: "#C9CDD1" }
]

export const colorPorConcepto = Object.fromEntries(conceptosGasto.map((concepto) => [concepto.nombre, concepto.color]))
