# SPEC 04 — Detalle de viaje: navegación y datos del viaje

> **Estado:** Aprobado
> **Depende de:** SPEC 02, SPEC 03
> **Fecha:** 2026-12-07
> **Objetivo:** Crear la página de detalle de viaje en `/monitor/:id`, accesible desde Monitor con la acción "Ver detalle", que muestra el encabezado del viaje y la sección "Datos del viaje" con su cobro, según los diseños `Detalle de viaje · Web` y `Detalle de viaje · Móvil`.

---

## Por qué existe esta spec

El diseño de detalle tiene tres secciones: Datos del viaje, Gastos y Rendimiento. Las dos últimas traen captura, cálculos y formularios propios. Se dividió en tres specs:

- **SPEC 04 (esta):** navegación desde Monitor, ruta, encabezado y "Datos del viaje".
- **SPEC 05:** Gastos (alta, baja, desglose por concepto y utilidad). Agrega las pestañas en móvil.
- **SPEC 06:** Rendimiento (lecturas, km/L y edición de lecturas).

Para que el detalle muestre también los viajes registrados con "Nuevo viaje", la lista de viajes deja de vivir en el estado local de Monitor y pasa a un store de Zustand.

Referencias visuales:

- Escritorio: `C:\Users\bgodinez\Downloads\Detalle de viaje · Web-html\DetalleViaje.dc.html` (preview 1440×1960).
- Móvil: `C:\Users\bgodinez\Downloads\Detalle de viaje · Móvil-html\DetalleViajeMovil.dc.html` (preview 390×844, pestaña "Resumen").

---

## Alcance

**Entra:**

- Store `useViajesStore` en `src/stores/viajes.store.js` con la lista de viajes y `agregarViaje`. Monitor lee y registra viajes en el store.
- Componentes de estado de viaje movidos de `Monitor/Components/ViajesTabla.jsx` a `src/ui/EstadoViaje`: `ChipTimbrado`, `ChipFechaPago`, `ChipPagado` y `TipoPago`.
- Componente `Menu` en `src/ui`: botón kebab que despliega una lista de opciones de navegación.
- Tabla de Monitor (escritorio): el kebab deshabilitado de cada fila se reemplaza por `Menu` con la opción "Ver detalle".
- Tarjetas de Monitor (móvil): botón "Ver detalle" habilitado en la tarjeta desplegada.
- Página `DetalleViaje` en `/monitor/:id`, dentro de `ProtectedRoute` → `AppLayout`:
  - Escritorio:
    - Enlace "Monitor de viajes" para volver.
    - "Viaje 222" en acento y la fecha.
    - `h1` "Origen → Destino." con punto de acento.
    - Botones "Editar viaje" y "Registrar pago" deshabilitados.
    - Sección "Datos del viaje" con 9 campos y el cuadro "Cobro al cliente".
  - Móvil:
    - Barra con flecha para volver y "Viaje 222 · 11/11/2026".
    - "Origen →" y el `h1` "Destino.".
    - Contenido de la pestaña "Resumen" del diseño, sin pestañas.
    - Botones deshabilitados al final.
  - Mensaje "No encontramos el viaje <id>." cuando el id no existe.
- Animaciones de entrada del diseño, desactivadas con `prefers-reduced-motion: reduce`.

**Fuera de alcance (para specs futuras):**

- Sección Gastos y pestaña "Gastos" (SPEC 05).
- Sección Rendimiento y pestaña "Rendimiento" (SPEC 06).
- Pestañas en móvil y el kebab "Más acciones" del encabezado móvil.
- Funcionalidad de "Editar viaje" y "Registrar pago".
- Otras opciones del menú de la tabla.
- Conservar el filtro, la página y las filas por página de Monitor al volver del detalle.
- Petición al backend (`GET /viajes/:id`) y estados de carga y error.
- Persistencia de los viajes entre recargas.
- Mover `viajes.data.js` fuera de `src/pages/Monitor`.
- Mostrar "—" cuando un viaje no tiene contenedor.

