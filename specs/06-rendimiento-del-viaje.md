# SPEC 06 — Detalle de viaje: rendimiento

> **Estado:** Implementado
> **Depende de:** SPEC 04, SPEC 05
> **Fecha:** 2026-12-07
> **Objetivo:** Agregar al detalle de viaje la sección "Rendimiento", donde se capturan y editan las lecturas del viaje (kilometraje, litros de diésel y peso) y se muestran el km/L y sus métricas derivadas, y en móvil la pestaña "Rendimiento", según los diseños `Detalle de viaje · Web` y `Detalle de viaje · Móvil`.

---

## Por qué existe esta spec

SPEC 04 dividió el diseño del detalle en tres specs. Esta es la tercera y última: la sección Rendimiento.

El "Costo diésel por km" usa el total de los gastos de Diésel. Hoy esos gastos viven en el estado local de `GastosViaje` (SPEC 05). Para que Rendimiento los lea, el estado `gastos` sube a un componente padre común. SPEC 05 dejó esta decisión para aquí.

No hay backend. Las lecturas viven en el estado local de la sección y se pierden al salir del detalle, igual que los gastos. Es una decisión del usuario mientras no exista el servicio.

Referencias visuales:

- Escritorio: `C:\Users\bgodinez\Downloads\Detalle de viaje · Web-html\DetalleViaje.dc.html` (preview 1440×1960, sección "Rendimiento").
- Móvil: `C:\Users\bgodinez\Downloads\Detalle de viaje · Móvil-html\DetalleViajeMovil.dc.html` (preview 390×844, pestaña "Rendimiento" y hoja "Lecturas").

---

## Alcance

**Entra:**

- Sección "Rendimiento" en `/monitor/:id`, debajo de "Gastos":
  - Escritorio:
    - Lateral con "Rendimiento" y "Lecturas del <camion> en este viaje.".
    - Estado vacío con "Este viaje aún no tiene lecturas." y el botón "Capturar lecturas".
    - Vista con cinco celdas (Kilometraje inicial, Kilometraje final, Kilómetros recorridos, Litros diésel y Peso), el km/L grande con su fórmula, las métricas Diésel por km, Costo diésel por km y Toneladas · km por litro, el botón "Editar lecturas" y la nota del costo por km.
    - Formulario en línea que reemplaza la vista al capturar o editar, con vista previa de recorridos y rendimiento y los botones "Cancelar" y "Guardar lecturas".
  - Móvil:
    - km/L grande con "<km> km ÷ <litros> L · <costo> de diésel por km".
    - Lista de las cinco lecturas.
    - Botón "Editar lecturas" (o "Capturar lecturas" sin lecturas) que abre el `Modal` de `src/ui` (hoja inferior) "Lecturas" con el mismo formulario.
- Formulario de lecturas con Formik + Yup, reutilizado en escritorio y en la hoja móvil.
- Toast "Lecturas guardadas.".
- Tercera pestaña "Rendimiento" en el detalle móvil.
- El estado `gastos` sube de `GastosViaje` a un componente nuevo `ContenidoViaje`, que lo comparte con `GastosViaje` y `RendimientoViaje`.
- Helpers `calcularRendimiento` y `formatearNumero`.

**Fuera de alcance (para specs futuras):**

- Conservar las lecturas al salir del detalle o al recargar (store, persistencia o backend).
- Petición al backend de lecturas y estados de carga y error.
- Lecturas de ejemplo en los datos.
- Borrar las lecturas una vez guardadas.
- Validar los litros contra los gastos de Diésel o contra el kilometraje de otros viajes.
- Aceptar separadores de miles al capturar ("412,350").
- Kebab "Más acciones" del encabezado móvil.
- Recordar la pestaña activa al recargar o en la URL.
- Funcionalidad de "Editar viaje" y "Registrar pago".
- Cambios en `src/ui` (unidad a la derecha del `Input`).

---

## Modelo de datos

### Lecturas

```js
lecturas: null   // sin capturar

lecturas: {
  kmInicial: 412350,   // entero ≥ 0
  kmFinal: 413186,     // entero > kmInicial
  litros: 330,         // número > 0, máximo 2 decimales
  peso: 24500          // entero ≥ 0 en kg, o null si se dejó vacío
}
```

