# SPEC 07 — Sesión con Supabase

> **Estado:** Aprobado
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-08
> **Objetivo:** Autenticar el login con Supabase Auth y la tabla `usuarios`, conservar la sesión al recargar el navegador verificándola antes de mostrar páginas protegidas, y mandar al usuario a `/login` cuando no hay sesión vigente.

---

## Por qué existe esta spec

SPEC 01 dejó el login con una sesión simulada (`token-de-prueba`) que solo vive en memoria. Recargar la página la borra y manda al usuario a `/login`. SPEC 01 dejó fuera la persistencia, el cierre de sesión y la expiración.

El backend ahora es Supabase. `.env.local` ya define `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. El cliente `@supabase/supabase-js` reemplaza a Axios, que se elimina del proyecto junto con `src/config/api.js` y `VITE_API_URL`. Como `AGENTS.md` y `CLAUDE.md` hablan de Axios y `api.js`, esta spec también los actualiza.

El usuario autorizó modificar dos componentes existentes de `src/ui`: `ProtectedRoute` y `AppLayout`.

---

## Alcance

**Entra:**

- Instalar `@supabase/supabase-js` y crear la instancia única en `src/config/supabase.js`.
- Eliminar `axios`, `src/config/api.js` y toda referencia a `VITE_API_URL`.
- Login real con `supabase.auth.signInWithPassword` seguido de la consulta a la tabla `usuarios`.
- Persistencia de la sesión con el storage por defecto de `supabase-js` (`localStorage`, con renovación automática del token).
- Verificación de la sesión al cargar la app: mientras se verifica, las rutas protegidas y `/login` muestran una pantalla de carga.
- Componente nuevo `PantallaCarga` en `src/ui`: logo "flotalog", indicador de carga animado con el acento `#00798A` y el texto "Verificando sesión…".
- Volver a la ruta pedida: si se abre una ruta protegida sin sesión, tras el login se regresa a esa ruta (con su query string).
- Cerrar sesión: el item "Cuenta" del menú de `AppLayout` pasa a ser un botón con el avatar y el texto "Salir".
- Sesión expirada en uso: si Supabase emite `SIGNED_OUT` sin que el usuario haya pulsado "Salir", se manda a `/login` con el mensaje "Tu sesión expiró. Inicia sesión de nuevo.".
- Mensajes de error del login:
  - Credenciales inválidas → "Correo o contraseña incorrectos".
  - Correo sin confirmar → "Tu correo aún no está confirmado".
  - Sin fila en `usuarios` → "Tu cuenta no tiene un perfil asignado. Contacta a tu administrador.".
  - Cualquier otro error → "No se pudo conectar con el servidor. Intenta de nuevo.".
- Actualizar `AGENTS.md` y `CLAUDE.md` para que digan Supabase en lugar de Axios, `api.js` y `VITE_API_URL`.

**Fuera de alcance (para specs futuras):**

- Registro de usuarios, recuperación de contraseña y cambio de contraseña. Los usuarios se crean desde el dashboard de Supabase.
- Crear o modificar la tabla `usuarios`, sus políticas RLS o cualquier migración. La tabla ya existe.
- Usar `permisos` para mostrar u ocultar opciones o rutas. Solo se guarda en el store.
- Casilla "Mantener sesión iniciada" (la sesión siempre persiste).
- Página o menú de "Cuenta" con datos del usuario.
- Migrar los datos de viajes, gastos o rendimiento a Supabase.
- Login con proveedores externos (Google, magic link, etc.).
- Cerrar sesión en todos los dispositivos.

---

## Modelo de datos

### Tabla `usuarios` (existente en Supabase)

`id` es el mismo uuid de `auth.users.id`. Se leen solo estas columnas:

```js
// supabase.from("usuarios").select("id, id_empresa, nombre, permisos").eq("id", <auth user id>).single()
{
  id: "6f1c…",          // uuid = auth.users.id
  id_empresa: …,        // se guarda tal como llega
  nombre: "Ana López",
  permisos: …           // se guarda tal como llega, sin interpretarlo
}
```

Las políticas RLS de la tabla deben permitir que el usuario autenticado lea su propia fila. Si no la puede leer, el login falla con el mensaje de "sin perfil".

### Cliente (`src/config/supabase.js`)

```js
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)
```

Sin opciones extra: `persistSession` y `autoRefreshToken` quedan en su valor por defecto (`true`).

### Store de sesión (`src/stores/auth.store.js`)

Reemplaza el store de SPEC 01. Desaparecen `token` y `setSesion`.