---

## Modelo de datos

El viaje no cambia. Es el modelo de SPEC 02 (`id`, `origen`, `destino`, `fechaViaje`, `importe`, `iva`, `tipoPago`, `chofer`, `camion`, `contenedor`, `cliente`, `timbrado`, `fechaPago`, `pagado`).

### Store de viajes

```js
// src/stores/viajes.store.js
import { viajes as viajesIniciales } from "../pages/Monitor/viajes.data"

useViajesStore = {
  viajes: viajesIniciales,          // ordenados por id descendente
  agregarViaje: (viaje) => {}       // lo agrega al inicio de la lista
}
```

- Se exporta desde `src/stores/index.js`.
- Sin `persist`: recargar la página vuelve a los 23 viajes de ejemplo.
- Monitor deja de tener `viajes` en `useState`. Lee `viajes` del store, y `registrarViaje` arma el viaje como en SPEC 03 y llama `agregarViaje`.
- `RegistrarViajeModal` sigue derivando sus opciones de `viajes.data.js`, sin cambios.

### Componentes de estado (`src/ui/EstadoViaje/EstadoViaje.jsx`)

Se mueven sin cambiar su comportamiento. Se exportan desde `src/ui/index.js`.

```jsx
<ChipTimbrado timbrado="pendiente" className />            // "Pendiente" | "No aplica"
<ChipFechaPago fechaPago={null} className />                // "Pendiente" | fecha dd/mm/aaaa
<ChipPagado pagado={false} textoPendiente="Pendiente" className />
<TipoPago tipoPago="transferencia" size={16} />             // ícono + texto
```

- Estilos en `EstadoViaje.module.css`: `.chip`, `.chipPendiente`, `.chipOk` y `.chipNoAplica`, con los mismos valores que hoy tienen en `Monitor.module.css`.
- Prop nueva `className` (opcional) en los tres chips, para ajustar el tamaño de letra desde quien los usa. Reemplaza al selector `.cardChip .chip` de Monitor, que deja de funcionar al mover la clase a otro CSS Module.
- `ViajesTabla`, `ViajesTarjetas` y `RegistrarViajeModal` los importan desde `src/ui`.

### `Menu` (`src/ui/Menu/Menu.jsx`)

```jsx
<Menu
  label="Acciones del viaje 222"                          // aria-label del botón kebab
  items={[{ label: "Ver detalle", to: "/monitor/222" }]}  // opciones de navegación
/>
```

Activador:

- `button` de 44×44 con el ícono kebab de tres puntos de la tabla actual.
- Lleva `aria-haspopup="menu"`, `aria-expanded` y `aria-controls`.

Lista:

- Elemento con `popover="auto"` y `role="menu"`, para que se dibuje en la capa superior y no lo recorte el scroll horizontal de la tabla.
- Al abrir, se coloca con `position: fixed` bajo el botón, alineado a su borde derecho, con coordenadas tomadas de `getBoundingClientRect()`.
- Cada opción es un `Link` de react-router con `role="menuitem"` y `tabIndex={-1}`.
- Estilo: fondo `#F4F4F4`, borde `1px solid #1E2226`, opciones de 44px de alto y 14px, hover `#DFE2E4`.

Comportamiento:

- Clic, Enter, Espacio o flecha abajo en el botón abre el menú y pone el foco en la primera opción.
- Flecha arriba y flecha abajo recorren las opciones en ciclo. Inicio y Fin van a la primera y a la última.
- Escape cierra el menú y devuelve el foco al botón.
- Tab cierra el menú.
- Un clic fuera cierra el menú. Lo resuelve el `popover="auto"` nativo.
- Elegir una opción navega a su `to` y cierra el menú.
- El scroll de la ventana o de la tabla y el redimensionado cierran el menú, para que no quede flotando lejos del botón.

### Ruta y búsqueda del viaje

