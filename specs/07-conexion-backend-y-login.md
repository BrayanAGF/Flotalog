# SPEC 07 — Conexión con el backend y login real

> **Estado:** Implementado
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-09
> **Objetivo:** Conectar el frontend con `flotalogBackend` mediante un proxy de Vite y la instancia Axios de `src/config/api.js`, reemplazar el login simulado por `POST /api/auth/login` con sesión en cookie httpOnly y restaurar la sesión al recargar con `GET /api/auth/me`.

---

## Por qué existe esta spec

SPEC 01 dejó el login con una sesión simulada (`token-de-prueba`) y un interceptor `Authorization: Bearer <token>`. Ese contrato era un supuesto.

El backend real (`C:\Users\bgodinez\Claude Code\Flota\flotalogBackend`, su SPEC 01 `01-base-y-autenticacion.md`) funciona distinto:

- El login responde `{ usuario }` y emite la cookie httpOnly `flotalog_session` (8 h, `SameSite=Strict`). No devuelve un token al JavaScript.
- No tiene CORS. Asume que el frontend está en el mismo origen; en desarrollo, mediante un proxy de Vite.
- Los errores tienen la forma `{ message, codigo }`.

Por eso desaparece `token` del store. `ProtectedRoute` y `Login` pasan a decidir por `usuario`. Como la cookie sobrevive a la recarga y el store no, la app consulta `GET /api/auth/me` al arrancar.

La SPEC 07 anterior (`07-sesion-con-supabase.md`, login directo contra Supabase desde el navegador) se descartó antes de implementarse. Esta la reemplaza.

El usuario autorizó modificar `src/ui/ProtectedRoute` y crear `src/ui/PantallaCarga`.

---

## Alcance

**Entra:**

- Proxy de Vite: `/api` → `http://localhost:3000`.
- `src/config/api.js`:
  - `baseURL: "/api"`.
  - Sin el interceptor `Authorization: Bearer`; la cookie viaja sola.
  - Interceptor de respuesta para el 401 global.
- Eliminar `VITE_API_URL`, `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` de `.env.local`, y actualizar `CLAUDE.md`.
- Servicio de login real (`POST /auth/login`) y servicio nuevo `obtenerSesion` (`GET /auth/me`).
- Store de sesión sin `token`: `usuario`, `verificando`, `sesionExpirada`.
- Verificación de la sesión una sola vez al cargar la app.
- Componente nuevo `PantallaCarga` en `src/ui`: solo un loader animado con el acento `#00798A`, sin texto visible.
- `ProtectedRoute` y `Login` muestran `PantallaCarga` mientras se verifica la sesión.
- 401 global: un 401 en cualquier petición distinta de `/auth/login` y `/auth/me` limpia la sesión. `ProtectedRoute` lleva a `/login`, donde se muestra "Tu sesión expiró. Inicia sesión de nuevo.".
- Helper `obtenerMensajeError(error)` que traduce un error de Axios a un texto en español.
- El formulario de login quita el mínimo de 8 caracteres en la contraseña.

**Fuera de alcance (para specs futuras):**

- Cerrar sesión (`POST /api/auth/logout`) y botón "Salir" en `AppLayout`.
- Volver a la ruta pedida después del login (siempre se va a `/monitor`).
- Uso de `permisos` para mostrar u ocultar rutas u opciones.
- Despliegue a producción: servir la SPA desde el backend, dominio, CORS y destino del proxy configurable.
- Conectar viajes, gastos o rendimiento con el backend (siguen con datos locales).
- Reintentos automáticos, cancelación de peticiones y timeouts personalizados.
- Aviso de cierre de sesión entre pestañas.
- Registro, recuperación y cambio de contraseña.

---

## Modelo de datos

### Contrato del backend (confirmado, SPEC 01 del backend)

```js
// POST /api/auth/login   body { correo, password }
// 200 → { usuario: { id: "6f1c…", id_empresa: 1, nombre: "Ana López", permisos: "Administrador" } }
//       + Set-Cookie: flotalog_session=…; HttpOnly; SameSite=Strict
// 400 → { message }                                    (DTO inválido)
// 401 → { message, codigo: "credenciales_invalidas" }
// 403 → { message, codigo: "correo_no_confirmado" }
// 403 → { message, codigo: "sin_perfil" }
// 502 → { message }                                    (Supabase Auth no responde)

// GET /api/auth/me
// 200 → { usuario }
// 401 → { message, codigo: "sin_sesion" | "sesion_expirada" | "sin_perfil" }
```

