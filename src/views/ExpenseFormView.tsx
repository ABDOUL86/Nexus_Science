'use client'
import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowLeft, Save } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAppStore, apiFetch, type Expense } from '@/lib/store'

const categories = [
  { value: 'transport', label: 'Transport' },
  { value: 'repas', label: 'Repas' },
  { value: 'bureau', label: 'Bureau' },
  { value: 'materiel', label: 'Matériel' },
  { value: 'autre', label: 'Autre' },
]

export default function ExpenseFormView() {
  const selectedExpenseId = useAppStore(s => s.selectedExpenseId)
  const clients = useAppStore(s => s.clients)
  const navigate = useAppStore(s => s.navigate)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState(0)
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [category, setCategory] = useState('autre')
  const [description, setDescription] = useState('')
  const [clientId, setClientId] = useState('')
  const isEdit = !!selectedExpenseId

  const loadExpense = useCallback(async () => {
    if (!selectedExpenseId) return
    setLoading(true)
    try {
      const res = await apiFetch(`/api/expenses/${selectedExpenseId}`)
      if (res.ok) {
        const d = await res.json()
        const e: Expense = d.expense
        setTitle(e.title)
        setAmount(e.amount)
        setDate(e.date)
        setCategory(e.category)
        setDescription(e.description || '')
        setClientId(e.clientId || '')
      }
    } catch {
      toast.error('Erreur de chargement')
    } finally {
      setLoading(false)
    }
  }, [selectedExpenseId])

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
  useEffect(() => { loadExpense() }, [loadExpense])

  const handleSave = async () => {
    if (!title) { toast.error('Le titre est requis'); return }
    if (amount <= 0) { toast.error('Le montant doit être positif'); return }
    if (!date) { toast.error('La date est requise'); return }

    setSaving(true)
    try {
      const body = { title, amount, date, category, description, clientId: clientId || null }
      const res = isEdit
        ? await apiFetch(`/api/expenses/${selectedExpenseId}`, { method: 'PUT', body: JSON.stringify(body) })
        : await apiFetch('/api/expenses', { method: 'POST', body: JSON.stringify(body) })
      if (res.ok) {
        toast.success(isEdit ? 'Dépense modifiée' : 'Dépense créée')
        navigate('expenses')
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
        <Button variant="ghost" size="icon" onClick={() => navigate('expenses')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h2 className="text-xl font-semibold">{isEdit ? 'Modifier la dépense' : 'Nouvelle dépense'}</h2>
      </div>

      <Card><CardContent className="p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Titre</Label>
            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Ex : Train Paris-Lyon" />
          </div>
          <div>
            <Label>Montant (€)</Label>
            <Input type="number" step="0.01" value={amount} onChange={e => setAmount(Number(e.target.value))} />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Date</Label>
            <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div>
            <Label>Catégorie</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {categories.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <Label>Client (optionnel)</Label>
          <Select value={clientId} onValueChange={setClientId}>
            <SelectTrigger><SelectValue placeholder="Aucun client" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Aucun client</SelectItem>
              {clients.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Description</Label>
          <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Description ou détails..." rows={3} />
        </div>
      </CardContent></Card>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={() => navigate('expenses')}>Annuler</Button>
        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4 mr-2" /> {saving ? 'Enregistrement...' : isEdit ? 'Modifier' : 'Créer la dépense'}
        </Button>
      </div>
    </motion.div>
  )
}