```js
// src/app.router.jsx, dentro de AppLayout
{ path: "/monitor/:id", element: <DetalleViaje /> }

// DetalleViaje.jsx
const { id } = useParams()
const viaje = useViajesStore((state) => state.viajes.find((v) => v.id === Number(id)))
```

- `/monitor/abc` y `/monitor/999` no encuentran viaje y muestran el mensaje de no encontrado.
- El `NavLink` "Monitor" de `AppLayout` queda activo en `/monitor/:id` sin cambios, porque no usa `end`.

### Contenido de "Datos del viaje"

| Etiqueta       | Valor                                                      |
| -------------- | ---------------------------------------------------------- |
| Chofer         | `chofer`                                                   |
| Camión         | `camion`                                                   |
| Contenedor     | `contenedor` (letter-spacing 0.02em; vacío si es `""`)     |
| Cliente        | `cliente`                                                  |
| Tipo de pago   | `<TipoPago>` (ícono + texto)                               |
| Fecha de viaje | `formatearFecha(fechaViaje)`                               |
| Timbrado       | `<ChipTimbrado>`                                           |
| Fecha de pago  | `<ChipFechaPago>`                                          |
| Pagado         | `<ChipPagado>`                                             |

Cuadro "Cobro al cliente":

```js
Importe  = formatearMoneda(importe)
IVA 16%  = formatearMoneda(iva)          // $0.00 cuando no se facturó
Total    = formatearMoneda(importe + iva)
```

Con el viaje 222: $52,000.00, $8,320.00 y $60,320.00.

### Medidas del diseño

Escritorio (más de 640px):

- Enlace "Monitor de viajes": 14px, `#4F555B`, con chevrón izquierdo de 16px.
- Columna lateral de 200px con "Viaje 222" (14px, acento) y la fecha (14px, `#4F555B`).
- `h1`: `clamp(44px, 5.4vw, 80px)`, peso 500 y letter-spacing −0.035em. La flecha va en `#8A9096` y el punto en acento.
- Botones de 48px: "Editar viaje" con borde `#1E2226` y fondo transparente, y "Registrar pago" sólido `#1E2226`. Cada uno lleva su ícono del diseño.
- Sección con borde superior `1px solid #1E2226`. Lateral de 200px con "Datos del viaje" (15px, peso 500) y "Lo que registraste al darlo de alta en el monitor." (14px, `#4F555B`).
- Campos en cuadrícula de 3 columnas con separación de 24px × 32px. Etiqueta de 12px `#5C6268` y valor de 17px.
- Cuadro de cobro: entre 260px y 300px de ancho, fondo `#E9EBEC` y padding de 20px × 22px. Los totales usan números tabulares. Total a 26px, peso 600.

Móvil (640px o menos):

- Barra superior:
  - Flecha de 44×44, que es un `Link` con `aria-label="Volver a Monitor"`.
  - "Viaje 222 · 11/11/2026" en 13px y acento.
  - A la derecha, un espacio vacío de 44px para centrar el texto.
- "Manzanillo →" en 13px `#5C6268`. `h1` "Puebla." a 40px.
- Seis campos (Chofer, Camión, Contenedor, Cliente, Tipo de pago y Fecha de viaje) en 2 columnas. Valor a 15px.
- Timbrado, Fecha de pago y Pagado en 3 columnas, tras un borde superior `1px dashed #CDD1D5`.
- Cuadro de cobro a ancho completo, con padding de 18px × 20px y Total a 24px.
- "Editar viaje" (borde) y "Registrar pago" (sólido), deshabilitados, en una fila con `flex: 1`.
- La página hace scroll normal, como decidió SPEC 02.

### Accesibilidad del encabezado

- Hay un solo `h1` para los dos tamaños. Contiene el origen, la flecha (`aria-hidden`) con un " a " oculto visualmente, el destino y el punto (`aria-hidden`). Así se lee "Manzanillo a Puebla".
- En móvil, el origen se muestra arriba del destino con CSS. No se duplica el `h1`.
- El enlace "Monitor de viajes" (escritorio) y la flecha (móvil) se renderizan los dos y se alternan con CSS. La flecha queda fuera del árbol de accesibilidad en escritorio con `display: none`.

