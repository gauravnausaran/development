---
applyTo: "**/*.{ts,tsx}"
---

# Authentication

- This app uses Clerk for all authentication and authorization. Do not implement or introduce another auth system, session library, password flow, JWT library, or custom sign-in/sign-out mechanism.
- Whenever generating or changing Clerk-related code, first use the `clerk-nextjs-patterns` skill and follow its current Next.js guidance.
- Use `@clerk/nextjs` and `@clerk/nextjs/server` only. Keep Clerk configuration and environment variables consistent with the installed Clerk Next.js SDK version.
- Keep Clerk auth UI such as `SignInButton`, `SignUpButton`, `UserButton`, `UserProfile`, `OrganizationProfile`, and `Show` in Client or Server Components as appropriate.

## Provider and Proxy

- Keep `ClerkProvider` at the root of the app, outside auth-dependent request UI.
- Keep `clerkMiddleware()` in `proxy.ts` (or `middleware.ts` only for Next.js <=15). Keep the middleware body bare: middleware reads the Clerk session but does not replace resource-level checks.
- Preserve the general Clerk matcher and the API/TRPC matcher entries. Do not add `createRouteMatcher`; it is deprecated in the installed SDK.

```typescript
import { clerkMiddleware } from '@clerk/nextjs/server'

export default clerkMiddleware()

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
```

## Server Components

- Use `await auth()` from `@clerk/nextjs/server`; never call `auth()` without awaiting it.
- Use `isAuthenticated` for authentication checks and `userId`, `orgId`, `has()`, or `protect()` for identity and authorization.
- Place `await auth()` or `await auth.protect()` in the protected Server Component itself. A layout check does not protect every child page.
- For a protected page, call `await auth.protect()` near the start and add a neighboring `loading.tsx` when Cache Components can affect streaming.
- Under Cache Components, move `auth()` or `currentUser()` reads into an async Server Component inside `<Suspense>`. Do not read auth state directly in a cacheable function or inside `'use cache'`.
- Never use `!!userId` as a substitute for `isAuthenticated`; that legacy form is only for Core 2 SDK versions.

```tsx
import { auth } from '@clerk/nextjs/server'

export default async function ProtectedPage() {
  await auth.protect()
  return <h1>Protected</h1>
}
```

## Client Components

- Add `"use client"` only when browser-side state or interaction requires it.
- Use Clerk hooks such as `useAuth`, `useUser`, `useSession`, or `useOrganization` from `@clerk/nextjs`.
- Never import server-only APIs such as `auth` or `currentUser` into a Client Component.
- Use `useAuth().isLoaded` or the appropriate auth loading state before rendering auth-dependent decisions. `useAuth()` state is synchronous but loading must be handled.
- Prefer `<Show>` for Clerk-managed conditional rendering and authorization UI. Wrap server-rendered `<Show>` in `<Suspense>` with Cache Components.

## Route Handlers and Public Endpoints

- Check auth in every protected Route Handler. Do not rely only on `proxy.ts`.
- Use `await auth.protect()` for protected handlers, or `await auth()` with an explicit `401` when the route contract requires 401 rather than 404.
- For public API endpoints, do not add an auth check unless the endpoint deliberately exposes protected data.
- Return `401` for unauthenticated requests and `403` for authenticated requests that lack permission.

```typescript
import { auth } from '@clerk/nextjs/server'

export async function GET() {
  const { isAuthenticated, userId } = await auth()
  if (!isAuthenticated) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return Response.json({ userId })
}
```

## Server Actions and Mutations

- Treat every Server Action as a public endpoint and verify the session at the start of the action.
- Use `await auth.protect()` or `await auth()` plus an explicit authentication check. Authorization must use Clerk data or permissions rather than trusting client-provided user or role values.
- Use the Clerk skill's server-action guidance when implementing mutations or organization/permission checks.

```typescript
'use server'

import { auth } from '@clerk/nextjs/server'

export async function protectedMutation() {
  await auth.protect()
  // Perform the authenticated mutation here.
}
```

## Authorization

- Prefer permissions and feature/plan entitlements over roles.
- Use permissions for granular access and roles only when role semantics are genuinely the requirement.
- Do not infer authorization from a Clerk display name, email, or client-side state. Use Clerk's server auth and `has()`/`protect()` APIs.
- In Route Handlers, distinguish 401 (not signed in) from 403 (signed in but not authorized).

## Environment and Secrets

- Do not hardcode Clerk publishable or secret keys.
- Use the Clerk environment variable names supported by `@clerk/nextjs`; keep secrets server-only and never expose them through client bundles.
- If a feature requires Clerk webhooks or external-service JWT templates, use the appropriate Clerk pattern skill/reference rather than inventing auth or verification code.

## Forbidden Patterns

- Do not create custom session cookies, custom login/logout routes, or manual Clerk-equivalent password handling.
- Do not use NextAuth, Auth.js, Better Auth, Supabase Auth, Firebase Auth, or another auth provider in this app.
- Do not verify Clerk sessions by manually parsing JWTs or implementing custom signature validation; use Clerk SDK APIs.
- Do not rely on middleware alone for authorization.
