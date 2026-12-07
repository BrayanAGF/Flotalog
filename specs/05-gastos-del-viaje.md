# SPEC 05 — Detalle de viaje: gastos y utilidad

> **Estado:** Implementado
> **Depende de:** SPEC 03, SPEC 04
> **Fecha:** 2026-12-07
> **Objetivo:** Agregar al detalle de viaje la sección "Gastos", donde se capturan, listan y eliminan los gastos del viaje con su desglose por concepto y la utilidad, y en móvil las pestañas "Resumen" y "Gastos", según los diseños `Detalle de viaje · Web` y `Detalle de viaje · Móvil`.

---

## Por qué existe esta spec

SPEC 04 dividió el diseño del detalle en tres specs. Esta es la segunda: la sección Gastos. Con ella el detalle móvil tiene por fin dos secciones, así que aquí llegan las pestañas que SPEC 04 dejó fuera. Rendimiento sigue en SPEC 06.

No hay backend. Los gastos viven en el estado local de la sección y se pierden al salir del detalle. Es una decisión del usuario mientras no exista el servicio.

Referencias visuales:

- Escritorio: `C:\Users\bgodinez\Downloads\Detalle de viaje · Web-html\DetalleViaje.dc.html` (preview 1440×1960, sección "Gastos").
- Móvil: `C:\Users\bgodinez\Downloads\Detalle de viaje · Móvil-html\DetalleViajeMovil.dc.html` (preview 390×844, pestaña "Gastos" y hoja "Nuevo gasto").

---

## Alcance

**Entra:**

- Sección "Gastos" en `/monitor/:id`, debajo de "Datos del viaje":
  - Escritorio:
    - Lateral con "Gastos" y su descripción.
    - Formulario en línea (Concepto, Descripción, Fecha, Monto y "Agregar gasto").
    - Tabla de gastos con botón de eliminar por fila.
    - Panel "Por concepto" con barra de colores, total por concepto, total del viaje, total de gastos, utilidad y margen.
  - Móvil:
    - Total de gastos y utilidad con margen.
    - Barra de colores.
    - Lista de gastos con botón de eliminar.
    - Botón "Agregar gasto" que abre el `Modal` de `src/ui` (hoja inferior) con el mismo formulario.
- Formulario de gasto con Formik + Yup, reutilizado en escritorio y en la hoja móvil.
- Confirmación antes de eliminar, con el `Modal` de `src/ui`.
- Toasts "Gasto agregado." y "Gasto eliminado.".
- Destello de la fila nueva en la tabla de escritorio.
- Estado vacío "Este viaje aún no tiene gastos.".
- Pestañas "Resumen" y "Gastos" en el detalle móvil, con teclado.
- Catálogo fijo de 7 conceptos con su color.
- Helpers `desglosarGastos` y `formatearPorcentaje`.

**Fuera de alcance (para specs futuras):**

- Sección Rendimiento y su pestaña (SPEC 06).
- Kebab "Más acciones" del encabezado móvil.
- Editar un gasto.
- Deshacer una eliminación.
- Conservar los gastos al salir del detalle o al recargar (store, persistencia o backend).
- Petición al backend (`GET`/`POST`/`DELETE` de gastos) y estados de carga y error.
- Catálogo real de conceptos.
- Gastos de ejemplo en los datos.
- Recordar la pestaña activa al recargar o en la URL.
- Funcionalidad de "Editar viaje" y "Registrar pago".

---

## Modelo de datos

### Gasto

```js
{
  id: 1,                       // max(ids) + 1 dentro del viaje; empieza en 1
  fecha: "2026-12-07",         // ISO del input date
  concepto: "Diésel",          // nombre del catálogo
  descripcion: "",             // "" si se dejó vacía
  monto: 8415                  // número > 0, máximo 2 decimales
}
```

### Estado local de `GastosViaje`

```js
gastos: []            // useState; todos los viajes arrancan sin gastos
ultimoAgregado: null  // id del último gasto agregado, para el destello de la fila
porEliminar: null     // gasto que espera confirmación, o null
hojaAbierta: false    // hoja "Nuevo gasto" en móvil
```

