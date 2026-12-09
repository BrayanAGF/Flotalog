# SPEC 08 — Registro de viajes y Monitor conectados al backend

> **Estado:** Aprobado
> **Depende de:** SPEC 02, SPEC 03, SPEC 04, SPEC 07 (frontend) · SPEC 02 y SPEC 03 de `flotalogBackend`
> **Fecha:** 2026-12-09
> **Objetivo:** Hacer que el Monitor lea sus viajes de `GET /api/viajes` y que el modal de registro llene sus listas con `GET /api/choferes` y `GET /api/vehiculos?tipo=Tractocamión` y cree el viaje con `POST /api/viajes`, adoptando en toda la UI la forma de datos del backend.

---

## Por qué existe esta spec

La SPEC 07 conectó el login. El resto de la app sigue con datos simulados (`src/pages/Monitor/viajes.data.js`):

- El Monitor lista esos datos.
- El modal arma sus selects de chofer, camión y cliente con ellos.
- Al registrar, el viaje solo se agrega al store local.

El backend ya tiene lo necesario (SPEC 02 y 03 de `flotalogBackend`):

- `GET /api/viajes?limit=&offset=` → `{ viajes, total }`.
- `POST /api/viajes` → 201 `{ viaje }`.
- `GET /api/choferes` → `{ choferes }`, solo choferes activos.
- `GET /api/vehiculos` → `{ vehiculos }`, todos los de la empresa, con `tipo`.

Siempre se usa la empresa del usuario autenticado.

Faltan dos cosas en el backend:

- Un filtro por tipo de vehículo. Esta spec agrega `?tipo=`.
- Un endpoint de detalle de viaje. Queda fuera de alcance.

La forma del backend es distinta de la del frontend:

- `fecha_inicio` en lugar de `fechaViaje`.
- `chofer` y `vehiculo` son objetos, no textos.
- Los montos y el pago están dentro de `costos`.
- No existe `timbrado`.

Decisión del usuario: la UI adopta la forma del backend, sin capa de traducción.

---

## Alcance

**Entra:**

- **Backend (`flotalogBackend`):** `GET /api/vehiculos` acepta `?tipo=` opcional (`"Tractocamión"` o `"Chasis Portacontenedor"`).
- **Servicio:** `src/services/Monitor.service.js` con `listarViajes`, `crearViaje`, `listarChoferes` y `listarTractocamiones`.
- **Store y Monitor:**
  - `viajes.store.js` empieza vacío y gana `establecerViajes`.
  - El Monitor carga `GET /api/viajes?limit=100` al montarse.
  - Si la carga falla, muestra un toast con el error.
  - Se elimina `viajes.data.js`.
- **Forma del backend en la UI:** `ViajesTabla`, `ViajesTarjetas`, `DatosViaje`, `EncabezadoViaje`, `GastosViaje` y `RendimientoViaje` leen `ViajeEntity`. Muestran `—` donde `chofer`, `vehiculo` o `costos` vienen en `null`.
- **Timbrado:** se quita de la UI (columna de la tabla, fila de las tarjetas, fila del detalle y chip del pie móvil del modal).
- **Modal, catálogos:**
  - Al abrirse, consulta choferes y tractocamiones en paralelo.
  - Mientras cargan, los selects se deshabilitan con "Cargando…".
  - Si falla, muestra el error dentro del modal con un botón "Reintentar" y deshabilita "Registrar viaje".
- **Modal, campos:**
  - Cliente pasa a ser un `Input` de texto libre con sugerencias (`<datalist>`).
  - Contenedor pasa a ser requerido, como texto libre de máximo 30 caracteres.
- **Modal, envío:**
  - `POST /api/viajes` con el botón deshabilitado y el texto "Registrando…".
  - Si tiene éxito, el viaje devuelto se antepone en el store, el modal se cierra y aparece el toast "Viaje N registrado.".
  - Si falla, aparece un toast con el error y el modal sigue abierto con los datos.

**Fuera de alcance (para specs futuras):**