```js
{
  estado: "Checking",  // "Checking" | "Authenticated" | "Not_Authenticated"
  usuario: null,          // { id, id_empresa, nombre, permisos } cuando estado === "Authenticated"
  motivoSalida: null,     // null | "expirada" | "no_verificada"
  inicializar,            // () => Promise<void>, se llama una sola vez al arrancar la app
  iniciarSesion,          // ({ correo, password }) => Promise<void>, lanza error con `codigo`
  cerrarSesion            // () => Promise<void>
}
```

Códigos de error que lanza `iniciarSesion` (los traduce a texto `LoginForm`):

```js
"credenciales_invalidas"  // error.code === "invalid_credentials" de Supabase Auth
"correo_no_confirmado"    // error.code === "email_not_confirmed"
"sin_perfil"              // la consulta a `usuarios` no devuelve fila o falla por RLS
"desconocido"             // cualquier otro error
```

### Servicio (`src/services/Login.service.js`)

Funciones exportadas, todas sobre la instancia de `src/config/supabase.js`:

- `iniciarSesion({ correo, password })` → `signInWithPassword`; devuelve `data.session` o lanza el error de Supabase.
- `obtenerSesion()` → `getSession()`; devuelve la sesión o `null`.
- `obtenerUsuario(id)` → consulta a `usuarios` descrita arriba; devuelve la fila o lanza el error.
- `cerrarSesion()` → `signOut()`.
- `escucharCierreSesion(callback)` → `onAuthStateChange`; llama a `callback` solo con el evento `SIGNED_OUT`. Devuelve la función para cancelar la suscripción.

### Ruta pedida

`ProtectedRoute` redirige con `state`:

```js
<Navigate to="/login" replace state={{ desde: "/monitor/3?tab=gastos" }} />
```

`Login` navega a `location.state?.desde ?? "/monitor"` cuando `estado === "Authenticated"`.

---

## Archivos

Nuevos:

```text
src/config/supabase.js
src/ui/PantallaCarga/PantallaCarga.jsx
src/ui/PantallaCarga/PantallaCarga.module.css
```

Modificados:

```text
package.json, pnpm-lock.yaml        (+ @supabase/supabase-js, − axios)
src/main.jsx                        (llama a useAuthStore.getState().inicializar() antes de renderizar)
src/services/Login.service.js
src/services/index.js
src/stores/auth.store.js
src/ui/index.js                     (exporta PantallaCarga)
src/ui/ProtectedRoute/ProtectedRoute.jsx   (autorizado)
src/ui/AppLayout/AppLayout.jsx             (autorizado)
src/ui/AppLayout/AppLayout.module.css      (autorizado: reset del botón "Salir")
src/pages/Login/Login.jsx
src/pages/Login/LoginForm.jsx
AGENTS.md
CLAUDE.md
.env.local                          (solo el comentario que habla de la URL del backend)
```

Eliminados:

```text
src/config/api.js
```

---

## Plan de implementación

