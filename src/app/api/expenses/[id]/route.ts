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

    const expense = await db.expense.findFirst({
      where: { id, userId },
    })

    if (!expense) {
      return NextResponse.json(
        { error: 'Dépense non trouvée' },
        { status: 404 }
      )
    }

    return NextResponse.json({ expense })
  } catch (error) {
    console.error('Get expense error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de la dépense' },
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

    const existing = await db.expense.findFirst({ where: { id, userId } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Dépense non trouvée' },
        { status: 404 }
      )
    }

    const expense = await db.expense.update({
      where: { id },
      data: {
        title: data.title ?? existing.title,
        amount: data.amount !== undefined ? data.amount : existing.amount,
        date: data.date ?? existing.date,
        category: data.category ?? existing.category,
        description: data.description !== undefined ? data.description : existing.description,
        clientId: data.clientId !== undefined ? data.clientId : existing.clientId,
        receiptUrl: data.receiptUrl !== undefined ? data.receiptUrl : existing.receiptUrl,
      },
    })

    return NextResponse.json({ expense })
  } catch (error) {
    console.error('Update expense error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de la dépense' },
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

    const existing = await db.expense.findFirst({ where: { id, userId } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Dépense non trouvée' },
        { status: 404 }
      )
    }

    await db.expense.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete expense error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression de la dépense' },
      { status: 500 }
    )
  }
}
