# SPEC 01 — Módulo de inicio de sesión

> **Estado:** Aprobado
> **Depende de:** —
> **Nota:** la página `/inicio` fue reemplazada por `/monitor` en SPEC 02.
> **Fecha:** 2026-12-04
> **Objetivo:** Implementar la pantalla de login de FlotaLog según los diseños `Main.dc.html` (escritorio) y `Movil.dc.html` (móvil), autenticando contra el backend y llevando al usuario a una página protegida `/inicio`.

---

## Por qué existe esta spec

Es el primer módulo del proyecto. Además del login, crea la base que `AGENTS.md` da por existente y que todavía no está en el repo: `src/config/api.js`, `src/app.router.jsx`, los primeros componentes de `src/ui`, el primer store y las dependencias (`react-router`, `zustand`, `formik`, `yup`, `axios`).

Referencias visuales:

- Escritorio: `C:\Users\bgodinez\Downloads\Login · Web-html (1)\Main.dc.html` (preview 1440×900).
- Móvil: `C:\Users\bgodinez\Downloads\Login · App operador-html\Movil.dc.html` (preview 390×844). Se agregó a esta spec después de implementar los pasos 1–8.

---

## Alcance

**Entra:**

- Página `Login` en la ruta `/login` que reproduce el diseño: fondo rayado, panel claro, logo `flotalog` con el subtítulo "bitácora · viajes de flotilla", el título "Acceso", el titular "Cada viaje, / cada unidad, registrados." con punto de acento, las líneas divisorias, el bloque "Iniciar sesión" con su descripción, el formulario, el botón "Entrar" con flecha y el texto "¿Sin cuenta? Solicita acceso a tu administrador.".
- Animaciones de entrada del diseño (`rise`, `fade`, `draw`, `pop` con sus retardos), desactivadas con `prefers-reduced-motion: reduce`.
- Formulario con Formik + Yup: campos "Correo electrónico" y "Contraseña", con el botón "Mostrar"/"Ocultar" en la contraseña.
- Color de acento fijo `#00798A`.
- Fuente Inter Tight (400, 500, 600, 700) cargada desde Google Fonts en `index.html`.
- Servicio `src/services/Login.service.js` con la petición `POST /auth/login`.
- Store de sesión en memoria (`src/stores/auth.store.js`) con token y usuario.
- Instancia Axios en `src/config/api.js` con `baseURL` desde `VITE_API_URL` y un interceptor que agrega `Authorization: Bearer <token>` cuando hay sesión.
- Componentes reutilizables nuevos en `src/ui`: `Input`, `PasswordInput`, `Button` y `ProtectedRoute`.
- Página placeholder `Inicio` en `/inicio`, protegida, que muestra "Hola, <nombre>".
- Redirecciones: `/` y rutas desconocidas → `/inicio`; `/inicio` sin sesión → `/login`; `/login` con sesión → `/inicio`.
- Estados de carga y de error del servidor en el formulario.
- Vista móvil (`@media (max-width: 640px)`) según `Movil.dc.html`:
  - Fondo con padding `40px 12px 0` y rayas cada 48px.
  - Panel con padding `28px 24px 24px` y separación de 36px entre bloques.
  - Logo de 26px y subtítulo de 10px.
  - "Acceso" (13px) encima del titular, no en una columna lateral.
  - Titular de 44px con el texto "Cada viaje, registrado." en una sola línea.
  - Un solo divisor de ancho completo.
  - Se oculta el bloque "Iniciar sesión / Ingresa para registrar…".
  - Campos en una sola columna con 28px de separación.
  - Botón "Entrar" de ancho completo, con el texto a la izquierda y la flecha a la derecha, padding `0 24px` y `margin-top: 8px`.
  - Nota "¿Sin cuenta?…" (13px) pegada al fondo del panel, con animación `fade` y retardo de 1.4s.

**Fuera de alcance (para specs futuras):**

