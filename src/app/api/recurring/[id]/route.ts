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

    const recurringInvoice = await db.recurringInvoice.findFirst({
      where: { id, userId },
      include: { client: true },
    })

    if (!recurringInvoice) {
      return NextResponse.json(
        { error: 'Facture récurrente non trouvée' },
        { status: 404 }
      )
    }

    return NextResponse.json({ recurringInvoice })
  } catch (error) {
    console.error('Get recurring invoice error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de la facture récurrente' },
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

    const existing = await db.recurringInvoice.findFirst({ where: { id, userId } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Facture récurrente non trouvée' },
        { status: 404 }
      )
    }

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

    const recurringInvoice = await db.recurringInvoice.update({
      where: { id },
      data: {
        clientId: data.clientId ?? existing.clientId,
        label: data.label ?? existing.label,
        items: data.items
          ? JSON.stringify(typeof data.items === 'string' ? JSON.parse(data.items) : data.items)
          : existing.items,
        subtotal,
        taxRate: rate,
        taxAmount,
        total,
        frequency: data.frequency ?? existing.frequency,
        nextDate: data.nextDate ?? existing.nextDate,
        active: data.active !== undefined ? data.active : existing.active,
        notes: data.notes !== undefined ? data.notes : existing.notes,
      },
      include: { client: true },
    })

    return NextResponse.json({ recurringInvoice })
  } catch (error) {
    console.error('Update recurring invoice error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de la facture récurrente' },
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

    const existing = await db.recurringInvoice.findFirst({ where: { id, userId } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Facture récurrente non trouvée' },
        { status: 404 }
      )
    }

    await db.recurringInvoice.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete recurring invoice error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression de la facture récurrente' },
      { status: 500 }
    )
  }
}
