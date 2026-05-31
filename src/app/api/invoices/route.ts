import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authenticateRequest } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req)
    if (!auth.success) return auth.response
    const userId = auth.user.userId

    const status = req.nextUrl.searchParams.get('status')

    const whereClause: Record<string, string> = { userId }
    if (status && status !== 'all') {
      whereClause.status = status
    }

    const invoices = await db.invoice.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        client: true,
        reminders: true,
        company: true,
      },
    })

    return NextResponse.json({ invoices })
  } catch (error) {
    console.error('Get invoices error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des factures' },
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
    const { clientId, status, issueDate, dueDate, items, taxRate, notes, number, currency, companyId, generatePaymentLink } = data

    if (!clientId || !issueDate || !dueDate) {
      return NextResponse.json(
        { error: 'Client, date d\'émission et date d\'échéance sont requis' },
        { status: 400 }
      )
    }

    // Parse items and calculate
    const parsedItems = typeof items === 'string' ? JSON.parse(items) : items
    const subtotal = parsedItems.reduce(
      (sum: number, item: { quantity: number; unitPrice: number }) =>
        sum + item.quantity * item.unitPrice,
      0
    )
    const rate = taxRate || 20
    const taxAmount = subtotal * (rate / 100)
    const total = subtotal + taxAmount

    // Generate invoice number if not provided
    let invoiceNumber = number
    if (!invoiceNumber) {
      const now = new Date()
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const count = await db.invoice.count({
        where: {
          userId,
          number: { startsWith: `FAC-${year}-${month}` },
        },
      })
      invoiceNumber = `FAC-${year}-${month}-${String(count + 1).padStart(3, '0')}`
    }

    const invoiceData: Record<string, unknown> = {
      userId,
      clientId,
      number: invoiceNumber,
      status: status || 'draft',
      issueDate,
      dueDate,
      items: JSON.stringify(parsedItems),
      subtotal,
      taxRate: rate,
      taxAmount,
      total,
      notes: notes || null,
      currency: currency || 'EUR',
      companyId: companyId || null,
    }

    // Generate payment link if requested
    if (generatePaymentLink) {
      // Placeholder payment link - will be replaced with real Stripe integration
      const tempInvoiceId = `pending_${Date.now()}`
      invoiceData.paymentLink = `https://pay.facturaflow.com/${tempInvoiceId}`
    }

    const invoice = await db.invoice.create({
      data: invoiceData as Parameters<typeof db.invoice.create>[0]['data'],
      include: { client: true, company: true },
    })

    // Update payment link with real invoice ID
    if (generatePaymentLink && invoice) {
      const updatedInvoice = await db.invoice.update({
        where: { id: invoice.id },
        data: {
          paymentLink: `https://pay.facturaflow.com/${invoice.id}`,
        },
        include: { client: true, company: true },
      })
      return NextResponse.json({ invoice: updatedInvoice }, { status: 201 })
    }

    return NextResponse.json({ invoice }, { status: 201 })
  } catch (error) {
    console.error('Create invoice error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création de la facture' },
      { status: 500 }
    )
  }
}
