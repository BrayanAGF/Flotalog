# SPEC 03 — Modal base y registro de viaje

> **Estado:** Aprobado
> **Depende de:** SPEC 02
> **Fecha:** 2026-12-07
> **Objetivo:** Crear un componente `Modal` reutilizable en `src/ui` y usarlo para registrar un viaje nuevo desde Monitor, según los diseños `Registrar viaje · Web` (escritorio) y `Registrar viaje · Móvil` (móvil).

---

## Por qué existe esta spec

SPEC 02 dejó el botón "Nuevo viaje" deshabilitado. Esta spec lo activa y crea las piezas que faltan en `src/ui` para formularios en ventana: el modal, un select, una casilla, un selector segmentado y un aviso (toast). El modal debe servir para todos los modales futuros del proyecto.

Referencias visuales:

- Escritorio: `C:\Users\bgodinez\Downloads\Registrar viaje · Web@1x.png` (1440×1180).
- Móvil: `C:\Users\bgodinez\Downloads\Registrar viaje · Móvil@1x.png` (390×844).

---

## Alcance

**Entra:**

- Componente `Modal` en `src/ui`, basado en `<dialog>` nativo con `showModal()`:
  - En escritorio: ventana centrada de 1000px de ancho máximo, con encabezado, cuerpo con scroll interno y pie.
  - En móvil (`max-width: 640px`): hoja inferior a ancho completo, con asa arriba, cuerpo con scroll interno y pie fijo.
  - Se cierra con el botón X, con Escape y arrastrando la hoja hacia abajo en móvil. El clic en el fondo no cierra.
- Componente `Select` en `src/ui`: `<select>` nativo con chevrón y el mismo estilo subrayado de `Input`.
- Componente `Checkbox` en `src/ui`: casilla nativa con estilo del diseño.
- Componente `SegmentedControl` en `src/ui`: grupo de radios nativos que se ve como botones unidos (Transferencia / Efectivo).
- Componente `Toast` en `src/ui` y store `toast.store.js`: un aviso de éxito a la vez, abajo al centro, que se oculta a los 5 s o con su botón X.
- Formulario "Registrar viaje" en el módulo Monitor, con Formik + Yup:
  - Secciones Ruta (Origen, Destino, Fecha de viaje), Unidad (Chofer, Camión, Contenedor) y Cobro (Cliente, Importe, Tipo de pago, Facturar).
  - Resumen en vivo: Importe, IVA 16%, Total y Timbrado.
  - En móvil, las secciones van numeradas ("01 Ruta", "02 Unidad", "03 Cobro") y el resumen se reduce al pie (IVA, timbrado y total).
- Botón "Nuevo viaje" de Monitor habilitado: abre el modal.
- Al registrar, el viaje se agrega a la lista local de Monitor, el modal se cierra y aparece el toast "Viaje 223 registrado.".
- Helpers `obtenerFechaHoy` y `calcularIva`.

**Fuera de alcance (para specs futuras):**

- Petición al backend (`POST /viajes`) y estados de carga y error del registro.
- Guardar los viajes registrados entre recargas.
- Editar viaje y registrar pago.
- Catálogos reales de choferes, camiones y clientes.
- Confirmar antes de descartar un formulario con cambios.
- Varios toasts apilados y tipos de toast distintos de éxito.
- Animación de salida del modal.
- Mostrar "—" cuando un viaje no tiene contenedor.

---

## Modelo de datos

### `Modal` (`src/ui/Modal/Modal.jsx`)

```jsx
<Modal
  open={boolean}            // true: showModal(); false: close()
  onClose={() => {}}        // lo llaman X, Escape y el arrastre
  eyebrow="Operación · Nuevo registro"   // texto pequeño de acento sobre el título
  eyebrowMobile="Nuevo registro"         // opcional; reemplaza a eyebrow a ≤640px
  title="Registrar viaje"   // h2; el modal agrega el punto de acento
  footer={nodo}             // pie fijo, fuera del área con scroll
>
  {cuerpo}
</Modal>
```