- `GET /api/viajes/:id`. Si se recarga `/monitor/:id`, se ve "No encontramos el viaje N" hasta volver a pasar por el Monitor.
- Paginación y filtro del lado del servidor. El Monitor carga como máximo 100 viajes y pagina y filtra en el cliente.
- Mostrar `estatus`, cerrar viajes, editar, borrar y registrar pagos.
- Timbrado y facturación reales. El checkbox "Facturar" sigue comentado y el IVA siempre es del 16%.
- Observaciones en el modal. El backend las acepta, pero el modal no las envía.
- Catálogo de clientes.
- Persistir gastos y rendimiento. Siguen siendo locales al detalle.
- Recargar los catálogos del modal tras un error `chofer_invalido` o `vehiculo_invalido`.
- Cambios en `src/ui`. `ChipTimbrado` se queda ahí aunque ya no se use.
- Pruebas automatizadas.

---

## Modelo de datos

### Backend: `ListarVehiculosDto` (nuevo, `src/domain/dtos/vehiculos/listar-vehiculos.dto.js`)

`ListarVehiculosDto.create(query)` devuelve `[error]` o `[undefined, dto]`:

| Parámetro | Regla | Error (400) |
| --- | --- | --- |
| `tipo` | Opcional. Si viene, debe ser exactamente `"Tractocamión"` o `"Chasis Portacontenedor"`. | "El tipo de vehículo no es válido" |

- `dto = { tipo }`. `tipo` es `null` si no viene en la query.
- La lista de tipos válidos se comparte con `CrearVehiculoDto`: `TIPOS_VEHICULO` se exporta de un solo lugar y no se copia.

Cambios de contrato:

- `VehiculosDatasource` y `VehiculosRepository`: `listar(idEmpresa, { tipo })`.
- `ListarVehiculos.execute(idUsuario, dto)`.
- `VehiculosDatasourceImpl.listar`: `where: { id_empresa, ...(tipo && { tipo }) }`. El orden (`placa` asc) y el `select` no cambian.

| Petición | Respuesta |
| --- | --- |
| `GET /api/vehiculos` | **200** `{ vehiculos }`, todos, igual que antes |
| `GET /api/vehiculos?tipo=Tractocamión` | **200** `{ vehiculos }`, solo tractocamiones |
| `GET /api/vehiculos?tipo=otro` | **400** `{ message: "El tipo de vehículo no es válido" }` |

### Frontend: viaje en el store (forma de `ViajeEntity`, SPEC 02 del backend)

```js
{
  id: 222,
  origen: "Manzanillo",
  destino: "Puebla",
  contenedor: "WHSU8528069",
  cliente: "Martín Corona",
  estatus: "en_curso",          // llega, pero no se muestra
  fecha_inicio: "2026-11-11",
  fecha_fin: null,
  observaciones: null,
  chofer: { id: 3, nombre: "Jaime Godínez" },                                        // o null
  vehiculo: { id: 5, marca: "International", modelo: "Prostar", placa: "JN12345" },  // o null
  costos: { importe: 52000, iva: 8320, total: 60320, tipo_pago: "transferencia", fecha_pago: null, pagado: false } // o null
}
```

Cómo se muestra cada campo:

| Dato en UI | Antes | Ahora |
| --- | --- | --- |
| Fecha de viaje | `fechaViaje` | `fecha_inicio` |
| Chofer | `chofer` | `chofer?.nombre ?? "—"` |
| Camión | `camion` | `formatearVehiculo(vehiculo)` |
| Importe / IVA | `importe` / `iva` | `costos.importe` / `costos.iva`; `—` si `costos` es `null` |
| Total (detalle) | `importe + iva` | `costos.total`; `—` si `costos` es `null` |
| Tipo de pago | `tipoPago` | `costos.tipo_pago` con `<TipoPago>`; `—` si `costos` es `null` |
| Fecha de pago | `fechaPago` | `<ChipFechaPago fechaPago={costos?.fecha_pago} />` (Pendiente si falta) |
| Pagado | `pagado` | `<ChipPagado pagado={costos?.pagado} />` (Pendiente si falta) |
| Timbrado | `timbrado` | se elimina |

