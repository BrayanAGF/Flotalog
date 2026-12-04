import { useState } from "react"
import { Input } from "../Input/Input"

export function PasswordInput(props) {
    const [visible, setVisible] = useState(false)

    return (
        <Input
            {...props}
            type={visible ? "text" : "password"}
            action={{
                text: visible ? "Ocultar" : "Mostrar",
                ariaLabel: visible ? "Ocultar contraseña" : "Mostrar contraseña",
                onClick: () => setVisible(!visible)
            }}
        />
    )
}
