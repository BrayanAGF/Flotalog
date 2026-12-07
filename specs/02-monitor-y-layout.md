# SPEC 02 — Módulo Monitor y layout de sesión iniciada

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-04
> **Objetivo:** Crear el layout compartido de las páginas con sesión iniciada y el módulo Monitor en `/monitor`, que lista viajes de ejemplo con filtro por destino y paginación, según los diseños `Viajes · Web` (escritorio) y `Viajes · Móvil` (móvil).

---

## Por qué existe esta spec

SPEC 01 dejó una página placeholder `/inicio`. Esta spec la reemplaza por el primer módulo real, Monitor, y crea el layout (fondo, panel, header con logo y navegación) que usarán las siguientes páginas protegidas.

El diseño se llama "Viajes". En la app ese módulo se llama **Monitor**: el `h1` y el ítem de navegación dicen "Monitor". El resto del contenido (la tabla de viajes) sigue al diseño.

Referencias visuales:

- Escritorio: `C:\Users\bgodinez\Downloads\Viajes – Bitácora de flotilla – Viajes · Web.html` (preview 1440×1180).
- Móvil: `C:\Users\bgodinez\Downloads\Viajes – Bitácora de flotilla – Viajes · Móvil.html` (preview 390×844).

---

## Alcance

**Entra:**

- Componente `AppLayout` en `src/ui`, usado como ruta de layout dentro de `ProtectedRoute`. Renderiza `<Outlet />` dentro del panel.
  - Fondo rayado (`#B9C6D0`, rayas a 115° cada 64px; 48px en móvil) y panel `#F4F4F4`.
  - Header con el logo `flotalog` y el subtítulo "bitácora · viajes de flotilla".
  - Navegación "Principal" en escritorio:
    - "Monitor" es un enlace a `/monitor` con el punto de acento cuando está activo (`aria-current="page"`).
    - "Camiones", "Choferes" y "Clientes" son texto sin enlace, en color `#4F555B`.
    - "Cuenta" es texto sin enlace, con un cuadro de 32px que muestra las iniciales de `usuario.nombre`.
  - En móvil, la navegación se oculta y aparece el botón "Abrir menú" (dos líneas). Al pulsarlo se despliega bajo el header un panel con los mismos ítems.
- Página `Monitor` en `/monitor`:
  - Encabezado: "Operación" (acento), `h1` "Monitor" con punto de acento y botón "Nuevo viaje" **deshabilitado**.
  - En escritorio: dos líneas divisorias y el bloque "Filtrar / Busca un viaje por su ciudad de destino." junto al buscador.
  - Buscador "Destino" con lupa, placeholder "Buscar por destino", que filtra mientras se escribe.
  - Escritorio: tabla de 15 columnas, como en el diseño, con scroll horizontal (`min-width: 1480px`) y menú kebab **deshabilitado** por fila.
  - Móvil: lista de tarjetas expandibles, una abierta a la vez, todas cerradas al inicio. Cada tarjeta desplegada trae los botones "Editar viaje" y "Registrar pago" **deshabilitados**.
  - Mensaje "Ningún viaje coincide con ese destino." cuando el filtro no deja resultados.
  - Pie con "Filas por página" (`<select>` nativo: 10, 25, 50) y paginación en cliente: anterior, números de página y siguiente. En móvil solo se muestra la paginación centrada, sin el selector.
- Datos de ejemplo locales: los 10 viajes del diseño más 13 adicionales (23 en total).
- Helpers de formato de moneda, fecha, iniciales y normalización de texto en `src/helpers`.
- Prop opcional `icon` en `src/ui/Input` (cambio autorizado por el usuario).
- Animaciones de entrada del diseño (`rise`, `fade`, `draw`, `pop`), desactivadas con `prefers-reduced-motion: reduce`.
- Vista móvil con `@media (max-width: 640px)`, el mismo breakpoint de SPEC 01.
- Reemplazo de `/inicio` por `/monitor`: el login, `/` y el comodín redirigen a `/monitor`, y se elimina la página `Inicio`.

**Fuera de alcance (para specs futuras):**

