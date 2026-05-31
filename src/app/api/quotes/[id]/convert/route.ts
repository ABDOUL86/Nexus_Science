import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authenticateRequest } from '@/lib/auth'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await authenticateRequest(req)
    if (!auth.success) return auth.response
    const userId = auth.user.userId

    const { id } = await params

    const quote = await db.quote.findFirst({
      where: { id, userId },
    })

    if (!quote) {
      return NextResponse.json(
        { error: 'Devis non trouvé' },
        { status: 404 }
      )
    }

    if (quote.status === 'converted') {
      return NextResponse.json(
        { error: 'Ce devis a déjà été converti en facture' },
        { status: 400 }
      )
    }

    // Generate invoice number
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const count = await db.invoice.count({
      where: {
        userId,
        number: { startsWith: `FAC-${year}-${month}` },
      },
    })
    const invoiceNumber = `FAC-${year}-${month}-${String(count + 1).padStart(3, '0')}`

    // Calculate due date (30 days from now)
    const dueDate = new Date()
    dueDate.setDate(dueDate.getDate() + 30)
    const dueDateStr = dueDate.toISOString().split('T')[0]

    const invoice = await db.invoice.create({
      data: {
        userId,
        clientId: quote.clientId,
        number: invoiceNumber,
        status: 'draft',
        issueDate: new Date().toISOString().split('T')[0],
        dueDate: dueDateStr,
        items: quote.items,
        subtotal: quote.subtotal,
        taxRate: quote.taxRate,
        taxAmount: quote.taxAmount,
        total: quote.total,
        notes: quote.notes,
        currency: 'EUR',
        paymentLink: `https://pay.facturaflow.com/PLACEHOLDER`,
      },
      include: { client: true },
    })

    // Mark quote as converted
    await db.quote.update({
      where: { id },
      data: { status: 'converted' },
    })

    return NextResponse.json({ invoice }, { status: 201 })
  } catch (error) {
    console.error('Convert quote error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la conversion du devis en facture' },
      { status: 500 }
    )
  }
}
