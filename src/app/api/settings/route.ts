import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authenticateRequest } from '@/lib/auth'

function serializeUser(user: Record<string, unknown>) {
  const obj = { ...user }
  for (const key of Object.keys(obj)) {
    if (obj[key] instanceof Date) {
      obj[key] = (obj[key] as Date).toISOString()
    }
  }
  return obj
}

export async function GET(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req)
    if (!auth.success) return auth.response
    const userId = auth.user.userId

    const user = await db.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      )
    }

    const { password: _, ...userWithoutPassword } = user
    return NextResponse.json({ user: serializeUser(userWithoutPassword as Record<string, unknown>) })
  } catch (error) {
    console.error('Get settings error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des paramètres' },
      { status: 500 }
    )
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req)
    if (!auth.success) return auth.response
    const userId = auth.user.userId

    const data = await req.json()
    const { name, email, company, siret, address, city, zipCode, country, phone, currency, language } = data

    const user = await db.user.update({
      where: { id: userId },
      data: {
        name: name ?? undefined,
        email: email ?? undefined,
        company: company !== undefined ? company : undefined,
        siret: siret !== undefined ? siret : undefined,
        address: address !== undefined ? address : undefined,
        city: city !== undefined ? city : undefined,
        zipCode: zipCode !== undefined ? zipCode : undefined,
        country: country ?? undefined,
        phone: phone !== undefined ? phone : undefined,
        currency: currency ?? undefined,
        language: language ?? undefined,
      },
    })

    const { password: _, ...userWithoutPassword } = user
    return NextResponse.json({ user: serializeUser(userWithoutPassword as Record<string, unknown>) })
  } catch (error) {
    console.error('Update settings error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour des paramètres' },
      { status: 500 }
    )
  }
}