- `DetalleViaje` renderiza `<GastosViaje key={viaje.id} viaje={viaje} />`. El `key` reinicia los gastos si cambia el viaje.
- Salir del detalle descarta los gastos. Volver al mismo viaje lo muestra sin gastos.
- La lista se muestra ordenada por `fecha` ascendente y, a igual fecha, por `id` ascendente. Igual en escritorio y en móvil.

### Estado local de `DetalleViaje` (cambio)

```js
seccion: "resumen"    // useState; "resumen" | "gastos"; solo tiene efecto a ≤640px
```

### Catálogo de conceptos (`src/pages/DetalleViaje/conceptosGasto.js`)

```js
export const conceptosGasto = [
  { nombre: "Diésel",       color: "#1E2226" },
  { nombre: "Casetas",      color: "#00798A" },
  { nombre: "Viáticos",     color: "#B4530A" },
  { nombre: "Maniobras",    color: "#7C8AA0" },
  { nombre: "Reparaciones", color: "#5B3F8C" },
  { nombre: "Pensión",      color: "#A3A9AE" },
  { nombre: "Otro",         color: "#C9CDD1" }
]
```

- El orden del arreglo es el orden de las opciones del select.
- Se elimina cuando exista un catálogo real.

### Formulario de gasto (Formik)

```js
validateOnBlur: false
validateOnChange: false
initialValues: {
  Concepto: "",
  Descripcion: "",
  Fecha: obtenerFechaHoy(),
  Monto: ""
}
```

| Campo         | Reglas de Yup                                                         | Mensajes                                                                                                                   |
| ------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `Concepto`    | `string`, requerido, `oneOf` los nombres del catálogo                 | "Selecciona un concepto"                                                                                                   |
| `Descripcion` | `string`, `trim`, opcional, máx. 100                                  | "La descripción no puede tener más de 100 caracteres"                                                                      |
| `Fecha`       | `string`, requerido                                                   | "La fecha es requerida"                                                                                                    |
| `Monto`       | `number`, requerido, mayor a 0, máximo 2 decimales (mismas reglas que `Importe` en SPEC 03) | "El monto es requerido" / "El monto debe ser un número" / "El monto debe ser mayor a 0" / "El monto admite máximo 2 decimales" |

- Controles de `src/ui`:
  - Concepto: `Select` con placeholder "Selecciona concepto".
  - Descripción: `Input` con placeholder "p. ej. Caseta Zapotlanejo".
  - Fecha: `Input type="date"` con ícono de calendario, como en SPEC 03.
  - Monto: `Input` con `icon="$"`, `type="text"`, `inputMode="decimal"` y placeholder "0.00".
- Asterisco en acento en Concepto, Fecha y Monto, como en SPEC 03.
- Los ids de los campos se generan con `useId`, porque el formulario puede existir dos veces en el DOM (escritorio y hoja móvil).
- Los errores se muestran al pulsar "Agregar gasto", bajo cada campo. Tras un envío fallido, el foco va al primer campo con error.
- Al agregar:
  - El gasto se arma como `{ id, fecha: Fecha, concepto: Concepto, descripcion: Descripcion.trim(), monto: Number(Monto) }`.
  - Se llama `mostrarToast("Gasto agregado.")`.
  - Escritorio: el formulario vuelve a los valores iniciales, pero conserva la última `Fecha`, y el foco va a Concepto.
  - Móvil: la hoja se cierra.

### Cálculos

```js
totalGastos  = suma de gasto.monto
totalViaje   = viaje.importe + viaje.iva
utilidad     = totalViaje - totalGastos
margen       = totalViaje ? utilidad / totalViaje : 0
desglose     = desglosarGastos(gastos)   // [{ concepto, total }], de mayor a menor total
porcentaje   = total del concepto / totalGastos   // ancho de su tramo en la barra
```

- La utilidad se calcula sobre el total con IVA. Decisión del usuario.
- Utilidad negativa se muestra en `#B23A0A`.
- Ejemplo con el viaje 222 (total $60,320.00), Diésel $8,415.00 y Casetas $2,310.00:
  - Total de gastos $10,725.00.
  - Utilidad $49,595.00.
  - Margen 82.2%.

