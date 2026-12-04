import { createBrowserRouter, Navigate } from "react-router"
import { Inicio, Login } from "./pages"
import { ProtectedRoute } from "./ui"

export const router = createBrowserRouter([
    { path: "/", element: <Navigate to="/inicio" replace /> },
    { path: "/login", element: <Login /> },
    {
        element: <ProtectedRoute />,
        children: [
            { path: "/inicio", element: <Inicio /> }
        ]
    },
    { path: "*", element: <Navigate to="/inicio" replace /> }
])