Reglas para los casos especiales:

- En `GastosViaje`, el total cobrado es `costos?.total ?? 0`.
- En `ViajesTabla`, el estilo `zero` del IVA aplica cuando `costos?.iva === 0`.

### Helper `formatearVehiculo(vehiculo)` (`src/helpers/formato.js`)

- Recibe un objeto con `marca`, `modelo` y `placa`, o `null`.
- Devuelve `"International Prostar · JN12345"`, o `"—"` si recibe `null`.
- Se usa en las etiquetas del select de Camión, en la tabla, en las tarjetas, en el detalle y en `RendimientoViaje` ("Lecturas del International Prostar · JN12345 en este viaje.").

### Servicio (`src/services/Monitor.service.js`)

```js
listarViajes()           // GET /viajes, params { limit: 100 } → response.data.viajes
crearViaje(datos)        // POST /viajes → response.data.viaje
listarChoferes()         // GET /choferes → response.data.choferes
listarTractocamiones()   // GET /vehiculos, params { tipo: "Tractocamión" } → response.data.vehiculos
```

- Exporta las cuatro funciones desde `src/services/index.js`.
- `listarTractocamiones` pasa `tipo` en `params` para que Axios codifique la tilde.

### Store (`src/stores/viajes.store.js`)

```js
{
  viajes: [],                          // ya no importa viajes.data.js
  establecerViajes: (viajes) => …,     // reemplaza la lista
  agregarViaje: (viaje) => …           // antepone (sin cambio)
}
```

### Modal: formulario (cambios en Yup)

| Campo | Antes | Ahora |
| --- | --- | --- |
| `Contenedor` | Opcional; si se llena, 4 letras + 7 dígitos | `trim`, requerido ("El contenedor es requerido"), máx. 30 ("El contenedor no puede tener más de 30 caracteres") |
| `Cliente` | `Select` requerido | `Input` de texto, `trim`, requerido ("El cliente es requerido"), máx. 150 ("El cliente no puede tener más de 150 caracteres") |
| `Chofer` / `Camion` | Valor = nombre | Valor = `id` en string. Los mensajes no cambian. |

- El resto de campos no cambian: Origen y Destino conservan su regla de solo letras.
- Opciones de Chofer: `{ value: String(chofer.id), label: chofer.nombre }`, en el orden que da el backend.
- Opciones de Camión: `{ value: String(vehiculo.id), label: formatearVehiculo(vehiculo) }`.
- Sugerencias de Cliente: los valores distintos de `cliente` de los viajes del store, ordenados con `localeCompare(…, "es")`. Se muestran en un `<datalist>` enlazado al `Input` con `list`. `Input` reenvía props, así que `src/ui` no cambia.

### Cuerpo de `POST /api/viajes` (lo arma `Monitor.registrarViaje`)

```js
{
  origen: values.Origen.trim(),
  destino: values.Destino.trim(),
  fecha_inicio: values.FechaViaje,            // "YYYY-MM-DD"
  id_chofer: Number(values.Chofer),
  id_vehiculo: Number(values.Camion),
  contenedor: values.Contenedor.trim().toUpperCase(),
  cliente: values.Cliente.trim(),
  importe: Number(values.Importe),
  iva: values.Facturar ? calcularIva(importe) : 0,   // Facturar sigue en true: IVA 16%
  tipo_pago: values.TipoPago
}
```

### Estados del modal

| Estado | Selects Chofer y Camión | Botón "Registrar viaje" | Mensaje |
| --- | --- | --- | --- |
| Cargando catálogos | `disabled`, placeholder "Cargando…" | deshabilitado | — |
| Error al cargar | `disabled` | deshabilitado | `obtenerMensajeError(error)` dentro del formulario, con un `Button` "Reintentar" que vuelve a pedir ambos |
| Listo | Habilitados. Si una lista llega vacía, placeholder "Sin choferes activos" o "Sin tractocamiones registrados". | habilitado | — |
| Enviando | — | deshabilitado, texto "Registrando…" | — |