### Helpers nuevos (exportados desde `src/helpers/index.js`)

| Función                          | Archivo       | Ejemplo                                                                                       |
| -------------------------------- | ------------- | --------------------------------------------------------------------------------------------- |
| `desglosarGastos(gastos)`        | `calculos.js` | Casetas $2,310, Diésel $8,415 y Casetas $3,590 → `[{ concepto: "Diésel", total: 8415 }, { concepto: "Casetas", total: 5900 }]` |
| `formatearPorcentaje(fraccion)`  | `formato.js`  | `0.8222` → `"82.2%"`; `-0.0972` → `"-9.7%"`; siempre 1 decimal                                |

- `desglosarGastos` redondea cada total a 2 decimales, como `calcularIva`.

### Confirmación de eliminar

```jsx
<Modal
  open={porEliminar !== null}
  onClose={cancelar}
  title="Eliminar gasto"            // el Modal agrega el punto de acento
  footer={<>"Cancelar" (borde, data-autofocus) · "Eliminar" (sólido)</>}
>
  Se eliminará el gasto Casetas de $2,310.00 del 11/11/2026. Esta acción no se puede deshacer.
</Modal>
```

- "Eliminar" quita el gasto, cierra el modal y llama `mostrarToast("Gasto eliminado.")`.
- "Cancelar", la X, Escape y el arrastre en móvil cierran sin eliminar.
- Tras eliminar, el foco va al contenedor de la lista (`tabIndex={-1}`, `aria-label="Lista de gastos"`). El botón que abrió el modal ya no existe.
- El botón de eliminar de cada gasto lleva `aria-label="Eliminar gasto <concepto> de <monto>"`.

### Pestañas móviles (`src/pages/DetalleViaje/Components/PestanasViaje.jsx`)

```jsx
<PestanasViaje seccion="resumen" onChange={(seccion) => {}} />
```

- `div role="tablist"` con `aria-label="Secciones del viaje"` y dos `button role="tab"`: "Resumen" y "Gastos".
- Cada pestaña lleva `aria-selected` y `aria-controls` hacia el `id` de su sección (`seccion-resumen` en "Datos del viaje", `seccion-gastos` en "Gastos").
- Foco itinerante: solo la pestaña activa tiene `tabIndex={0}`. Flecha izquierda y flecha derecha cambian de pestaña en ciclo. Inicio y Fin van a la primera y a la última.
- Se ve solo a ≤640px, entre el `h1` y el contenido.
- `DetalleViaje` pone `data-seccion={seccion}` en `.page`. A ≤640px, el CSS oculta:
  - Con "resumen": la sección Gastos.
  - Con "gastos": "Datos del viaje" y los botones "Editar viaje" y "Registrar pago".
- A 641px o más, `seccion` no tiene efecto y se ven las dos secciones.

### Medidas del diseño

Escritorio (más de 640px):

- Sección con el mismo estilo que "Datos del viaje": borde superior `1px solid #1E2226` y lateral de 200px.
- Lateral: "Gastos" (15px, peso 500) y "Todo lo que costó mover este viaje. Se descuentan del total cobrado." (14px, `#4F555B`).
- Formulario en línea:
  - Fondo `#E9EBEC` y padding de 20px × 22px.
  - Cuadrícula `1.1fr 1.6fr 0.9fr 0.9fr auto` con separación de 16px × 24px.
  - Botón "Agregar gasto" sólido de 48px con ícono "+", alineado con los campos.
- Tabla:
  - Columnas Fecha, Concepto, Descripción, Monto (a la derecha, peso 600) y Acciones (encabezado solo para lector de pantalla).
  - Encabezados de 12px `#4F555B` con borde inferior `1px solid #1E2226`. Celdas de 14px con padding de 12px × 14px y borde `1px solid #DADDE0`.
  - Concepto con un cuadro de color de 8px, peso 500.
  - Descripción vacía muestra "—".
  - Botón de eliminar de 44×44 con ícono de bote, hover `#DFE2E4`.
  - Contenedor con `overflow-x: auto` y tabla de `min-width: 560px`.
  - Fila nueva: animación `flash` de 1.6s de `#D3E7E9` a transparente.
