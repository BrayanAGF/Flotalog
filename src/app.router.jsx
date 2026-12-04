import { createBrowserRouter, Navigate } from "react-router"
import { Inicio, Login } from "./pages"

export const router = createBrowserRouter([
    { path: "/", element: <Navigate to="/inicio" replace /> },
    { path: "/login", element: <Login /> },
    { path: "/inicio", element: <Inicio /> },
    { path: "*", element: <Navigate to="/inicio" replace /> }
])
