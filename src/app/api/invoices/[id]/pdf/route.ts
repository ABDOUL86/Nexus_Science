import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authenticateRequest } from '@/lib/auth'

export async function GET(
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

    // Get user info for the invoice header
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        company: true,
        siret: true,
        address: true,
        city: true,
        zipCode: true,
        country: true,
        phone: true,
        email: true,
      },
    })

    // Parse items
    let items: { description: string; quantity: number; unitPrice: number }[] = []
    try {
      items = typeof invoice.items === 'string' ? JSON.parse(invoice.items) : invoice.items
    } catch {
      items = []
    }

    // Build HTML for the PDF
    const itemRows = items
      .map(
        (item) => `
        <tr>
          <td style="padding: 10px 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px;">${item.description || '-'}</td>
          <td style="padding: 10px 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; text-align: center;">${item.quantity}</td>
          <td style="padding: 10px 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; text-align: right;">${new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(item.unitPrice)}</td>
          <td style="padding: 10px 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; text-align: right; font-weight: 600;">${new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(item.quantity * item.unitPrice)}</td>
        </tr>`
      )
      .join('')

    const fmt = (n: number) =>
      new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n)

    const statusMap: Record<string, string> = {
      draft: 'Brouillon',
      sent: 'Envoyee',
      paid: 'Payee',
      overdue: 'En retard',
      cancelled: 'Annulee',
    }

    const companyName = user?.company || user?.name || 'Mon Entreprise'
    const fullAddress = [user?.address, user?.zipCode, user?.city, user?.country].filter(Boolean).join(', ')

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    @page { margin: 0; size: A4; }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #1f2937; font-size: 14px; line-height: 1.5; }
    .container { max-width: 800px; margin: 0 auto; padding: 48px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; }
    .logo-area { display: flex; align-items: center; gap: 10px; }
    .logo-box { width: 40px; height: 40px; background: #059669; border-radius: 8px; display: flex; align-items: center; justify-content: center; }
    .logo-box svg { width: 24px; height: 24px; fill: white; }
    .brand-name { font-size: 20px; font-weight: 700; color: #059669; }
    .company-info { font-size: 12px; color: #6b7280; margin-top: 8px; line-height: 1.6; }
    .invoice-title { text-align: right; }
    .invoice-title h2 { font-size: 28px; font-weight: 800; color: #111827; margin-bottom: 8px; }
    .invoice-meta { font-size: 12px; color: #6b7280; text-align: right; line-height: 1.8; }
    .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 8px; }
    .status-paid { background: #d1fae5; color: #065f46; }
    .status-sent { background: #dbeafe; color: #1e40af; }
    .status-overdue { background: #fee2e2; color: #991b1b; }
    .status-draft { background: #f3f4f6; color: #374151; }
    .status-cancelled { background: #f3f4f6; color: #6b7280; }
    .client-section { background: #f9fafb; border-radius: 10px; padding: 20px; margin-bottom: 32px; }
    .client-label { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #9ca3af; font-weight: 600; margin-bottom: 8px; }
    .client-name { font-size: 15px; font-weight: 700; color: #111827; }
    .client-detail { font-size: 12px; color: #6b7280; line-height: 1.6; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    thead th { padding: 10px 12px; background: #f9fafb; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #6b7280; font-weight: 600; text-align: left; border-bottom: 2px solid #e5e7eb; }
    thead th:last-child { text-align: right; }
    thead th:nth-child(2) { text-align: center; }
    thead th:nth-child(3) { text-align: right; }
    .totals { margin-left: auto; width: 280px; }
    .totals-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 13px; color: #6b7280; }
    .totals-row.total { border-top: 2px solid #111827; padding-top: 10px; margin-top: 6px; font-size: 16px; font-weight: 700; color: #111827; }
    .totals-row.total .amount { color: #059669; }
    .notes { margin-top: 32px; padding: 16px; background: #f9fafb; border-radius: 8px; font-size: 12px; color: #6b7280; }
    .footer { margin-top: 48px; padding-top: 16px; border-top: 1px solid #e5e7eb; text-align: center; font-size: 11px; color: #9ca3af; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div>
        <div class="logo-area">
          <div class="logo-box">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8" stroke="white" stroke-width="2" fill="none"/><line x1="16" y1="13" x2="8" y2="13" stroke="white" stroke-width="2"/><line x1="16" y1="17" x2="8" y2="17" stroke="white" stroke-width="2"/></svg>
          </div>
          <span class="brand-name">FacturaFlow</span>
        </div>
        <div class="company-info">
          <strong>${companyName}</strong><br/>
          ${user?.name || ''}<br/>
          ${fullAddress}<br/>
          ${user?.siret ? `SIRET : ${user.siret}` : ''}<br/>
          ${user?.email || ''}${user?.phone ? ` | ${user.phone}` : ''}
        </div>
      </div>
      <div class="invoice-title">
        <h2>FACTURE</h2>
        <div class="invoice-meta">
          <div><strong>N&#176;</strong> ${invoice.number}</div>
          <div><strong>Emise le</strong> ${invoice.issueDate}</div>
          <div><strong>Echeance</strong> ${invoice.dueDate}</div>
        </div>
        <span class="status-badge status-${invoice.status}">${statusMap[invoice.status] || invoice.status}</span>
      </div>
    </div>

    <div class="client-section">
      <div class="client-label">Facture a</div>
      <div class="client-name">${invoice.client.name}</div>
      <div class="client-detail">
        ${invoice.client.email ? `${invoice.client.email}<br/>` : ''}
        ${invoice.client.address ? `${invoice.client.address}<br/>` : ''}
        ${invoice.client.zipCode || invoice.client.city ? `${invoice.client.zipCode || ''} ${invoice.client.city || ''}<br/>` : ''}
        ${invoice.client.country || ''}
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th>Quantite</th>
          <th>Prix unitaire</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        ${itemRows}
      </tbody>
    </table>

    <div class="totals">
      <div class="totals-row">
        <span>Sous-total HT</span>
        <span>${fmt(invoice.subtotal)}</span>
      </div>
      <div class="totals-row">
        <span>TVA (${invoice.taxRate}%)</span>
        <span>${fmt(invoice.taxAmount)}</span>
      </div>
      <div class="totals-row total">
        <span>Total TTC</span>
        <span class="amount">${fmt(invoice.total)}</span>
      </div>
    </div>

    ${invoice.notes ? `<div class="notes"><strong>Notes :</strong> ${invoice.notes}</div>` : ''}

    <div class="footer">
      Genere par FacturaFlow &mdash; ${new Date().toLocaleDateString('fr-FR')}
    </div>
  </div>
</body>
</html>`

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
        'Content-Disposition': `inline; filename="facture-${invoice.number}.html"`,
      },
    })
  } catch (error) {
    console.error('PDF generation error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la generation du PDF' },
      { status: 500 }
    )
  }
}