- Petición al backend (`Monitor.service.js`, `GET /viajes`) y estados de carga y error.
- Páginas Camiones, Choferes, Clientes y Cuenta.
- Funcionalidad de "Nuevo viaje", del menú kebab, de "Editar viaje" y de "Registrar pago".
- Cerrar sesión.
- Ordenar columnas o filtrar por otro campo que no sea destino.
- Paginación del lado del servidor.
- Ajustes para anchos intermedios (tablets).
- Acento configurable.
- Reutilizar `AppLayout` para el fondo y el panel de `Login` (Login no se toca, salvo sus redirecciones).

---

## Modelo de datos

### Viaje de ejemplo

```js
// src/pages/Monitor/viajes.data.js
export const viajes = [
  {
    id: 222,
    origen: "Manzanillo",
    destino: "Puebla",
    fechaViaje: "2026-11-11",      // ISO, se muestra como 11/11/2026
    importe: 52000,                // número, se muestra como $52,000.00
    iva: 8320,                     // 0 se muestra en gris #7A8086
    tipoPago: "transferencia",     // "transferencia" | "efectivo"
    chofer: "Jaime Godínez",
    camion: "International Prostar",
    contenedor: "WHSU8528069",
    cliente: "Martín Corona",
    timbrado: "pendiente",         // "pendiente" | "no_aplica"
    fechaPago: null,               // null = pendiente | ISO "2026-06-25"
    pagado: false                  // boolean
  }
  // ...23 viajes en total, ordenados por id descendente
]
```

Los primeros 10 son los del diseño (ids 222, 221, 220, 219, 218, 217, 216, 211, 210 y 194), con sus valores convertidos a este formato. Los 13 adicionales siguen el mismo patrón y llevan ids menores a 194. Al menos uno tiene `pagado: true` y fecha de pago.

### Estados (chips)

| Campo       | Valor                | Texto                                   | Chip                                        |
| ----------- | -------------------- | --------------------------------------- | ------------------------------------------- |
| `timbrado`  | `"pendiente"`        | "Pendiente"                             | punto `#C2410C`                             |
| `timbrado`  | `"no_aplica"`        | "No aplica"                             | círculo con borde `#8A9096`, texto `#5C6268` |
| `fechaPago` | `null`               | "Pendiente"                             | punto `#C2410C`                             |
| `fechaPago` | fecha ISO            | fecha `dd/mm/aaaa`                      | punto `#00798A`                             |
| `pagado`    | `false`              | "Pendiente" (tabla) / "Pago pendiente" (cabecera de tarjeta) | punto `#C2410C`                             |
| `pagado`    | `true`               | "Pagado"                                | punto `#00798A`                             |

### Helpers (`src/helpers`, exportados desde `src/helpers/index.js`)

| Función                    | Archivo       | Ejemplo                                   |
| -------------------------- | ------------- | ----------------------------------------- |
| `formatearMoneda(numero)`  | `formato.js`  | `52000` → `"$52,000.00"` (`Intl`, `es-MX`, MXN) |
| `formatearFecha(iso)`      | `formato.js`  | `"2026-11-11"` → `"11/11/2026"` (sin conversión de zona horaria) |
| `obtenerIniciales(nombre)` | `texto.js`    | `"Ana López"` → `"AL"`; `null` o vacío → `"?"` |
| `normalizarTexto(texto)`   | `texto.js`    | `"Querétaro "` → `"queretaro"` (minúsculas, sin acentos, sin espacios a los lados) |

### Buscador (Formik)

```js
initialValues: { Destino: "" }
validationSchema: Yup.object({
  Destino: Yup.string().max(100, "El destino no puede tener más de 100 caracteres")
})
```

- `validateOnChange: true` y `validateOnBlur: false`. No hay envío que dispare la validación, así que se valida al escribir.
- El filtro usa `formik.values.Destino`: un viaje coincide si `normalizarTexto(viaje.destino)` contiene `normalizarTexto(Destino)`. Un valor vacío muestra todos.
- `onSubmit` no hace nada. Pulsar Enter no recarga la página.

### Estado local de Monitor

