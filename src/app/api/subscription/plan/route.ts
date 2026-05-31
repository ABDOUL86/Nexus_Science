import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PUT(req: NextRequest) {
  try {
    const userId = req.headers.get('X-User-Id')
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const data = await req.json()
    const { plan } = data

    const validPlans = ['free', 'pro', 'premium']
    if (!plan || !validPlans.includes(plan)) {
      return NextResponse.json({ error: 'Plan invalide' }, { status: 400 })
    }

    const user = await db.user.update({
      where: { id: userId },
      data: {
        plan,
        subscriptionEndsAt: plan !== 'free' ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) : null,
      },
      select: {
        id: true, email: true, name: true, company: true, role: true, plan: true,
        currency: true, language: true, createdAt: true, updatedAt: true,
        subscriptionEndsAt: true, active: true,
      },
    })

    const serialized = {
      ...user,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
      subscriptionEndsAt: user.subscriptionEndsAt?.toISOString() ?? null,
    }

    return NextResponse.json({ user: serialized })
  } catch (error) {
    console.error('Update plan error:', error)
    return NextResponse.json({ error: 'Erreur lors du changement de plan' }, { status: 500 })
  }
}