- Los catálogos se piden de nuevo cada vez que `open` pasa a `true`.
- Si el modal se cierra antes de que termine una petición de catálogos, su resultado se descarta.

---

## Archivos

Nuevos:

```text
src/services/Monitor.service.js
specs/08-registro-de-viajes-con-backend.md
../flotalogBackend/src/domain/dtos/vehiculos/listar-vehiculos.dto.js
```

Modificados (frontend):

- `src/services/index.js`: exporta las funciones de `Monitor.service.js`.
- `src/stores/viajes.store.js`: arranca vacío y agrega `establecerViajes`.
- `src/helpers/formato.js` y `src/helpers/index.js`: agregan `formatearVehiculo`.
- `src/pages/Monitor/Monitor.jsx`:
  - Carga los viajes al montarse y muestra un toast si falla.
  - No muestra el mensaje de vacío mientras carga.
  - `registrarViaje` es asíncrono y llama a `crearViaje`.
- `src/pages/Monitor/Components/RegistrarViajeModal.jsx`: catálogos, estados, Cliente con sugerencias, Contenedor requerido, envío asíncrono y sin chip de Timbrado.
- `src/pages/Monitor/Components/RegistrarViajeModal.module.css`: estilos del mensaje de error de catálogos, solo si hacen falta.
- `src/pages/Monitor/Components/ViajesTabla.jsx` y `ViajesTarjetas.jsx`: forma del backend y sin Timbrado.
- `src/pages/DetalleViaje/Components/DatosViaje.jsx`, `EncabezadoViaje.jsx`, `GastosViaje.jsx` y `RendimientoViaje.jsx`: forma del backend; `DatosViaje` sin Timbrado.

Eliminados:

- `src/pages/Monitor/viajes.data.js`

Modificados (`flotalogBackend`):

- `src/domain/dtos/vehiculos/crear-vehiculo.dto.js`: deja `TIPOS_VEHICULO` en un lugar compartido.
- `src/domain/dtos/index.js`: exporta `ListarVehiculosDto`.
- `src/domain/datasources/vehiculos.datasource.js`, `src/domain/repositories/vehiculos.repository.js` y `src/infrastructure/repositories/vehiculos.repository.impl.js`: `listar(idEmpresa, { tipo })`.
- `src/domain/use-cases/vehiculos/listar-vehiculos.js`: `execute(idUsuario, dto)`.
- `src/infrastructure/datasources/vehiculos.datasource.impl.js`: filtro opcional por `tipo`.
- `src/presentation/vehiculos/controller.js`: el DTO se construye desde `req.query`; si es inválido, responde 400.

No cambian:

- `src/ui`, `src/config/api.js` ni `src/helpers/errores.js`.
- En el backend: `POST /api/vehiculos`, choferes, viajes ni los middlewares.

---

## Plan de implementación

1. **Backend: filtro `?tipo=` en vehículos.**
   - Crear `ListarVehiculosDto` y compartir `TIPOS_VEHICULO` con `CrearVehiculoDto`.
   - Propagar `{ tipo }` por el caso de uso, el repositorio y el datasource.
   - En el controlador, si el DTO es inválido, responder 400.
   - Prueba:
     - `curl -b cookies.txt "localhost:3000/api/vehiculos?tipo=Tractoc%C3%A1mi%C3%B3n"` devuelve solo tractocamiones.
     - Sin `tipo`, la respuesta es igual que antes.
     - `?tipo=x` → 400.
2. **Servicio y helper.**
   - Crear `Monitor.service.js` con las cuatro funciones y exportarlas.
   - Agregar `formatearVehiculo` a `formato.js` y exportarlo.
   - Prueba: `pnpm lint` y `pnpm build` pasan.
