import { createBrowserRouter, Navigate } from "react-router"
import { Login, Monitor } from "./pages"
import { AppLayout, ProtectedRoute } from "./ui"

export const router = createBrowserRouter([
    { path: "/", element: <Navigate to="/monitor" replace /> },
    { path: "/login", element: <Login /> },
    {
        element: <ProtectedRoute />,
        children: [
            {
                element: <AppLayout />,
                children: [
                    { path: "/monitor", element: <Monitor /> }
                ]
            }
        ]
    },
    { path: "*", element: <Navigate to="/monitor" replace /> }
])
