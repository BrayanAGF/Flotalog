import { api } from "../config/api"

// El Monitor pagina y filtra en el cliente: pide el máximo que admite el backend
const LIMITE_VIAJES = 100

export async function listarViajes() {
    const response = await api.get("/viajes", { params: { limit: LIMITE_VIAJES } })
    return response.data.viajes
}

export async function crearViaje(datos) {
    const response = await api.post("/viajes", datos)
    return response.data.viaje
}

export async function listarChoferes() {
    const response = await api.get("/choferes")
    return response.data.choferes
}

// En params para que Axios codifique la tilde
export async function listarTractocamiones() {
    const response = await api.get("/vehiculos", { params: { tipo: "Tractocamión" } })
    return response.data.vehiculos
}
