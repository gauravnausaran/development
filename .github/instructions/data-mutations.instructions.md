---
applyTo: "{app,data}/**/*.{ts,tsx}"
---

# Data Mutations

- Perform database mutations only through Server Actions.
- Do not mutate data through Client Components, browser database clients, Route Handlers, API calls, or direct database calls.
- Client Components must invoke Server Actions directly; do not add an internal API endpoint or `fetch()` call between the client and the mutation.
- Server Actions must accept strictly typed arguments. Do not use `FormData`, `any`, `unknown` without validation, or untyped object arguments.
- Every data passed to a Server Action must be validated with Zod before authentication-sensitive work or database access.
- Install and use Zod if it is not already in the project dependencies.

## Server Action Shape

- Put mutations in `app/**/actions.ts` or another focused `actions.ts` module and add `'use server'`.
- Define a Zod schema for every action, infer the TypeScript input type from it, and use that type for the function argument.
- Call `.strict()` on Zod object schemas when additional fields must be rejected.
- Validate first with `schema.safeParse(input)`, then use `parsed.data`. Never rely on a compile-time type cast instead of runtime validation.
- Add the Clerk authentication check required by the auth instructions before calling a data helper.
- Call a mutation helper from `data/` and pass only the validated fields and authenticated identity or organization context.
- Never import `db`, Drizzle operators, schema tables, or raw SQL into a Server Action file.
- Revalidate the affected route or cache after a successful mutation and return a serializable result.

```typescript
'use server'

import { z } from 'zod'
import { auth } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { createUser } from '@/data/users'

const createUserInputSchema = z
  .object({
    name: z.string().trim().min(1).max(255),
    age: z.number().int().min(0).max(150),
    email: z.email(),
  })
  .strict()

type CreateUserInput = z.infer<typeof createUserInputSchema>

export async function createUserAction(input: CreateUserInput) {
  const parsed = createUserInputSchema.safeParse(input)
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten() }
  }

  const { isAuthenticated, userId } = await auth()
  if (!isAuthenticated || !userId) {
    return { success: false, error: 'Unauthorized' }
  }

  const user = await createUser(parsed.data)
  revalidatePath('/users')
  return { success: true, user }
}
```

## Client Invocation

- Server Actions may be called from event handlers or form submit handlers in `"use client"` components.
- Construct a plain, strictly typed object that matches the action input. Do not pass `FormData`.
- Render server-side action validation errors and loading states clearly in the client UI.
- Use current Next.js and React action patterns supported by the project. Do not create custom `fetch('/api/...')` mutation endpoints.

```tsx
'use client'

import { useTransition } from 'react'
import { createUserAction } from '@/app/users/actions'

export function CreateUserButton() {
  const [isPending, startTransition] = useTransition()

  function createUser() {
    startTransition(async () => {
      await createUserAction({
        name: 'Ada',
        age: 36,
        email: 'ada@example.com',
      })
    })
  }

  return (
    <button type="button" onClick={createUser} disabled={isPending}>
      {isPending ? 'Creating...' : 'Create user'}
    </button>
  )
}
```

## Data Helper Functions

- Place mutation helpers in the root `data/` directory, grouped by entity or feature.
- Mutation helpers must wrap Drizzle ORM insert, update, delete, or transaction operations.
- Add `import 'server-only'` to mutation helper modules when supported.
- Give helpers typed input objects and keep SQL operators, table imports, queries, and transactions inside the helper.
- Use parameterized Drizzle queries and never interpolate untrusted values into raw SQL.
- Return plain serializable data or a typed result that can safely cross the Server Action boundary.

```typescript
// data/users.ts
import 'server-only'

import { db } from '@/db/index'
import { usersTable } from '@/db/schema'

type CreateUserInput = {
  name: string
  age: number
  email: string
}

export async function createUser(input: CreateUserInput) {
  const [user] = await db.insert(usersTable).values(input).returning()
  return user
}
```

## Authorization and Validation

- Validate Zod input before the Clerk authorization check and database call.
- Authorization must come from Clerk server APIs; never accept a Clerk user ID or role from the client as authorization evidence.
- Use permission, organization, ownership, or resource checks appropriate to the mutation.
- Return a validation or authorization error; do not disclose sensitive database details or throw raw database errors to the client.
- Re-check authorization at the start of every Server Action; middleware is not a substitute.

## Forbidden Patterns

- Do not use `FormData` parameters or manually read fields with `formData.get()`.
- Do not accept `any`, unvalidated `unknown`, JSON strings, or arbitrary key/value maps as mutation arguments.
- Do not run raw SQL or call Drizzle directly in `app/**/actions.ts`.
- Do not create API Route Handlers for mutations that are better modeled as Server Actions.
- Do not bypass `data/` helpers by importing `db` or schemas in a Server Action or Client Component.
- Do not expose mutation helpers or database instances to the browser.