- Casilla "Mantener sesión iniciada" (no se renderiza).
- Links "Soporte", "ES" y "¿Olvidaste tu contraseña?" (no se renderizan).
- Link "Ayuda" del diseño móvil (no se renderiza).
- Ajustes para tablets o anchos intermedios entre 641px y la vista de escritorio.
- Recuperación de contraseña.
- Cambio de idioma.
- Botón o flujo de cerrar sesión.
- Persistencia de la sesión entre recargas (`localStorage` / `sessionStorage`).
- Manejo global de un 401 en peticiones posteriores al login (expiración del token).
- Tailwind CSS.
- Acento configurable (el diseño ofrecía `#1E2226`, `#B4530A` y `#2F5BD3` como alternativas).
- Contenido real de `/inicio`.

---

## Modelo de datos

### Contrato del backend (supuesto, pendiente de confirmar)

```js
// POST {VITE_API_URL}/auth/login
// Body
{ correo: "nombre@empresa.com", password: "********" }

// 200 OK
{
  token: "eyJhbGciOi...",
  usuario: { id: 1, nombre: "Ana López", correo: "nombre@empresa.com" }
}

// 401 → credenciales inválidas
```

Si el backend real difiere, solo cambia `src/services/Login.service.js` (y, si cambia la forma de `usuario`, el saludo de `Inicio`).

### Valores del formulario (Formik)

```js
initialValues: {
  Correo: "",
  Password: ""
}
```

Reglas de Yup:

| Campo      | Reglas                       | Mensajes                                                                                                                              |
| ---------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `Correo`   | requerido, email, máx. 150   | "El correo es requerido" · "Ingresa un correo electrónico válido" · "El correo no puede tener más de 150 caracteres"                  |
| `Password` | requerido, mín. 8, máx. 150  | "La contraseña es requerida" · "La contraseña debe tener al menos 8 caracteres" · "La contraseña no puede tener más de 150 caracteres" |

La validación corre solo al enviar (`validateOnBlur: false`, `validateOnChange: false`), como el patrón de `AGENTS.md`.

El error del servidor se guarda en `formik.status` (no en un `useState` aparte):

| Caso                                     | Mensaje                                                  |
| ---------------------------------------- | -------------------------------------------------------- |
| Respuesta 401                            | "Correo o contraseña incorrectos"                        |
| Sin respuesta (red) o cualquier otro código | "No se pudo conectar con el servidor. Intenta de nuevo." |

### Store de sesión

```js
// src/stores/auth.store.js — solo en memoria, sin persist
useAuthStore = {
  token: null,     // string | null
  usuario: null,   // { id, nombre, correo } | null
  setSesion: ({ token, usuario }) => void
}
```

Recargar la página borra la sesión. En esta spec es la única forma de "salir".

### Configuración

- `.env.local`: `VITE_API_URL=http://localhost:XXXX` (el valor real lo define el usuario; el archivo está ignorado por git).

---

## Archivos

Nuevos:

```text
.env.local
src/app.router.jsx
src/config/api.js
src/services/Login.service.js
src/services/index.js
src/stores/auth.store.js
src/stores/index.js
src/ui/Input/Input.jsx
src/ui/Input/Input.module.css
src/ui/PasswordInput/PasswordInput.jsx
src/ui/Button/Button.jsx
src/ui/Button/Button.module.css
src/ui/ProtectedRoute/ProtectedRoute.jsx
src/ui/index.js
src/pages/Login/Login.jsx
src/pages/Login/Login.module.css
src/pages/Inicio/Inicio.jsx
src/pages/index.js
```

Modificados por la vista móvil (paso 9): `src/pages/Login/Login.jsx`, `src/pages/Login/LoginForm.jsx`, `src/pages/Login/Login.module.css` y `src/ui/Button/Button.jsx` (solo para aceptar `className`).

Modificados: `package.json`, `index.html` (fuente y `lang="es"`), `src/main.jsx` (renderiza el router), `src/index.css` (reset y fuente base).

Eliminados: `src/App.jsx`, `src/App.css` y los assets del scaffold que queden sin uso.

