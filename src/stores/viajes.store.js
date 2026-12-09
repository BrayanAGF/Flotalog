import { create } from "zustand"

// Viajes con la forma de ViajeEntity del backend; los carga Monitor al montarse
export const useViajesStore = create((set) => ({
    viajes: [],
    establecerViajes: (viajes) => set({ viajes }),
    agregarViaje: (viaje) => set((state) => ({ viajes: [viaje, ...state.viajes] }))
}))