Comportamiento:

- El contenido se renderiza solo mientras `open` es `true`. Al cerrar, el estado interno de los hijos se descarta.
- Tras `showModal()`, el foco va al primer elemento con `data-autofocus`. Si no hay ninguno, queda en el comportamiento nativo de `<dialog>`.
- Al cerrar, `<dialog>` devuelve el foco al elemento que lo abrió.
- El evento `cancel` (Escape) hace `preventDefault()` y llama `onClose`. `open` es el único que decide si el modal está abierto.
- El clic en el fondo no hace nada.
- El `<dialog>` lleva `aria-labelledby` apuntando al `h2` del título.
- Mientras está abierto, la página de atrás no hace scroll (`html:has(dialog[open]) { overflow: hidden }`).
- El botón X lleva `aria-label="Cerrar"`.
- Entrada: el fondo aparece con fundido y la ventana sube (escritorio) o la hoja se desliza desde abajo (móvil). Sin animación con `prefers-reduced-motion: reduce`.

Arrastre en móvil (solo a ≤640px):

- Zona de arrastre: el asa y el encabezado. El cuerpo no inicia arrastre, para no chocar con su scroll.
- Usa Pointer Events. La hoja sigue al dedo solo hacia abajo (`translateY`).
- Al soltar, si bajó más de 120px, llama `onClose`. Si no, regresa a su posición con una transición de 200ms (sin transición con movimiento reducido).
- El botón X dentro de la zona de arrastre sigue funcionando con un toque.

### `Select` (`src/ui/Select/Select.jsx`)

```jsx
<Select
  id="Chofer" name="Chofer" label={nodo}
  placeholder="Selecciona chofer"        // primera opción, value=""
  options={[{ value: "Jaime Godínez", label: "Jaime Godínez" }]}
  error={string}
  {...selectProps}                       // value, onChange, onBlur...
/>
```

Mismo alto (52px), fuente, borde inferior, color de error y manejo de `aria-invalid` / `aria-describedby` que `Input`. El chevrón se dibuja a la derecha con `aria-hidden`.

### `Checkbox` (`src/ui/Checkbox/Checkbox.jsx`)

```jsx
<Checkbox id="Facturar" name="Facturar" label="Facturar este viaje (genera timbrado e IVA)" checked onChange />
```

Casilla de 20px. Marcada: fondo `#1E2226` con palomita blanca. El `input` es nativo y conserva el foco visible.

### `SegmentedControl` (`src/ui/SegmentedControl/SegmentedControl.jsx`)

```jsx
<SegmentedControl
  name="TipoPago" legend="Tipo de pago"
  value="transferencia" onChange
  options={[
    { value: "transferencia", label: "Transferencia", icon: nodo },
    { value: "efectivo", label: "Efectivo", icon: nodo }
  ]}
/>
```

Es un `fieldset` con `legend` y radios nativos. La opción elegida tiene fondo `#1E2226` y texto blanco; la otra, borde `#1E2226` y fondo transparente. Se navega con flechas como cualquier grupo de radios.

### Toast

```js
// src/stores/toast.store.js
useToastStore = {
  toast: null,                 // { id: number, mensaje: string } | null
  mostrarToast: (mensaje) => {}, // reemplaza el aviso actual; id = Date.now()
  ocultarToast: () => {}
}
```

- `src/ui/Toast/Toast.jsx` lee el store. `AppLayout` lo renderiza una vez.
- Se oculta solo a los 5 s. El temporizador se reinicia con cada `id` nuevo.
- Estilo: fondo `#1E2329`, texto blanco, palomita en acento `#00798A` y botón X con `aria-label="Cerrar aviso"`.
- Posición: fija, abajo al centro con 24px de margen. En móvil, ancho completo con 16px a los lados.
- Contenedor con `role="status"` siempre presente en el DOM, para que el lector de pantalla anuncie el mensaje.

