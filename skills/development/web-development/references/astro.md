# Astro guide

Code rules for every project with Astro (websites, and websites with an app part).
Interactive parts are React islands: for every React component you write, also follow `react.md` (components, Base UI, hooks).
In an existing codebase keep its libraries and structure; apply these rules to the code you write or change.

## Components and pages (every size)

- Default is an `.astro` component: rendered to HTML, no client JavaScript. Use a React island only where the user interacts with state (form with validation, filter, booking widget, dialog, tabs, menu).
- Props are typed with `interface Props` in the frontmatter. The frontmatter only loads data and prepares values for the template; no business logic there, call a service.
- Pages in `src/pages/` are thin: load data, choose a layout, compose components.
- Every page uses a layout from `src/layouts/` that sets `<html lang>`, a unique `<title>` and `<meta name="description">` (passed as layout props).
- Content (blog posts, team, references, FAQ) lives in content collections with a schema. No content hardcoded in components.
- Images via `<Image />` / `<Picture />` from `astro:assets` with a meaningful `alt` (`alt=""` for decorative images).
- Small DOM behaviour without state (copy button, scroll to top) may be a `<script>` in the `.astro` component. Dialogs, menus, tabs and selects are always React islands with Base UI.

```astro
---
// src/features/team/components/TeamMember.astro
import { Image } from 'astro:assets';
import type { CollectionEntry } from 'astro:content';

interface Props {
  /** Team member from the `team` collection. */
  member: CollectionEntry<'team'>;
  /** Highlights the card, e.g. for the management. */
  featured?: boolean;
}
const { member, featured = false } = Astro.props;
---
<article class="member" data-featured={featured}>
  <Image src={member.data.photo} alt={member.data.name} width={320} height={320} />
  <h3 class="name">{member.data.name}</h3>
  <p class="role">{member.data.role}</p>
</article>

<style>
  .member { --member-bg: var(--temp-color-surface); background: var(--member-bg); padding: var(--temp-spacing-card);
    &[data-featured='true'] { --member-bg: var(--temp-color-surface-brand); } }
  .name { font-size: var(--temp-font-size-heading-sm); /* 1.25rem / 20px */ }
</style>
```

## Islands

- Hydrate as late as possible: `client:visible` (below the fold) or `client:idle`; `client:load` only for elements that must work immediately (header menu). `client:only="react"` only for components that cannot render on the server (browser-only APIs, logged-in app part).
- Props passed to an island must be serializable (strings, numbers, plain objects, arrays, dates). No functions; event handlers live inside the island.
- An island is one React entry point that composes smaller React components. Do not hydrate many tiny islands that need to talk to each other.
- Islands on the same page that share state use a zustand store (module singleton). State does not survive a page navigation: persist it in the URL, in a cookie or on the server.

## Backend: Astro Actions

- Server logic (form submit, newsletter, search, data of the app part) is an Action in `src/actions/` (`index.ts` exports `server`, larger projects split per domain and re-export). No separate backend project, no Express.
- Every Action has a zod `input` schema. Forms use `accept: 'form'` and post to the Action with a plain `<form method="POST" action={actions.x}>` so they work without JavaScript; an island calls the same Action with `actions.x(input)` and handles `{ data, error }`.
- Handlers are thin: validate, call a domain service, return the result.
- Actions and pages with `export const prerender = false` need an adapter (`@astrojs/node`, `@astrojs/vercel`, …). All other pages stay prerendered.

```ts
// src/actions/index.ts
import { defineAction, ActionError } from 'astro:actions';
import { z } from 'astro/zod';
import { subscribe } from '../features/newsletter/services/newsletterService';

export const server = {
  subscribeNewsletter: defineAction({
    accept: 'form',
    input: z.object({ email: z.email() }),
    handler: async ({ email }) => {
      const result = await subscribe(email);
      if (!result.ok) throw new ActionError({ code: 'BAD_REQUEST', message: result.message });
      return { email };
    },
  }),
};
```

## Small

- Folders: `src/pages/`, `src/layouts/`, `src/components/` (`.astro` and React islands), `src/content/`, `src/actions/`, `src/styles/`.
- React islands keep state in hooks and props (Small rules of `react.md`).

## Medium

- Structure by domain: `src/features/<domain>/` with `components/` (`.astro` and React), `hooks/`, `store`, `services/`. Shared UI in `src/components/ui/`.
- React islands follow the Medium rules of `react.md`: components render only, logic in hooks, server data with TanStack Query, shared client state in zustand.
- Actions call the domain services in `features/<domain>/services/`.

## Website with app part

- The app area (e.g. `src/pages/app/**`) uses `export const prerender = false`; authentication is checked in `src/middleware.ts` and the user is put into `Astro.locals`. Never check auth only in the client.
- Each app screen is an `.astro` page with one React island (`client:only="react"` or `client:load`) that contains the screen; inside it the Medium rules of `react.md` apply.
- Data for the app part comes from Actions, not from separate API routes. Islands load it with TanStack Query (`react.md`): the `queryFn` / `mutationFn` calls the Action with `.orThrow()` (`queryFn: () => actions.contacts.list.orThrow(filter)`). Every island root is its own React tree: wrap it in a `QueryClientProvider` with one module-singleton `QueryClient` (`src/lib/queryClient.ts`), so islands on the same page share the cache.

## Large

- Rules from Medium; the Astro site is one app in the monorepo, reusable code goes into domain packages and the shared UI package.

## Styling

- `.astro` components: scoped `<style>` block in the component, no global class names, no `is:global` except in the global stylesheet. Variants via `data-*` attributes; combine classes with `class:list`.
- React islands: CSS Modules (`styling.md`).

## Before you finish

- [ ] Pages are thin, every page has a layout with `lang`, `<title>` and `<meta name="description">`.
- [ ] Content comes from content collections with a schema, not hardcoded in components.
- [ ] Only interactive parts are React islands; the `client:*` directive is as late as possible; props of islands are serializable.
- [ ] Dialogs, menus, tabs and selects are React islands with Base UI.
- [ ] Server logic is in Actions with zod `input`; forms work without JavaScript; handlers call services; an adapter is installed if Actions or on-demand pages exist.
- [ ] App part: `prerender = false`, auth checked in middleware.
- [ ] Images via `astro:assets` with `alt`.
- [ ] New code follows these rules even where existing code does not. Existing code that breaks the rules is not refactored (unless asked) but listed in your final reply with the broken rule.
