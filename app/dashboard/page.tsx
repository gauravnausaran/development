import { auth } from '@clerk/nextjs/server'
import { Link2Icon } from 'lucide-react'
import { Suspense } from 'react'

import { DeleteLinkButton } from '@/app/dashboard/delete-link-button'
import { LinkFormDialog } from '@/app/dashboard/link-form-dialog'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { listLinksByUser } from '@/data/links'

async function LinkList() {
  const { userId } = await auth.protect()
  const links = await listLinksByUser(userId)

  if (links.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Link2Icon />
          </EmptyMedia>
          <EmptyTitle>No links yet</EmptyTitle>
          <EmptyDescription>Create your first short link to get started.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <ul className="flex flex-col gap-3">
      {links.map((link) => (
        <li key={link.id}>
          <Card size="sm">
            <CardHeader>
              <CardTitle className="truncate">
                <a href={`/l/${encodeURIComponent(link.shortCode)}`} className="underline underline-offset-4">
                  /l/{link.shortCode}
                </a>
              </CardTitle>
              <CardDescription className="truncate">{link.destinationUrl}</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">
                Created {link.createdAt.toLocaleDateString('en-US', { dateStyle: 'medium', timeZone: 'UTC' })}
              </span>
              <div className="flex items-center gap-1">
                <LinkFormDialog link={link} />
                <DeleteLinkButton id={link.id} shortCode={link.shortCode} />
              </div>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  )
}

export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-10">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Your links</h1>
        <LinkFormDialog />
      </div>
      <Suspense fallback={<Skeleton className="h-20 w-full" />}>
        <LinkList />
      </Suspense>
    </main>
  )
}