### Estado local de `RendimientoViaje`

```js
lecturas: null       // useState; todos los viajes arrancan sin lecturas
editando: false      // formulario en línea abierto (escritorio)
hojaAbierta: false   // hoja "Lecturas" (móvil)
```

### Estado local de `ContenidoViaje` (nuevo)

```js
seccion: "resumen"   // se mueve desde DetalleViaje; "resumen" | "gastos" | "rendimiento"; solo tiene efecto a ≤640px
gastos: []           // se mueve desde GastosViaje
```

- `DetalleViaje` busca el viaje, muestra el "No encontramos el viaje" de SPEC 04 si no existe y, si existe, renderiza `<ContenidoViaje key={viaje.id} viaje={viaje} />`.
- `ContenidoViaje` renderiza `.page` con `data-seccion`, `EncabezadoViaje`, `PestanasViaje`, `DatosViaje`, `<GastosViaje viaje={viaje} gastos={gastos} setGastos={setGastos} />` y `<RendimientoViaje viaje={viaje} totalDiesel={totalDiesel} />`.
- El `key={viaje.id}` pasa de `GastosViaje` a `ContenidoViaje`. Reinicia gastos, lecturas y pestaña si cambia el viaje.
- `GastosViaje` deja de tener el estado `gastos` y usa las props. El resto de su estado (`ultimoAgregado`, `porEliminar`, `hojaAbierta`) y su comportamiento no cambian.
- `totalDiesel = suma de gasto.monto donde gasto.concepto === "Diésel"`, calculado en `ContenidoViaje`.
- Salir del detalle descarta gastos y lecturas. Volver al mismo viaje lo muestra sin ellos.

### Formulario de lecturas (Formik)

```js
validateOnBlur: false
validateOnChange: false
initialValues: {
  KmInicial: lecturas ? String(lecturas.kmInicial) : "",
  KmFinal:   lecturas ? String(lecturas.kmFinal) : "",
  Litros:    lecturas ? String(lecturas.litros) : "",
  Peso:      lecturas?.peso != null ? String(lecturas.peso) : ""
}
```

| Campo       | Reglas de Yup                                                             | Mensajes                                                                                                                                                         |
| ----------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `KmInicial` | `number`, requerido, entero, mínimo 0                                     | "El kilometraje inicial es requerido" / "El kilometraje inicial debe ser un número" / "El kilometraje debe ser un número entero" / "El kilometraje no puede ser negativo" |
| `KmFinal`   | `number`, requerido, entero, mayor a `KmInicial`                          | "El kilometraje final es requerido" / "El kilometraje final debe ser un número" / "El kilometraje debe ser un número entero" / "El kilometraje final debe ser mayor al inicial" |
| `Litros`    | `number`, requerido, mayor a 0, máximo 2 decimales                        | "Los litros son requeridos" / "Los litros deben ser un número" / "Los litros deben ser mayores a 0" / "Los litros admiten máximo 2 decimales"                    |
| `Peso`      | `number`, opcional (vacío → `null`), entero, mínimo 0                     | "El peso debe ser un número" / "El peso debe ser un número entero" / "El peso no puede ser negativo"                                                             |

- El vacío se transforma a `undefined` antes de validar, como `Monto` en SPEC 05, para que caiga en "requerido" y no en "debe ser un número".
- Solo se aceptan números sin separadores: "412,350" muestra "… debe ser un número".
- La regla de `KmFinal` solo se evalúa si `KmInicial` es un número válido.
- Controles: `Input` de `src/ui` con `type="text"` y `inputMode="numeric"` (km y peso) o `inputMode="decimal"` (litros), placeholder "0".
- Etiquetas con la unidad: "Kilometraje inicial (km)", "Kilometraje final (km)", "Litros diésel (L)" y "Peso de la carga (kg)".
- Asterisco en acento en Kilometraje inicial, Kilometraje final y Litros, como en SPEC 05.
- Los ids de los campos se generan con `useId`, porque el formulario puede existir dos veces en el DOM.
- Los errores se muestran al pulsar "Guardar lecturas", bajo cada campo. Tras un envío fallido, el foco va al primer campo con error.
- Vista previa bajo los campos, calculada con los valores escritos:
  - "Recorridos: <km> km · Rendimiento: <km/L> km/L".
  - `<km>` es "—" si algún kilometraje no es un número o si el final no es mayor al inicial.
  - `<km/L>` es "—" si `<km>` es "—" o si los litros no son un número mayor a 0.
  - Sin `aria-live`.