### Viaje no encontrado

```text
No encontramos el viaje 999.     ← punto en acento
← Monitor de viajes              ← Link a /monitor
```

El mensaje se muestra en 15px `#4F555B`, dentro del panel del layout.

---

## Archivos

Nuevos:

- `src/stores/viajes.store.js`
- `src/ui/EstadoViaje/EstadoViaje.jsx` y `EstadoViaje.module.css`
- `src/ui/Menu/Menu.jsx` y `Menu.module.css`
- `src/pages/DetalleViaje/DetalleViaje.jsx` y `DetalleViaje.module.css`

Modificados:

- `src/stores/index.js`: exporta `useViajesStore`.
- `src/ui/index.js`: exporta `ChipTimbrado`, `ChipFechaPago`, `ChipPagado`, `TipoPago` y `Menu`.
- `src/pages/index.js`: exporta `DetalleViaje`.
- `src/app.router.jsx`: ruta `/monitor/:id`.
- `src/pages/Monitor/Monitor.jsx`: viajes desde el store.
- `src/pages/Monitor/Components/ViajesTabla.jsx`:
  - Quita los chips y `TipoPago`, que ahora vienen de `src/ui`.
  - Usa `Menu` en la columna Acciones.
- `src/pages/Monitor/Components/ViajesTarjetas.jsx`: importa desde `src/ui` y agrega "Ver detalle".
- `src/pages/Monitor/Components/RegistrarViajeModal.jsx`: importa `ChipTimbrado` desde `src/ui`.
- `src/pages/Monitor/Monitor.module.css`:
  - Quita los estilos de chips, `.kebab` y `.cardChip .chip`.
  - Agrega la clase de tamaño de chip para la tarjeta y el estilo del botón "Ver detalle".

Si `DetalleViaje.jsx` pasa de unas 150 líneas, el encabezado y la sección "Datos del viaje" se extraen a `src/pages/DetalleViaje/Components/`, igual que en Monitor.

---

## Plan de implementación

1. **Store de viajes.** Crear `viajes.store.js` y exportarlo. En Monitor, quitar el `useState` de viajes, leer `viajes` del store y llamar `agregarViaje` en `registrarViaje`. Prueba manual: Monitor se ve igual y registrar un viaje lo muestra primero con id 223.
2. **Mover los componentes de estado a `src/ui`.** Crear `EstadoViaje.jsx` y su CSS Module con los chips y `TipoPago`, y agregar `className` a los chips. Exportarlos desde `src/ui/index.js`. Actualizar los imports de `ViajesTabla`, `ViajesTarjetas` y `RegistrarViajeModal`. Quitar los estilos de chips de `Monitor.module.css` y cambiar `.cardChip .chip` por una clase que se pase con `className`. Prueba manual: tabla, tarjetas y modal se ven igual que antes.
3. **Ruta y página mínima.** Crear `DetalleViaje.jsx` que busca el viaje por `id` y muestra un `h1` con "Origen → Destino" o el mensaje de no encontrado con su enlace. Exportarlo y registrar `/monitor/:id`. Prueba manual: `/monitor/222` muestra "Manzanillo → Puebla" y `/monitor/999` muestra "No encontramos el viaje 999.".
4. **Componente `Menu`.** Crearlo según el modelo, con popover, posición fija, teclado, cierre y foco. Exportarlo. En `ViajesTabla`, reemplazar el kebab deshabilitado por `<Menu label="Acciones del viaje <id>" items={[{ label: "Ver detalle", to: "/monitor/<id>" }]} />` y quitar `.kebab` de `Monitor.module.css`. Prueba manual: en la última fila el menú se ve completo, sin recortarse, y "Ver detalle" lleva al detalle.
5. **"Ver detalle" en las tarjetas móviles.** En la tarjeta desplegada, agregar arriba de los botones actuales un `Button` "Ver detalle" de ancho completo que navega con `useNavigate` a `/monitor/<id>`. Prueba manual: a 390px, desplegar la tarjeta 222 y pulsar "Ver detalle" abre su detalle.
6. **Encabezado de escritorio.** Maquetar el enlace "Monitor de viajes", la columna "Viaje <id>" con la fecha, el `h1` accesible con punto animado y los botones "Editar viaje" y "Registrar pago" deshabilitados con sus íconos. Usar `Button` con `className` para el estilo con borde. Agregar las animaciones `rise`, `fade` y `pop` con retrasos del diseño. Prueba manual: a 1440px coincide con el diseño.
7. **Sección "Datos del viaje" en escritorio.** Maquetar la sección con su lateral, la cuadrícula de 9 campos y el cuadro "Cobro al cliente". Prueba manual: el viaje 222 muestra los valores del diseño. Un viaje en efectivo sin facturar muestra IVA $0.00 y "No aplica".
8. **Vista móvil.** Agregar la barra con flecha, el origen sobre el `h1`, la cuadrícula de 2 columnas, la fila de estados con borde discontinuo, el cuadro de cobro y los botones en fila. Ocultar el enlace "Monitor de viajes", la columna lateral y el lateral de la sección. Prueba manual: a 390×844 coincide con la pestaña "Resumen" del diseño, sin pestañas ni kebab.