```js
pagina: 1            // useState; vuelve a 1 al cambiar Destino o filasPorPagina
filasPorPagina: 10   // useState; 10 | 25 | 50
abierto: null        // id del viaje desplegado en móvil | null
```

### Estado local de AppLayout

```js
menuAbierto: false   // useState; menú móvil
```

### Prop nueva de `Input`

`icon` (nodo React, opcional). Si viene, se dibuja a la izquierda del campo con `aria-hidden` (posición absoluta, `left: 0`, centrado con el campo) y el campo lleva `padding-left: 30px`. Sin `icon`, `Input` se ve y se comporta igual que hoy.

---

## Archivos

Nuevos:

```text
src/helpers/formato.js
src/helpers/texto.js
src/helpers/index.js
src/ui/AppLayout/AppLayout.jsx
src/ui/AppLayout/AppLayout.module.css
src/pages/Monitor/Monitor.jsx
src/pages/Monitor/Monitor.module.css
src/pages/Monitor/Components/ViajesTabla.jsx
src/pages/Monitor/Components/ViajesTarjetas.jsx
src/pages/Monitor/Components/Paginacion.jsx
src/pages/Monitor/viajes.data.js
```

Modificados:

- `src/app.router.jsx`: rutas `/monitor` y redirecciones.
- `src/pages/index.js`: exporta `Monitor`, deja de exportar `Inicio`.
- `src/pages/Login/Login.jsx` y `src/pages/Login/LoginForm.jsx`: `/inicio` → `/monitor`.
- `src/ui/Input/Input.jsx` y `src/ui/Input/Input.module.css`: prop `icon`.
- `src/ui/index.js`: exporta `AppLayout`.
- `specs/01-login.md`: nota en la cabecera indicando que `/inicio` fue reemplazada por `/monitor` en SPEC 02.

Eliminados: `src/pages/Inicio/Inicio.jsx`.

Los estilos de tabla, chips, tarjetas y paginación van en `Monitor.module.css`. Las animaciones se declaran en el CSS Module de cada componente que las usa (`AppLayout.module.css` y `Monitor.module.css`).

---

## Plan de implementación

