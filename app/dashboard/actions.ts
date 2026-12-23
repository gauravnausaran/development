'use server'

import { auth } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { createLink, deleteLink, updateLink } from '@/data/links'

const shortCodeSchema = z
  .string()
  .trim()
  .min(3, 'Short code must be at least 3 characters')
  .max(32, 'Short code must be at most 32 characters')
  .regex(/^[A-Za-z0-9_-]+$/, 'Use only letters, numbers, hyphens and underscores')

const destinationUrlSchema = z
  .string()
  .trim()
  .max(2048, 'URL is too long')
  .refine((value) => {
    try {
      const { protocol } = new URL(value)
      return protocol === 'http:' || protocol === 'https:'
    } catch {
      return false
    }
  }, 'Enter a valid http(s) URL')

const createLinkSchema = z
  .object({ shortCode: shortCodeSchema, destinationUrl: destinationUrlSchema })
  .strict()

const updateLinkSchema = z
  .object({ id: z.number().int().positive(), shortCode: shortCodeSchema, destinationUrl: destinationUrlSchema })
  .strict()

const deleteLinkSchema = z.object({ id: z.number().int().positive() }).strict()

type CreateLinkInput = z.infer<typeof createLinkSchema>
type UpdateLinkInput = z.infer<typeof updateLinkSchema>
type DeleteLinkInput = z.infer<typeof deleteLinkSchema>

export type ActionResult = {
  success: boolean
  error?: string
  fieldErrors?: { shortCode?: string[]; destinationUrl?: string[] }
}

const unauthorized: ActionResult = { success: false, error: 'Unauthorized' }

export async function createLinkAction(input: CreateLinkInput): Promise<ActionResult> {
  const parsed = createLinkSchema.safeParse(input)
  if (!parsed.success) {
    return { success: false, fieldErrors: z.flattenError(parsed.error).fieldErrors }
  }

  const { isAuthenticated, userId } = await auth()
  if (!isAuthenticated || !userId) return unauthorized

  const result = await createLink(userId, parsed.data)
  if (!result.ok) return { success: false, fieldErrors: { shortCode: ['This short code is already taken'] } }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function updateLinkAction(input: UpdateLinkInput): Promise<ActionResult> {
  const parsed = updateLinkSchema.safeParse(input)
  if (!parsed.success) {
    return { success: false, fieldErrors: z.flattenError(parsed.error).fieldErrors }
  }

  const { isAuthenticated, userId } = await auth()
  if (!isAuthenticated || !userId) return unauthorized

  const { id, ...values } = parsed.data
  const result = await updateLink(userId, id, values)
  if (!result.ok) {
    return result.reason === 'duplicate'
      ? { success: false, fieldErrors: { shortCode: ['This short code is already taken'] } }
      : { success: false, error: 'Link not found' }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function deleteLinkAction(input: DeleteLinkInput): Promise<ActionResult> {
  const parsed = deleteLinkSchema.safeParse(input)
  if (!parsed.success) return { success: false, error: 'Invalid request' }

  const { isAuthenticated, userId } = await auth()
  if (!isAuthenticated || !userId) return unauthorized

  const deleted = await deleteLink(userId, parsed.data.id)
  if (!deleted) return { success: false, error: 'Link not found' }

  revalidatePath('/dashboard')
  return { success: true }
}