1. **Cliente de Supabase.** Instalar `@supabase/supabase-js` con pnpm. Crear `src/config/supabase.js` con la instancia del modelo de datos. Nada lo usa todavía. `pnpm build` pasa.
2. **Servicio y fin de Axios.** Reescribir `src/services/Login.service.js` con las cinco funciones del modelo de datos y exportarlas desde `src/services/index.js`. Borrar `src/config/api.js` y desinstalar `axios`. El login sigue con la sesión simulada. `pnpm lint` y `pnpm build` pasan.
3. **`PantallaCarga`.** Crear el componente en `src/ui/PantallaCarga/` y exportarlo desde `src/ui/index.js`. Ocupa todo el viewport con el fondo de la app, centra el logo "flotalog", un indicador animado con `#00798A` y "Verificando sesión…". El contenedor lleva `role="status"`. La animación se detiene con `prefers-reduced-motion: reduce`. Todavía no se usa.
4. **Store e inicialización.** Reescribir `auth.store.js` con `estado`, `usuario`, `motivoSalida`, `inicializar`, `iniciarSesion` y `cerrarSesion`. `inicializar`: `obtenerSesion()`; sin sesión → `anonimo`; con sesión → `obtenerUsuario(session.user.id)` → `autenticado`; si la consulta falla → `cerrarSesion()` del servicio, `anonimo` y `motivoSalida: "no_verificada"`. `iniciarSesion`: servicio de login → `obtenerUsuario`; si no hay perfil, `signOut` y lanza `sin_perfil`. `main.jsx` llama a `inicializar()` una vez, antes de `createRoot`. `LoginForm` deja la sesión simulada, llama a `iniciarSesion` del store y traduce los códigos a los mensajes del alcance en `formik.status`. Prueba manual: login con un usuario real de Supabase entra a `/monitor`; con contraseña incorrecta muestra "Correo o contraseña incorrectos".
5. **Protección y ruta pedida.** `ProtectedRoute`: `Checking` → `<PantallaCarga />`; `Not_Authenticated` → `<Navigate to="/login" replace state={{ desde }} />` con `pathname + search` actual; `Authenticated` → `<Outlet />`. `Login`: `Checking` → `<PantallaCarga />`; `Authenticated` → `<Navigate to={desde ?? "/monitor"} replace />`. `LoginForm` ya no navega: la redirección la hace `Login` al cambiar el estado. `AppLayout` sigue leyendo `usuario.nombre`. Prueba manual: con sesión, recargar `/monitor/3` se queda en `/monitor/3` tras la pantalla de carga.
6. **Sesión expirada y mensajes de salida.** En `inicializar`, suscribirse una sola vez con `escucharCierreSesion`. Al recibir `SIGNED_OUT` con `estado === "Authenticated"` → `estado: "Not_Authenticated"`, `usuario: null`, `motivoSalida: "expirada"`. El callback no hace llamadas a Supabase. `Login` muestra sobre el formulario, con `role="alert"`, "Tu sesión expiró. Inicia sesión de nuevo." para `expirada` y "No se pudo verificar tu sesión. Inicia sesión de nuevo." para `no_verificada`. `iniciarSesion` limpia `motivoSalida` al empezar.
7. **Cerrar sesión.** `cerrarSesion` del store pone `estado: "Not_Authenticated"`, `usuario: null` y `motivoSalida: null` **antes** de llamar al servicio, así el `SIGNED_OUT` que llega después no se toma como expiración. En `AppLayout`, el `<span>` "Cuenta" pasa a `<button type="button">` con el avatar, el texto "Salir" y `aria-label="Cerrar sesión"`, que llama a `cerrarSesion`. En `AppLayout.module.css` se agrega solo el reset del botón (sin borde ni fondo, `font: inherit`, `cursor: pointer`) para que se vea igual que el item actual, más un estilo de foco visible.
8. **Documentación.** `AGENTS.md`: la sección de `src/config` y la de servicios hablan de la instancia de Supabase en `src/config/supabase.js` en lugar de Axios y `src/config/api.js`. `CLAUDE.md`: quitar `axios` de la lista de dependencias y cambiar la línea de backend por `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en `src/config/supabase.js`. Corregir el comentario de `.env.local`.

---

## Criterios de aceptación

- [ ] `pnpm lint` termina sin errores.
- [ ] `pnpm build` termina sin errores.
- [ ] `axios` no aparece en `package.json` y `src/config/api.js` no existe.
- [ ] `grep -r "VITE_API_URL\|config/api" src AGENTS.md CLAUDE.md` no devuelve resultados.
- [ ] Ningún archivo de `src/pages` ni de `src/ui` importa `src/config/supabase.js`.
- [ ] Login con un usuario válido de Supabase con fila en `usuarios` entra a `/monitor` y el avatar muestra las iniciales de `usuarios.nombre`.
- [ ] Login con contraseña incorrecta muestra "Correo o contraseña incorrectos" y se queda en `/login`.
- [ ] Login con un usuario de Auth sin fila en `usuarios` muestra "Tu cuenta no tiene un perfil asignado. Contacta a tu administrador." y no queda ninguna clave `sb-*-auth-token` en `localStorage`.
- [ ] Con sesión iniciada, recargar `/monitor` muestra la pantalla de carga y luego `/monitor`, sin pasar por `/login`.
- [ ] Con sesión iniciada, recargar `/monitor/3` termina en `/monitor/3`.
- [ ] Sin sesión, abrir `/monitor/3` redirige a `/login`; tras el login se termina en `/monitor/3`.
- [ ] Sin sesión, abrir `/login` directamente y entrar termina en `/monitor`.
- [ ] Con sesión iniciada, abrir `/login` redirige a `/monitor`.
- [ ] Borrar la clave `sb-*-auth-token` de `localStorage` y recargar `/monitor` termina en `/login`.
- [ ] Con sesión iniciada, borrar la fila del usuario en `usuarios` y recargar termina en `/login` con "No se pudo verificar tu sesión. Inicia sesión de nuevo.".
- [ ] Con la app abierta en dos pestañas, pulsar "Salir" en una manda la otra a `/login` con "Tu sesión expiró. Inicia sesión de nuevo.".
- [ ] Pulsar "Salir" manda a `/login` sin ningún mensaje y elimina la clave `sb-*-auth-token` de `localStorage`.
- [ ] Tras pulsar "Salir", el botón "Atrás" del navegador no muestra `/monitor`: redirige a `/login`.
- [ ] El botón "Salir" se alcanza con Tab, tiene foco visible y su nombre accesible es "Cerrar sesión".
- [ ] La pantalla de carga tiene `role="status"` y con `prefers-reduced-motion: reduce` no anima.
- [ ] Todos los textos nuevos están en español.

---

## Decisiones

- **Sí:** storage por defecto de `supabase-js` (`localStorage`). Persiste, renueva el token solo y no hay que escribir código de persistencia.
- **No:** `sessionStorage` ni `zustand/persist`. El primero pierde la sesión al cerrar la pestaña; el segundo duplica la fuente de verdad de la sesión.
- **Sí:** el nombre y los datos del usuario vienen de la tabla `usuarios` (`id, id_empresa, nombre, permisos`), no de `user_metadata`. Es la fuente que el usuario definió.
- **Sí:** `select` con columnas explícitas, no `*`. El store solo guarda lo que la app usa.
- **Sí:** la consulta a `usuarios` al recargar es la verificación de que la sesión sigue vigente. Pasa por el servidor con el JWT y RLS, así que un token inválido o un usuario sin perfil se detectan.
- **No:** llamar además a `supabase.auth.getUser()`. Sería una segunda petición que la consulta a `usuarios` ya cubre.
- **Sí:** si la verificación falla por cualquier motivo (incluida la red), se cierra la sesión local y se manda a `/login` con "No se pudo verificar tu sesión…". Es más simple y nunca deja entrar sin perfil confirmado.
- **Sí:** sin fila en `usuarios` → `signOut` y error. Nadie entra sin perfil.
- **Sí:** el store orquesta login, verificación y cierre llamando al servicio. Así `ProtectedRoute`, `Login` y `AppLayout` solo leen estado y ninguna página ni componente toca Supabase.
- **Sí:** `inicializar()` se llama en `main.jsx` antes de renderizar, una sola vez. Evita que `StrictMode` la ejecute dos veces y no requiere un componente raíz nuevo en el router.
- **Sí:** `Login` hace la redirección tras el login (no `LoginForm`). Hay un solo lugar que decide a dónde ir: el que lee `estado` y `desde`.
- **Sí:** `cerrarSesion` limpia el estado antes de llamar a `signOut`. Así el `SIGNED_OUT` propio no se confunde con una expiración.
- **Sí:** al pulsar "Salir", `ProtectedRoute` guarda la ruta actual en `desde`. Si el usuario vuelve a entrar, regresa a donde estaba. Se acepta como comportamiento correcto.
- **Sí:** el callback de `onAuthStateChange` no llama a Supabase. Llamar con `await` dentro del callback puede bloquear el cliente.
- **Sí:** eliminar Axios y `src/config/api.js`. Todo el acceso a datos será con `supabase-js`; mantener Axios sin uso solo confunde.
- **Sí:** "Cuenta" pasa a botón "Salir" con el avatar. Cambio mínimo en `AppLayout` y mismo estilo.
- **No:** item nuevo "Cerrar sesión" junto a "Cuenta". Agrega un elemento al menú sin diseño.
- **No:** interpretar `permisos` en esta spec. Su formato y su uso van en otra spec.

---

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| La política RLS de `usuarios` no deja leer la propia fila | Todo login muestra "sin perfil". Se detecta en la primera prueba manual del paso 4; se corrige la política en Supabase, fuera de esta spec. |
| Sin red al recargar, el usuario pierde la sesión | Se acepta (ver decisiones). Volver a entrar es suficiente. |
| El JWT sigue siendo válido hasta su expiración aunque se revoque el usuario en Auth | La consulta a `usuarios` lo deja pasar hasta que el token expire (1 h por defecto). Al no poder renovarse, Supabase emite `SIGNED_OUT` y se manda a `/login` con "Tu sesión expiró…". |
| La anon key es pública en el bundle | Es su diseño. La seguridad depende de RLS en Supabase, no del frontend. |
| `error.code` de Supabase cambia entre versiones | Los códigos no reconocidos caen en "No se pudo conectar con el servidor…". El usuario ve un mensaje, aunque menos preciso. |

---

## Lo que **no** entra en esta spec

- Registro, recuperación y cambio de contraseña.
- Crear o modificar la tabla `usuarios`, su RLS o migraciones.
- Usar `permisos` para controlar rutas u opciones.
- Casilla "Mantener sesión iniciada".
- Página o menú de "Cuenta".
- Migrar viajes, gastos o rendimiento a Supabase.
- Login con proveedores externos o magic link.
- Cerrar sesión en todos los dispositivos.

Cada uno de esos, si llega, va en su propia spec.
