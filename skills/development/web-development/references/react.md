# React guide

Code rules for every project with a React frontend (Small: React SPA, Medium/Large: Next.js) and for React islands in Astro projects (also read `astro.md`; there the Small/Medium rules apply to the islands, the Next.js-specific rules do not).
In an existing codebase keep its libraries and structure; apply these rules to the code you write or change.

## Components (every size)

- Function components with named exports (`export function ContactList`). `export default` only where the framework requires it (Next.js `page.tsx`, `layout.tsx`).
- Every new or changed exported component gets a JSDoc comment: one sentence what it renders, plus `@example`. Every prop gets a `/** */` comment. Hooks and services get a one-line JSDoc.
- Event handlers you define are named `handle<Event>` (`handleDelete`, `handleSubmit`), also when a hook returns them. Props that receive a handler are named `on<Event>` (`onDelete`).
- A reusable UI component that must render as another element (button as link) gets an `as` prop typed with `ElementType`, not a second component.
- Accessibility is required for every interactive element — keyboard and screen reader must work. Every input has a `<label>`, icon-only buttons have `aria-label`, never a clickable `<div>` (details in `accessibility.md`).
  - **Project has `@base-ui/react` in `package.json` (every new React project does) → build dialogs, tabs, menus and selects with Base UI, not with native elements.** Never add Base UI to an existing project that does not have it.
  - Project without Base UI → native elements: `<dialog>` opened via `ref.current?.showModal()` in a hook (focus trap and Escape built in) with `aria-labelledby` on its heading, never a `<div>` overlay. Tabs: `role="tablist"`, `role="tab"` with `aria-selected` and `aria-controls`, `role="tabpanel"`.

  ```tsx
  import { AlertDialog } from '@base-ui/react/alert-dialog';
  type ConfirmDialogProps = {
    /** Heading, also the accessible name of the dialog. */
    title: string;
    /** Whether the dialog is open; the state lives in the calling hook. */
    open: boolean;
    /** Called when the dialog opens or closes (Escape, "Abbrechen"). */
    onOpenChange: (open: boolean) => void;
    /** Called when the user confirms. */
    onConfirm: () => void;
  };

  /**
   * Confirmation dialog based on Base UI AlertDialog.
   * @example <ConfirmDialog title="Kontakt löschen?" open={open} onOpenChange={setOpen} onConfirm={handleDelete} />
   */
  export function ConfirmDialog({ title, open, onOpenChange, onConfirm }: ConfirmDialogProps) {
    return (
      <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
        <AlertDialog.Portal>
          <AlertDialog.Backdrop />
          <AlertDialog.Popup>
            <AlertDialog.Title>{title}</AlertDialog.Title>
            <AlertDialog.Close>Abbrechen</AlertDialog.Close>
            <button type="button" onClick={onConfirm}>Löschen</button>
          </AlertDialog.Popup></AlertDialog.Portal>
      </AlertDialog.Root>
    );
  }
  // Tabs: import { Tabs } from '@base-ui/react/tabs'; <Tabs.Root value={tab} onValueChange={setTab}><Tabs.List><Tabs.Tab value="a">A</Tabs.Tab></Tabs.List><Tabs.Panel value="a">…</Tabs.Panel></Tabs.Root>
  ```

## State (every size)

Two kinds of state, two tools. Do not mix them.

- **Server state** (data that lives on a server: API, route handler, Astro Action) → TanStack Query (`@tanstack/react-query`).
  - Never load server data with `useEffect` + `fetch` + `useState`, and never copy query data into zustand, context or `useState`. The query cache is the single source.
  - One `queries.ts` per domain with `queryOptions` factories, so keys and fetchers are defined once: `contactQueries.list(filter)`, `contactQueries.detail(id)`. The `queryFn` calls the domain service; the service does the HTTP call / Action call.
  - Everything the result depends on (filter, sort, page) is part of the query key.
  - Writes are `useMutation`s; on success invalidate the domain key (`contactQueries.all()`), do not patch the cache by hand unless the user asks for optimistic updates.
  - Components never call `useQuery`/`useMutation` directly — a feature hook wraps them (see example).
  - Existing project without TanStack Query: do not add it; keep its data fetching approach (SWR, RTK Query, …).
