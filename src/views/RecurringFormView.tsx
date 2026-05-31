'use client'
import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowLeft, Plus, Trash2, Save } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAppStore, apiFetch, type RecurringInvoice, type InvoiceItem } from '@/lib/store'

const fmt = (n: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n)
const taxRates = [20, 10, 5.5, 2.1]
const emptyItem: InvoiceItem = { description: '', quantity: 1, unitPrice: 0 }

const frequencies = [
  { value: 'weekly', label: 'Hebdomadaire' },
  { value: 'monthly', label: 'Mensuel' },
  { value: 'quarterly', label: 'Trimestriel' },
  { value: 'yearly', label: 'Annuel' },
]

export default function RecurringFormView() {
  const selectedRecurringId = useAppStore(s => s.selectedRecurringId)
  const clients = useAppStore(s => s.clients)
  const navigate = useAppStore(s => s.navigate)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [label, setLabel] = useState('')
  const [clientId, setClientId] = useState('')
  const [frequency, setFrequency] = useState('monthly')
  const [nextDate, setNextDate] = useState(new Date().toISOString().split('T')[0])
  const [taxRate, setTaxRate] = useState(20)
  const [items, setItems] = useState<InvoiceItem[]>([{ ...emptyItem }])
  const [notes, setNotes] = useState('')
  const isEdit = !!selectedRecurringId

  const loadRecurring = useCallback(async () => {
    if (!selectedRecurringId) return
    setLoading(true)
    try {
      const res = await apiFetch(`/api/recurring/${selectedRecurringId}`)
      if (res.ok) {
        const d = await res.json()
        const r: RecurringInvoice = d.recurringInvoice
        setLabel(r.label)
        setClientId(r.clientId)
        setFrequency(r.frequency)
        setNextDate(r.nextDate)
        setTaxRate(r.taxRate)
        setItems(typeof r.items === 'string' ? JSON.parse(r.items) : r.items)
        setNotes(r.notes || '')
      }
    } catch {
      toast.error('Erreur de chargement')
    } finally {
      setLoading(false)
    }
  }, [selectedRecurringId])

  const loadClients = useCallback(async () => {
    if (useAppStore.getState().clients.length > 0) return
    try {
      const res = await apiFetch('/api/clients')
      if (res.ok) {
        const d = await res.json()
        useAppStore.getState().setClients(d.clients)
      }
    } catch { /* ignore */ }
  }, [])

  useEffect(() => { loadClients() }, [loadClients])
  useEffect(() => { loadRecurring() }, [loadRecurring])

  const addItem = () => setItems([...items, { ...emptyItem }])
  const removeItem = (idx: number) => {
    if (items.length <= 1) return
    setItems(items.filter((_, i) => i !== idx))
  }
  const updateItem = (idx: number, field: keyof InvoiceItem, value: string | number) => {
    const updated = [...items]
    updated[idx] = { ...updated[idx], [field]: value }
    setItems(updated)
  }

  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
  const taxAmount = subtotal * (taxRate / 100)
  const total = subtotal + taxAmount

  const handleSave = async () => {
    if (!label) { toast.error('Le libellé est requis'); return }
    if (!clientId) { toast.error('Veuillez sélectionner un client'); return }
    if (items.some(i => !i.description || i.quantity <= 0)) { toast.error('Veuillez remplir tous les articles'); return }

    setSaving(true)
    try {
      const body = { clientId, label, items, taxRate, frequency, nextDate, notes }
      const res = isEdit
        ? await apiFetch(`/api/recurring/${selectedRecurringId}`, { method: 'PUT', body: JSON.stringify(body) })
        : await apiFetch('/api/recurring', { method: 'POST', body: JSON.stringify(body) })
      if (res.ok) {
        toast.success(isEdit ? 'Facture récurrente modifiée' : 'Facture récurrente créée')
        navigate('recurring')
      } else {
        const d = await res.json()
        toast.error(d.error)
      }
    } catch {
      toast.error('Erreur')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-muted-foreground">Chargement...</div>
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('recurring')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h2 className="text-xl font-semibold">{isEdit ? 'Modifier la facture récurrente' : 'Nouvelle facture récurrente'}</h2>
      </div>

      <Card><CardContent className="p-6 space-y-4">
        <div>
          <Label>Libellé</Label>
          <Input value={label} onChange={e => setLabel(e.target.value)} placeholder="Ex : Abonnement mensuel" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label>Client</Label>
            <Select value={clientId} onValueChange={setClientId}>
              <SelectTrigger><SelectValue placeholder="Sélectionner un client" /></SelectTrigger>
              <SelectContent>
                {clients.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Fréquence</Label>
            <Select value={frequency} onValueChange={setFrequency}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {frequencies.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Prochaine date</Label>
            <Input type="date" value={nextDate} onChange={e => setNextDate(e.target.value)} />
          </div>
        </div>
        <div>
          <Label>Taux de TVA</Label>
          <Select value={String(taxRate)} onValueChange={v => setTaxRate(Number(v))}>
            <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
            <SelectContent>{taxRates.map(r => <SelectItem key={r} value={String(r)}>{r}%</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </CardContent></Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base">Articles</CardTitle>
          <Button variant="outline" size="sm" onClick={addItem}>
            <Plus className="h-4 w-4 mr-1" /> Ajouter une ligne
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow>
              <TableHead className="w-[50%]">Description</TableHead>
              <TableHead className="w-24">Quantité</TableHead>
              <TableHead className="w-32">Prix unitaire</TableHead>
              <TableHead className="w-32 text-right">Total</TableHead>
              <TableHead className="w-10"></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {items.map((item, idx) => (
                <TableRow key={idx}>
                  <TableCell><Input value={item.description} placeholder="Description" onChange={e => updateItem(idx, 'description', e.target.value)} /></TableCell>
                  <TableCell><Input type="number" min="1" value={item.quantity} onChange={e => updateItem(idx, 'quantity', Number(e.target.value))} /></TableCell>
                  <TableCell><Input type="number" step="0.01" value={item.unitPrice} onChange={e => updateItem(idx, 'unitPrice', Number(e.target.value))} /></TableCell>
                  <TableCell className="text-right font-medium">{fmt(item.quantity * item.unitPrice)}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" onClick={() => removeItem(idx)} disabled={items.length <= 1}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card><CardContent className="p-6 space-y-2">
        <div className="flex justify-end">
          <div className="w-64 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Sous-total HT</span><span>{fmt(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">TVA ({taxRate}%)</span><span>{fmt(taxAmount)}</span></div>
            <div className="flex justify-between font-semibold text-base border-t pt-2"><span>Total TTC</span><span>{fmt(total)}</span></div>
          </div>
        </div>
        <div>
          <Label>Notes</Label>
          <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Notes..." rows={3} />
        </div>
      </CardContent></Card>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={() => navigate('recurring')}>Annuler</Button>
        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4 mr-2" /> {saving ? 'Enregistrement...' : isEdit ? 'Modifier' : 'Créer'}
        </Button>
      </div>
    </motion.div>
  )
}
