# Styling guide

Read for every change that touches styling: CSS files, CSS Modules, `<style>` blocks, Tailwind classes, component styles.
Keep the project's styling approach (CSS Modules, component CSS, Tailwind, BEM); these rules decide how values are written.
New projects use scoped CSS (CSS Modules, Astro `<style>`, Angular component CSS) — never add Tailwind or a CSS-in-JS library to a project.

## Design tokens (every approach)

- Colors (also neutrals like text gray and white), spacing and font sizes come from CSS custom properties, so a design change is one edit instead of a search through every component. A raw value used fewer than 3 times may stay hardcoded with `/* TODO: token */`; at 3 or more uses create a token.
- New tokens that are not in the project's design system yet get the `temp` marker and a semantic name (what it is for, not what it looks like): `--temp-color-surface-brand`, never `--temp-color-1` or `--temp-16px`.
- Global tokens live in one place (`src/styles/tokens.css` on `:root`). A component exposes its themeable values as its own custom properties that default to global tokens:
  ```css
  .card { --card-bg: var(--temp-color-surface-brand); --card-padding: var(--temp-spacing-card, 1.25rem);
    background: var(--card-bg); padding: var(--card-padding); }
  ```
- Font sizes in `rem` (1rem = 16px) so text scales with the user's browser setting (WCAG 1.4.4); note the px value: `1.5rem; /* 24px */`. Borders, shadows and fixed icon sizes stay `px`.

## Scoped CSS (CSS Modules, Astro `<style>`, Angular component CSS)

- One stylesheet per component, next to it: `ContactCard.tsx` + `ContactCard.module.css`; `.astro` → `<style>` in the file; Angular → the component's CSS file via `styleUrl`.
- Class names are short and describe the part: `.root`, `.title`, `.actions`. No BEM in scoped CSS — the file already is the scope. In CSS Modules use camelCase (`styles.cardTitle`).
- Variants and states via `data-*` and ARIA attributes, not modifier classes: `<button data-variant="primary">` → `.button[data-variant='primary']`, `[aria-expanded='true']`, `[aria-current='page']`. Base UI sets attributes like `[data-open]`, `[data-selected]`, `[data-disabled]` — style those instead of tracking extra classes.
- Use native CSS nesting for states and children (`&:hover`, `&[data-open]`), max. 3 levels deep.
- Cascade layers: `global.css` declares `@layer reset, tokens, base, components, utilities;`. Global element styles go into `base`; no `!important`, fix the layer instead.
- No global class names from inside a component (`:global(...)`, `is:global`, `::ng-deep`); global styles only in `src/styles/`.
- No inline styles (`style={{…}}`, `style="…"`) for design values. Exception: a dynamic value from data, passed as custom property: `style={{ '--progress': `${percent}%` }}`.

```tsx
// ContactCard.tsx
import styles from './ContactCard.module.css';
<article className={styles.root} data-variant={variant}>
  <h3 className={styles.title}>{name}</h3>
</article>
```

```css
/* ContactCard.module.css */
.root {
  --card-bg: var(--temp-color-surface);
  background: var(--card-bg);
  padding: var(--temp-spacing-card);
  &[data-variant='highlight'] { --card-bg: var(--temp-color-surface-brand); }
}
.title { font-size: var(--temp-font-size-heading-sm); /* 1.25rem / 20px */ }
```

## Tailwind (existing Tailwind projects only)

- Utility classes directly in the markup. No BEM, no hand-written component CSS files, no `@apply`.
- Tailwind 4: put tokens in `@theme` in the entry CSS and use the generated classes. Only Tailwind namespaces generate classes: `--color-temp-brand` → `bg-temp-brand`, `--spacing-temp-card` → `p-temp-card`, `--text-temp-kpi` → `text-temp-kpi`, `--radius-*`, `--shadow-*`. Other names (`--temp-color-*`, `--font-size-*`, `--border-width-*`) generate nothing. Built-in scale values (`text-gray-600`, `border-4`) are tokens too. No hex or px in arbitrary values (`bg-[#0f766e]`, `text-[32px]`), no `style={{…}}`.

## Layout and modern CSS

- A component that is used in containers of different widths (sidebar and main area) adapts with container queries (`container-type: inline-size` + `@container`, Tailwind `@container` + `@md:`), not viewport media queries.
- Prefer logical properties (`margin-inline`, `padding-block`), `gap` instead of margins between children, and `clamp()` for fluid type and spacing.
- Modern CSS features: check the project's `browserslist` and add a fallback if a target does not support the feature.

## Before you finish

- [ ] No raw hex/px color or font-size values outside token definitions (except `/* TODO: token */` for values used fewer than 3 times).
- [ ] New tokens have the `temp` marker and a semantic name; with Tailwind they are in `@theme` in a Tailwind namespace and used via classes.
- [ ] Font sizes in `rem` with px comment; components used in different widths use container queries.
- [ ] Scoped CSS: one stylesheet per component, no BEM, variants via `data-*`/ARIA attributes, no global selectors from components, no `!important`.
- [ ] No Tailwind or CSS-in-JS library added to a project that did not use it.
