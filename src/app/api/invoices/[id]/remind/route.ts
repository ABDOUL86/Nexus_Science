import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authenticateRequest } from '@/lib/auth'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await authenticateRequest(req)
    if (!auth.success) return auth.response
    const userId = auth.user.userId

    const { id } = await params

    const invoice = await db.invoice.findFirst({
      where: { id, userId },
      include: {
        client: true,
        reminders: { orderBy: { sentAt: 'desc' } },
      },
    })

    if (!invoice) {
      return NextResponse.json(
        { error: 'Facture non trouvée' },
        { status: 404 }
      )
    }

    // Determine reminder type based on existing reminders
    const reminderCount = invoice.reminders.length
    let type = 'gentle'
    let message = ''

    if (reminderCount === 0) {
      type = 'gentle'
      message = `Bonjour ${invoice.client.name}, nous vous rappelons que la facture ${invoice.number} d'un montant de ${invoice.total.toFixed(2)}€ est en attente de paiement. Merci de bien vouloir la régler avant le ${invoice.dueDate}.`
    } else if (reminderCount === 1) {
      type = 'urgent'
      message = `Bonjour ${invoice.client.name}, la facture ${invoice.number} (${invoice.total.toFixed(2)}€) est toujours impayée. Nous vous prions de régler cette facture dans les plus brefs délais.`
    } else {
      type = 'final'
      message = `Dernier rappel — Bonjour ${invoice.client.name}, la facture ${invoice.number} (${invoice.total.toFixed(2)}€) est en retard de paiement. Sans régularisation rapide, des procédures de recouvrement pourront être engagées.`
    }

    const reminder = await db.reminder.create({
      data: {
        invoiceId: id,
        type,
        message,
        status: 'sent',
      },
    })

    // Mark invoice as overdue if it's past due date
    if (invoice.status === 'sent') {
      const dueDate = new Date(invoice.dueDate)
      if (dueDate < new Date()) {
        await db.invoice.update({
          where: { id },
          data: { status: 'overdue' },
        })
      }
    }

    return NextResponse.json({ reminder }, { status: 201 })
  } catch (error) {
    console.error('Create reminder error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de l\'envoi de la relance' },
      { status: 500 }
    )
  }
}
