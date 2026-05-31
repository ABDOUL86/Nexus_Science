import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const userId = req.headers.get('X-User-Id')
    if (!userId) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    // Total revenue (paid invoices)
    const paidInvoices = await db.invoice.findMany({
      where: { userId, status: 'paid' },
      select: { total: true },
    })
    const totalRevenue = paidInvoices.reduce((sum, inv) => sum + inv.total, 0)

    // Pending amount (sent invoices)
    const sentInvoices = await db.invoice.findMany({
      where: { userId, status: 'sent' },
      select: { total: true },
    })
    const pendingAmount = sentInvoices.reduce((sum, inv) => sum + inv.total, 0)

    // Overdue count
    const overdueCount = await db.invoice.count({
      where: { userId, status: 'overdue' },
    })

    // Total clients
    const totalClients = await db.client.count({
      where: { userId },
    })

    // Monthly revenue (last 6 months)
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)
    sixMonthsAgo.setDate(1)
    sixMonthsAgo.setHours(0, 0, 0, 0)

    const monthlyInvoices = await db.invoice.findMany({
      where: {
        userId,
        status: 'paid',
        createdAt: { gte: sixMonthsAgo },
      },
      select: { total: true, createdAt: true },
    })

    const monthlyRevenue: { month: string; revenue: number }[] = []
    const monthNames = [
      'Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin',
      'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'
    ]

    for (let i = 5; i >= 0; i--) {
      const d = new Date()
      d.setMonth(d.getMonth() - i)
      const year = d.getFullYear()
      const month = d.getMonth()
      const monthStart = new Date(year, month, 1)
      const monthEnd = new Date(year, month + 1, 0, 23, 59, 59, 999)

      const monthTotal = monthlyInvoices
        .filter((inv) => {
          const invDate = new Date(inv.createdAt)
          return invDate >= monthStart && invDate <= monthEnd
        })
        .reduce((sum, inv) => sum + inv.total, 0)

      monthlyRevenue.push({
        month: `${monthNames[month]} ${year}`,
        revenue: Math.round(monthTotal * 100) / 100,
      })
    }

    // Recent invoices
    const recentInvoices = await db.invoice.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { client: true },
    })

    return NextResponse.json({
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      pendingAmount: Math.round(pendingAmount * 100) / 100,
      overdueCount,
      totalClients,
      monthlyRevenue,
      recentInvoices,
    })
  } catch (error) {
    console.error('Get stats error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des statistiques' },
      { status: 500 }
    )
  }
}
