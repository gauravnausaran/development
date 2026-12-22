---
applyTo: "{app,data}/**/*.{ts,tsx}"
---

# Data Fetching

- Fetch application data only from Server Components.
- Do not fetch database data from Client Components, browser code, Route Handlers, Server Actions, hooks, effects, or loaders.
- Keep all database reads behind typed helper functions in the root `data/` directory.
- Server Components must call these helpers; they must not import the Drizzle database instance and must not execute Drizzle queries or raw SQL themselves.
- Data helpers own database access, including Drizzle queries and raw SQL if raw SQL is ever necessary. Keep raw SQL out of Server Components.
- Do not export data helpers into Client Components or pass database records through an internal API solely for rendering.

## Helper Functions

- Place data helpers in `data/`, using one file per entity or feature when practical, such as `data/users.ts`, `data/links.ts`, or `data/organizations.ts`.
- Name read helpers clearly, for example `getUserById`, `listUsers`, or `findLinkBySlug`.
- Accept primitive arguments or explicit typed input objects. Validate untrusted identifiers and query values before querying.
- Return plain serializable application data, or explicitly typed DTOs. Do not leak Drizzle internals or database-specific row types into UI props.
- Import `db` from `@/db/index` and schema definitions from `@/db/schema` inside helper files.
- Use parameterized Drizzle queries or parameterized raw SQL. Never interpolate user input into SQL strings.
- Add `import 'server-only'` to data helper modules when that package convention is supported, preventing accidental client imports.

```typescript
// data/users.ts
import 'server-only'

import { db } from '@/db/index'
import { usersTable } from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function getUserById(id: number) {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, id))
    .limit(1)

  return user
}
```

## Calling Helpers from Server Components

- Server Components should call only the async helper function and await it. Keep query construction, table imports, database joins, and SQL operators outside the component.
- A page or layout may call multiple helpers, but prefer small, feature-focused helpers over exposing generic query builders.
- Keep auth checks in the Server Component or resource-level auth instructions; pass the authenticated user or organization ID into the helper only after Clerk authorization succeeds.
- Do not place authenticated data reads inside a cacheable function or `'use cache'` without including the user/tenant scope in the cache key. Do not read Clerk auth state inside a cache function.
- Under this app's Cache Components configuration, move dynamic data reads into async Server Components inside `<Suspense>` so Next.js can prerender static content.
- Use `loading.tsx` or component-level Suspense boundaries to define loading states for dynamic data.

```tsx
// app/users/[id]/page.tsx
import { Suspense } from 'react'
import { getUserById } from '@/data/users'

async function UserDetails({ id }: { id: number }) {
  const user = await getUserById(id)
  return <p>{user?.name ?? 'User not found'}</p>
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return (
    <Suspense fallback={<p>Loading user...</p>}>
      <UserDetails id={Number(id)} />
    </Suspense>
  )
}
```

The example above is illustrative only; use the actual Next.js route parameter API and user lookup fields defined by this app.

## Mutations

- This rule is for data fetching. Mutations must still use an appropriate Server Action or Route Handler and keep authorization checks.
- Put mutation database operations behind separate helper functions if a mutation shares the data layer. Do not call mutation helpers from Client Components or browser code.

## Forbidden Patterns

- Do not use `fetch('/api/...')` or call an internal Route Handler when a Server Component can read directly through a `data/` helper.
- Do not call `db`, `drizzle`, `sql`, or a database client inside `app/**/*.tsx`.
- Do not use `useEffect` or client-side state libraries for application database reads.
- Do not create generic helpers that accept arbitrary SQL or unparameterized query fragments.
- Do not duplicate database queries across Server Components; extract repeated reads into `data/` helpers.