### Formulario "Registrar viaje" (Formik)

```js
validateOnBlur: false
validateOnChange: false
initialValues: {
  Origen: "Manzanillo",
  Destino: "",
  FechaViaje: obtenerFechaHoy(),   // "2026-12-07", fecha local
  Chofer: "",
  Camion: "",
  Contenedor: "",
  Cliente: "",
  Importe: "",
  TipoPago: "transferencia",
  Facturar: true
}
```

| Campo        | Reglas de Yup                                                                                   | Mensajes                                                                                                                |
| ------------ | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `Origen`     | `string`, `trim`, requerido, máx. 100, solo letras (con acentos y ñ) y espacios                 | "El origen es requerido" / "El origen no puede tener más de 100 caracteres" / "Solo se permiten letras y espacios"      |
| `Destino`    | igual que `Origen`                                                                              | "El destino es requerido" / "El destino no puede tener más de 100 caracteres" / "Solo se permiten letras y espacios"    |
| `FechaViaje` | `string`, requerido                                                                             | "La fecha de viaje es requerida"                                                                                        |
| `Chofer`     | `string`, requerido                                                                             | "Selecciona un chofer"                                                                                                  |
| `Camion`     | `string`, requerido                                                                             | "Selecciona un camión"                                                                                                  |
| `Contenedor` | `string`, opcional; si tiene valor, `/^[A-Za-z]{4}\d{7}$/`                                       | "El contenedor debe tener 4 letras y 7 dígitos (p. ej. WHSU8528069)"                                                     |
| `Cliente`    | `string`, requerido                                                                             | "Selecciona un cliente"                                                                                                 |
| `Importe`    | `number`, requerido, mayor a 0, máximo 2 decimales                                              | "El importe es requerido" / "El importe debe ser un número" / "El importe debe ser mayor a 0" / "El importe admite máximo 2 decimales" |
| `TipoPago`   | `oneOf(["transferencia", "efectivo"])`                                                          | —                                                                                                                       |
| `Facturar`   | `boolean`                                                                                       | —                                                                                                                       |

- Los errores se muestran al pulsar "Registrar viaje", bajo cada campo. Tras un envío fallido, el foco va al primer campo con error en el orden del formulario.
- Importe usa `Input` con `icon="$"`, `type="text"` e `inputMode="decimal"`.
- Fecha de viaje usa `Input` con `type="date"` e ícono de calendario.
- Contenedor lleva placeholder "p. ej. WHSU8528069" y Destino "Ciudad de destino".
- El asterisco de los obligatorios es un `span` en acento dentro del `label`, definido en el módulo. Se pasa a `Input` y `Select` por su prop `label`.
- Destino lleva `data-autofocus`.

### Opciones de los selects

Se derivan de `viajes.data.js`: valores únicos de `chofer`, `camion` y `cliente`, ordenados con `localeCompare(…, "es")`. El placeholder es "Selecciona chofer", "Selecciona camión" y "Selecciona cliente".

### Resumen en vivo

```js
importe = Importe es número válido > 0 ? Number(Importe) : 0
iva     = Facturar ? calcularIva(importe) : 0
total   = importe + iva
timbrado = Facturar ? "pendiente" : "no_aplica"
```

Se muestra con `formatearMoneda`. El timbrado usa los mismos chips que la tabla de SPEC 02 ("Pendiente" con punto `#C2410C`, "No aplica" con círculo gris).

### Viaje que se agrega a la lista