---

## Criterios de aceptación

- [ ] `pnpm lint` termina sin errores.
- [ ] `pnpm build` termina sin errores.
- [ ] Sin sesión, abrir `/monitor/222` redirige a `/login`.
- [ ] En escritorio, cada fila de la tabla tiene un botón kebab habilitado con `aria-label` "Acciones del viaje <id>", `aria-haspopup="menu"` y `aria-expanded`.
- [ ] Pulsar el kebab abre un menú con la única opción "Ver detalle", y el foco queda en esa opción.
- [ ] El menú del último viaje visible de la tabla se ve completo, sin que lo recorte el contenedor con scroll.
- [ ] Escape cierra el menú y devuelve el foco al kebab. Un clic fuera del menú lo cierra.
- [ ] Se puede abrir el menú con Enter y con flecha abajo, y elegir "Ver detalle" con Enter.
- [ ] Hacer scroll con el menú abierto lo cierra.
- [ ] "Ver detalle" del viaje 222 navega a `/monitor/222`.
- [ ] En móvil, la tarjeta desplegada muestra "Ver detalle" habilitado sobre "Editar viaje" y "Registrar pago", que siguen deshabilitados. Al pulsarlo navega al detalle del viaje.
- [ ] En `/monitor/222` el ítem "Monitor" de la navegación tiene `aria-current="page"`.
- [ ] A 1440px, `/monitor/222` muestra:
  - El enlace "Monitor de viajes", "Viaje 222", "11/11/2026" y el `h1` "Manzanillo → Puebla." con la flecha gris y el punto en acento.
  - Los botones "Editar viaje" y "Registrar pago" deshabilitados.
- [ ] La sección "Datos del viaje" del viaje 222 muestra:
  - Jaime Godínez, International Prostar, WHSU8528069, Martín Corona.
  - "Transferencia" con su ícono y 11/11/2026.
  - Tres chips "Pendiente".
