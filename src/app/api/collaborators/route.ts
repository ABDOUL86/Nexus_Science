import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authenticateRequest } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req)
    if (!auth.success) return auth.response
    const userId = auth.user.userId

    const collaborators = await db.collaborator.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ collaborators })
  } catch (error) {
    console.error('Get collaborators error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des collaborateurs' },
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
    const { email, role } = data

    if (!email) {
      return NextResponse.json(
        { error: 'L\'email du collaborateur est requis' },
        { status: 400 }
      )
    }

    // Check if collaborator already exists
    const existing = await db.collaborator.findFirst({
      where: { userId, email },
    })
    if (existing) {
      return NextResponse.json(
        { error: 'Ce collaborateur a déjà été invité' },
        { status: 409 }
      )
    }

    // Generate invite token
    const inviteToken = `inv_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`

    const collaborator = await db.collaborator.create({
      data: {
        userId,
        email,
        role: role || 'viewer',
        inviteToken,
      },
    })

    return NextResponse.json({ collaborator }, { status: 201 })
  } catch (error) {
    console.error('Create collaborator error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création du collaborateur' },
      { status: 500 }
    )
  }
}
