---
applyTo: "{app,components}/**"
---

# UI implementation

- Build application UI from shadcn/ui components. Reuse installed components from `@/components/ui` and compose them before considering custom components or custom UI markup.
- Do not create a custom component when an installed shadcn component or composition can meet the need. If no suitable shadcn component exists, first check the shadcn registry and documentation; create the smallest necessary custom component only when there is a concrete gap, and keep it consistent with the shadcn design system.
- Before using or adding a shadcn component, check whether it is already installed. For a missing component, use the shadcn CLI (`npx shadcn@latest add <component>`) rather than reimplementing it. Use `npx shadcn@latest docs <component>` and consult the current documentation/examples before relying on its API.
- Follow `components.json` as the source of truth for this project's shadcn configuration: `base-nova`, Base UI primitives, Tailwind CSS v4, Lucide icons, and the `@/components/ui` component alias. Do not assume Radix APIs; Base UI uses `render` instead of `asChild` where applicable. Check current component documentation for other API differences.
- Use the full shadcn component compositions and their accessibility features. Examples: use `Field`/`FieldGroup` for forms, `Alert` for callouts, `Empty` for empty states, `Skeleton` for loading placeholders, `Badge` for status labels, `Separator` for dividers, and the appropriate Dialog, AlertDialog, Sheet, Drawer, or Popover for overlays.
- Prefer built-in component variants and semantic theme tokens (`bg-background`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `text-destructive`) over raw colors or ad hoc styling. Use `className` primarily for layout; keep theme and component styling in the existing shadcn components and `app/globals.css`.
- Use `gap-*` instead of `space-x-*`/`space-y-*`, `size-*` for equal width and height, `truncate` for text truncation, and the project `cn()` utility for conditional class merging. Do not add manual dark-mode color overrides or z-index values to shadcn overlays.
- Use the configured Lucide icon library. In buttons, mark icons with `data-icon="inline-start"` or `data-icon="inline-end"` and let the component handle sizing.
- Keep server components as the default. Add `"use client"` only where client-side state, effects, event handlers, or browser APIs require it.
- If an interaction requires a custom trigger or element, follow the installed Base UI component's documented `render` API instead of wrapping triggers in extra elements.