```js
{
  id: max(ids) + 1,              // 223 con los datos de ejemplo
  origen: Origen.trim(),
  destino: Destino.trim(),
  fechaViaje: FechaViaje,        // ISO del input date
  importe: Number(Importe),
  iva: Facturar ? calcularIva(Number(Importe)) : 0,
  tipoPago: TipoPago,
  chofer: Chofer,
  camion: Camion,
  contenedor: Contenedor.trim().toUpperCase(),   // "" si se dejó vacío
  cliente: Cliente,
  timbrado: Facturar ? "pendiente" : "no_aplica",
  fechaPago: null,
  pagado: false
}
```

### Helpers nuevos (exportados desde `src/helpers/index.js`)

| Función                | Archivo       | Ejemplo                                                        |
| ---------------------- | ------------- | -------------------------------------------------------------- |
| `obtenerFechaHoy()`    | `formato.js`  | `"2026-12-07"` (fecha local, sin pasar por UTC)                |
| `calcularIva(importe)` | `calculos.js` | `52000` → `8320`; redondeado a 2 decimales                      |

### Estado local de Monitor (cambios)

```js
viajes: viajesIniciales   // useState; antes era la constante importada
modalAbierto: false       // useState
```

`viajes.data.js` sigue exportando `viajes`; Monitor lo importa como `viajesIniciales`.

---

## Archivos

Nuevos:

- `src/ui/Modal/Modal.jsx` y `Modal.module.css`
- `src/ui/Select/Select.jsx` y `Select.module.css`
- `src/ui/Checkbox/Checkbox.jsx` y `Checkbox.module.css`
- `src/ui/SegmentedControl/SegmentedControl.jsx` y `SegmentedControl.module.css`
- `src/ui/Toast/Toast.jsx` y `Toast.module.css`
- `src/stores/toast.store.js`
- `src/helpers/calculos.js`
- `src/pages/Monitor/Components/RegistrarViajeModal.jsx` y `RegistrarViajeModal.module.css`

Modificados:

- `src/ui/index.js`: exporta `Modal`, `Select`, `Checkbox`, `SegmentedControl` y `Toast`.
- `src/ui/AppLayout/AppLayout.jsx`: renderiza `<Toast />` (cambio en `src/ui` autorizado en esta spec).
- `src/stores/index.js`: exporta `useToastStore`.
- `src/helpers/formato.js` y `src/helpers/index.js`: `obtenerFechaHoy` y `calcularIva`.
- `src/pages/Monitor/Monitor.jsx`: viajes en estado, botón "Nuevo viaje" habilitado, modal y alta del viaje.
- `src/pages/Monitor/Monitor.module.css`: solo si el botón habilitado necesita estilos de hover y foco.

---

## Plan de implementación

