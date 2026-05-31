import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { authenticateRequest } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req)
    if (!auth.success) return auth.response
    const userId = auth.user.userId

    const year = req.nextUrl.searchParams.get('year') || new Date().getFullYear().toString()

    // Get user info for company details
    const user = await db.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
      return NextResponse.json({ error: 'Utilisateur non trouvé' }, { status: 404 })
    }

    // Get all paid invoices for the year
    const startDate = `${year}-01-01`
    const endDate = `${year}-12-31`

    const invoices = await db.invoice.findMany({
      where: {
        userId,
        status: 'paid',
        issueDate: { gte: startDate, lte: endDate },
      },
      include: { client: true },
      orderBy: { issueDate: 'asc' },
    })

    // Generate FEC CSV (Fichier des Écritures Comptables)
    // FEC format: 18 columns per French accounting standards
    const fecLines: string[] = []
    let journalCode = 'VT' // Ventes (Sales)
    let journalLabel = 'Ventes'
    let ecritureNum = 0

    for (const invoice of invoices) {
      ecritureNum++

      // Date d'écriture (accounting date)
      const ecritureDate = invoice.issueDate.replace(/-/g, '')

      // Compte comptable client (411xxx)
      const clientAccount = `411000`

      // Compte comptable vente (706000 for services, 707000 for goods)
      const salesAccount = '706000'

      // Compte de TVA collectée (445710)
      const tvaAccount = '445710'

      const invoiceDateStr = invoice.issueDate.replace(/-/g, '')
      const label = `Facture ${invoice.number} - ${invoice.client.name}`
      const refPiece = invoice.number

      // Ligne HT (Hors Taxe) - Débit client / Crédit vente
      // Débit: client owes money
      fecLines.push([
        journalCode,
        journalLabel,
        ecritureNum.toString().padStart(5, '0'),
        ecritureDate,
        '', // Compte auxiliaire (lettre de relance)
        '', // Date comptabilisation (same as ecritureDate for FEC)
        '', // Numéro de pièce (filled below)
        invoiceDateStr,
        label,
        clientAccount, // Compte général débit
        '', // Compte général crédit (empty for debit line)
        '', // Compte auxiliaire débit
        '', // Compte auxiliaire crédit
        (invoice.subtotal * 100).toFixed(0), // Débit in centimes
        '', // Crédit (empty for debit)
        'EUR',
        '', // Montant devis (same currency)
        '', // Identifiant de la pièce
        '', // Date de la pièce
        'V',
      ].join('|'))

      // Ligne HT - Crédit vente
      fecLines.push([
        journalCode,
        journalLabel,
        ecritureNum.toString().padStart(5, '0'),
        ecritureDate,
        '',
        '',
        '',
        invoiceDateStr,
        label,
        '', // Compte général débit
        salesAccount, // Compte général crédit
        '',
        '',
        '', // Débit
        (invoice.subtotal * 100).toFixed(0), // Crédit in centimes
        'EUR',
        '',
        '',
        '',
        'V',
      ].join('|'))

      // Ligne TVA collectée
      if (invoice.taxAmount > 0) {
        ecritureNum++
        fecLines.push([
          journalCode,
          journalLabel,
          ecritureNum.toString().padStart(5, '0'),
          ecritureDate,
          '',
          '',
          '',
          invoiceDateStr,
          `TVA ${invoice.taxRate}% sur ${invoice.number}`,
          clientAccount,
          '',
          '',
          '',
          (invoice.taxAmount * 100).toFixed(0), // Débit TVA
          '',
          'EUR',
          '',
          '',
          '',
          'V',
        ].join('|'))

        fecLines.push([
          journalCode,
          journalLabel,
          ecritureNum.toString().padStart(5, '0'),
          ecritureDate,
          '',
          '',
          '',
          invoiceDateStr,
          `TVA ${invoice.taxRate}% sur ${invoice.number}`,
          '',
          tvaAccount,
          '',
          '',
          '',
          (invoice.taxAmount * 100).toFixed(0), // Crédit TVA
          'EUR',
          '',
          '',
          '',
          'V',
        ].join('|'))
      }
    }

    // FEC metadata header
    const header = [
      `Version du fichier FEC : FacturaFlow FEC Export`,
      `Date d'exportation : ${new Date().toISOString().split('T')[0]}`,
      `Exercice comptable : ${year}`,
      `Raison sociale : ${user.company || user.name}`,
      `SIRET : ${user.siret || ''}`,
      `Type d'export : Comptabilité de synthèse`,
    ].join('\n')

    // FEC column names line
    const columnNames = [
      'JournalCode', 'JournalLib', 'EcritureNum', 'EcritureDate',
      'CompteAuxiliaireNum', 'CompteAuxiliaireLib', 'PieceRef',
      'PieceDate', 'EcritureLib', 'CompteNumDebit', 'CompteNumCredit',
      'CompteAuxNumDebit', 'CompteAuxNumCredit', 'EcritureDebit',
      'EcritureCredit', 'EcritureDevise', 'EcritureDeviseAmount',
      'PieceIdentifiant', 'PieceDateValue', 'EcritureValid',
    ].join('|')

    const csvContent = [
      header,
      columnNames,
      ...fecLines,
    ].join('\n')

    // Return as downloadable CSV
    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="FEC_${user.company || 'facturaflow'}_${year}.csv"`,
      },
    })
  } catch (error) {
    console.error('FEC export error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la génération du fichier FEC' },
      { status: 500 }
    )
  }
}
