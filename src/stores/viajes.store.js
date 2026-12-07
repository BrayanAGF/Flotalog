import { create } from "zustand"
// Excepción temporal: los datos de ejemplo viven en Monitor hasta que exista el servicio de viajes
import { viajes as viajesIniciales } from "../pages/Monitor/viajes.data"

export const useViajesStore = create((set) => ({
    viajes: viajesIniciales,
    agregarViaje: (viaje) => set((state) => ({ viajes: [viaje, ...state.viajes] }))
}))
