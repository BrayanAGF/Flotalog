import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { RouterProvider } from "react-router"
import { router } from "./app.router"
import { useAuthStore } from "./stores"
import "./index.css"

// Una sola vez al cargar, fuera de React: StrictMode duplicaría un efecto
useAuthStore.getState().verificarSesion()

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <RouterProvider router={router} />
    </StrictMode>
)