- Al guardar:
  - Se arma `{ kmInicial: Number(KmInicial), kmFinal: Number(KmFinal), litros: Number(Litros), peso: Peso === "" ? null : Number(Peso) }`.
  - Se llama `mostrarToast("Lecturas guardadas.")`.
  - Escritorio: el formulario se cierra, se muestra la vista y el foco va al botón "Editar lecturas".
  - Móvil: la hoja se cierra.
- "Cancelar" (solo escritorio) cierra el formulario sin guardar y manda el foco al botón que lo abrió ("Capturar lecturas" o "Editar lecturas").
- Al abrir el formulario en línea, el foco va a Kilometraje inicial.

### Cálculos

```js
kmRecorridos        = kmFinal - kmInicial
kmPorLitro          = kmRecorridos / litros
litrosPorKm         = litros / kmRecorridos
costoPorKm          = totalDiesel / kmRecorridos
toneladasKmPorLitro = peso === null ? null : (peso / 1000) * kmRecorridos / litros
```

- La validación garantiza `kmRecorridos > 0` y `litros > 0`, así que no hay divisiones entre cero.
- Sin gastos de Diésel, `costoPorKm` es 0 y se muestra "$0.00".
- Ejemplo con 412,350 → 413,186 km, 330 L, 24,500 kg y Diésel $8,415.00:
  - Kilómetros recorridos 836.
  - Rendimiento 2.53 km/L.
  - Diésel por km 0.39 L.
  - Costo diésel por km $10.07.
  - Toneladas · km por litro 62.1.

### Helpers nuevos (exportados desde `src/helpers/index.js`)

| Función                                  | Archivo       | Ejemplo                                                                                                                                   |
| ---------------------------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `calcularRendimiento(lecturas, totalDiesel)` | `calculos.js` | Las lecturas del ejemplo y 8415 → `{ kmRecorridos: 836, kmPorLitro: 2.5333…, litrosPorKm: 0.3947…, costoPorKm: 10.0658…, toneladasKmPorLitro: 62.0666… }` |
| `formatearNumero(numero, decimales = 0)` | `formato.js`  | `412350` → `"412,350"`; `(2.5333, 2)` → `"2.53"`; `(62.0666, 1)` → `"62.1"`; `(330, 0)` → `"330"`. Separadores de `es-MX`, decimales fijos |

- `calcularRendimiento` no redondea; el redondeo lo hace el formato.
- Formato en pantalla:
  - Kilometrajes, kilómetros recorridos y peso: `formatearNumero(n)`.
  - Litros: `formatearNumero(litros, Number.isInteger(litros) ? 0 : 2)`.
  - km/L y diésel por km: 2 decimales.
  - Toneladas · km por litro: 1 decimal, o "—" si es `null`.
  - Costo diésel por km y total de Diésel: `formatearMoneda`.
  - Peso `null`: "—" sin unidad.

### Pestañas móviles (cambio en `PestanasViaje`)

- Se agrega `{ seccion: "rendimiento", label: "Rendimiento", panel: "seccion-rendimiento" }` como tercera pestaña.
- El teclado (flechas, Inicio y Fin) recorre las tres en ciclo, sin cambios en su lógica.
- Reglas de visibilidad a ≤640px por `data-seccion`:
  - "resumen": oculta Gastos y Rendimiento.
  - "gastos": oculta "Datos del viaje", los botones del viaje y Rendimiento.
  - "rendimiento": oculta "Datos del viaje", los botones del viaje y Gastos.
- A 641px o más se ven las tres secciones.

