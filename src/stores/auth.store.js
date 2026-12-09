import { create } from "zustand"
import { obtenerSesion } from "../services"

export const useAuthStore = create((set) => ({
    usuario: null,
    // true hasta que termina la primera consulta de /auth/me
    verificando: true,
    // true cuando un 401 a media sesión limpió la sesión
    sesionExpirada: false,
    setUsuario: (usuario) => set({ usuario, sesionExpirada: false }),
    verificarSesion: async () => {
        try {
            const usuario = await obtenerSesion()
            set({ usuario, verificando: false })
        } catch {
            // Sin cookie, cookie vencida o backend caído: se entra por /login
            set({ usuario: null, verificando: false })
        }
    },
    expirarSesion: () => set({ usuario: null, sesionExpirada: true })
}))