`Login.jsx` puede dividirse en componentes exclusivos dentro de `src/pages/Login/` (por ejemplo `LoginHeader.jsx` y `LoginForm.jsx`) si supera un tamaño razonable.

---

## Plan de implementación

1. **Dependencias y cliente HTTP.** Instalar con pnpm `react-router`, `zustand`, `formik`, `yup` y `axios`. Crear `src/config/api.js` con la instancia Axios (`baseURL: import.meta.env.VITE_API_URL`) y `.env.local`. La app sigue mostrando el scaffold. `pnpm build` pasa.
2. **Router y páginas vacías.** Crear `src/pages/Login/Login.jsx` e `src/pages/Inicio/Inicio.jsx` con un texto mínimo, `src/pages/index.js` y `src/app.router.jsx` con `/login`, `/inicio`, `/` → `/inicio` y `*` → `/inicio`. `main.jsx` renderiza el router. Eliminar `App.jsx`, `App.css` y assets sin uso. Agregar la fuente y `lang="es"` en `index.html` y el reset en `index.css`. Prueba manual: `/login` muestra el texto mínimo.
3. **Componentes de `src/ui`.** Crear `Input` (label asociado por `id`, mensaje de error con `aria-describedby` y `aria-invalid`, resto de props al `<input>`), `PasswordInput` (compone `Input` y alterna `type` con el botón "Mostrar"/"Ocultar", cuyo `aria-label` es "Mostrar contraseña"/"Ocultar contraseña") y `Button` (prop `loading` que lo deshabilita). Estilo del campo según la clase `.field` del diseño. Exportar todo desde `src/ui/index.js`.
4. **Maquetación de Login.** Reproducir el layout y las animaciones del diseño en `Login.jsx` + `Login.module.css`, usando los componentes del paso 3. El botón todavía no envía nada. Prueba manual: a 1440×900 la página coincide con el diseño y las animaciones corren.
5. **Formik + Yup.** Conectar `useFormik` con los valores y reglas del modelo de datos. Los errores de Yup se muestran bajo cada campo. `onSubmit` aún no llama al backend. Prueba manual: enviar vacío muestra ambos errores.
6. **Servicio, store y envío.** Crear `Login.service.js` (`iniciarSesion({ correo, password })` devuelve `response.data`), `src/services/index.js`, `auth.store.js` y `src/stores/index.js`. La función de envío llama al servicio, guarda la sesión con `setSesion` y navega a `/inicio` con `replace`. Mientras envía, el botón queda deshabilitado y muestra "Entrando…". Un error pone el mensaje correspondiente en `formik.status`, que se muestra bajo el botón con `role="alert"`.
7. **Interceptor.** En `src/config/api.js` agregar un interceptor de request que lee `useAuthStore.getState().token` y, si existe, pone `Authorization: Bearer <token>`.
8. **Protección y redirecciones.** Crear `ProtectedRoute` (sin token → `<Navigate to="/login" replace />`; con token → `<Outlet />`) y exportarlo desde `src/ui/index.js`. Envolver `/inicio` con él. En `Login`, si ya hay token, redirigir a `/inicio`. `Inicio` muestra "Hola, <usuario.nombre>".
9. **Vista móvil.** Agregar a `Button` una prop opcional `className` que se combina con su clase base, sin cambiar su estilo ni su comportamiento. En `Login.module.css`, agregar un bloque `@media (max-width: 640px)` con los estilos de la vista móvil del alcance. Para los cambios de contenido, renderizar en `Login.jsx` y `LoginForm.jsx` las dos variantes del titular y de la nota "¿Sin cuenta?…". Cada variante lleva una clase de solo escritorio o de solo móvil que la oculta con `display: none`, así los lectores de pantalla tampoco leen la variante oculta. Prueba manual: a 390×844 la página coincide con `Movil.dc.html`, sin "Ayuda" ni "¿Olvidaste tu contraseña?", y a 1440×900 sigue igual que antes.

---

## Criterios de aceptación