- Panel lateral de 260px a 300px:
  - "Por concepto" (12px, `#4F555B`).
  - Barra de 10px, fondo `#DADDE0`, un tramo por concepto con su color y su porcentaje.
  - Una fila por concepto: cuadro de color, nombre y total.
  - Separador `1px solid #1E2226`.
  - "Total del viaje" con `importe + iva`.
  - "Total de gastos" con "− $x".
  - "Utilidad" (14px, peso 500) y su valor a 26px, peso 600.
  - "<margen> del total" (13px, `#4F555B`, a la derecha).
  - Números tabulares.

Móvil (640px o menos):

- Pestañas: alto de 48px, 15px, peso 500, `#5C6268`. La activa en `#1E2226` con borde inferior de 2px. El `tablist` lleva borde inferior `1px solid #CDD1D5` a todo el ancho del panel.
- Dos columnas: "Total de gastos" y "Utilidad · <margen>" (alineada a la derecha). Valores a 22px, peso 600.
- Barra de 8px.
- Lista con borde superior `1px solid #1E2226`. Cada fila:
  - Concepto con su color.
  - "dd/mm/aaaa · descripción" en 13px `#5C6268`, cortada con puntos suspensivos. Descripción vacía muestra "Sin descripción".
  - Monto a 16px, peso 600.
  - Botón de eliminar de 44×44.
- Botón "Agregar gasto" sólido a ancho completo, con ícono "+".
- Hoja "Nuevo gasto": `Modal` con título "Nuevo gasto". Concepto y Descripción a ancho completo; Fecha y Monto en dos columnas; botón "Agregar gasto" a ancho completo al final.
- El formulario en línea y el panel "Por concepto" no se muestran.

### Animaciones

- La sección entra con `rise` y retraso `d6`, como el diseño.
- El contenido de cada pestaña entra con `fade` al cambiar de pestaña.
- Todo se desactiva con `prefers-reduced-motion: reduce`, incluido el destello de la fila.

---

## Archivos

Nuevos:

- `src/pages/DetalleViaje/conceptosGasto.js`
- `src/pages/DetalleViaje/Components/GastosViaje.jsx` y `GastosViaje.module.css`
- `src/pages/DetalleViaje/Components/GastoForm.jsx`
- `src/pages/DetalleViaje/Components/PestanasViaje.jsx`

Modificados:

- `src/helpers/calculos.js`, `src/helpers/formato.js` y `src/helpers/index.js`: `desglosarGastos` y `formatearPorcentaje`.
- `src/pages/DetalleViaje/DetalleViaje.jsx`: estado `seccion`, `PestanasViaje`, `data-seccion` y `<GastosViaje key={viaje.id} />`.
- `src/pages/DetalleViaje/Components/DatosViaje.jsx`: `id="seccion-resumen"` en la sección.
- `src/pages/DetalleViaje/DetalleViaje.module.css`: estilos de pestañas y reglas de visibilidad por `data-seccion` a ≤640px.

Si `GastosViaje.jsx` pasa de unas 150 líneas, la tabla, la lista móvil y el panel "Por concepto" se extraen a componentes propios en `src/pages/DetalleViaje/Components/`.

No se modifica ningún archivo de `src/ui`.

---

## Plan de implementación

