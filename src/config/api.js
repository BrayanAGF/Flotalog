import axios from "axios"

// La sesión viaja en la cookie httpOnly del backend; en desarrollo, /api pasa por el proxy de Vite
export const api = axios.create({
    baseURL: "/api"
})