### Medidas del diseño

Escritorio (más de 640px):

- Sección con el mismo estilo que "Datos del viaje" y "Gastos": borde superior `1px solid #1E2226` y lateral de 200px.
- Lateral: "Rendimiento" (15px, peso 500) y "Lecturas del <camion> en este viaje." (14px, `#4F555B`).
- Estado vacío: "Este viaje aún no tiene lecturas." (14px, `#4F555B`) y botón con borde "Capturar lecturas".
- Vista:
  - Cuadrícula de 5 columnas iguales con las celdas: etiqueta (12px, `#4F555B`) y valor con su unidad en `#4F555B`.
  - "Kilómetros recorridos" con fondo `#E3EEEF` y borde superior en acento `#00798A`.
  - Fila con borde superior `1px solid #1E2226` y padding superior de 28px, en `flex-wrap`:
    - "Rendimiento de la unidad" (13px, `#4F555B`), valor a 72px, peso 500, `letter-spacing: -0.04em`, con "km/L" a 22px `#4F555B`, y "<km> km ÷ <litros> L" (13px, `#5C6268`).
    - Cuadrícula de 3 columnas (`minmax(140px, auto)`, separación 16px × 40px): Diésel por km, Costo diésel por km y Toneladas · km por litro.
    - Botón con borde "Editar lecturas" con ícono de lápiz.
  - Nota: "El costo por km toma los gastos de Diésel capturados arriba (<total Diésel>)." (13px, `#5C6268`).
  - Números tabulares.
- Formulario en línea:
  - Fondo `#E9EBEC` y padding de 20px × 22px.
  - Cuadrícula de 4 columnas con separación de 16px × 28px.
  - Fila inferior en `flex-wrap`, con la vista previa (14px, `#4F555B`, valores en `#1E2226` peso 600) a la izquierda y "Cancelar" (con borde) y "Guardar lecturas" (sólido) a la derecha.

Móvil (640px o menos):

- "Rendimiento de la unidad" (13px), valor a 60px con "km/L" a 18px y "<km> km ÷ <litros> L · <costo> de diésel por km" (13px, `#5C6268`).
- Lista con borde superior `1px solid #1E2226` y una fila por lectura (etiqueta a la izquierda, valor con unidad a la derecha), en el orden de escritorio.
- "Kilómetros recorridos" con fondo `#E3EEEF` a todo el ancho del panel, borde inferior en acento y valor en peso 600.
- Botón con borde a ancho completo "Editar lecturas".
- Sin lecturas: "Este viaje aún no tiene lecturas." y botón con borde a ancho completo "Capturar lecturas".
- Hoja "Lecturas": `Modal` con título "Lecturas". Campos en dos columnas, vista previa debajo y "Guardar lecturas" sólido a ancho completo. Sin "Cancelar"; se cierra con la X, Escape o arrastre.
- El formulario en línea, la cuadrícula de celdas y las métricas de escritorio no se muestran.

### Animaciones

- La sección entra con `rise` y retraso `d7` (1.05s). `.d7` se agrega al CSS Module de la página.
- El contenido de la pestaña entra con `fade` al cambiar de pestaña, como Gastos.
- Todo se desactiva con `prefers-reduced-motion: reduce`.

---

## Archivos

Nuevos:

- `src/pages/DetalleViaje/Components/ContenidoViaje.jsx`
- `src/pages/DetalleViaje/Components/RendimientoViaje.jsx` y `RendimientoViaje.module.css`
- `src/pages/DetalleViaje/Components/LecturasForm.jsx`

Modificados:

- `src/helpers/calculos.js`, `src/helpers/formato.js` y `src/helpers/index.js`: `calcularRendimiento` y `formatearNumero`.
- `src/pages/DetalleViaje/DetalleViaje.jsx`: solo busca el viaje y renderiza `<ContenidoViaje key={viaje.id} />`.
- `src/pages/DetalleViaje/Components/GastosViaje.jsx`: recibe `gastos` y `setGastos` por props.
- `src/pages/DetalleViaje/Components/PestanasViaje.jsx`: tercera pestaña.
- `src/pages/DetalleViaje/DetalleViaje.module.css`: clase `seccionRendimiento`, reglas de visibilidad de "rendimiento" y `.d7`.