1. **Helpers.** Agregar `desglosarGastos` en `calculos.js` y `formatearPorcentaje` en `formato.js`, y exportarlos. `pnpm lint` y `pnpm build` pasan.
2. **Sección vacía en escritorio.** Crear `conceptosGasto.js` y `GastosViaje` con el lateral, la tabla vacía con "Este viaje aún no tiene gastos." y el panel con Total del viaje, Total de gastos $0.00 y Utilidad. Renderizarla en `DetalleViaje` con `key={viaje.id}`. Prueba manual: `/monitor/222` muestra la sección con Utilidad $60,320.00 y "100.0% del total".
3. **Formulario en línea.** Crear `GastoForm` con `useFormik`, el esquema de Yup y los controles de `src/ui`. En `GastosViaje`, agregar el gasto al estado, marcar `ultimoAgregado`, mostrar el toast y reiniciar el formulario conservando la fecha. Prueba manual: enviar vacío muestra los errores; un gasto válido aparece en la tabla con destello y toast.
4. **Tabla y desglose.** Ordenar la lista por fecha e id, pintar el color de cada concepto y llenar la barra y las filas del panel con `desglosarGastos`. Prueba manual: con Diésel $8,415 y Casetas $2,310 en el viaje 222, la utilidad es $49,595.00 y el margen 82.2%.
5. **Eliminar con confirmación.** Agregar el botón de eliminar por fila, el `Modal` de confirmación, el toast y el foco en la lista. Prueba manual: Cancelar no borra; Eliminar borra y muestra "Gasto eliminado.".
6. **Pestañas móviles.** Crear `PestanasViaje`, agregar `seccion` y `data-seccion` en `DetalleViaje`, `id` en las dos secciones y las reglas de visibilidad a ≤640px. Prueba manual: a 390×844 "Resumen" se ve como en SPEC 04 y "Gastos" oculta los datos y los botones del viaje.
7. **Gastos en móvil.** Maquetar los totales, la barra y la lista móvil. Ocultar el formulario en línea, la tabla y el panel. Agregar "Agregar gasto", que abre el `Modal` "Nuevo gasto" con `GastoForm`. Prueba manual: a 390×844 agregar un gasto desde la hoja lo muestra en la lista y cierra la hoja.

---

## Criterios de aceptación

- [ ] `pnpm lint` termina sin errores.
- [ ] `pnpm build` termina sin errores.
- [ ] No hay cambios en archivos de `src/ui`.
- [ ] A 1440px, `/monitor/222` muestra bajo "Datos del viaje" la sección "Gastos" con su lateral, el formulario en línea, "Este viaje aún no tiene gastos." y el panel "Por concepto".
- [ ] Sin gastos, el panel muestra Total del viaje $60,320.00, Total de gastos − $0.00, Utilidad $60,320.00 y "100.0% del total".
- [ ] El select Concepto muestra "Selecciona concepto" y las opciones Diésel, Casetas, Viáticos, Maniobras, Reparaciones, Pensión y Otro, en ese orden.
- [ ] La Fecha arranca con la fecha de hoy.
- [ ] Pulsar "Agregar gasto" vacío muestra "Selecciona un concepto" y "El monto es requerido", y el foco va a Concepto.
- [ ] Monto "0" muestra "El monto debe ser mayor a 0"; "abc" muestra "El monto debe ser un número"; "10.555" muestra "El monto admite máximo 2 decimales".
- [ ] Una descripción de 101 caracteres muestra "La descripción no puede tener más de 100 caracteres".
- [ ] Un gasto válido aparece en la tabla, su fila destella y se muestra el toast "Gasto agregado.".
- [ ] Tras agregar, Concepto, Descripción y Monto quedan vacíos, la Fecha conserva el valor usado y el foco está en Concepto.
- [ ] Un gasto sin descripción muestra "—" en la tabla.
- [ ] Los gastos se listan por fecha ascendente; dos gastos con la misma fecha quedan en orden de captura.
- [ ] Con Diésel $8,415.00 y Casetas $2,310.00 en el viaje 222:
  - La barra tiene dos tramos, Diésel (`#1E2226`) primero y más ancho.
  - El panel muestra Diésel $8,415.00 y Casetas $2,310.00.
  - Total de gastos − $10,725.00, Utilidad $49,595.00 y "82.2% del total".