- [ ] El cuadro "Cobro al cliente" del viaje 222 muestra Importe $52,000.00, IVA 16% $8,320.00 y Total $60,320.00.
- [ ] El viaje 194 muestra "25/06/2026" con chip de acento en "Fecha de pago".
- [ ] Un viaje con `iva: 0` muestra IVA 16% $0.00 y un Total igual al importe.
- [ ] El `h1` se lee como "Manzanillo a Puebla" en un lector de pantalla.
- [ ] Pulsar "Monitor de viajes" vuelve a `/monitor` con el buscador vacío y la página 1.
- [ ] Registrar un viaje con "Nuevo viaje" y abrir "Ver detalle" en él muestra sus datos (id 223).
- [ ] Volver del detalle a Monitor sigue mostrando el viaje 223 registrado en la sesión.
- [ ] Recargar la página quita el viaje 223, y `/monitor/223` muestra "No encontramos el viaje 223.".
- [ ] `/monitor/999` y `/monitor/abc` muestran "No encontramos el viaje <id>." con el enlace "Monitor de viajes".
- [ ] A 390×844, `/monitor/222` muestra:
  - La flecha "Volver a Monitor", "Viaje 222 · 11/11/2026", "Manzanillo →" y el `h1` "Puebla.".
  - Los seis campos en 2 columnas y los tres estados en 3 columnas tras un borde discontinuo.
  - El cuadro de cobro y los dos botones deshabilitados.
- [ ] A 390×844 no hay pestañas, ni kebab "Más acciones", ni scroll horizontal.
- [ ] A 641px o más se ve la vista de escritorio; a 640px o menos, la vista móvil.
- [ ] La tabla, las tarjetas y el modal de registro de Monitor se ven igual que antes, salvo el kebab habilitado y el botón "Ver detalle".
- [ ] No queda ningún import de chips o de `TipoPago` desde `Monitor/Components/ViajesTabla.jsx`.
- [ ] Las animaciones de entrada corren al cargar y no corren con `prefers-reduced-motion: reduce`.
- [ ] Todos los textos visibles están en español.

---

## Decisiones

- **Sí:** dividir el diseño en tres specs: datos (04), gastos (05) y rendimiento (06). Decisión del usuario. Cada una queda verificable por separado.
- **No:** una sola spec con las tres secciones. Mezclaba rutas, store, dos formularios y cálculos.
- **No:** mostrar Gastos y Rendimiento en solo lectura en esta spec. Se descartó.
- **Sí:** store de Zustand `useViajesStore`. Decisión del usuario. Sin él, el detalle no ve los viajes registrados y Monitor los pierde al desmontarse. AGENTS.md lo permite porque dos módulos comparten el estado.
- **No:** que el detalle lea solo `viajes.data.js`. Daría "no encontrado" para los viajes registrados.
- **Sí:** `viajes.data.js` se queda en `src/pages/Monitor` y el store lo importa desde ahí. Decisión del usuario. Es una excepción temporal a la dirección de dependencias (un store que importa de una página) y se elimina con el backend.
- **Sí:** `RegistrarViajeModal` sigue derivando sus opciones del archivo, no del store. Decisión del usuario.
- **Sí:** ruta `/monitor/:id`. Decisión del usuario. El `NavLink` "Monitor" queda activo sin cambios.
- **No:** `/viajes/:id`. Obligaba a ajustar la navegación.
- **Sí:** "Ver detalle" vive dentro del kebab de la tabla. Decisión del usuario.
- **No:** un enlace junto al kebab, ni reemplazar el kebab por un enlace. Se descartaron.
- **Sí:** `Menu` en `src/ui` con una sola opción, "Ver detalle". Decisión del usuario. Usa la excepción de `CLAUDE.md` para crear componentes faltantes. Las otras acciones se agregan cuando existan.
- **Sí:** `Menu` solo acepta opciones de navegación (`{ label, to }`). Es lo único que se necesita hoy. Las opciones con acción (`onSelect`) o deshabilitadas se agregan cuando una spec las pida.
- **Sí:** la lista del menú usa `popover="auto"` con posición fija calculada al abrir. El contenedor de la tabla tiene `overflow-x: auto` y recortaría un menú con `position: absolute`. El popover nativo también resuelve el clic fuera y la capa superior.
- **No:** CSS Anchor Positioning. Su soporte todavía no es general.
- **No:** una librería de menús. Se resuelve con la plataforma.
- **Sí:** en móvil, "Ver detalle" es un `Button` de `src/ui` que navega con `useNavigate`. Decisión del usuario sobre la ubicación. Usar `Button` cumple la regla de reutilizar `src/ui`.
- **No:** que tocar la tarjeta abra el detalle directamente. Rompería el despliegue de SPEC 02.
- **Sí:** chips y `TipoPago` se mueven a `src/ui/EstadoViaje`. Decisión del usuario. AGENTS.md pide mover a `src/ui` lo que comparten varios módulos.
- **Sí:** prop `className` en los chips. El tamaño de letra cambia según el lugar (13px en la tabla, 12px en la tarjeta, 14px en el detalle), y los selectores descendientes no cruzan CSS Modules.
- **Sí:** "Editar viaje" y "Registrar pago" visibles y deshabilitados en el detalle. Decisión del usuario, con el mismo criterio de SPEC 02.
- **Sí:** en móvil, sin pestañas y sin kebab "Más acciones" en esta spec. Decisión del usuario. Las pestañas llegan en SPEC 05, cuando haya una segunda sección.
- **Sí:** un id inexistente muestra un mensaje en la página con enlace de regreso. Decisión del usuario.
- **No:** redirigir a `/monitor`. El usuario no sabría qué pasó, y el toast actual solo es de éxito.
- **Sí:** Monitor arranca limpio al volver del detalle. Decisión del usuario. Conservar el filtro va en otra spec.
- **Sí:** Tipo de pago muestra ícono y texto también en móvil. El diseño móvil solo muestra el texto, pero reutilizar `TipoPago` tal cual evita una variante.
- **Sí:** un solo `h1` para escritorio y móvil, acomodado con CSS. Duplicarlo daría dos encabezados de nivel 1 en el árbol de accesibilidad.
- **Sí:** la vista móvil hace scroll normal de página. Es el mismo criterio de SPEC 02, frente al scroll interno del marco fijo del diseño.
- **Sí:** el Total se calcula en el componente como `importe + iva`. Es una suma sin reglas, y un helper no aportaría.
- **Sí:** acento `#00798A`, breakpoint `max-width: 640px` y animaciones repetidas en el CSS Module de la página, como en SPEC 02 y SPEC 03.