3. **Forma del backend en la UI y Monitor real.**
   - `viajes.store.js` arranca vacío y agrega `establecerViajes`.
   - `Monitor.jsx`:
     - En un `useEffect` al montarse, llama a `listarViajes()` y pasa el resultado a `establecerViajes`.
     - Si falla, llama a `mostrarToast(obtenerMensajeError(error))`.
     - Mientras carga, no muestra "Ningún viaje coincide con ese destino".
   - Adaptar `ViajesTabla`, `ViajesTarjetas`, `DatosViaje`, `EncabezadoViaje`, `GastosViaje` y `RendimientoViaje` a la tabla de **Modelo de datos** y quitar Timbrado.
   - Eliminar `viajes.data.js`.
   - De forma provisional, `registrarViaje` sigue igual y el modal sigue funcionando con sus listas de ejemplo, que se calculan en el propio modal hasta el paso 4.
   - Prueba:
     - Con el backend corriendo, el Monitor muestra los viajes de la base.
     - El detalle de uno abre bien desde el Monitor.
     - Con el backend apagado, aparece el toast de conexión.
4. **Modal: catálogos y campos.**
   - En un `useEffect` sobre `open`, llamar a `Promise.all([listarChoferes(), listarTractocamiones()])`, con estado local de carga y error y descartando el resultado si el modal ya se cerró.
   - Agregar el mensaje de error con "Reintentar".
   - Cambiar a valores `id` en Chofer y Camión.
   - Cliente pasa a `Input` con `<datalist>`; Contenedor pasa a requerido.
   - Quitar el chip de Timbrado del pie móvil.
   - Prueba:
     - Al abrir el modal, las listas muestran los choferes activos y solo los tractocamiones de la empresa.
     - Con el backend apagado, aparece el error y "Reintentar" funciona al encenderlo.
5. **Envío real.**
   - `Monitor.registrarViaje(values)` se vuelve asíncrono:
     - Arma el cuerpo y llama a `crearViaje`.
     - Si tiene éxito: `agregarViaje(viaje)`, limpia el buscador, vuelve a la página 1, cierra el modal y muestra el toast `Viaje ${viaje.id} registrado.`.
     - Si falla: muestra un toast con `obtenerMensajeError(error)` y relanza el error.
   - El `onSubmit` del modal hace `await onRegistrar(values)` y solo resetea el formulario si no hubo error.
   - Usar `formik.isSubmitting` para deshabilitar el botón y mostrar "Registrando…".
   - Prueba: registrar un viaje → aparece primero en el Monitor con el `id` de la base, y la base tiene las filas en `viajes`, `viajes_asignados` y `costos`.
6. **Verificación final.** `pnpm lint` y `pnpm build` pasan, y se recorren los criterios de aceptación.

---

## Criterios de aceptación

Preparación:

- Backend y frontend corriendo, con un usuario con sesión.
- En su empresa: al menos un chofer activo, uno inactivo, un tractocamión y un chasis portacontenedor.

Backend:

- [ ] `GET /api/vehiculos?tipo=Tractocamión` (URL codificada) → 200 y todos los vehículos devueltos tienen `tipo: "Tractocamión"`.
- [ ] `GET /api/vehiculos` sin `tipo` devuelve lo mismo que antes de la spec, incluido el chasis.
- [ ] `GET /api/vehiculos?tipo=tractocamion` → 400 "El tipo de vehículo no es válido".
- [ ] `TIPOS_VEHICULO` está definido una sola vez en `flotalogBackend/src`.

Monitor:

- [ ] Al entrar a `/monitor`, la red muestra `GET /api/viajes?limit=100` y la tabla lista exactamente esos viajes.
- [ ] `grep -rn "viajes.data" src` no devuelve resultados y el archivo no existe.
- [ ] Mientras carga no aparece "Ningún viaje coincide con ese destino".
- [ ] Con el backend apagado aparece el toast "No se pudo conectar con el servidor. Intenta de nuevo.".
- [ ] La tabla y las tarjetas no tienen columna ni fila de Timbrado.
- [ ] La columna Camión muestra `Marca Modelo · PLACA`.
- [ ] Un viaje con `costos: null` (o sin asignación) se muestra con `—` en importe, IVA, tipo de pago, chofer o camión, sin errores en consola.
- [ ] El filtro por destino y la paginación funcionan igual que antes sobre los viajes reales.
- [ ] "Ver detalle" abre el detalle con chofer, camión, cliente, contenedor, fechas, montos y total reales, sin Timbrado.
- [ ] Recargar el navegador en `/monitor/:id` muestra "No encontramos el viaje N" (comportamiento aceptado).