- [ ] Dos gastos de Casetas se suman en una sola fila del panel.
- [ ] En el viaje 211 (total $6,380.00), un gasto de $7,000.00 muestra la utilidad en `#B23A0A` como -$620.00 y "-9.7% del total".
- [ ] El botón de eliminar tiene `aria-label` "Eliminar gasto Casetas de $2,310.00" y abre el modal "Eliminar gasto." con el foco en "Cancelar".
- [ ] "Cancelar", la X y Escape cierran el modal sin borrar el gasto.
- [ ] "Eliminar" borra el gasto, cierra el modal, muestra "Gasto eliminado." y deja el foco en la lista de gastos.
- [ ] Eliminar el último gasto vuelve a mostrar "Este viaje aún no tiene gastos.".
- [ ] Volver a Monitor y abrir de nuevo el mismo viaje lo muestra sin gastos.
- [ ] A 390×844, `/monitor/222` muestra las pestañas "Resumen" (seleccionada) y "Gastos" bajo el `h1`.
- [ ] La pestaña "Resumen" se ve igual que la vista móvil de SPEC 04, con los botones "Editar viaje" y "Registrar pago".
- [ ] La pestaña "Gastos" oculta los datos del viaje y los botones, y muestra Total de gastos, "Utilidad · <margen>", la barra, la lista y "Agregar gasto".
- [ ] Las pestañas tienen `role="tab"`, `aria-selected` y `aria-controls`, y se cambian con flecha izquierda y flecha derecha.
- [ ] A 390×844 no se ven el formulario en línea, la tabla ni el panel "Por concepto".
- [ ] En móvil, "Agregar gasto" abre la hoja "Nuevo gasto." con Fecha y Monto en la misma fila.
- [ ] Agregar un gasto válido desde la hoja la cierra, lo muestra en la lista y muestra el toast.
- [ ] En la lista móvil, un gasto sin descripción muestra "dd/mm/aaaa · Sin descripción".
- [ ] A 641px o más no se ven las pestañas y se ven "Datos del viaje" y "Gastos" aunque la pestaña activa fuera "Gastos".
- [ ] A 390×844 no hay scroll horizontal.
- [ ] Las animaciones de entrada y el destello no corren con `prefers-reduced-motion: reduce`.
- [ ] Todos los textos visibles están en español.

---

## Decisiones

- **Sí:** gastos en el estado local de `GastosViaje`. Decisión del usuario. Solo esa sección los usa mientras no exista el backend.
- **No:** store `useGastosStore` ni `viaje.gastos` en `useViajesStore`. Se descartaron. El usuario aceptó que los gastos se pierdan al salir del detalle.
- **Sí:** `key={viaje.id}` en `GastosViaje`. Evita que los gastos de un viaje aparezcan en otro si la ruta cambia sin desmontar la página.
- **Sí:** todos los viajes arrancan sin gastos. Decisión del usuario. Los 5 gastos del diseño no se agregan a los datos de ejemplo.
- **Sí:** Fecha con `Input type="date"` y la fecha de hoy. Decisión del usuario. Es el mismo criterio de SPEC 03.
- **No:** texto "dd/mm/aaaa" como el diseño. Pide validación de formato propia y es peor en móvil.
- **Sí:** validaciones como SPEC 03 para Monto y máximo de 100 caracteres en Descripción. Decisión del usuario.
- **Sí:** confirmación con `Modal` antes de eliminar. Decisión del usuario. El diseño borra al instante.
- **No:** deshacer tras eliminar. El `Toast` solo es de éxito y no tiene acciones.
- **Sí:** toasts "Gasto agregado." y "Gasto eliminado.". Decisión del usuario.
- **No:** `aria-live` en el panel de totales, como trae el diseño. El toast ya anuncia el cambio y se oirían dos avisos.
- **Sí:** destello de la fila nueva en escritorio. Así está en el diseño.
- **Sí:** catálogo fijo de 7 conceptos con color en `src/pages/DetalleViaje/conceptosGasto.js`. Decisión del usuario. Solo lo usa este módulo.
- **No:** el catálogo en `src/config`. Ningún otro módulo lo usa.
- **Sí:** lista por fecha ascendente en escritorio y en móvil. Decisión del usuario. El diseño usa orden de captura en escritorio y el inverso en móvil.
- **Sí:** utilidad sobre el total con IVA (`importe + iva − gastos`) y margen sobre ese total. Decisión del usuario.
- **Sí:** por esa decisión cambian dos textos del diseño:
  - El lateral dice "Se descuentan del total cobrado." en lugar de "Se descuentan del importe sin IVA.".
  - El panel dice "Total del viaje" y "<margen> del total" en lugar de "Importe del viaje" y "del importe".
