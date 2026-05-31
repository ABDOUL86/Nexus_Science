import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authenticateRequest } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req)
    if (!auth.success) return auth.response
    const userId = auth.user.userId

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

    // ===== NEW PREDICTIVE STATS =====

    // Projected revenue: sent invoices + active recurring invoices
    const projectedFromSent = sentInvoices.reduce((sum, inv) => sum + inv.total, 0)

    const activeRecurring = await db.recurringInvoice.findMany({
      where: { userId, active: true },
      select: { total: true, frequency: true },
    })

    let projectedFromRecurring = 0
    for (const rec of activeRecurring) {
      const now = new Date()
      const endOfYear = new Date(now.getFullYear(), 11, 31)
      let monthsRemaining = (endOfYear.getMonth() - now.getMonth()) + 1
      let multiplier = 0
      switch (rec.frequency) {
        case 'weekly':
          multiplier = monthsRemaining * 4.33
          break
        case 'monthly':
          multiplier = monthsRemaining
          break
        case 'quarterly':
          multiplier = Math.ceil(monthsRemaining / 3)
          break
        case 'yearly':
          multiplier = 1
          break
        default:
          multiplier = monthsRemaining
      }
      projectedFromRecurring += rec.total * multiplier
    }

    const projectedRevenue = Math.round((projectedFromSent + projectedFromRecurring) * 100) / 100

    // Total expenses
    const allExpenses = await db.expense.findMany({
      where: { userId },
      select: { amount: true },
    })
    const totalExpenses = Math.round(allExpenses.reduce((sum, exp) => sum + exp.amount, 0) * 100) / 100

    // Quotes pending (status "sent")
    const quotesPending = await db.quote.count({
      where: { userId, status: 'sent' },
    })

    // Total quotes
    const totalQuotes = await db.quote.count({
      where: { userId },
    })

    // Quotes accepted amount
    const acceptedQuotes = await db.quote.findMany({
      where: { userId, status: 'accepted' },
      select: { total: true },
    })
    const quotesAcceptedAmount = Math.round(acceptedQuotes.reduce((sum, q) => sum + q.total, 0) * 100) / 100

    return NextResponse.json({
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      pendingAmount: Math.round(pendingAmount * 100) / 100,
      overdueCount,
      totalClients,
      monthlyRevenue,
      recentInvoices,
      projectedRevenue,
      totalExpenses,
      quotesPending,
      totalQuotes,
      quotesAcceptedAmount,
    })
  } catch (error) {
    console.error('Get stats error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des statistiques' },
      { status: 500 }
    )
  }
}
