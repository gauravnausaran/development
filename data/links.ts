import 'server-only'

import { db } from '@/db/index'
import { clickEventsTable, linksTable } from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function findLinkByShortCode(shortCode: string) {
  const [link] = await db
    .select({
      id: linksTable.id,
      destinationUrl: linksTable.destinationUrl,
      expiresAt: linksTable.expiresAt,
    })
    .from(linksTable)
    .where(eq(linksTable.shortCode, shortCode))
    .limit(1)

  return link
}

export async function recordClick(linkId: number) {
  await db.insert(clickEventsTable).values({ linkId })
}
