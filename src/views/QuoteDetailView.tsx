'use client'
import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowLeft, Edit, Trash2, Send, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Separator } from '@/components/ui/separator'
import { useAppStore, apiFetch, type Quote, type InvoiceItem } from '@/lib/store'

const fmt = (n: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n)

const statusLabels: Record<string, string> = {
  draft: 'Brouillon',
  sent: 'Envoyé',
  accepted: 'Accepté',
  rejected: 'Refusé',
  converted: 'Converti',
}

const statusColors: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  sent: 'bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-300',
  accepted: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300',
  rejected: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
  converted: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
}

export default function QuoteDetailView() {
  const selectedQuoteId = useAppStore(s => s.selectedQuoteId)
  const navigate = useAppStore(s => s.navigate)
  const selectQuote = useAppStore(s => s.selectQuote)
  const selectInvoice = useAppStore(s => s.selectInvoice)
  const [quote, setQuote] = useState<Quote | null>(null)
  const [items, setItems] = useState<InvoiceItem[]>([])
  const [loading, setLoading] = useState(true)

  const loadQuote = useCallback(async () => {
    if (!selectedQuoteId) return
    setLoading(true)
    try {
      const res = await apiFetch(`/api/quotes/${selectedQuoteId}`)
      if (res.ok) {
        const d = await res.json()
        const q: Quote = d.quote
        setQuote(q)
        setItems(typeof q.items === 'string' ? JSON.parse(q.items) : q.items)
      } else {
        toast.error('Devis non trouvé')
        navigate('quotes')
      }
    } catch {
      toast.error('Erreur de chargement')
      navigate('quotes')
    } finally {
      setLoading(false)
    }
  }, [selectedQuoteId])

  useEffect(() => { loadQuote() }, [loadQuote])

  const handleDelete = async () => {
    if (!quote || !confirm('Supprimer ce devis ?')) return
    try {
      const res = await apiFetch(`/api/quotes/${quote.id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Devis supprimé')
        navigate('quotes')
      } else {
        const d = await res.json()
        toast.error(d.error)
      }
    } catch {
      toast.error('Erreur')
    }
  }

  const handleSend = async () => {
    if (!quote) return
    try {
      const res = await apiFetch(`/api/quotes/${quote.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'sent' }),
      })
      if (res.ok) {
        toast.success('Devis envoyé')
        loadQuote()
      } else {
        const d = await res.json()
        toast.error(d.error)
      }
    } catch {
      toast.error('Erreur')
    }
  }

  const handleConvert = async () => {
    if (!quote) return
    if (!confirm('Convertir ce devis en facture ?')) return
    try {
      const res = await apiFetch(`/api/quotes/${quote.id}/convert`, { method: 'POST' })
      if (res.ok) {
        const d = await res.json()
        toast.success('Devis converti en facture')
        selectInvoice(d.invoice.id)
        navigate('invoice-detail')
      } else {
        const d = await res.json()
        toast.error(d.error)
      }
    } catch {
      toast.error('Erreur')
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-muted-foreground">Chargement...</div>
  }

  if (!quote) {
    return <div className="text-center py-12 text-muted-foreground">Devis non trouvé</div>
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('quotes')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h2 className="text-xl font-semibold">{quote.number}</h2>
          <Badge variant="secondary" className={statusColors[quote.status] || ''}>
            {statusLabels[quote.status] || quote.status}
          </Badge>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" onClick={() => { selectQuote(quote.id); navigate('quote-form') }}>
            <Edit className="h-4 w-4 mr-1" /> Modifier
          </Button>
          {quote.status === 'draft' && (
            <Button variant="outline" className="text-sky-600" onClick={handleSend}>
              <Send className="h-4 w-4 mr-1" /> Envoyer
            </Button>
          )}
          {quote.status !== 'converted' && (
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleConvert}>
              <RefreshCw className="h-4 w-4 mr-1" /> Convertir en facture
            </Button>
          )}
          <Button variant="outline" className="text-red-500" onClick={handleDelete}>
            <Trash2 className="h-4 w-4 mr-1" /> Supprimer
          </Button>
        </div>
      </div>

      <Card><CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Client</p>
            <p className="font-medium">{quote.client?.name || '-'}</p>
            {quote.client?.email && <p className="text-sm text-muted-foreground">{quote.client.email}</p>}
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Date d&apos;émission</p>
            <p className="font-medium">{quote.issueDate}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Valide jusqu&apos;au</p>
            <p className="font-medium">{quote.validUntil}</p>
          </div>
        </div>
      </CardContent></Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Articles</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Quantité</TableHead>
              <TableHead className="text-right">Prix unitaire</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {items.map((item, idx) => (
                <TableRow key={idx}>
                  <TableCell>{item.description}</TableCell>
                  <TableCell className="text-right">{item.quantity}</TableCell>
                  <TableCell className="text-right">{fmt(item.unitPrice)}</TableCell>
                  <TableCell className="text-right font-medium">{fmt(item.quantity * item.unitPrice)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Separator />
          <div className="p-4 flex justify-end">
            <div className="w-64 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Sous-total HT</span><span>{fmt(quote.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">TVA ({quote.taxRate}%)</span><span>{fmt(quote.taxAmount)}</span></div>
              <Separator />
              <div className="flex justify-between font-semibold text-base"><span>Total TTC</span><span>{fmt(quote.total)}</span></div>
            </div>
          </div>
        </CardContent>
      </Card>

      {quote.notes && (
        <Card><CardContent className="p-6">
          <p className="text-sm text-muted-foreground mb-1">Notes</p>
          <p className="text-sm whitespace-pre-wrap">{quote.notes}</p>
        </CardContent></Card>
      )}
    </motion.div>
  )
}
