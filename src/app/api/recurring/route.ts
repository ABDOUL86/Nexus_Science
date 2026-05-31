import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authenticateRequest } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req)
    if (!auth.success) return auth.response
    const userId = auth.user.userId

    const active = req.nextUrl.searchParams.get('active')

    const whereClause: Record<string, unknown> = { userId }
    if (active !== null && active !== undefined) {
      whereClause.active = active === 'true'
    }

    const recurringInvoices = await db.recurringInvoice.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        client: true,
      },
    })

    return NextResponse.json({ recurringInvoices })
  } catch (error) {
    console.error('Get recurring invoices error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des factures récurrentes' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req)
    if (!auth.success) return auth.response
    const userId = auth.user.userId

    const data = await req.json()
    const { clientId, label, items, taxRate, frequency, nextDate, active, notes } = data

    if (!clientId || !label || !items || !nextDate) {
      return NextResponse.json(
        { error: 'Client, libellé, articles et date prochaine sont requis' },
        { status: 400 }
      )
    }

    const parsedItems = typeof items === 'string' ? JSON.parse(items) : items
    const subtotal = parsedItems.reduce(
      (sum: number, item: { quantity: number; unitPrice: number }) =>
        sum + item.quantity * item.unitPrice,
      0
    )
    const rate = taxRate || 20
    const taxAmount = subtotal * (rate / 100)
    const total = subtotal + taxAmount

    const recurringInvoice = await db.recurringInvoice.create({
      data: {
        userId,
        clientId,
        label,
        items: JSON.stringify(parsedItems),
        subtotal,
        taxRate: rate,
        taxAmount,
        total,
        frequency: frequency || 'monthly',
        nextDate,
        active: active !== undefined ? active : true,
        notes: notes || null,
      },
      include: { client: true },
    })

    return NextResponse.json({ recurringInvoice }, { status: 201 })
  } catch (error) {
    console.error('Create recurring invoice error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création de la facture récurrente' },
      { status: 500 }
    )
  }
}