1. **Modal en escritorio.** Crear `Modal` con `<dialog>`, encabezado (eyebrow, `h2` con punto de acento, botón X), cuerpo con scroll y pie. Controlarlo con `open` / `onClose`, Escape vía `cancel`, foco en `data-autofocus` y bloqueo del scroll de la página. Exportarlo desde `src/ui/index.js`. En Monitor, habilitar "Nuevo viaje" y abrir un `Modal` con un cuerpo de prueba. Prueba manual: abre, se cierra con X y Escape, el clic en el fondo no cierra y el foco vuelve a "Nuevo viaje".
2. **Modal en móvil.** A ≤640px, convertirlo en hoja inferior con asa, `eyebrowMobile`, scroll interno y pie fijo. Agregar animaciones de entrada con su variante de movimiento reducido. Prueba manual: a 390×844 la hoja se ve como en el diseño.
3. **Arrastre para cerrar.** Agregar el arrastre con Pointer Events desde el asa y el encabezado, con umbral de 120px y regreso animado. Prueba manual en móvil: bajar 50px regresa; bajar 150px cierra.
4. **Controles de formulario.** Crear `Select`, `Checkbox` y `SegmentedControl` y exportarlos. Prueba manual: se ven como en el diseño dentro del modal de prueba y se operan con teclado.
5. **Helpers.** Agregar `obtenerFechaHoy` en `formato.js` y `calcularIva` en `calculos.js`, y exportarlos. `pnpm lint` y `pnpm build` pasan.
6. **Formulario en escritorio.** Crear `RegistrarViajeModal` con las tres secciones en la cuadrícula del diseño (columna de título y descripción + tres columnas de campos), `useFormik` con el esquema del modelo, opciones derivadas de `viajes.data.js`, el resumen en vivo y el pie con la nota "* Obligatorio. Fecha de pago y Pagado inician como Pendiente.", "Cancelar" y "Registrar viaje" (con `form` apuntando al formulario). Reemplazar el cuerpo de prueba en Monitor. Prueba manual: a 1440px coincide con el diseño y los errores aparecen al enviar vacío.
7. **Formulario en móvil.** Secciones numeradas sin descripción, campos en una columna salvo Camión y Contenedor en dos, sin el bloque "Resumen". Pie móvil con "IVA $x", chip de timbrado, "Total" y los dos botones. Ambos pies se renderizan y se alternan con CSS. Prueba manual: a 390×844 coincide con el diseño.
8. **Toast.** Crear `toast.store.js` y `Toast`, renderizarlo en `AppLayout`. Prueba manual: llamar `mostrarToast` desde la consola de React o un botón temporal muestra el aviso 5 s.
9. **Alta del viaje.** En Monitor, pasar `viajes` a `useState`. En el `onSubmit` del modal: construir el viaje según el modelo, agregarlo al inicio de la lista, limpiar el buscador, volver a la página 1, cerrar el modal y llamar `mostrarToast("Viaje <id> registrado.")`. Prueba manual: registrar un viaje lo muestra primero en la tabla con id 223 y aparece el toast.

---

## Criterios de aceptación

- [ ] `pnpm lint` termina sin errores.
- [ ] `pnpm build` termina sin errores.
- [ ] El botón "Nuevo viaje" está habilitado y abre el modal en escritorio y en móvil.
- [ ] El modal es un `<dialog>` abierto con `showModal()` y tiene `aria-labelledby` apuntando al título "Registrar viaje".
- [ ] Al abrir, el foco está en el campo Destino.
- [ ] Con el modal abierto, Tab no sale del modal.
- [ ] Escape, la X y "Cancelar" cierran el modal; el clic en el fondo no lo cierra.
- [ ] Al cerrar, el foco regresa al botón "Nuevo viaje".
- [ ] Reabrir el modal tras cerrarlo muestra los valores iniciales, sin lo que se había escrito.
- [ ] Con el modal abierto, la página de atrás no hace scroll.
- [ ] A 1440px el modal coincide con el diseño web: eyebrow "Operación · Nuevo registro", título con punto de acento, secciones Ruta, Unidad y Cobro con su descripción, bloque "Resumen" y pie con la nota de obligatorios.
- [ ] Al abrir, Origen dice "Manzanillo", Fecha de viaje es la fecha de hoy, Tipo de pago es Transferencia y "Facturar este viaje" está marcado.
- [ ] Los selects muestran "Selecciona chofer", "Selecciona camión" y "Selecciona cliente", y sus opciones son los valores únicos de los viajes de ejemplo, en orden alfabético.
- [ ] Pulsar "Registrar viaje" con Destino, Chofer, Camión, Cliente e Importe vacíos muestra el error de cada uno bajo su campo y lleva el foco a Destino.
- [ ] Origen con "Gdl 2" muestra "Solo se permiten letras y espacios".
- [ ] Contenedor "ABC123" muestra el error de formato; "whsu8528069" se acepta y se guarda como "WHSU8528069".
- [ ] Importe "0" muestra "El importe debe ser mayor a 0"; "abc" muestra "El importe debe ser un número"; "10.555" muestra "El importe admite máximo 2 decimales".
- [ ] Con importe 52000 y Facturar marcado, el resumen muestra Importe $52,000.00, IVA 16% $8,320.00, Total $60,320.00 y Timbrado "Pendiente".
- [ ] Al desmarcar Facturar, el resumen muestra IVA $0.00, Total $52,000.00 y Timbrado "No aplica".
- [ ] Tipo de pago se cambia con clic y con las flechas del teclado.
- [ ] Un registro válido cierra el modal, agrega el viaje 223 como primera fila, limpia el buscador y deja la paginación en la página 1.
- [ ] El viaje registrado tiene "Pendiente" en Fecha de pago y en Pagado.
- [ ] Tras registrar, aparece abajo al centro el aviso "Viaje 223 registrado." con `role="status"`.
- [ ] El aviso desaparece a los 5 s o al pulsar su X ("Cerrar aviso").
- [ ] Registrar otro viaje mientras hay un aviso lo reemplaza por "Viaje 224 registrado." y reinicia los 5 s.
- [ ] Recargar la página quita los viajes registrados (comportamiento esperado sin backend).
- [ ] A 390×844 el modal es una hoja inferior con asa, eyebrow "Nuevo registro", secciones "01 Ruta", "02 Unidad" y "03 Cobro", y Camión y Contenedor en la misma fila.
- [ ] A 390×844 el cuerpo de la hoja hace scroll y el pie con IVA, timbrado, Total, "Cancelar" y "Registrar viaje" queda fijo.
- [ ] A 390×844 arrastrar el asa o el encabezado más de 120px hacia abajo cierra la hoja; menos de 120px la regresa a su lugar.
- [ ] A 390×844 hacer scroll en el cuerpo no mueve la hoja.
- [ ] Las animaciones de entrada no corren con `prefers-reduced-motion: reduce`.
- [ ] El login y la vista Monitor de SPEC 02 se ven igual que antes, salvo el botón "Nuevo viaje" habilitado.
- [ ] Todos los textos visibles están en español.

