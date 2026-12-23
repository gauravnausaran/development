import { Show, SignUpButton } from '@clerk/nextjs'
import { ArrowRightIcon, LayoutListIcon, Link2Icon, ShieldCheckIcon, ZapIcon } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const features = [
  {
    icon: Link2Icon,
    title: 'Short, clean links',
    description: 'Turn long, messy URLs into links that are easy to read, type and share.',
  },
  {
    icon: ZapIcon,
    title: 'Quick redirects',
    description: 'Send visitors straight to their destination without extra pages in between.',
  },
  {
    icon: LayoutListIcon,
    title: 'All in one place',
    description: 'Keep your links together, so you never have to dig for one again.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Secure accounts',
    description: 'Sign in safely with authentication powered by Clerk.',
  },
]

const steps = [
  { title: 'Create an account', description: 'Sign up in a few seconds.' },
  { title: 'Paste your URL', description: 'Drop in the long link you want to shorten.' },
  { title: 'Share it', description: 'Copy your short link and use it anywhere.' },
]

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-24 px-4 py-16 sm:py-24">
      <section className="flex flex-col items-center gap-6 text-center">
        <Badge variant="secondary">
          <Link2Icon data-icon="inline-start" />
          Link shortener
        </Badge>
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
          Long links, made short
        </h1>
        <p className="max-w-xl text-lg text-pretty text-muted-foreground">
          Create tidy short links that are easy to share, and keep them organized in one place.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Suspense>
            <Show when="signed-out">
              <SignUpButton mode="modal">
                <Button size="lg">
                  Get started
                  <ArrowRightIcon data-icon="inline-end" />
                </Button>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
              <Link href="/dashboard" className={buttonVariants({ size: 'lg' })}>
                Go to dashboard
                <ArrowRightIcon data-icon="inline-end" />
              </Link>
            </Show>
          </Suspense>
          <a href="#how-it-works" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
            How it works
          </a>
        </div>
      </section>

      <section aria-labelledby="features-heading" className="flex flex-col gap-8">
        <h2 id="features-heading" className="text-center text-3xl font-semibold tracking-tight">
          Why use it
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex">
              <Card className="w-full">
                <CardHeader>
                  <Icon aria-hidden className="mb-2 size-5 text-muted-foreground" />
                  <CardTitle>
                    <h3>{title}</h3>
                  </CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section id="how-it-works" aria-labelledby="steps-heading" className="flex flex-col gap-8">
        <h2 id="steps-heading" className="text-center text-3xl font-semibold tracking-tight">
          How it works
        </h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {steps.map(({ title, description }, index) => (
            <li key={title} className="flex">
              <Card className="w-full">
                <CardHeader>
                  <Badge variant="outline" className="mb-2">
                    Step {index + 1}
                  </Badge>
                  <CardTitle>
                    <h3>{title}</h3>
                  </CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
              </Card>
            </li>
          ))}
        </ol>
      </section>

      <Suspense>
        <Show when="signed-out">
          <Card>
            <CardHeader className="justify-items-center text-center">
              <CardTitle>
                <h2 className="text-2xl">Ready to shorten your first link?</h2>
              </CardTitle>
              <CardDescription>Create your account to get started.</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <SignUpButton mode="modal">
                <Button size="lg">Sign up</Button>
              </SignUpButton>
            </CardContent>
          </Card>
        </Show>
      </Suspense>
    </main>
  )
}