- [ ] `pnpm lint` termina sin errores.
- [ ] `pnpm build` termina sin errores.
- [ ] Abrir `/` sin sesión termina en `/login`.
- [ ] Abrir una ruta inexistente (por ejemplo `/xyz`) sin sesión termina en `/login`.
- [ ] Abrir `/inicio` sin sesión redirige a `/login`.
- [ ] A 1440×900, `/login` muestra el logo, el titular de dos líneas con punto de acento, el bloque "Iniciar sesión", los dos campos y el botón "Entrar", como en `Main.dc.html`.
- [ ] No aparecen la casilla "Mantener sesión iniciada" ni los links "Soporte", "ES" y "¿Olvidaste tu contraseña?".
- [ ] A 390×844, `/login` muestra el logo, "Acceso" encima del titular "Cada viaje, registrado.", un solo divisor, los campos en una columna, el botón "Entrar" de ancho completo con la flecha a la derecha y la nota "¿Sin cuenta?…" al fondo del panel, como en `Movil.dc.html`.
- [ ] A 390×844 no aparecen el bloque "Iniciar sesión", el link "Ayuda" ni "¿Olvidaste tu contraseña?".
- [ ] A 390×844 no hay scroll horizontal.
- [ ] A 641px de ancho o más se ve la vista de escritorio; a 640px o menos, la vista móvil.
- [ ] Con la vista móvil, un lector de pantalla lee un solo titular y una sola nota "¿Sin cuenta?…".
- [ ] Las animaciones de entrada corren al cargar y no corren con `prefers-reduced-motion: reduce` activo.
- [ ] Enviar el formulario vacío muestra "El correo es requerido" y "La contraseña es requerida" bajo sus campos y no hace ninguna petición.
- [ ] Enviar `abc` como correo muestra "Ingresa un correo electrónico válido".
- [ ] Enviar una contraseña de 7 caracteres muestra "La contraseña debe tener al menos 8 caracteres".
- [ ] Los errores de Yup no aparecen mientras se escribe, solo al enviar.
- [ ] El botón "Mostrar" cambia la contraseña a texto visible y su texto a "Ocultar"; pulsarlo de nuevo la oculta.
- [ ] Al enviar datos válidos se hace un `POST` a `{VITE_API_URL}/auth/login` con body `{ correo, password }`.
- [ ] Mientras la petición está en curso, el botón está deshabilitado y dice "Entrando…".
- [ ] Una respuesta 401 muestra "Correo o contraseña incorrectos" bajo el botón y no navega.
- [ ] Con el backend apagado se muestra "No se pudo conectar con el servidor. Intenta de nuevo.".
- [ ] Una respuesta 200 lleva a `/inicio` y muestra "Hola, <nombre>".
- [ ] Con sesión activa, abrir `/login` redirige a `/inicio`.
- [ ] Con sesión activa, las peticiones hechas con la instancia de `src/config/api.js` llevan el header `Authorization: Bearer <token>`.
- [ ] Recargar `/inicio` borra la sesión y redirige a `/login`.
- [ ] Ninguna página ni componente importa `axios` directamente; solo `src/config/api.js`.
- [ ] Todos los textos visibles están en español.

---

## Decisiones

