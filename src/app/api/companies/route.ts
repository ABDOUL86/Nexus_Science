import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authenticateRequest } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req)
    if (!auth.success) return auth.response
    const userId = auth.user.userId

    const companies = await db.company.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ companies })
  } catch (error) {
    console.error('Get companies error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des entreprises' },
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
    const { name, siret, email, phone, address, city, zipCode, country, logo, primary } = data

    if (!name) {
      return NextResponse.json(
        { error: 'Le nom de l\'entreprise est requis' },
        { status: 400 }
      )
    }

    // If setting as primary, unset other primaries
    if (primary) {
      await db.company.updateMany({
        where: { userId, primary: true },
        data: { primary: false },
      })
    }

    const company = await db.company.create({
      data: {
        userId,
        name,
        siret: siret || null,
        email: email || null,
        phone: phone || null,
        address: address || null,
        city: city || null,
        zipCode: zipCode || null,
        country: country || 'France',
        logo: logo || null,
        primary: primary || false,
      },
    })

    return NextResponse.json({ company }, { status: 201 })
  } catch (error) {
    console.error('Create company error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'entreprise' },
      { status: 500 }
    )
  }
}
