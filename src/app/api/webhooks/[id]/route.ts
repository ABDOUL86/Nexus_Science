import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = req.headers.get('X-User-Id')
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const { id } = await params

    const webhook = await db.webhook.findFirst({
      where: { id, userId },
    })

    if (!webhook) {
      return NextResponse.json(
        { error: 'Webhook non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json({ webhook })
  } catch (error) {
    console.error('Get webhook error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du webhook' },
      { status: 500 }
    )
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = req.headers.get('X-User-Id')
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const { id } = await params
    const data = await req.json()

    const existing = await db.webhook.findFirst({ where: { id, userId } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Webhook non trouvé' },
        { status: 404 }
      )
    }

    const webhook = await db.webhook.update({
      where: { id },
      data: {
        url: data.url ?? existing.url,
        events: data.events ? JSON.stringify(data.events) : existing.events,
        active: data.active !== undefined ? data.active : existing.active,
      },
    })

    return NextResponse.json({ webhook })
  } catch (error) {
    console.error('Update webhook error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du webhook' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = req.headers.get('X-User-Id')
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const { id } = await params

    const existing = await db.webhook.findFirst({ where: { id, userId } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Webhook non trouvé' },
        { status: 404 }
      )
    }

    await db.webhook.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete webhook error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du webhook' },
      { status: 500 }
    )
  }
}
