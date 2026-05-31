import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('X-User-Id')
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const category = req.nextUrl.searchParams.get('category')

    const whereClause: Record<string, unknown> = { userId }
    if (category) {
      whereClause.category = category
    }

    const products = await db.product.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ products })
  } catch (error) {
    console.error('Get products error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des produits' },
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
    const { name, description, unitPrice, tvaRate, unit, category } = data

    if (!name || unitPrice === undefined || unitPrice === null) {
      return NextResponse.json(
        { error: 'Nom et prix unitaire sont requis' },
        { status: 400 }
      )
    }

    const product = await db.product.create({
      data: {
        userId,
        name,
        description: description || null,
        unitPrice,
        tvaRate: tvaRate || 20,
        unit: unit || 'unité',
        category: category || null,
      },
    })

    return NextResponse.json({ product }, { status: 201 })
  } catch (error) {
    console.error('Create product error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création du produit' },
      { status: 500 }
    )
  }
}