Si `RendimientoViaje.jsx` pasa de unas 150 líneas, la vista de escritorio y la vista móvil se extraen a componentes propios en `src/pages/DetalleViaje/Components/`.

No se modifica ningún archivo de `src/ui`.

---

## Plan de implementación

1. **Helpers.** Agregar `calcularRendimiento` en `calculos.js` y `formatearNumero` en `formato.js`, y exportarlos. `pnpm lint` y `pnpm build` pasan.
2. **Subir los gastos.** Crear `ContenidoViaje` con `seccion` y `gastos`, mover ahí el contenido de `DetalleViaje` y pasar `gastos` y `setGastos` a `GastosViaje`. Prueba manual: en `/monitor/222` agregar y eliminar gastos funciona igual que en SPEC 05, en escritorio y en móvil.
3. **Sección vacía en escritorio.** Crear `RendimientoViaje` con el lateral y el estado vacío, y renderizarla en `ContenidoViaje` con `totalDiesel`. Prueba manual: a 1440px `/monitor/222` muestra "Rendimiento", "Lecturas del International Prostar en este viaje." y "Capturar lecturas".
4. **Formulario en línea.** Crear `LecturasForm` con `useFormik`, el esquema de Yup, la vista previa y los botones. "Capturar lecturas" abre el formulario y "Cancelar" lo cierra. Prueba manual: guardar vacío muestra los errores; km final menor muestra "El kilometraje final debe ser mayor al inicial".
5. **Vista con métricas.** Al guardar, mostrar las celdas, el km/L, las métricas, la nota y el toast. "Editar lecturas" abre el formulario con los valores guardados. Prueba manual: con las lecturas del ejemplo y Diésel $8,415.00 se ven 836 km, 2.53 km/L, 0.39 L, $10.07 y 62.1.
6. **Pestaña móvil.** Agregar "Rendimiento" a `PestanasViaje`, la clase `seccionRendimiento` y sus reglas de visibilidad. Prueba manual: a 390×844 cada pestaña muestra solo su sección.
7. **Rendimiento en móvil.** Maquetar el km/L, la lista y el botón, ocultar la vista y el formulario de escritorio, y abrir la hoja "Lecturas" con `LecturasForm`. Prueba manual: a 390×844 guardar lecturas desde la hoja la cierra y actualiza la vista.

---

## Criterios de aceptación

- [ ] `pnpm lint` termina sin errores.
- [ ] `pnpm build` termina sin errores.
- [ ] No hay cambios en archivos de `src/ui`.
- [ ] Los criterios de SPEC 05 para agregar, listar y eliminar gastos se siguen cumpliendo.
- [ ] A 1440px, `/monitor/222` muestra bajo "Gastos" la sección "Rendimiento" con el lateral "Lecturas del International Prostar en este viaje.", "Este viaje aún no tiene lecturas." y el botón "Capturar lecturas".
- [ ] El lateral usa el camión de cada viaje: en el viaje 219 dice "Lecturas del Freightliner en este viaje.".
- [ ] "Capturar lecturas" abre el formulario en línea con los cuatro campos vacíos y el foco en Kilometraje inicial.
- [ ] Las etiquetas son "Kilometraje inicial (km)", "Kilometraje final (km)", "Litros diésel (L)" y "Peso de la carga (kg)", con asterisco en las tres primeras.
- [ ] Pulsar "Guardar lecturas" vacío muestra "El kilometraje inicial es requerido", "El kilometraje final es requerido" y "Los litros son requeridos", y el foco va a Kilometraje inicial.
- [ ] Km inicial 413186 y km final 412350 muestran "El kilometraje final debe ser mayor al inicial".
- [ ] Km inicial "412,350" muestra "El kilometraje inicial debe ser un número"; "412350.5" muestra "El kilometraje debe ser un número entero".
- [ ] Litros "0" muestra "Los litros deben ser mayores a 0"; "330.555" muestra "Los litros admiten máximo 2 decimales".
- [ ] Peso vacío se acepta; peso "-1" muestra "El peso no puede ser negativo".
- [ ] Con 412350, 413186 y 330 escritos, la vista previa dice "Recorridos: 836 km · Rendimiento: 2.53 km/L"; con km final menor al inicial dice "Recorridos: — km · Rendimiento: — km/L".
- [ ] "Cancelar" cierra el formulario sin guardar y el foco vuelve a "Capturar lecturas".
- [ ] Guardar 412350, 413186, 330 y 24500 muestra el toast "Lecturas guardadas." y la vista con:
  - Kilometraje inicial 412,350 km, Kilometraje final 413,186 km, Kilómetros recorridos 836 km (resaltada), Litros diésel 330 L y Peso 24,500 kg.
  - Rendimiento de la unidad 2.53 km/L y "836 km ÷ 330 L".
  - Diésel por km 0.39 L y Toneladas · km por litro 62.1.