Modal:

- [ ] Al abrir el modal, la red muestra `GET /api/choferes` y `GET /api/vehiculos?tipo=Tractoc%C3%A1mi%C3%B3n`.
- [ ] El select de Chofer no incluye al chofer inactivo.
- [ ] El select de Camión no incluye el chasis portacontenedor.
- [ ] Mientras cargan los catálogos, Chofer y Camión están deshabilitados con "Cargando…" y "Registrar viaje" está deshabilitado.
- [ ] Con el backend apagado, el modal muestra el mensaje de error y "Reintentar". Al encender el backend y pulsar "Reintentar", las listas se llenan.
- [ ] Cerrar y volver a abrir el modal vuelve a pedir los catálogos.
- [ ] Cliente es un campo de texto que sugiere los clientes de los viajes cargados y acepta un cliente nuevo.
- [ ] Contenedor vacío → "El contenedor es requerido". "Full" se acepta. 31 caracteres → error de máximo.
- [ ] Mientras se envía, el botón está deshabilitado y dice "Registrando…". Un doble clic no crea dos viajes.
- [ ] Un registro válido cierra el modal, muestra el toast "Viaje N registrado." con el `id` real, y el viaje aparece primero en el Monitor con el buscador limpio.
- [ ] Tras el registro, la base tiene el viaje con el chofer y el vehículo elegidos, `contenedor` en mayúsculas, `iva = importe × 0.16` y el `tipo_pago` elegido.
- [ ] Si el backend responde un error (por ejemplo, un chofer desactivado entre la apertura y el envío → "El chofer no es válido"), aparece un toast con ese mensaje, el modal sigue abierto y conserva los datos capturados.
- [ ] Si la sesión expira y se intenta registrar, se redirige a `/login` con el aviso de sesión expirada (SPEC 07).
- [ ] El pie móvil del modal ya no muestra Timbrado.

Código:

- [ ] `pnpm lint` y `pnpm build` pasan.
- [ ] `git diff --stat src/ui` está vacío.
- [ ] Ninguna página ni componente importa `api` o `axios` directamente.
- [ ] `grep -rn "fechaViaje\|tipoPago\|\.camion\|timbrado=" src/pages` no devuelve resultados.

---

## Decisiones