---

## Riesgos

| Riesgo                                                                  | Mitigación                                                                                                                   |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Mover los chips cambia su apariencia en la tabla, las tarjetas o el modal | Los estilos se copian con los mismos valores. Hay un criterio de aceptación para comparar Monitor antes y después.          |
| El menú queda desalineado si la página o la tabla hacen scroll           | El scroll y el redimensionado cierran el menú.                                                                               |
| `popover` no existe en navegadores viejos                                | Los navegadores actuales lo soportan (Baseline 2024). En uno sin soporte, la lista no aparece y la tabla sigue funcionando. |
| Al cerrar el popover con un clic fuera, el foco se pierde                | El clic fuera deja el foco donde el usuario hizo clic, que es lo esperado. Con Escape se devuelve al kebab de forma explícita. |
| El store importa desde `src/pages` y crea una dependencia invertida      | Es temporal y está documentado. Se elimina cuando llegue el servicio de viajes.                                              |
| `Number(id)` acepta valores como `"222.0"` o `" 222"`                     | Se aceptan: apuntan al mismo viaje y no rompen nada.                                                                         |
| Los viajes registrados se pierden al recargar                            | Es esperado sin backend y está en los criterios.                                                                             |

---

## Lo que **no** entra en esta spec

- Gastos (SPEC 05) y Rendimiento (SPEC 06).
- Pestañas y kebab "Más acciones" en el detalle móvil.
- Editar viaje y registrar pago.
- Más opciones en el menú de la tabla.
- Conservar filtro, página y filas de Monitor al volver.
- Petición al backend, estados de carga y error, y persistencia entre recargas.
- Mover `viajes.data.js` a otra carpeta.
- Guion para contenedor vacío.

Cada uno de estos, si llega, va en su propia spec.