- [ ] Sin gastos de Diésel, Costo diésel por km muestra $0.00 y la nota dice "($0.00)".
- [ ] Con un gasto de Diésel de $8,415.00, Costo diésel por km muestra $10.07 y la nota dice "($8,415.00)", sin recargar.
- [ ] Un gasto de Casetas no cambia el costo por km.
- [ ] Guardar sin peso muestra Peso "—" y Toneladas · km por litro "—".
- [ ] Guardar 330.5 litros muestra Litros diésel 330.50 L.
- [ ] Tras guardar, el foco queda en "Editar lecturas"; al pulsarlo, el formulario se abre con los valores guardados.
- [ ] Volver a Monitor y abrir de nuevo el mismo viaje lo muestra sin lecturas y sin gastos.
- [ ] A 390×844, `/monitor/222` muestra tres pestañas: "Resumen" (seleccionada), "Gastos" y "Rendimiento", y las flechas recorren las tres en ciclo.
- [ ] La pestaña "Rendimiento" oculta los datos del viaje, los botones del viaje y Gastos; "Resumen" y "Gastos" ocultan Rendimiento.
- [ ] Sin lecturas, la pestaña "Rendimiento" muestra "Este viaje aún no tiene lecturas." y "Capturar lecturas", que abre la hoja "Lecturas.".
- [ ] En la hoja, los campos están en dos columnas, hay vista previa y "Guardar lecturas" a ancho completo, sin "Cancelar".
- [ ] Guardar desde la hoja la cierra, muestra el toast y la vista móvil con 2.53 km/L, "836 km ÷ 330 L · $0.00 de diésel por km", las cinco filas y "Editar lecturas".
- [ ] A 390×844 no se ven el formulario en línea, la cuadrícula de celdas ni las métricas de escritorio.
- [ ] A 641px o más no se ven las pestañas y se ven las tres secciones aunque la pestaña activa fuera "Rendimiento".
- [ ] A 390×844 no hay scroll horizontal.
- [ ] Las animaciones de entrada no corren con `prefers-reduced-motion: reduce`.
- [ ] Todos los textos visibles están en español.

---

## Decisiones

