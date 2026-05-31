import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const userId = req.headers.get('X-User-Id')
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const data = await req.json()
    const { plan, paymentMethod } = data

    const validPlans = ['free', 'pro', 'premium']
    if (!plan || !validPlans.includes(plan)) {
      return NextResponse.json({ error: 'Plan invalide' }, { status: 400 })
    }

    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 1500))

    const prices: Record<string, number> = { free: 0, pro: 19, premium: 49 }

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

    return NextResponse.json({
      success: true,
      user: serialized,
      amount: prices[plan],
      paymentMethod: paymentMethod || 'card',
    })
  } catch (error) {
    console.error('Checkout error:', error)
    return NextResponse.json({ error: 'Erreur lors du paiement' }, { status: 500 })
  }
}
