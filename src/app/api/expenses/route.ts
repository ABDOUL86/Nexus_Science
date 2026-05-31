import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authenticateRequest } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req)
    if (!auth.success) return auth.response
    const userId = auth.user.userId

    const category = req.nextUrl.searchParams.get('category')
    const clientId = req.nextUrl.searchParams.get('clientId')

    const whereClause: Record<string, unknown> = { userId }
    if (category) {
      whereClause.category = category
    }
    if (clientId) {
      whereClause.clientId = clientId
    }

    const expenses = await db.expense.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ expenses })
  } catch (error) {
    console.error('Get expenses error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des dépenses' },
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
    const { title, amount, date, category, description, clientId, receiptUrl } = data

    if (!title || amount === undefined || amount === null || !date) {
      return NextResponse.json(
        { error: 'Titre, montant et date sont requis' },
        { status: 400 }
      )
    }

    const expense = await db.expense.create({
      data: {
        userId,
        title,
        amount,
        date,
        category: category || 'autre',
        description: description || null,
        clientId: clientId || null,
        receiptUrl: receiptUrl || null,
      },
    })

    return NextResponse.json({ expense }, { status: 201 })
  } catch (error) {
    console.error('Create expense error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création de la dépense' },
      { status: 500 }
    )
  }
}
