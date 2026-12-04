---
name: nuevo-modulo
description: Crea un módulo (página) nuevo siguiendo AGENTS.md — página en src/pages, servicio, exports en index.js, ruta en app.router.jsx — y lo valida con pnpm lint y pnpm build. Úsala cuando se pida un módulo, página o pantalla nueva.
---

Crea el módulo `$ARGUMENTS` siguiendo `AGENTS.md` (procedimiento "Procedimiento para crear un módulo nuevo") y `CLAUDE.md`.

1. **Analiza** el requerimiento. Revisa qué existe ya en `src/ui`, `src/services`, `src/helpers`, `src/hooks`, `src/stores` y `src/config/api.js` para reutilizarlo. Si alguna carpeta o `src/app.router.jsx` aún no existe, créala (con su `index.js`) siguiendo `AGENTS.md`.
2. **Dependencias**: si el módulo necesita router, formularios, HTTP o estado global y la librería no está en `package.json`, instálala con `pnpm add` (react-router, formik + yup, axios, zustand). No instales nada que el módulo no use.
3. **Página**: `src/pages/NombreModulo/NombreModulo.jsx` (PascalCase). Componentes exclusivos del módulo y su `.module.css` en la misma carpeta. Exporta la página desde `src/pages/index.js`.
4. **UI**: usa los componentes de `src/ui`. Si falta uno necesario, créalo en `src/ui` y expórtalo desde `src/ui/index.js` (excepción de `CLAUDE.md`); nunca modifiques uno existente.
5. **Servicio** (si consume el backend): `src/services/NombreModulo.service.js` usando la instancia de `src/config/api.js`; sin notificaciones ni JSX. Exporta desde `src/services/index.js`.
6. **Formularios**: `useFormik` + `Yup.object`, con mensajes en español; `onSubmit` llama al servicio.
7. **Estado**: local por defecto; store en `src/stores/nombre.store.js` solo si se comparte fuera del módulo.
8. **Ruta**: regístrala en `src/app.router.jsx` dentro del layout/guard que corresponda, sin romper la ruta comodín ni las redirecciones.
9. **Verifica**: ejecuta `pnpm lint` y `pnpm build`; corrige los errores causados por el módulo.

Al terminar, reporta los archivos creados o modificados, las dependencias instaladas y el resultado de lint/build.
