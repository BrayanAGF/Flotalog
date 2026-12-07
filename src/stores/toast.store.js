import { create } from "zustand"

export const useToastStore = create((set) => ({
    toast: null,
    // Un solo aviso a la vez: uno nuevo reemplaza al actual y reinicia su temporizador (id nuevo)
    mostrarToast: (mensaje) => set({ toast: { id: Date.now(), mensaje } }),
    ocultarToast: () => set({ toast: null })
}))
