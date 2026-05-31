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

    const template = await db.invoiceTemplate.findFirst({
      where: { id, userId },
    })

    if (!template) {
      return NextResponse.json(
        { error: 'Modèle non trouvé' },
        { status: 404 }
      )
    }

    return NextResponse.json({ template })
  } catch (error) {
    console.error('Get template error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du modèle' },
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

    const existing = await db.invoiceTemplate.findFirst({ where: { id, userId } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Modèle non trouvé' },
        { status: 404 }
      )
    }

    // If setting as primary, unset other primaries
    if (data.primary && !existing.primary) {
      await db.invoiceTemplate.updateMany({
        where: { userId, primary: true },
        data: { primary: false },
      })
    }

    const template = await db.invoiceTemplate.update({
      where: { id },
      data: {
        name: data.name ?? existing.name,
        primary: data.primary !== undefined ? data.primary : existing.primary,
        color: data.color ?? existing.color,
        logo: data.logo !== undefined ? data.logo : existing.logo,
        footer: data.footer !== undefined ? data.footer : existing.footer,
        notes: data.notes !== undefined ? data.notes : existing.notes,
      },
    })

    return NextResponse.json({ template })
  } catch (error) {
    console.error('Update template error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du modèle' },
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

    const existing = await db.invoiceTemplate.findFirst({ where: { id, userId } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Modèle non trouvé' },
        { status: 404 }
      )
    }

    await db.invoiceTemplate.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete template error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du modèle' },
      { status: 500 }
    )
  }
}
