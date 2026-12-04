# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Las reglas de arquitectura, formularios y convenciones están en `AGENTS.md` y son obligatorias. Este archivo solo agrega lo que `AGENTS.md` no dice o lo que difiere del estado real del repo.

## Estado actual

- El proyecto aún es el scaffold de Vite (React 19, JavaScript/JSX, sin TypeScript). Las carpetas de `AGENTS.md` (`src/config`, `src/helpers`, `src/hooks`, `src/pages`, `src/services`, `src/stores`, `src/ui`) y `src/app.router.jsx` todavía no existen: créalas cuando el primer requerimiento las necesite, siguiendo `AGENTS.md`.
- Dependencias que `AGENTS.md` da por instaladas pero no lo están: `react-router`, `zustand`, `formik`, `yup`, `axios`, Tailwind. Instálalas con pnpm en el momento en que un requerimiento las use, no antes.
- No hay alias `@/`; usa imports relativos salvo que se configure uno en `vite.config.js`.

## Comandos

- Gestor de paquetes: **pnpm** (no npm). Donde `AGENTS.md` dice `npm run lint` / `npm run build`, usa `pnpm lint` y `pnpm build`.
- No hay pruebas automatizadas ni formateador (Prettier/Biome); la verificación es `pnpm lint` + `pnpm build`.

## Excepciones y decisiones

- `src/ui`: mientras un componente necesario no exista, puedes crearlo en `src/ui` y exportarlo desde `src/ui/index.js` (excepción autorizada a la regla de `AGENTS.md`). Una vez creado, aplica la regla de no modificarlo sin autorización.
- Backend: la URL base se lee de `import.meta.env.VITE_API_URL` en `src/config/api.js`. Define el valor en `.env.local` (ignorado por git vía `*.local`).
- Todos los textos visibles de la interfaz (etiquetas, mensajes, errores de Yup) van en español.
- El React Compiler está activo (`vite.config.js`): no agregues `useMemo`/`useCallback`/`memo` manuales salvo necesidad justificada.
- Código sin punto y coma.
