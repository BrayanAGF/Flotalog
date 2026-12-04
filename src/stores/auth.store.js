import { create } from "zustand"

export const useAuthStore = create((set) => ({
    token: null,
    usuario: null,
    setSesion: ({ token, usuario }) => set({ token, usuario })
}))
