# Guía para agentes de IA

Este repositorio es una plantilla para proyectos desarrollados con React y Vite. Estas instrucciones son obligatorias para cualquier agente de IA que analice, modifique o agregue funcionalidades al proyecto.

## Objetivo general

Al implementar una funcionalidad, conserva la arquitectura existente, separa responsabilidades y evita duplicar código. Antes de crear un archivo nuevo, revisa si ya existe una configuración, helper, hook, componente, servicio o store reutilizable.

## Estructura del proyecto

Todo el código de la aplicación se encuentra dentro de `src`.

### `src/config`

Contiene configuraciones compartidas por toda la aplicación.

Usa esta carpeta para:

- Instancias y configuración de clientes HTTP, como Axios.
- Configuración de Google Analytics u otros servicios externos.
- Constantes o parámetros globales de configuración.
- Interceptores y comportamiento transversal de integraciones.

No crees una nueva instancia del cliente HTTP dentro de una página, componente, hook, store o servicio. Reutiliza la instancia disponible en `src/config/api.js`, salvo que el proyecto requiera explícitamente un cliente distinto.

### `src/helpers`

Contiene funciones puras, reutilizables y sin dependencia de la interfaz.

Ejemplos:

- Formatear textos, fechas o cantidades.
- Realizar cálculos.
- Transformar o validar datos.
- Aplicar utilidades de seguridad.

Un helper no debe renderizar JSX ni administrar estado de React. Exporta los helpers compartidos desde `src/helpers/index.js`.

### `src/hooks`

Contiene custom hooks reutilizables.

Usa esta carpeta cuando una lógica basada en hooks de React pueda compartirse entre distintos módulos o componentes. Los hooks deben comenzar con el prefijo `use` y deben exportarse desde `src/hooks/index.js`.

No extraigas a esta carpeta una lógica que únicamente pertenezca a un componente y no aporte reutilización o claridad.

### `src/pages`

Contiene las páginas o módulos funcionales de la aplicación. Cada módulo debe tener su propia subcarpeta:

```text
src/pages/
└── NombreModulo/
    ├── NombreModulo.jsx
    ├── NombreModulo.module.css       # Solo cuando sea necesario
    └── ComponenteEspecifico.jsx      # Solo si pertenece exclusivamente al módulo
```

Dentro de la carpeta de un módulo guarda únicamente:

- El componente principal que representa su página o interfaz.
- Componentes que sean exclusivos de ese módulo.
- Estilos CSS Modules exclusivos del módulo, si se requieren.

No guardes aquí clientes HTTP, funciones reutilizables globales, stores globales ni componentes compartidos. Exporta la página principal desde `src/pages/index.js`.

### `src/services`

Contiene todas las peticiones al Web Service o API.

Cada módulo que consume el backend debe tener su archivo de servicio con el formato:

```text
NombreModulo.service.js
```

Por ejemplo, las peticiones de Login pertenecen a `src/services/Login.service.js`.

Reglas para servicios:

- Usa la instancia HTTP de `src/config/api.js`.
- Agrupa en el servicio todas las peticiones relacionadas con el módulo.
- Exporta funciones con nombres descriptivos para cada operación.
- Devuelve los datos necesarios para que quien invoca el servicio decida cómo manejar la interfaz y el estado.
- No muestres notificaciones, no renderices JSX y no manipules elementos del DOM desde un servicio.
- Exporta las funciones públicas desde `src/services/index.js`.

Las páginas y componentes no deben ejecutar peticiones HTTP directamente.

### `src/stores`

Contiene stores de Zustand para estado compartido entre diferentes partes de la aplicación o que deba conservarse durante la navegación.

Ejemplos:

- Sesión e información del usuario autenticado.
- Permisos o perfil de administrador.
- Datos que utilizan varios módulos no relacionados directamente.

No crees un store global para estado que solo utiliza un componente o una página. En ese caso, usa estado local o un hook específico. Nombra los archivos con el formato `nombre.store.js`, los hooks de store con el formato `useNombreStore` y exporta los stores desde `src/stores/index.js`.

