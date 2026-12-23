import 'server-only'

import { and, desc, eq } from 'drizzle-orm'

import { db } from '@/db/index'
import { clickEventsTable, linksTable } from '@/db/schema'

export type LinkDto = {
  id: number
  shortCode: string
  destinationUrl: string
  createdAt: Date
}

type LinkInput = {
  shortCode: string
  destinationUrl: string
}

const linkColumns = {
  id: linksTable.id,
  shortCode: linksTable.shortCode,
  destinationUrl: linksTable.destinationUrl,
  createdAt: linksTable.createdAt,
}

function isUniqueViolation(error: unknown): boolean {
  let current: unknown = error
  while (typeof current === 'object' && current !== null) {
    if ((current as { code?: unknown }).code === '23505') return true
    current = (current as { cause?: unknown }).cause
  }
  return false
}

export async function listLinksByUser(clerkUserId: string): Promise<LinkDto[]> {
  return db
    .select(linkColumns)
    .from(linksTable)
    .where(eq(linksTable.clerkUserId, clerkUserId))
    .orderBy(desc(linksTable.createdAt))
}

export async function createLink(
  clerkUserId: string,
  input: LinkInput,
): Promise<{ ok: true } | { ok: false; reason: 'duplicate' }> {
  try {
    await db.insert(linksTable).values({ clerkUserId, ...input })
    return { ok: true }
  } catch (error) {
    if (isUniqueViolation(error)) return { ok: false, reason: 'duplicate' }
    throw error
  }
}

export async function updateLink(
  clerkUserId: string,
  id: number,
  input: LinkInput,
): Promise<{ ok: true } | { ok: false; reason: 'duplicate' | 'not_found' }> {
  try {
    const rows = await db
      .update(linksTable)
      .set(input)
      .where(and(eq(linksTable.id, id), eq(linksTable.clerkUserId, clerkUserId)))
      .returning({ id: linksTable.id })
    return rows.length > 0 ? { ok: true } : { ok: false, reason: 'not_found' }
  } catch (error) {
    if (isUniqueViolation(error)) return { ok: false, reason: 'duplicate' }
    throw error
  }
}

export async function deleteLink(clerkUserId: string, id: number): Promise<boolean> {
  const rows = await db
    .delete(linksTable)
    .where(and(eq(linksTable.id, id), eq(linksTable.clerkUserId, clerkUserId)))
    .returning({ id: linksTable.id })
  return rows.length > 0
}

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