1. **Ruta `/monitor`.** Crear `Monitor.jsx` con un `h1` mínimo "Monitor" y exportarlo desde `src/pages/index.js`. En `app.router.jsx`, registrar `/monitor` dentro de `ProtectedRoute` y cambiar `/` y `*` para que redirijan a `/monitor`. En `Login.jsx` y `LoginForm.jsx`, cambiar `/inicio` por `/monitor`. Eliminar `Inicio`. Agregar la nota en `specs/01-login.md`. Prueba manual: iniciar sesión lleva a `/monitor`.
2. **Helpers.** Crear `formato.js`, `texto.js` e `index.js` en `src/helpers` con las cuatro funciones del modelo de datos. `pnpm lint` y `pnpm build` pasan.
3. **AppLayout en escritorio.** Crear `AppLayout` con el fondo, el panel, el header y la navegación de escritorio. "Monitor" usa `NavLink`. "Cuenta" muestra `obtenerIniciales(usuario.nombre)`. Exportarlo desde `src/ui/index.js`. En el router, anidar `/monitor` en `ProtectedRoute` → `AppLayout`. Incluir las animaciones `a-panel` y `a-fade` del header. Prueba manual: a 1440px, `/monitor` muestra el header como en el diseño.
4. **Menú móvil.** En `AppLayout`, a 640px o menos, ocultar la navegación y mostrar el botón "Abrir menú" (44×44, `aria-expanded`, `aria-controls`). Al abrir, su `aria-label` cambia a "Cerrar menú" y aparece el panel con los mismos ítems en columna. El menú se cierra con el botón, con Escape o al pulsar "Monitor". Prueba manual: a 390px el menú abre y cierra.
5. **Prop `icon` en Input.** Agregar `icon` a `Input` según el modelo de datos, sin cambiar el comportamiento sin `icon`. Prueba manual: el login se ve igual que antes.
6. **Encabezado y buscador de Monitor.** Maquetar "Operación", el `h1` "Monitor" con punto animado y el botón "Nuevo viaje" deshabilitado. El botón usa `Button` de `src/ui` con ícono "+". En móvil es un cuadro de 52px y el texto queda oculto visualmente pero accesible. Agregar los divisores y el bloque "Filtrar" (solo escritorio). Agregar el buscador con `Input` + `icon` (lupa) conectado a `useFormik` según el modelo. Aún no filtra.
7. **Datos y tabla.** Crear `viajes.data.js`. Crear `ViajesTabla` con las 15 columnas, formatos, íconos de tipo de pago, chips y botón kebab deshabilitado. El kebab lleva `aria-label="Acciones del viaje <id>"`. La tabla se oculta en móvil. Filtrar por destino con `normalizarTexto`. Sin resultados, se muestra el mensaje vacío en lugar de las filas, con los encabezados visibles. Prueba manual: escribir "quere" deja solo los viajes a Querétaro.
8. **Paginación.** Crear `Paginacion` con anterior, números y siguiente. La página actual lleva `aria-current="page"`. Anterior se deshabilita en la página 1 y siguiente en la última. Agregar el `<select>` "Filas por página" (10, 25, 50) con su `label`. Cambiar de filas o de filtro vuelve a la página 1. Sin resultados, el pie no se muestra. Prueba manual: con 10 filas hay 3 páginas; con 25, una.
9. **Tarjetas móvil.** Crear `ViajesTarjetas`: cada tarjeta es un `button` con `aria-expanded` y `aria-controls` que muestra:
   - `#id · fecha` y el chip de pagado ("Pago pendiente"/"Pagado").
   - `origen →` y el destino.
   - El importe y "IVA $x".
   - El ícono y tipo de pago, " · ", el cliente y un chevron que gira 180° al abrir.

   El detalle desplegado muestra:
   - Chofer, Camión, Contenedor y Cliente en 2 columnas.
   - Timbrado, Fecha de pago y Pagado en 3 columnas, tras un borde discontinuo.
   - Los botones "Editar viaje" y "Registrar pago" deshabilitados.

   Solo una tarjeta abierta a la vez. Las tarjetas se muestran solo en móvil y usan los mismos viajes filtrados y paginados. Prueba manual: a 390×844 la página coincide con el diseño móvil.

---

## Criterios de aceptación