- **Sí:** lecturas en el estado local de `RendimientoViaje`. Decisión del usuario. Es el mismo criterio que los gastos de SPEC 05.
- **No:** `viaje.lecturas` en `useViajesStore`. Se descartó. Mezclaría criterios: lecturas conservadas y gastos perdidos al salir.
- **Sí:** todos los viajes arrancan sin lecturas, con estado vacío y "Capturar lecturas". Decisión del usuario.
- **No:** las lecturas del diseño como valor inicial. Serían falsas para casi todos los viajes.
- **Sí:** `gastos` sube a `ContenidoViaje` y baja como props a `GastosViaje`; `RendimientoViaje` recibe solo `totalDiesel`. Decisión del usuario. Es el cambio mínimo para compartir el dato.
- **No:** store de gastos ni quitar el costo por km. Se descartaron.
- **Sí:** componente nuevo `ContenidoViaje` con `key={viaje.id}`. Un estado en `DetalleViaje` no se reinicia si la ruta cambia de viaje sin desmontar la página; el `key` sobre un componente propio sí. Conserva la garantía que SPEC 05 daba con el `key` de `GastosViaje`.
- **Sí:** todas las métricas del diseño: km/L, Diésel por km, Costo diésel por km y Toneladas · km por litro. Decisión del usuario.
- **Sí:** formulario en línea en escritorio y `Modal` como hoja en móvil. Decisión del usuario. Es lo que trae el diseño y el mismo patrón de Gastos.
- **Sí:** un solo `LecturasForm` para escritorio y hoja. Cambia el acomodo por CSS. Los ids salen de `useId`.
- **Sí:** km inicial y final enteros requeridos, final mayor al inicial, litros mayores a 0 con máximo 2 decimales y peso opcional. Decisión del usuario.
- **No:** separadores de miles al capturar. Se descartaron. Pedirían limpiar el valor antes de validar.
- **Sí:** errores al pulsar "Guardar lecturas", como SPEC 05. Decisión del usuario. El diseño muestra el error de km final en vivo; aquí solo la vista previa muestra "—".
- **No:** `aria-live` en la vista previa. Se anunciaría en cada tecla.
- **Sí:** toast "Lecturas guardadas.". Decisión del usuario.
- **Sí:** tercera pestaña "Rendimiento" con las mismas reglas de visibilidad por `data-seccion`. Decisión del usuario.
- **Sí:** el lateral dice "Lecturas del <camion> en este viaje." con `viaje.camion`. Decisión del usuario. El diseño fija "International Prostar".
- **Sí:** la unidad va en la etiqueta del campo ("Kilometraje inicial (km)"). Decisión del usuario. El `Input` de `src/ui` no tiene unidad a la derecha y no se modifica.
- **Sí:** la hoja móvil usa las mismas etiquetas que escritorio. El diseño móvil abrevia ("Km inicial", "Peso"); un solo formulario evita dos juegos de textos.
- **Sí:** en móvil, el texto bajo el km/L incluye el costo por km, como el diseño. La nota "capturados arriba" solo va en escritorio, donde Gastos está arriba.
- **Sí:** helpers `calcularRendimiento` y `formatearNumero`. AGENTS.md pide cálculos y formatos en `src/helpers`. `totalDiesel` es una suma simple y se calcula en `ContenidoViaje`.
- **No:** botón para borrar las lecturas. No está en el diseño.

---

## Riesgos

| Riesgo                                                                         | Mitigación                                                                                                      |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Las lecturas se pierden al salir del detalle o al recargar                     | Es una decisión del usuario sin backend y está en los criterios.                                                |
| Subir `gastos` rompe el comportamiento de SPEC 05                              | Paso 2 propio, sin tocar el resto del estado de `GastosViaje`, con los criterios de SPEC 05 como prueba.        |
| `totalDiesel` depende del nombre "Diésel" del catálogo                         | Se compara con el nombre de `conceptosGasto`; si el catálogo cambia, cambia en un solo lugar.                   |
| El formulario existe dos veces en el DOM (escritorio y hoja)                   | La hoja solo monta su contenido abierta (SPEC 03) y los ids salen de `useId`.                                   |
| Al redimensionar con el formulario en línea abierto a ≤640px queda oculto      | Se acepta: el estado `editando` se conserva y vuelve a verse al ensanchar.                                      |
| Al redimensionar con la hoja abierta a más de 640px queda un modal centrado    | Se acepta, como en SPEC 05.                                                                                     |
| Kilometrajes grandes con decimales flotantes                                   | Kilometrajes y peso son enteros; litros tiene máximo 2 decimales y los resultados se muestran con `formatearNumero`. |

---

## Lo que **no** entra en esta spec

- Conservar lecturas o gastos fuera del detalle, persistencia y backend.
- Lecturas de ejemplo y borrar lecturas.
- Validaciones cruzadas contra gastos u otros viajes.
- Separadores de miles al capturar.
- Kebab "Más acciones" en el detalle móvil.
- Pestaña activa en la URL o tras recargar.
- Editar viaje y registrar pago.
- Cambios en `src/ui`.

Cada uno de estos, si llega, va en su propia spec.