### `src/ui`

Contiene componentes visuales reutilizables en distintos módulos, como inputs, modales, tablas, layouts y rutas protegidas.

El uso de los componentes existentes en esta carpeta es obligatorio. Antes de desarrollar cualquier elemento visual, revisa `src/ui` y `src/ui/index.js` para identificar el componente correspondiente. Si ya existe un componente aplicable, úsalo necesariamente en lugar de crear una alternativa con JSX, HTML nativo o una librería distinta.

Los componentes y estilos existentes dentro de `src/ui` se consideran parte estable de la plantilla:

- No modifiques su implementación.
- No modifiques sus estilos.
- No cambies su API, propiedades o comportamiento.
- No dupliques un componente de `src/ui` dentro de un módulo para evitar utilizarlo.
- Respeta su apariencia y forma de uso actuales.

Si un componente de `src/ui` no cubre por completo el requerimiento, conserva el componente original sin cambios y compón la nueva funcionalidad desde el módulo. Si no existe ningún componente apropiado, informa la ausencia antes de crear uno nuevo o de proponer una modificación en `src/ui`; no alteres esta carpeta sin una instrucción expresa del usuario.

Un componente que sea exclusivo de un módulo debe permanecer dentro de la carpeta correspondiente en `src/pages`, siempre que no replique un componente ya disponible en `src/ui`. Los componentes compartidos se exportan desde `src/ui/index.js`.

### `src/app.router.jsx`

Es el único archivo donde se registra el enrutamiento principal de la aplicación.

Al crear una página navegable:

- Impórtala desde `src/pages`.
- Registra su ruta en `src/app.router.jsx`.
- Colócala dentro del layout y del guard de autenticación o autorización que corresponda.
- Conserva la ruta comodín y las redirecciones existentes, salvo que el requerimiento indique un cambio.
- No declares un segundo router en otro archivo.

## Procedimiento para crear un módulo nuevo

Cuando se solicite un módulo, sigue este orden:

1. Analiza el requerimiento y revisa implementaciones existentes que puedan reutilizarse.
2. Crea `src/pages/NombreModulo/NombreModulo.jsx` para la interfaz principal.
3. Mantén dentro de esa carpeta únicamente los componentes y estilos exclusivos del módulo.
4. Agrega `src/services/NombreModulo.service.js` si el módulo consume el Web Service.
5. Agrega helpers o hooks compartidos solo si la funcionalidad realmente es reutilizable.
6. Crea un store únicamente si el estado debe compartirse o permanecer disponible fuera del módulo.
7. Actualiza los archivos `index.js` correspondientes para exponer las nuevas exportaciones.
8. Registra la página en `src/app.router.jsx` si necesita una ruta.
9. Ejecuta las validaciones disponibles, como `npm run lint` y `npm run build`, y corrige los errores causados por la implementación.

## Separación de responsabilidades

Aplica este flujo como referencia:

```text
Página o componente
    ├── usa servicios para comunicarse con el backend
    ├── usa hooks para lógica React reutilizable
    ├── usa helpers para transformaciones y cálculos
    ├── usa stores para estado compartido
    └── usa componentes de ui para elementos visuales reutilizables
```

Evita archivos demasiado grandes. Si una página empieza a concentrar secciones visuales independientes, extrae componentes específicos dentro de la misma carpeta del módulo. Si uno de esos componentes después se vuelve reutilizable por varios módulos, muévelo a `src/ui`.

## Formularios y validaciones

Todo formulario debe implementarse obligatoriamente con Formik y sus validaciones deben declararse mediante un esquema de Yup. Ambas dependencias ya forman parte del proyecto.

Reglas obligatorias:

