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

    const invoice = await db.invoice.findFirst({
      where: { id, userId },
      include: {
        client: true,
        reminders: { orderBy: { sentAt: 'desc' } },
      },
    })

    if (!invoice) {
      return NextResponse.json(
        { error: 'Facture non trouvée' },
        { status: 404 }
      )
    }

    return NextResponse.json({ invoice })
  } catch (error) {
    console.error('Get invoice error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de la facture' },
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

    const existing = await db.invoice.findFirst({ where: { id, userId } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Facture non trouvée' },
        { status: 404 }
      )
    }

    // Recalculate if items changed
    let subtotal = existing.subtotal
    let taxAmount = existing.taxAmount
    let total = existing.total
    const rate = data.taxRate ?? existing.taxRate

    if (data.items) {
      const parsedItems = typeof data.items === 'string' ? JSON.parse(data.items) : data.items
      subtotal = parsedItems.reduce(
        (sum: number, item: { quantity: number; unitPrice: number }) =>
          sum + item.quantity * item.unitPrice,
        0
      )
      taxAmount = subtotal * (rate / 100)
      total = subtotal + taxAmount
    } else if (data.taxRate !== undefined && data.taxRate !== existing.taxRate) {
      subtotal = existing.subtotal
      taxAmount = subtotal * (rate / 100)
      total = subtotal + taxAmount
    }

    const invoice = await db.invoice.update({
      where: { id },
      data: {
        clientId: data.clientId ?? existing.clientId,
        number: data.number ?? existing.number,
        status: data.status ?? existing.status,
        issueDate: data.issueDate ?? existing.issueDate,
        dueDate: data.dueDate ?? existing.dueDate,
        items: data.items
          ? JSON.stringify(typeof data.items === 'string' ? JSON.parse(data.items) : data.items)
          : existing.items,
        subtotal,
        taxRate: rate,
        taxAmount,
        total,
        notes: data.notes !== undefined ? data.notes : existing.notes,
      },
      include: { client: true },
    })

    return NextResponse.json({ invoice })
  } catch (error) {
    console.error('Update invoice error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de la facture' },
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

    const existing = await db.invoice.findFirst({ where: { id, userId } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Facture non trouvée' },
        { status: 404 }
      )
    }

    await db.invoice.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete invoice error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression de la facture' },
      { status: 500 }
    )
  }
}
