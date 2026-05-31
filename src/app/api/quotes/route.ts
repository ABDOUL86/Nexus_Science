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

    const quotes = await db.quote.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        client: true,
      },
    })

    return NextResponse.json({ quotes })
  } catch (error) {
    console.error('Get quotes error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des devis' },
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
    const { clientId, status, issueDate, validUntil, items, taxRate, notes, number } = data

    if (!clientId || !issueDate || !validUntil) {
      return NextResponse.json(
        { error: 'Client, date d\'émission et date de validité sont requis' },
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

    let quoteNumber = number
    if (!quoteNumber) {
      const now = new Date()
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const count = await db.quote.count({
        where: {
          userId,
          number: { startsWith: `DEV-${year}-${month}` },
        },
      })
      quoteNumber = `DEV-${year}-${month}-${String(count + 1).padStart(3, '0')}`
    }

    const quote = await db.quote.create({
      data: {
        userId,
        clientId,
        number: quoteNumber,
        status: status || 'draft',
        issueDate,
        validUntil,
        items: JSON.stringify(parsedItems),
        subtotal,
        taxRate: rate,
        taxAmount,
        total,
        notes: notes || null,
      },
      include: { client: true },
    })

    return NextResponse.json({ quote }, { status: 201 })
  } catch (error) {
    console.error('Create quote error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création du devis' },
      { status: 500 }
    )
  }
}
