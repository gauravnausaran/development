import { NextResponse } from 'next/server'
import { findLinkByShortCode, recordClick } from '@/data/links'

export const dynamic = 'force-dynamic'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ shortCode: string }> },
) {
  const { shortCode } = await params
  const link = await findLinkByShortCode(shortCode)

  if (!link || (link.expiresAt && link.expiresAt <= new Date())) {
    return new NextResponse('Link not found', { status: 404 })
  }

  let destination: URL
  try {
    destination = new URL(link.destinationUrl)
  } catch {
    return new NextResponse('Link not found', { status: 404 })
  }
  if (destination.protocol !== 'http:' && destination.protocol !== 'https:') {
    return new NextResponse('Link not found', { status: 404 })
  }

  try {
    await recordClick(link.id)
  } catch (error) {
    console.error('Failed to record click', error)
  }

  return NextResponse.redirect(destination, 307)
}