- **Sí:** contrato `POST /auth/login` con `{ correo, password }` → `{ token, usuario }`. Es un supuesto documentado; el backend aún no lo confirma.
- **Sí:** sesión solo en memoria (Zustand sin `persist`). Decisión del usuario; simplifica esta spec y deja la persistencia para otra.
- **No:** `localStorage` / `sessionStorage`. Se discutió; queda fuera junto con la casilla "Mantener sesión iniciada".
- **No:** casilla "Mantener sesión iniciada". Sin persistencia no tiene función.
- **No:** links "Soporte", "ES" y "¿Olvidaste tu contraseña?". Se ocultan en lugar de dejarlos inertes, para no mostrar acciones que no funcionan.
- **Sí:** solo CSS Modules. Decisión del usuario.
- **No:** Tailwind. No se instala en esta spec, aunque `AGENTS.md` lo mencione como opción.
- **Sí:** `Input`, `PasswordInput`, `Button` y `ProtectedRoute` en `src/ui`. Son los primeros componentes reutilizables (excepción autorizada en `CLAUDE.md`); una vez creados, aplica la regla de no modificarlos sin autorización.
- **Sí:** header y titular quedan dentro de `src/pages/Login/`. Son exclusivos de esta página.
- **Sí:** contraseña con mínimo 8 caracteres. Decisión del usuario.
- **Sí:** error del servidor en `formik.status`. Evita estado de React aparte y mantiene el formulario como única fuente.
- **Sí:** interceptor de Axios que agrega el token. Deja lista la instancia para los módulos protegidos.
- **No:** manejo global de 401 en el interceptor. Se agrega cuando haya endpoints protegidos.
- **Sí:** `/inicio` placeholder con solo el saludo.
- **No:** botón de cerrar sesión. Decisión del usuario; con sesión en memoria, recargar la página la cierra.
- **Sí:** acento fijo `#00798A`. Es el valor por defecto del diseño.
- **Sí:** Inter Tight desde Google Fonts. Es la fuente del diseño; no se agrega un paquete de fuentes.
- **Sí:** se eliminan `App.jsx` y `App.css` del scaffold. El router los reemplaza.
- **Sí:** la vista móvil entra en esta spec y no en una nueva. Decisión del usuario, tomada después de implementar los pasos 1–8.
- **Sí:** breakpoint `max-width: 640px`. Por debajo de ese ancho ya no caben la columna de 200px ni los dos campos lado a lado.
- **No:** breakpoints de 768px o 480px. Se descartaron por incluir tablets o por dejar apretados los anchos intermedios.
- **Sí:** en móvil también cambia el contenido: el titular es "Cada viaje, registrado." y se oculta el bloque "Iniciar sesión", como en `Movil.dc.html`.
- **Sí:** las variantes del titular y de la nota se renderizan dos veces y se muestran u ocultan con CSS. Mantiene una sola página con CSS Modules, sin JavaScript para detectar el ancho.
- **No:** `display: contents` para mover la nota fuera del formulario. Tiene problemas de accesibilidad en algunos navegadores.
- **No:** links "Ayuda" y "¿Olvidaste tu contraseña?" en móvil. Se mantiene la decisión de no mostrar acciones sin funcionalidad.
- **Sí:** `Button` acepta `className`. El usuario autorizó este cambio mínimo en `src/ui` para que Login ponga el botón a ancho completo con la flecha a la derecha.
- **No:** envolver el botón en un contenedor. Desde fuera no se puede cambiar la alineación interna del texto y la flecha.

---

## Riesgos

| Riesgo                                             | Mitigación                                                                                                       |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| El contrato real del backend difiere del supuesto  | El cambio queda aislado en `Login.service.js` (y en el saludo de `Inicio` si cambia `usuario`).                    |
| `VITE_API_URL` no está definido                    | Las peticiones fallan y se muestra el mensaje de error de conexión. Documentar la variable en `.env.local`.        |
| CORS bloquea la petición en desarrollo             | Se ve como error de conexión. Se resuelve en el backend o con un proxy de Vite (fuera de esta spec).               |
| Google Fonts no carga (sin red)                    | Se cae a `system-ui, sans-serif`; la página sigue funcionando.                                                     |
| Sesión en memoria: recargar obliga a volver a entrar | Es intencional en esta spec. La persistencia va en una spec propia.                                              |

---

## Lo que **no** entra en esta spec

- Casilla "Mantener sesión iniciada" y persistencia de la sesión.
- Links "Soporte", "ES", "Ayuda" y "¿Olvidaste tu contraseña?".
- Ajustes para anchos intermedios (tablets).
- Recuperación de contraseña y cambio de idioma.
- Cerrar sesión.
- Manejo de token expirado (401 global).
- Tailwind CSS.
- Acento configurable.
- Contenido real de `/inicio`.

Cada uno de estos, si llega, va en su propia spec.
