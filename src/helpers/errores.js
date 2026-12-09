const MENSAJE_SESION_EXPIRADA = "Tu sesión expiró. Inicia sesión de nuevo."
const MENSAJE_CONEXION = "No se pudo conectar con el servidor. Intenta de nuevo."

const MENSAJES_POR_CODIGO = {
    credenciales_invalidas: "Correo o contraseña incorrectos",
    correo_no_confirmado: "Tu correo aún no está confirmado",
    sin_perfil: "Tu cuenta no tiene un perfil asignado. Contacta a tu administrador.",
    sin_sesion: MENSAJE_SESION_EXPIRADA,
    sesion_expirada: MENSAJE_SESION_EXPIRADA
}

// Traduce un error de Axios a un texto en español para mostrar al usuario
export function obtenerMensajeError(error) {
    const respuesta = error?.response
    const mensaje = MENSAJES_POR_CODIGO[respuesta?.data?.codigo]
    if (mensaje) return mensaje
    // Los 400 del backend ya vienen en español
    if (respuesta?.status === 400 && respuesta.data?.message) return respuesta.data.message
    return MENSAJE_CONEXION
}