- [ ] `pnpm lint` termina sin errores.
- [ ] `pnpm build` termina sin errores.
- [ ] Iniciar sesión con éxito lleva a `/monitor`.
- [ ] Con sesión activa, abrir `/`, `/login`, `/inicio` o `/xyz` termina en `/monitor`.
- [ ] Sin sesión, abrir `/monitor` redirige a `/login`.
- [ ] No existe `src/pages/Inicio/` ni ninguna referencia a `/inicio` en `src`.
- [ ] A 1440px, el header muestra el logo, "Monitor" con punto de acento y `aria-current="page"`, "Camiones", "Choferes" y "Clientes" sin enlace, y "Cuenta" con las iniciales del usuario (p. ej. "AL" para "Ana López").
- [ ] Camiones, Choferes, Clientes y Cuenta no son enlaces ni botones: no reciben foco con Tab.
- [ ] A 1440px se ven "Operación", el `h1` "Monitor" con punto de acento, el botón "Nuevo viaje" deshabilitado, los dos divisores, el bloque "Filtrar" y el buscador con lupa.
- [ ] La tabla muestra las 15 columnas del diseño en orden: ID, Origen, Destino, Fecha de viaje, Importe, IVA, Tipo de pago, Chofer, Camión, Contenedor, Cliente, Timbrado, Fecha de pago, Pagado y Acciones (esta última solo para lectores de pantalla).
- [ ] El viaje 222 muestra "11/11/2026", "$52,000.00", "$8,320.00", "Transferencia" con su ícono y tres chips "Pendiente".
- [ ] Un IVA de 0 se muestra como "$0.00" en gris `#7A8086`.
- [ ] El viaje 194 muestra "25/06/2026" con chip de acento en "Fecha de pago".
- [ ] Cada fila tiene un botón kebab deshabilitado con `aria-label` "Acciones del viaje <id>".
- [ ] A 1440px la tabla tiene scroll horizontal dentro de su contenedor y la página no tiene scroll horizontal.
- [ ] Escribir "quere" en el buscador deja solo los viajes con destino Querétaro; escribir "QUERÉ" da el mismo resultado.
- [ ] Escribir un destino inexistente muestra "Ningún viaje coincide con ese destino." y oculta el pie de paginación.
- [ ] Borrar el buscador vuelve a mostrar todos los viajes.
- [ ] Escribir más de 100 caracteres muestra "El destino no puede tener más de 100 caracteres" bajo el campo.
- [ ] Pulsar Enter en el buscador no recarga la página.
- [ ] Con 10 filas por página se muestran 10 viajes y los botones de página 1, 2 y 3.
- [ ] En la página 1, "Página anterior" está deshabilitado; en la página 3, "Página siguiente" está deshabilitado.
- [ ] La página actual tiene `aria-current="page"` y subrayado.
- [ ] Cambiar a 25 filas muestra los 23 viajes en una sola página.
- [ ] Estando en la página 2, escribir en el buscador o cambiar las filas por página vuelve a la página 1.
- [ ] A 390×844 se ve el header con el botón "Abrir menú" y sin la navegación de escritorio.
- [ ] Pulsar "Abrir menú" despliega la navegación con `aria-expanded="true"`; pulsarlo de nuevo o presionar Escape la cierra.
- [ ] A 390×844 se ven "Operación", el `h1` "Monitor", el botón cuadrado "Nuevo viaje" deshabilitado (nombre accesible "Nuevo viaje") y el buscador, sin divisores ni bloque "Filtrar".
- [ ] A 390×844 se muestran tarjetas en lugar de la tabla, todas cerradas al cargar.
- [ ] Tocar una tarjeta la despliega con Chofer, Camión, Contenedor, Cliente, Timbrado, Fecha de pago, Pagado y los botones "Editar viaje" y "Registrar pago" deshabilitados; tocar otra cierra la primera.
- [ ] A 390×844 la paginación se muestra centrada y sin "Filas por página".
- [ ] A 390×844 no hay scroll horizontal.
- [ ] A 641px o más se ve la vista de escritorio; a 640px o menos, la vista móvil.
- [ ] Un lector de pantalla lee solo la tabla en escritorio y solo las tarjetas en móvil.
- [ ] Las animaciones de entrada corren al cargar y no corren con `prefers-reduced-motion: reduce`.
- [ ] El login se ve y funciona igual que antes del cambio en `Input`.
- [ ] Todos los textos visibles están en español.

---

## Decisiones

