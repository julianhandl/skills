# Setup guide — new projects only

Use this only when you create a new project or add a part that does not exist yet (e.g. the first backend). Never use it to restructure or migrate an existing codebase.

## Website or app?

Decide this first, it picks the frontend framework:

- **Website**: public pages that are found via search and mostly show content — company site, landing page, blog, documentation, portfolio, event or shop frontend. Interactivity only in parts (contact form, filter, gallery, booking widget). → **Astro**.
- **App**: most screens are interactive and stateful, usually behind a login — dashboard, admin, CRUD, editor, internal tool. → **React** (or Angular).
- **Both** (public website plus a logged-in area or app part) → **Astro**; the app part is built as React islands (see `astro.md`).
- Not clear from the request → App (React).

## Choose the stack

| Size   | Website                              | App: frontend                       | State                         | Styling                                 | Backend                                                                         |
|--------|--------------------------------------|-------------------------------------|-------------------------------|-----------------------------------------|---------------------------------------------------------------------------------|
| POC    | native html, css, js, 1 file/route   | native html, css, js, 1 file/route  | none / plain variables        | BEM in `<style>` block                  | none; if unavoidable hono                                                       |
| Small  | Astro, React islands                 | React SPA with Vite                 | context, hooks, props; server data: TanStack Query | scoped CSS (see below)                  | Website → Astro Actions; App → hono in `api/` folder                            |
| Medium | Astro, React islands                 | React → Next.js; Angular            | React: zustand; server data: TanStack Query / Angular services | scoped CSS (see below)                  | Website → Astro Actions; React → Next.js route handlers; Angular → NestJS       |
| Large  | like Medium, in monorepo packages    | like Medium, in monorepo packages   | like Medium                   | scoped CSS (see below)                  | like Medium                                                                     |

Scoped CSS means the encapsulated CSS of each framework, no Tailwind, no CSS-in-JS library:

| Code              | Component styles                                             |
|-------------------|--------------------------------------------------------------|
| `.astro` file     | `<style>` block in the component (scoped by Astro)           |
| React component   | CSS Module next to it: `ContactCard.module.css`              |
| Angular component | component CSS file via `styleUrl` (emulated encapsulation)   |

- If not specified otherwise, the size is Medium and the frontend is an app with React.
- Backend only (no frontend at all, e.g. an API for a mobile app) → NestJS for every size.
- React + "REST backend / API in the same repo" (Medium/Large) → that backend IS the Next.js app itself. Do not create a separate `backend/` project.
- Astro + backend logic (form submit, newsletter, search) → Astro Actions in the same project. No separate backend project.
- A first backend for an existing Angular app → NestJS.

## Set up

- POC: one HTML file per route. No `package.json`, no build setup, no framework.
- Astro: `npm create astro@latest` (TypeScript strict), then `npx astro add react` for islands. Content in content collections (`src/content.config.ts`). As soon as Actions or other server code is needed, add the adapter for the hosting target (`npx astro add node`, `vercel`, …); pages stay prerendered by default.
- Small React: Vite + React + TypeScript. Backend: hono in `api/`.
- Medium/Large React: Next.js. Add `zustand`.
- Every new project with React (React SPA, Next.js, Astro with React islands): add `@base-ui/react` as the foundation for accessible interactive components (dialog, tabs, menu, select, …; imports like `@base-ui/react/dialog`). Put `isolation: isolate` on the root wrapper in the layout so portaled popups stay on top.
- Every new project with React that loads server data: add `@tanstack/react-query` with one `QueryClientProvider` at the root (Astro: per island, see `astro.md`).
- Every new project (except POC): Vitest and Playwright — read `testing.md`.
- Angular: Angular CLI project with CSS (`--style=css`).
- NestJS: Nest CLI project structure, one module per domain, `class-validator` for DTOs.
- Large: multi package monorepo (e.g. pnpm workspaces) with reusable domain packages and a shared UI package.

Styling setup for every new project (no extra dependency — CSS Modules, Astro and Angular scoping are built in):

1. `src/styles/tokens.css`: design tokens as custom properties on `:root` (see `styling.md`).
2. `src/styles/global.css`: declares the layer order and imports the tokens; reset and base element styles go into their layers.
   ```css
   @layer reset, tokens, base, components, utilities;
   @import "./tokens.css" layer(tokens);
   ```
3. Import `global.css` once in the root: Astro base layout (`import '../styles/global.css'`), Next.js `app/layout.tsx`, Vite `main.tsx`, Angular `angular.json` → `styles`.

After the setup, write the code with the rules from the framework guide (`astro.md`, `react.md`, `angular.md`, `nestjs.md`, `hono.md` or `poc.md`).

## Before you finish

- [ ] Website vs. app is decided as above; the stack matches the table (size, framework, state, styling, backend).
- [ ] No Tailwind, no CSS-in-JS library; `tokens.css` and `global.css` exist and `global.css` is imported once in the root.
- [ ] Medium/Large React: no separate `backend/` project, no NestJS, no Express. Astro: backend logic in Actions, adapter installed if Actions are used.
- [ ] React (also as Astro islands): `@base-ui/react` is in `package.json`, and dialogs/tabs/menus use it; `@tanstack/react-query` if server data is loaded.
- [ ] Vitest and Playwright are set up with `test` and `test:e2e` scripts.