`usuario` ya no trae `correo`. `AppLayout` solo usa `usuario.nombre`, que sí viene.

### Store de sesión (`src/stores/auth.store.js`)

```js
useAuthStore = {
  usuario: null,          // { id, id_empresa, nombre, permisos } | null
  verificando: true,      // true hasta que termina la primera llamada a /auth/me
  sesionExpirada: false,  // true cuando el 401 global limpió la sesión
  setUsuario: (usuario) => void,   // guarda el usuario y pone sesionExpirada en false
  verificarSesion: () => Promise<void>,
  expirarSesion: () => void        // usuario null, sesionExpirada true
}
```

`verificarSesion` llama a `obtenerSesion()`. Si responde 200, guarda `usuario`. Ante cualquier error (401, red o 5xx), deja `usuario` en `null`. En ambos casos termina con `verificando: false`. No marca `sesionExpirada`: no tener sesión al abrir la app no es una expiración.

Se elimina `token` y `setSesion`.

### Servicios (`src/services/Login.service.js`)

```js
iniciarSesion({ correo, password }) // POST /auth/login → devuelve response.data.usuario
obtenerSesion()                     // GET /auth/me     → devuelve response.data.usuario
```

### Helper `obtenerMensajeError(error)` (`src/helpers/errores.js`)

Recibe el error de Axios y devuelve un texto:

| Caso | Mensaje |
| --- | --- |
| `codigo: "credenciales_invalidas"` | "Correo o contraseña incorrectos" |
| `codigo: "correo_no_confirmado"` | "Tu correo aún no está confirmado" |
| `codigo: "sin_perfil"` | "Tu cuenta no tiene un perfil asignado. Contacta a tu administrador." |
| `codigo: "sin_sesion"` o `"sesion_expirada"` | "Tu sesión expiró. Inicia sesión de nuevo." |
| Respuesta 400 con `message` | El `message` del backend (ya está en español) |
| Sin respuesta (red, backend apagado), 5xx o cualquier otro caso | "No se pudo conectar con el servidor. Intenta de nuevo." |

### Formulario de login (cambio en Yup)

| Campo | Reglas | Mensajes |
| --- | --- | --- |
| `Password` | requerido, máx. 150 | "La contraseña es requerida" · "La contraseña no puede tener más de 150 caracteres" |

`Correo` no cambia.

### Configuración

```js
// vite.config.js
server: {
  proxy: {
    "/api": { target: "http://localhost:3000", changeOrigin: true }
  }
}
```

`.env.local` queda sin `VITE_API_URL`, `VITE_SUPABASE_URL` ni `VITE_SUPABASE_ANON_KEY`. Si no le queda ninguna variable, se elimina el archivo.

---

## Archivos

Nuevos:

```text
src/helpers/errores.js
src/ui/PantallaCarga/PantallaCarga.jsx
src/ui/PantallaCarga/PantallaCarga.module.css
```

Modificados:

```text
vite.config.js
.env.local (o eliminado)
CLAUDE.md
src/config/api.js
src/services/Login.service.js
src/services/index.js
src/stores/auth.store.js
src/helpers/index.js
src/ui/index.js
src/ui/ProtectedRoute/ProtectedRoute.jsx
src/pages/Login/Login.jsx
src/pages/Login/LoginForm.jsx
src/main.jsx
```

---

## Plan de implementación

1. **Proxy y variables.**
   - Agregar el proxy `/api` → `http://localhost:3000` en `vite.config.js`.
   - Quitar las tres variables de `.env.local` (eliminar el archivo si queda vacío).
   - En `CLAUDE.md`, reemplazar la línea de `VITE_API_URL` por: "Backend: Axios usa `baseURL: "/api"`; en desarrollo, el proxy de `vite.config.js` lo redirige a `http://localhost:3000` (`flotalogBackend`)".
   - Prueba: con el backend corriendo, abrir `http://localhost:5173/api/auth/me` en el navegador responde 401 `{ codigo: "sin_sesion" }`.
2. **Helper de errores.**
   - Crear `src/helpers/errores.js` con `obtenerMensajeError` según la tabla del modelo de datos y exportarlo desde `src/helpers/index.js`.
3. **Cliente HTTP y servicios.**
   - `src/config/api.js`: `baseURL: "/api"` y sin el interceptor de request.
   - `Login.service.js`: `iniciarSesion` devuelve `response.data.usuario`; agregar `obtenerSesion`. Exportar ambos desde `src/services/index.js`.
