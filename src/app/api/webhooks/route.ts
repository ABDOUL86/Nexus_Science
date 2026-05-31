import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('X-User-Id')
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const webhooks = await db.webhook.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ webhooks })
  } catch (error) {
    console.error('Get webhooks error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des webhooks' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = req.headers.get('X-User-Id')
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const data = await req.json()
    const { url, events, active } = data

    if (!url || !events) {
      return NextResponse.json(
        { error: 'URL et événements sont requis' },
        { status: 400 }
      )
    }

    // Generate webhook secret
    const secret = `whsec_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`

    const webhook = await db.webhook.create({
      data: {
        userId,
        url,
        events: JSON.stringify(events),
        secret,
        active: active !== undefined ? active : true,
      },
    })

    return NextResponse.json({ webhook }, { status: 201 })
  } catch (error) {
    console.error('Create webhook error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création du webhook' },
      { status: 500 }
    )
  }
}