- Usa `useFormik` para valores iniciales, envío, errores y estado del formulario.
- Usa `Yup.object` y los validadores de Yup para definir las reglas de cada campo.
- No implementes validaciones manuales con JavaScript, expresiones condicionales independientes, atributos HTML como único mecanismo de validación ni estado de React separado para cada valor del formulario.
- No uses una librería de formularios o validación diferente.
- Solo puedes apartarte de Formik y Yup cuando el usuario lo solicite explícitamente para el requerimiento actual.
- Los controles visuales del formulario deben reutilizar los componentes disponibles en `src/ui`; Formik administra el formulario, pero no sustituye los componentes visuales de la plantilla.
- Muestra al usuario los errores generados por Formik/Yup de forma clara y asociada al campo correspondiente cuando el diseño lo permita.
- La función indicada en `onSubmit` debe encargarse del flujo de envío y llamar al servicio del módulo; la petición HTTP no debe escribirse directamente dentro de la configuración de Formik.

Utiliza como referencia este patrón:

```jsx
import { useFormik } from "formik"
import * as Yup from "yup"

const formik = useFormik({
    validateOnBlur: false,
    validateOnChange: false,
    initialValues: {
        Usuario: "",
        Password: ""
    },
    validationSchema: Yup.object({
        Usuario: Yup.string()
            .matches(
                /^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s.,;:]*$/,
                "Solo se permiten letras, números, espacios y signos de puntuación básicos"
            )
            .max(150, "El usuario no puede tener más de 150 caracteres")
            .required("El usuario es requerido"),
        Password: Yup.string()
            .max(150, "La contraseña no puede tener más de 150 caracteres")
            .required("La contraseña es requerida")
    }),
    onSubmit: validarLogin
})
```

Adapta los campos, mensajes y reglas de Yup a cada formulario, pero conserva esta separación de responsabilidades. Conecta los controles mediante propiedades como `name`, `value`, `onChange` y, cuando corresponda, `onBlur`, `formik.errors` y `formik.touched`.

## Convenciones de implementación

- Respeta el estilo, las dependencias y los patrones que ya utiliza el repositorio.
- Usa componentes funcionales y hooks de React.
- Implementa todos los formularios con Formik y todas sus validaciones con Yup, salvo instrucción expresa del usuario.
- Reutiliza obligatoriamente los componentes disponibles en `src/ui` y no modifiques sus archivos ni estilos sin autorización expresa.
- Usa PascalCase para componentes, páginas y sus carpetas.
- Usa el sufijo `.service.js` para servicios y `.store.js` para stores.
- Usa CSS Modules con el sufijo `.module.css` cuando se necesiten estilos aislados; también puedes reutilizar las clases de Tailwind ya configuradas en el proyecto.
- Mantén imports claros y elimina código, variables e imports que queden sin uso.
- No agregues una dependencia nueva si la funcionalidad ya puede resolverse de forma clara con React, JavaScript o las dependencias instaladas.
- No dupliques lógica de autenticación, autorización, peticiones HTTP o componentes existentes.
- Maneja estados de carga, error, ausencia de datos y éxito cuando la experiencia del módulo los requiera.
- Conserva la compatibilidad con la arquitectura y las funcionalidades existentes.

## Criterios de terminación

Una funcionalidad no está completa hasta que:

- La interfaz solicitada funciona.
- Las peticiones están aisladas en su archivo de servicio.
- El estado está ubicado en el nivel correcto: local, hook o store.
- Los elementos reutilizables están en la carpeta adecuada.
- Los formularios utilizan Formik y Yup, sin validaciones manuales no autorizadas.
- La interfaz reutiliza los componentes existentes en `src/ui` sin haber modificado su implementación ni sus estilos.
- La página se exporta y su ruta está registrada cuando aplica.
- No se introdujo código duplicado ni se rompieron rutas existentes.
- El lint y el build finalizan correctamente, o se informa con claridad cualquier error previo o bloqueo ajeno a la implementación.

Si un requerimiento contradice estas reglas o exige una excepción, el agente debe señalarlo antes de alterar la arquitectura y explicar la razón de la excepción.