- **Sí:** el Monitor lee `GET /api/viajes`. Decisión del usuario: mezclar el viaje creado con datos simulados no tiene sentido.
- **Sí:** se carga con `limit=100` (el máximo del backend) y se conservan la paginación y el filtro en el cliente. Rehacerlos en el servidor es otra spec.
- **Sí:** el viaje creado se antepone con la respuesta del `POST`, sin volver a pedir el listado. La respuesta ya es un `ViajeEntity` completo.
- **Sí:** se adopta la forma del backend en toda la UI. Decisión del usuario; evita una capa de traducción que habría que mantener.
- **No:** un mapper hacia la forma plana anterior. Descartado por el usuario.
- **Sí:** se quita Timbrado de la UI. Decisión del usuario: el backend no lo modela y derivarlo del IVA sería inventar un dato.
- **No:** modificar o borrar `ChipTimbrado` de `src/ui`. `AGENTS.md` lo prohíbe sin autorización.
- **Sí:** el filtro `?tipo=` va en el backend. Decisión del usuario, aunque implique tocar los dos repos.
- **No:** filtrar en el frontend. Descartado por el usuario.
- **Sí:** `TIPOS_VEHICULO` vive en un solo lugar. Dos DTOs usan la misma lista.
- **Sí:** la etiqueta del camión es `Marca Modelo · PLACA`. Decisión del usuario: la placa distingue unidades iguales.
- **Sí:** `formatearVehiculo` es un helper. Lo usan el select, la tabla, las tarjetas, el detalle y el rendimiento.
- **Sí:** Cliente es texto libre con sugerencias de los viajes cargados. Decisión del usuario: el backend no tiene catálogo de clientes.
- **Sí:** Contenedor es requerido, de texto libre y de máximo 30 caracteres. Decisión del usuario: hay contenedores históricos que no siguen el patrón ISO. Se sigue enviando en mayúsculas.
- **Sí:** los catálogos se piden cada vez que se abre el modal, con error y "Reintentar". Decisión del usuario: siempre datos frescos.
- **No:** un store de catálogos. Solo los usa el modal, y `AGENTS.md` pide estado local en ese caso.
- **Sí:** errores del `POST` en toast, con el modal abierto. Decisión del usuario.
- **No:** recargar los catálogos ante `chofer_invalido` o `vehiculo_invalido`. Descartado por el usuario; basta con cerrar y volver a abrir el modal.
- **Sí:** errores de carga del Monitor en toast, sin "Reintentar". Decisión del usuario; recargar la página reintenta.
- **Sí:** los nulos se muestran como `—` y `estatus` no se muestra. Decisión del usuario; el estatus llega con la spec de cierre.
- **Sí:** el detalle al recargar queda fuera de alcance. Decisión del usuario; se resuelve con `GET /api/viajes/:id`.
- **Sí:** un único `Monitor.service.js`. `AGENTS.md` pide un servicio por módulo, y el Monitor es el que consume los cuatro endpoints.
- **Sí:** el cuerpo del `POST` lo arma `Monitor.registrarViaje`, donde hoy se arma el viaje local. El modal sigue sin conocer el contrato HTTP.
- **Sí:** IVA siempre al 16% (`Facturar` sigue en `true` y el checkbox comentado). Es el comportamiento actual.

---

## Riesgos

| Riesgo | Mitigación |
| ------ | ---------- |
| La empresa tiene más de 100 viajes y los más antiguos no se ven | Aceptado. El orden es por `fecha_inicio` desc, así que se ven los recientes. La paginación en servidor va en otra spec. |
| El detalle de un viaje que no está entre los 100 cargados, o tras recargar, muestra "No encontramos el viaje" | Aceptado; se resuelve con el endpoint de detalle. |
| La tilde de `Tractocamión` se codifica mal y el backend responde 400 | Se pasa en `params` de Axios; hay un criterio de aceptación que revisa la URL en la red. |
| Cambiar la firma de `listar` en vehículos rompe `GET /api/vehiculos` sin filtro | `tipo` es opcional y hay un criterio de regresión. |
| Una respuesta de catálogos llega después de cerrar el modal y pisa el estado | El efecto descarta el resultado si `open` cambió (bandera de cancelación en el cleanup). |
| Doble envío crea dos viajes | Botón deshabilitado con `isSubmitting`; hay un criterio de aceptación. |
| Viajes antiguos con `chofer`, `vehiculo` o `costos` en `null` rompen el render (`formatearMoneda(undefined)`) | Todos los accesos usan `?.` y `—`; hay un criterio de aceptación. |
| Al quitar Timbrado quedan columnas desalineadas en la tabla | Se quitan juntos el `<th>` y el `<td>`; se revisa visualmente. |

---

## Lo que **no** entra en esta spec

- `GET /api/viajes/:id` y la carga del detalle al recargar.
- Paginación y filtros en el servidor.
- Estatus, cierre, edición, borrado y pagos de viajes.
- Timbrado, facturación y el checkbox "Facturar".
- Observaciones en el modal.
- Catálogo de clientes.
- Persistencia de gastos y rendimiento.
- Recarga de catálogos ante errores de chofer o vehículo.
- Cambios en `src/ui`.
- Pruebas automatizadas.

Cada uno de estos, si llega, va en su propia spec.
