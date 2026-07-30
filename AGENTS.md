<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# UI components

**Always use the shared components in `src/components/ui/` — never raw HTML form controls.**
They carry the app's theme tokens, focus rings, disabled states and press affordances, so
raw elements drift visually the moment the theme or primary colour changes.

- Clickable things → `<Button>` from `@/components/ui/button`, **never** a native
  `<button>`. This includes things that don't look like buttons: selectable cards and
  tiles, list rows, icon-only controls, toggles, and invisible click targets. Pick the
  closest `variant`/`size` and adjust with `className` (`cn()` merges via tailwind-merge,
  so your classes win over the variant's). For non-pill shapes reach for
  `h-auto`, `justify-start`, `whitespace-normal` and a `rounded-*` override rather than
  dropping back to a native element.
  - When overriding a background, override its `hover:` too — otherwise the variant's
    hover colour overrides your active state on hover.
  - Icon-only buttons need an `aria-label`.
- Dropdowns → `<Select>` from `@/components/ui/select`, never a native `<select>`/`<option>`.
  Pass `items={[{ value, label }]}` on `<Select>` so `<SelectValue>` renders the label
  rather than the raw value.
- Same rule for the rest of the set: `Input`, `Textarea`, `Switch`, `RadioGroup`, `Dialog`,
  `Tooltip`, etc. If a primitive is missing, add it with
  `npx shadcn@latest add <name>` (this project is the `base-nova` style on Base UI, not
  Radix) instead of hand-rolling one.

New primitives must be styled with theme tokens (`bg-card`, `text-muted-foreground`,
`border-border`, `bg-primary`, …) — never hard-coded colours — so the Settings page's
theme and custom primary-colour controls keep working.
