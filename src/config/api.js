import axios from "axios"
import { useAuthStore } from "../stores"

// La sesión viaja en la cookie httpOnly del backend; en desarrollo, /api pasa por el proxy de Vite
export const api = axios.create({
    baseURL: "/api"
})

// En estas rutas un 401 no es una expiración: credenciales inválidas o sin sesión al arrancar
const RUTAS_SIN_401_GLOBAL = ["/auth/login", "/auth/me"]

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 && !RUTAS_SIN_401_GLOBAL.includes(error.config?.url)) {
            // Solo limpia la sesión: ProtectedRoute redirige a /login al ver usuario en null
            useAuthStore.getState().expirarSesion()
        }
        return Promise.reject(error)
    }
)
