import { useAuthStore } from "../../stores"

export function Inicio() {
    const usuario = useAuthStore((state) => state.usuario)

    return (
        <main>
            <h1>Hola, {usuario?.nombre}</h1>
        </main>
    )
}