- **Client state** (UI state that exists only in the browser: open/closed, selection, form input, filter values) → Small: hooks, context and props. Medium/Large: zustand for state shared across components (use the store library the project already has). Filters that should survive reload or be shareable go into the URL search params.

```tsx
// features/contacts/queries.ts
export const contactQueries = {
  all: () => ['contacts'] as const,
  list: (filter: ContactFilter) =>
    queryOptions({ queryKey: [...contactQueries.all(), 'list', filter], queryFn: () => fetchContacts(filter) }),
};

// features/contacts/hooks/useContactList.ts
/** Contact list for the current filter, plus delete. */
export function useContactList() {
  const filter = useContactStore((s) => s.filter);
  const queryClient = useQueryClient();
  const { data: contacts = [], isPending, isError } = useQuery(contactQueries.list(filter));
  const remove = useMutation({
    mutationFn: deleteContact,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: contactQueries.all() }),
  });
  const handleDelete = (id: string) => remove.mutate(id);
  return { contacts, isPending, isError, handleDelete };
}

// features/contacts/components/ContactList.tsx
export function ContactList() {
  const { contacts, isPending, isError, handleDelete } = useContactList();
  // renders only: list, loading and error state, delete buttons calling handleDelete(contact.id)
}
```

## Small — React SPA

- Small components.
- Client state with context, hooks and props; server state with TanStack Query.
- Backend: hono in the `api` folder — read `hono.md`.

## Medium — Next.js

- Small and medium sized components.
- Code is structured by domain: `features/<domain>/` with `components/`, `hooks/`, `store`, `queries.ts` and `services/`.
- Client components render only. "Logic" includes form field state, loading/error flags, toggles, submit handlers and data loading. A client component file contains no `useState`, `useEffect` or `fetch` — it calls one feature hook and renders.
- Server Components, server-side data loading, caching, Server Actions and the client/server boundary: follow the Next.js docs for the installed version (look them up, e.g. via Context7). The only rule here: server code stays thin and calls the domain services in `features/<domain>/services/` — no business logic in pages, layouts, route handlers or Server Actions.
- Backend: the API lives in the same Next.js app — no separate `backend/` project, no NestJS, no Express.
  Only if the user explicitly asks for an additional backend service (worker, separate API, service used by other apps) → NestJS for that service, read `setup.md` and `nestjs.md`.
- Large (Next.js monorepo): rules from Medium; put new reusable code into the matching domain package, not into the app.

## Styling

- Use the styling approach the project already has; new projects use CSS Modules.
- With CSS Modules: one `Component.module.css` next to the component, `className={styles.root}`, variants via `data-*` attributes, no BEM (details in `styling.md`).
- With Tailwind CSS (existing projects only): utility classes directly in the markup. No BEM, no hand-written component CSS files, no `@apply`.

## Before you finish

- [ ] Every new/changed exported component has JSDoc with `@example`, every prop a `/** */` comment.
- [ ] Event handlers are named `handle<Event>`; no `export default` except `page.tsx`/`layout.tsx`.
- [ ] Dialogs, tabs, menus are accessible: Base UI if the project has it, otherwise `<dialog>` + `showModal()` / ARIA tab roles. No clickable `<div>`, no `<div>` overlay as dialog.
- [ ] New files are in the same places as similar existing files; no parallel store/service for something that already exists.
- [ ] Server data comes from TanStack Query via a feature hook and `queryOptions` in `queries.ts` (if the project uses it); no `useEffect` + `fetch`, no query data copied into stores or state.
- [ ] Medium/Large: no new client component contains `useState`, `useEffect` or `fetch`; that logic is in hooks/stores. Server code (pages, route handlers, Server Actions) only calls domain services.
- [ ] Medium/Large: the API is in the Next.js app — no separate `backend/` project, no NestJS, no Express.
- [ ] No new libraries or styling tools that the project did not use before (unless the user asked for them).
- [ ] New code follows these rules even where existing code does not. Existing code that breaks the rules is not refactored (unless asked) but listed in your final reply with the broken rule.