4. **Store, `PantallaCarga` y verificación al arrancar.**
   - Reescribir `auth.store.js` con el modelo de datos.
   - Crear `PantallaCarga`: ocupa toda la ventana, centra un loader animado con el acento `#00798A`, lleva `role="status"` y `aria-label="Cargando"`, y no anima con `prefers-reduced-motion: reduce`. Exportarlo desde `src/ui/index.js`.
   - `main.jsx` llama una vez a `useAuthStore.getState().verificarSesion()` antes de `createRoot(...).render`, fuera de cualquier efecto.
   - `ProtectedRoute`: `verificando` → `PantallaCarga`; sin `usuario` → `<Navigate to="/login" replace />`; con `usuario` → `<Outlet />`.
   - `Login.jsx`: `verificando` → `PantallaCarga`; con `usuario` → `<Navigate to="/monitor" replace />`.
   - Prueba: sin cookie, abrir `/monitor` muestra el loader un instante y termina en `/login`.
5. **Login real.**
   - `LoginForm`: quitar la sesión simulada y el mínimo de 8 en Yup. `enviarLogin` llama a `iniciarSesion`, guarda el resultado con `setUsuario` y navega a `/monitor` con `replace`. Si falla, pone `obtenerMensajeError(error)` en `formik.status`.
   - Prueba: login con credenciales válidas lleva a `/monitor`, y recargar la página mantiene la sesión.
6. **401 global y aviso de sesión expirada.**
   - En `api.js`, agregar un interceptor de respuesta: si el status es 401 y la URL de la petición no es `/auth/login` ni `/auth/me`, llama a `useAuthStore.getState().expirarSesion()`. En todos los casos rechaza el error para que quien llamó lo siga recibiendo.
   - `LoginForm`: si `sesionExpirada` es `true` al montar, usa "Tu sesión expiró. Inicia sesión de nuevo." como `initialStatus` de Formik. Enviar el formulario reemplaza ese mensaje.
   - Prueba: ver criterios de aceptación (borrar la cookie a mano y hacer una petición protegida desde la consola).

---

## Criterios de aceptación

Para probarlos, el backend corre con `pnpm dev` en `flotalogBackend` (puerto 3000) y el frontend con `pnpm dev`.

- [ ] `pnpm lint` termina sin errores.
- [ ] `pnpm build` termina sin errores.
- [ ] `grep -rn "VITE_API_URL\|VITE_SUPABASE\|Authorization\|token" src` no devuelve resultados.
- [ ] Ninguna página ni componente importa `axios`; solo `src/config/api.js`.
- [ ] Enviar el login con datos válidos hace `POST http://localhost:5173/api/auth/login` con body `{ correo, password }`.
- [ ] Con credenciales válidas, la respuesta trae `Set-Cookie: flotalog_session=…; HttpOnly`, se navega a `/monitor` y el avatar muestra las iniciales del `nombre` real.
- [ ] `document.cookie` en la consola no muestra `flotalog_session`.
- [ ] Con sesión activa, recargar `/monitor` muestra el loader y luego `/monitor`, sin pasar por `/login`.
- [ ] Con sesión activa, abrir `/login` redirige a `/monitor`.
- [ ] Sin cookie, abrir `/monitor` termina en `/login` sin mensaje de error.
- [ ] Mientras se verifica la sesión, la pantalla muestra solo el loader, sin texto visible.
- [ ] El loader tiene `role="status"` y `aria-label="Cargando"`.
- [ ] Contraseña incorrecta muestra "Correo o contraseña incorrectos" y no navega.
- [ ] Un usuario sin fila en `usuario` muestra "Tu cuenta no tiene un perfil asignado. Contacta a tu administrador.".
- [ ] Con el backend apagado, el login muestra "No se pudo conectar con el servidor. Intenta de nuevo.".
- [ ] Con el backend apagado, recargar `/monitor` termina en `/login` (no se queda en el loader).
- [ ] Una contraseña de 7 caracteres ya no muestra error de Yup y sí se envía al backend.
- [ ] Enviar el formulario vacío muestra "El correo es requerido" y "La contraseña es requerida" y no hace ninguna petición.
- [ ] Con sesión activa, borrar la cookie `flotalog_session` en DevTools y hacer una petición con la instancia de `api.js` a una ruta protegida que no sea `/auth/me` (por ejemplo `GET /viajes`, que el backend protege con su middleware aunque aún no exista) lleva a `/login` con el mensaje "Tu sesión expiró. Inicia sesión de nuevo.".
- [ ] Tras ese aviso, un login correcto lleva a `/monitor` y, al volver a `/login` después de una recarga sin cookie, el aviso ya no aparece.
- [ ] Todos los textos visibles están en español.

