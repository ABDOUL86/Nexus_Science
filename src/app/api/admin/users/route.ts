import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authenticateRequest, requireAdmin } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req)
    if (!auth.success) return auth.response
    const userId = auth.user.userId
    const adminCheck = requireAdmin(auth.user)
    if (adminCheck) return adminCheck

    const users = await db.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        name: true,
        company: true,
        role: true,
        plan: true,
        active: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            clients: true,
            invoices: true,
            products: true,
            quotes: true,
          },
        },
      },
    })

    const serialized = users.map(u => ({
      ...u,
      createdAt: u.createdAt.toISOString(),
      updatedAt: u.updatedAt.toISOString(),
    }))

    return NextResponse.json({ users: serialized })
  } catch (error) {
    console.error('Get admin users error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