- **Sí:** el módulo se llama Monitor en código, ruta (`/monitor`), `h1` y navegación. Decisión del usuario: es el diseño "Viajes" renombrado.
- **Sí:** datos de ejemplo locales en `src/pages/Monitor/viajes.data.js`. Decisión del usuario; el servicio real va en otra spec. Es una excepción a `AGENTS.md`, que solo lista componentes y estilos dentro de la carpeta del módulo. Se elimina cuando llegue `Monitor.service.js`.
- **No:** `Monitor.service.js` que devuelva el mock. Se descartó en favor de datos locales.
- **Sí:** 23 viajes de ejemplo (los 10 del diseño + 13). Con solo 10 no se puede verificar la paginación a 10 filas.
- **Sí:** el modelo usa números, fechas ISO y enums (`"pendiente"`, `"no_aplica"`, `pagado` booleano) en lugar de los textos formateados del diseño. Se acerca a lo que devolverá un backend, y el formato vive en helpers.
- **Sí:** `AppLayout` en `src/ui` como ruta de layout dentro de `ProtectedRoute`. Decisión del usuario; lo reutilizarán las siguientes páginas protegidas.
- **Sí:** el título de la página ("Operación / Monitor.") lo pone cada página, no el layout. Decisión del usuario.
- **Sí:** Camiones, Choferes, Clientes y Cuenta se muestran como texto sin enlace. Decisión del usuario.
- **No:** páginas placeholder para esos ítems. Se descartó.
- **Sí:** "Nuevo viaje", kebab, "Editar viaje" y "Registrar pago" se renderizan deshabilitados. Decisión del usuario; difiere de SPEC 01, donde las acciones sin función se ocultaban.
- **Sí:** el menú móvil despliega la misma navegación. Decisión del usuario.
- **Sí:** paginación real en cliente con 10, 25 y 50 filas. Decisión del usuario.
- **No:** paginación solo visual o sin paginación. Se descartaron.
- **Sí:** el buscador usa Formik + Yup con `validateOnChange: true`. Decisión del usuario para cumplir `AGENTS.md`; se valida al escribir porque no hay envío.
- **No:** `useState` para el buscador. Habría sido una excepción a `AGENTS.md`.
- **Sí:** `pagina`, `filasPorPagina` y `abierto` en `useState` local. Son estado de la vista, no valores de un formulario.
- **Sí:** `<select>` nativo para "Filas por página". Decisión del usuario; es accesible sin manejo extra de foco y teclado.
- **Sí:** prop `icon` opcional en `Input`. El usuario autorizó este cambio en `src/ui`, como con `className` en `Button`.
- **No:** `SearchInput` nuevo ni lupa superpuesta desde el módulo. Se descartaron.
- **Sí:** en móvil, `Input` conserva su alto de 52px y su fuente de 18px (el diseño usa 48px y 17px). Evita más cambios en `src/ui`.
- **Sí:** tarjetas con una abierta a la vez y todas cerradas al inicio. Decisión del usuario; el diseño arrancaba con el #222 abierto.
- **Sí:** en móvil la página hace scroll normal. El diseño usa un scroll interno en la lista porque el marco es fijo de 844px.
- **Sí:** tabla y tarjetas se renderizan juntas y se muestran u ocultan con CSS. Es el mismo criterio de SPEC 01: sin JavaScript para detectar el ancho.
- **Sí:** el texto de "Nuevo viaje" en móvil queda oculto visualmente, no con `display: none`. Así se conserva el nombre accesible.
- **Sí:** `/inicio` se elimina y todo redirige a `/monitor`. Decisión del usuario.
- **Sí:** `Paginacion`, `ViajesTabla` y `ViajesTarjetas` quedan en `src/pages/Monitor/`. Por ahora son exclusivos del módulo y se moverán a `src/ui` cuando otro módulo los necesite.
- **Sí:** las animaciones se repiten en los CSS Modules que las usan. Las de Login no se tocan; unificarlas sería una refactorización fuera de alcance.
- **Sí:** acento fijo `#00798A` y breakpoint `max-width: 640px`, como en SPEC 01.

---

## Riesgos

| Riesgo                                                                 | Mitigación                                                                                                           |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| El backend real devuelve otra forma de viaje                           | El modelo está en un solo archivo (`viajes.data.js`); la spec del servicio adapta o mapea los datos.                  |
| `formatearFecha` con `new Date("2026-11-11")` muestra el día anterior por zona horaria | El helper separa la cadena ISO en partes en lugar de usar `Date`.                                     |
| El cambio en `Input` altera el login                                   | `icon` es opcional y sin él no cambian clases ni estilos; hay un criterio de aceptación para el login.               |
| Tabla y tarjetas duplicadas en el DOM con muchos viajes                | Con paginación se renderizan máximo 50 de cada uno; se revisa cuando haya backend.                                    |
| `usuario.nombre` vacío o ausente                                       | `obtenerIniciales` devuelve `"?"`.                                                                                    |

---

## Lo que **no** entra en esta spec

- Petición al backend y estados de carga y error.
- Páginas Camiones, Choferes, Clientes y Cuenta.
- Nuevo viaje, editar viaje, registrar pago y el menú de acciones por fila.
- Cerrar sesión.
- Ordenar columnas y otros filtros.
- Paginación en servidor.
- Ajustes para tablets.
- Acento configurable.
- Unificar fondo, panel y animaciones de Login con `AppLayout`.

Cada uno de estos, si llega, va en su propia spec.