---

## Decisiones

- **Sí:** `<dialog>` nativo con `showModal()`. Ya resuelve foco atrapado, Escape, fondo inerte y `::backdrop` sin librerías.
- **No:** portal con `div role="dialog"`. Obliga a programar a mano la trampa de foco y el resto.
- **Sí:** `Modal` controlado por `open` / `onClose`. El Escape nativo se intercepta para que el estado de React sea la única fuente de verdad.
- **Sí:** el contenido solo se monta con `open` en `true`. Así cada apertura empieza limpia sin resetear Formik a mano.
- **Sí:** foco inicial por `data-autofocus`. El `autoFocus` de React se ejecuta antes de `showModal()` y se pierde.
- **Sí:** el clic en el fondo no cierra. Decisión del usuario, para no perder un formulario por accidente.
- **No:** confirmar antes de descartar. Se descartó; cerrar descarta sin preguntar.
- **Sí:** arrastrar para cerrar en móvil, solo desde el asa y el encabezado, con umbral de 120px. Decisión del usuario; limitar la zona evita conflictos con el scroll del cuerpo.
- **Sí:** al registrar, el viaje se agrega a la lista local de Monitor. Decisión del usuario; el `POST` real va en otra spec.
- **No:** `Monitor.service.js` en esta spec. No hay contrato de backend.
- **Sí:** las opciones de Chofer, Camión y Cliente se derivan de `viajes.data.js`. Decisión del usuario; evita un segundo archivo de datos que se borrará con el backend.
- **Sí:** `Select`, `Checkbox`, `SegmentedControl`, `Modal` y `Toast` en `src/ui`. Decisión del usuario; son reutilizables. Usa la excepción de `CLAUDE.md` para crear componentes faltantes.
- **Sí:** Fecha con `Input type="date"` e Importe con `Input` + `icon="$"`. Reutilizan `Input` sin cambiarlo.
- **Sí:** el asterisco de obligatorio se pasa dentro de `label`. Evita agregar una prop `required` visual a `Input`.
- **Sí:** desmarcar Facturar deja IVA en 0 y timbrado "no_aplica". Decisión del usuario; coincide con los viajes de ejemplo en efectivo.
- **Sí:** validaciones básicas: letras y espacios en Origen/Destino, Contenedor ISO 6346 opcional, Importe mayor a 0 con 2 decimales. Decisión del usuario.
- **No:** restringir la fecha de viaje a hoy o antes. Se descartó.
- **Sí:** errores al enviar (`validateOnBlur` y `validateOnChange` en `false`), como en Login. Decisión del usuario.
- **Sí:** foco en el primer campo con error tras un envío fallido. Login no lo hace; aquí el formulario es largo y tiene scroll.
- **Sí:** Origen precargado con "Manzanillo" y fecha de hoy. Decisión del usuario; así aparece en el diseño.
- **Sí:** Toast reutilizable en `src/ui` con store de Zustand y renderizado en `AppLayout`. Decisión del usuario. Usa store porque el estado se comparte entre la página que lo dispara y el layout que lo dibuja.
- **No:** un hook `useToast` aparte. `useToastStore` ya es el hook.
- **Sí:** un solo toast a la vez, solo de éxito, 5 s, con X. Mantiene el componente pequeño.
- **Sí:** tras registrar se limpia el buscador y se vuelve a la página 1. Garantiza que el viaje nuevo se vea.
- **Sí:** el resumen completo solo en escritorio; en móvil se reduce al pie. Así está en los diseños.
- **Sí:** los dos pies se renderizan y se alternan con CSS. Mismo criterio de SPEC 02.
- **Sí:** en móvil el placeholder de Camión sigue siendo "Selecciona camión" y se recorta con puntos suspensivos si no cabe. El diseño muestra "Selecciona" por falta de espacio; un solo texto evita lógica por ancho.
- **Sí:** el contenedor vacío se guarda como `""` y la celda de la tabla queda vacía. Mostrar "—" queda fuera.
- **Sí:** `AppLayout` se modifica para renderizar `<Toast />`. Cambio en `src/ui` autorizado por el usuario en esta spec.
- **Sí:** acento `#00798A` y breakpoint `max-width: 640px`, como en SPEC 01 y SPEC 02.

