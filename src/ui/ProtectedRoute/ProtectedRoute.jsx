import { Navigate, Outlet } from "react-router"
import { useAuthStore } from "../../stores"
import { PantallaCarga } from "../PantallaCarga/PantallaCarga"

export function ProtectedRoute() {
    const verificando = useAuthStore((state) => state.verificando)
    const usuario = useAuthStore((state) => state.usuario)

    if (verificando) {
        return <PantallaCarga />
    }

    if (!usuario) {
        return <Navigate to="/login" replace />
    }

    return <Outlet />
}
