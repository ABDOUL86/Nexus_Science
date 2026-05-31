import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('X-User-Id')
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const templates = await db.invoiceTemplate.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ templates })
  } catch (error) {
    console.error('Get templates error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des modèles' },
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
    const { name, primary, color, logo, footer, notes } = data

    if (!name) {
      return NextResponse.json(
        { error: 'Le nom du modèle est requis' },
        { status: 400 }
      )
    }

    // If setting as primary, unset other primaries
    if (primary) {
      await db.invoiceTemplate.updateMany({
        where: { userId, primary: true },
        data: { primary: false },
      })
    }

    const template = await db.invoiceTemplate.create({
      data: {
        userId,
        name,
        primary: primary || false,
        color: color || '#059669',
        logo: logo || null,
        footer: footer || null,
        notes: notes || null,
      },
    })

    return NextResponse.json({ template }, { status: 201 })
  } catch (error) {
    console.error('Create template error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création du modèle' },
      { status: 500 }
    )
  }
}
