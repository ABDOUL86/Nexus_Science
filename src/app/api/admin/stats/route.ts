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

    const totalUsers = await db.user.count()
    const activeUsers = await db.user.count({ where: { active: true } })
    const proUsers = await db.user.count({ where: { plan: 'pro' } })
    const premiumUsers = await db.user.count({ where: { plan: 'premium' } })
    const totalClients = await db.client.count()
    const totalInvoices = await db.invoice.count()
    const totalProducts = await db.product.count()
    const totalQuotes = await db.quote.count()
    const totalExpenses = await db.expense.count()

    const paidInvoices = await db.invoice.findMany({ where: { status: 'paid' }, select: { total: true } })
    const totalRevenue = paidInvoices.reduce((sum, inv) => sum + inv.total, 0)

    const usersByPlan = await db.user.groupBy({
      by: ['plan'],
      _count: { id: true },
    })

    return NextResponse.json({
      totalUsers,
      activeUsers,
      proUsers,
      premiumUsers,
      totalClients,
      totalInvoices,
      totalProducts,
      totalQuotes,
      totalExpenses,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      usersByPlan,
    })
  } catch (error) {
    console.error('Get admin stats error:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