---

## Riesgos

| Riesgo                                                                 | Mitigación                                                                                                     |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `obtenerFechaHoy` con `toISOString()` da el día siguiente por la noche (UTC) | El helper arma la fecha con `getFullYear`, `getMonth` y `getDate` locales.                                     |
| `calcularIva` con decimales flotantes (p. ej. 0.1 × 0.16)              | Se redondea a 2 decimales con `Math.round(x * 100) / 100`.                                                     |
| El arrastre choca con el scroll o con el toque en la X                 | Solo se arrastra desde el asa y el encabezado; un movimiento menor a unos píxeles se trata como toque.          |
| `html:has()` no existe en navegadores viejos                           | Navegadores actuales lo soportan; si falla, la página de atrás solo hace scroll, sin romper el modal.          |
| El input `date` se ve distinto entre navegadores                       | Se acepta la apariencia nativa; el ícono de calendario del diseño se dibuja con `icon` de `Input`.             |
| El viaje registrado se pierde al recargar                              | Es esperado sin backend y está en los criterios; la spec del servicio lo resuelve.                             |
| Contenedores de ejemplo con formato inválido ("O", "Full")             | La validación solo aplica a viajes nuevos; los datos de ejemplo no se tocan.                                   |

---

## Lo que **no** entra en esta spec

- Petición al backend y estados de carga y error del registro.
- Persistencia de viajes entre recargas.
- Editar viaje y registrar pago.
- Catálogos reales de choferes, camiones y clientes.
- Confirmación al descartar cambios.
- Toasts apilados o de error.
- Animación de salida del modal.
- Guion para contenedor vacío.

Cada uno de estos, si llega, va en su propia spec.
