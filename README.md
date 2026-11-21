# EclipSec Web Portal y Academia CTF

Plataforma web corporativa y portal CTF de **EclipSec E.I.R.L.**, desarrollada con React, TypeScript y Tailwind CSS v4 en integracion con el backend FastAPI (`academiahacking_ucncqbo`) y el cliente de linea de comandos `eclipsec-cli`.

## Tecnologias

- **Core**: React 19 + TypeScript + Vite
- **Enrutamiento**: React Router DOM con carga diferida (`React.lazy`)
- **Estilos**: Tailwind CSS v4 + sistema centralizado de tokens en `src/styles/global.css` (regla 60-30-10)
- **Formularios y validacion**: React Hook Form + Zod
- **Internacionalizacion**: i18next (`es` y `en`)
- **Pruebas y calidad**: Vitest, Testing Library, ESLint, TypeScript strict

## Arquitectura y estandares aplicados

- **Autenticacion segura sin tokens expuestos**: el navegador nunca persiste JWT en `localStorage` ni envia `Authorization: Bearer`. Las peticiones autentican mediante cookies `HttpOnly` (`credentials: 'include'`) y proteccion doble envio `X-CSRF-Token` en metodos mutadores.
- **Cero secretos o flags en el cliente**: todas las validaciones de flags se ejecutan exclusivamente contra el backend mediante `POST /api/v1/challenges/{slug}/submit` (verificacion HMAC-SHA256).
- **Sistema de diseno `global.css` (60-30-10)**: paleta corporativa (modo oscuro y claro) y superficie CTF Arena definidas mediante CSS Custom Properties, tipografia legible (`>= 16px` base, `>= 12px` etiquetas, medida `.prose-measure` de `65ch`) y estados de carga con componentes Skeleton.
- **Componentes genericos reutilizables**: primitivos en `src/components/ui/` (`Badge`, `Button`, `Card`, `Input`, `Select`, `Modal`, `Skeleton`, `SkeletonCard`, `SkeletonTableRows`).
- **SEO y HTML semantico**: estructura `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`, metadatos OpenGraph, JSON-LD, `public/robots.txt` y `public/sitemap.xml`.

## Variables de entorno

Copia `.env.example` a `.env` antes de ejecutar en desarrollo:

```bash
cp .env.example .env
```

## Scripts de verificacion

```bash
npm ci
npx tsc -b
npm run lint
npm test
npm run build
```