---

## Decisiones

- **Sí:** proxy de Vite `/api` → `http://localhost:3000` y `baseURL: "/api"`. Mantiene el mismo origen que asume el backend: la cookie `SameSite=Strict` viaja sin CORS.
- **No:** URL directa con `VITE_API_URL` y `withCredentials`. Obligaría a agregar CORS con credentials al backend, contra su SPEC 01.
- **Sí:** destino del proxy fijo en `vite.config.js`. Decisión del usuario; es el puerto por defecto del backend.
- **No:** variable `BACKEND_URL` para el destino del proxy. No hay otro entorno de desarrollo que la necesite.
- **Sí:** se eliminan `VITE_API_URL` y las variables `VITE_SUPABASE_*`. Ya no se usan; las de Supabase sobraban de la SPEC 07 descartada.
- **Sí:** se quita `token` del store y el interceptor `Bearer`. El token vive en una cookie httpOnly que JavaScript no puede leer.
- **Sí:** `GET /api/auth/me` una vez al cargar la app. Sin esto, recargar mandaría a `/login` aunque la cookie siga vigente.
- **Sí:** la verificación se dispara en `main.jsx`, fuera de React. Corre una sola vez, también con `StrictMode`, que duplica los efectos en desarrollo.
- **No:** disparar la verificación en un `useEffect` de `ProtectedRoute` o `Login`. Se repetiría al montar cada uno y con `StrictMode`.
- **Sí:** cualquier error de `/auth/me` deja la sesión vacía. Si el backend está caído, el usuario llega a `/login` y ahí ve el error al intentar entrar, en lugar de quedarse en el loader.
- **Sí:** `ProtectedRoute` se modifica para decidir por `verificando` y `usuario`. Autorizado por el usuario.
- **Sí:** `PantallaCarga` nuevo en `src/ui`, con solo un loader y sin texto visible. Decisión del usuario. Lleva `role="status"` y `aria-label="Cargando"` para que los lectores de pantalla lo anuncien.
- **Sí:** 401 global en el interceptor de respuesta, excepto `/auth/login` (401 = credenciales) y `/auth/me` (401 al arrancar = no hay sesión). Deja listos los módulos futuros.
- **Sí:** el interceptor solo limpia el store; la redirección la hace `ProtectedRoute` al ver `usuario` en `null`. Evita usar `window.location` o el router fuera de React.
- **Sí:** aviso "Tu sesión expiró…" en el área de error del login, vía `sesionExpirada`. El `Toast` solo existe dentro de `AppLayout` y no se vería en `/login`.
- **Sí:** helper `obtenerMensajeError` en `src/helpers`. Traduce `codigo` a textos en español y lo reutilizarán los módulos que consuman el backend.
- **Sí:** el 400 muestra el `message` del backend. Ya está en español y Yup evita casi todos esos casos.
- **Sí:** quitar el mínimo de 8 en la contraseña. Igual que el backend: no rechazar a usuarios existentes con contraseñas más cortas.
- **Sí:** después del login siempre se va a `/monitor`. Volver a la ruta pedida queda fuera.
- **No:** logout en esta spec. Decisión del usuario; va en una spec propia.

---

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| Import circular: `auth.store` → `services` → `config/api` → `stores` | `api.js` solo usa `useAuthStore` dentro del interceptor, no al evaluar el módulo. Si el build o el navegador marcan un error de inicialización, `api.js` importa directamente `../stores/auth.store` en vez de `../stores`. |
| El backend no está corriendo en desarrollo | Todas las peticiones fallan con el mensaje de conexión y la app termina en `/login`. Los criterios de aceptación piden levantar ambos. |
| En producción no existe el proxy de Vite | El despliegue va en otra spec, que decidirá cómo se sirve `/api` (por ejemplo, la SPA servida desde el backend). |
| El backend cambia el puerto | Se ajusta el `target` en `vite.config.js`; es el único lugar. |
| El JWT del backend sigue siendo válido 8 h aunque se borre la cookie de otra forma | Es una limitación aceptada en la SPEC 01 del backend. |

---

## Lo que **no** entra en esta spec

- Cerrar sesión y botón "Salir".
- Volver a la ruta pedida tras el login.
- Uso de `permisos`.
- Despliegue, CORS y destino del proxy configurable.
- Conectar viajes, gastos o rendimiento con el backend.
- Reintentos, cancelación y timeouts.
- Aviso entre pestañas.
- Registro, recuperación y cambio de contraseña.

Cada uno de estos, si llega, va en su propia spec.
