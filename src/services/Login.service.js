import { api } from "../config/api"

export async function iniciarSesion({ correo, password }) {
    const response = await api.post("/auth/login", { correo, password })
    return response.data.usuario
}

export async function obtenerSesion() {
    const response = await api.get("/auth/me")
    return response.data.usuario
}