- **Sí:** helpers `desglosarGastos` y `formatearPorcentaje`. AGENTS.md pide cálculos y formatos en `src/helpers`. Las sumas simples (total de gastos, utilidad) se hacen en el componente, como el Total de SPEC 04.
- **Sí:** los montos negativos usan `formatearMoneda` tal cual ("-$620.00"). El signo "−" tipográfico del diseño pediría otro formato.
- **Sí:** en móvil se agrega con el `Modal` de `src/ui` como hoja inferior. Decisión del usuario. Ya trae asa, arrastre, foco y Escape.
- **Sí:** un solo `GastoForm` para escritorio y hoja móvil. Cambia el acomodo por CSS. Los ids salen de `useId` para no repetirse en el DOM.
- **Sí:** pestañas "Resumen" y "Gastos" en estado local de `DetalleViaje`, arrancando en "Resumen". Decisión del usuario. "Rendimiento" llega con SPEC 06.
- **No:** pestaña en la URL ni pestaña "Rendimiento" deshabilitada. Se descartaron.
- **Sí:** `PestanasViaje` en el módulo, no en `src/ui`. Solo lo usa el detalle. Se mueve a `src/ui` si otro módulo lo necesita.
- **Sí:** las secciones se ocultan con CSS según `data-seccion` y solo a ≤640px. El encabezado móvil ya usa `display: contents` y `order` (SPEC 04). Ocultar con CSS evita duplicar el contenido entre escritorio y móvil.
- **No:** `role="tabpanel"` en las secciones. En escritorio son secciones normales con las pestañas ocultas. Las pestañas apuntan a ellas con `aria-controls`.
- **Sí:** tras eliminar, el foco va a la lista de gastos. El botón que abrió el modal desaparece y `<dialog>` no tendría a dónde devolver el foco.
- **Sí:** acento `#00798A`, breakpoint `max-width: 640px` y animaciones del CSS Module de la página, como en SPEC 04.

---

## Riesgos

| Riesgo                                                                     | Mitigación                                                                                                       |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Los gastos se pierden al salir del detalle o al recargar                   | Es una decisión del usuario sin backend y está en los criterios.                                                 |
| SPEC 06 necesita el total de Diésel para el costo por km                   | SPEC 06 decide si sube el estado de gastos a `DetalleViaje` o a un store. Aquí queda local a `GastosViaje`.       |
| El formulario existe dos veces en el DOM (escritorio y hoja)               | La hoja solo monta su contenido abierta (SPEC 03) y los ids salen de `useId`.                                    |
| Al redimensionar con la hoja abierta a más de 640px queda un modal centrado | Se acepta: el modal sigue funcionando y se cierra con X o Escape.                                               |
| Sumas con decimales flotantes (p. ej. 0.1 + 0.2)                           | `desglosarGastos` redondea a 2 decimales. El total y la utilidad se muestran con `formatearMoneda`.               |
| El foco se pierde al cerrar el modal tras eliminar                         | Se manda de forma explícita a la lista de gastos.                                                                 |
| `display: contents` del encabezado móvil choca con las reglas de visibilidad | Las reglas ocultan `.actions` y las secciones por selector de `data-seccion`, sin tocar el acomodo de SPEC 04.  |

---

## Lo que **no** entra en esta spec

- Rendimiento y su pestaña (SPEC 06).
- Kebab "Más acciones" en el detalle móvil.
- Editar gastos y deshacer eliminaciones.
- Conservar los gastos fuera del detalle, persistencia y backend.
- Catálogo real de conceptos y gastos de ejemplo.
- Pestaña activa en la URL o tras recargar.
- Editar viaje y registrar pago.

Cada uno de estos, si llega, va en su propia spec.
