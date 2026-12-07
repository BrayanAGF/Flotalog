import { createBrowserRouter, Navigate } from "react-router"
import { Login, Monitor } from "./pages"
import { ProtectedRoute } from "./ui"

export const router = createBrowserRouter([
    { path: "/", element: <Navigate to="/monitor" replace /> },
    { path: "/login", element: <Login /> },
    {
        element: <ProtectedRoute />,
        children: [
            { path: "/monitor", element: <Monitor /> }
        ]
    },
    { path: "*", element: <Navigate to="/monitor" replace /> }
])
