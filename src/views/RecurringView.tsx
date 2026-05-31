'use client'
import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Repeat } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAppStore, apiFetch, type RecurringInvoice } from '@/lib/store'

const fmt = (n: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n)

const frequencyLabels: Record<string, string> = {
  weekly: 'Hebdomadaire',
  monthly: 'Mensuel',
  quarterly: 'Trimestriel',
  yearly: 'Annuel',
}

export default function RecurringView() {
  const recurringInvoices = useAppStore(s => s.recurringInvoices)
  const navigate = useAppStore(s => s.navigate)
  const selectRecurring = useAppStore(s => s.selectRecurring)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiFetch('/api/recurring')
      if (res.ok) {
        const d = await res.json()
        useAppStore.getState().setRecurringInvoices(d.recurringInvoices)
      }
    } catch {
      toast.error('Erreur de chargement')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cette facture récurrente ?')) return
    try {
      const res = await apiFetch(`/api/recurring/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Facture récurrente supprimée')
        load()
      } else {
        const d = await res.json()
        toast.error(d.error)
      }
    } catch {
      toast.error('Erreur')
    }
  }

  const toggleActive = async (item: RecurringInvoice) => {
    try {
      const res = await apiFetch(`/api/recurring/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify({ active: !item.active }),
      })
      if (res.ok) {
        toast.success(item.active ? 'Facture désactivée' : 'Facture activée')
        load()
      }
    } catch {
      toast.error('Erreur')
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Factures récurrentes</h2>
        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => { selectRecurring(null); navigate('recurring-form') }}>  
          <Plus className="h-4 w-4 mr-2" /> Nouvelle facture récurrente
        </Button>
      </div>

      <Card><CardContent className="p-0">
        {loading ? (
          <div className="p-6 text-center text-muted-foreground">Chargement...</div>
        ) : recurringInvoices.length === 0 ? (
          <div className="text-center py-12">
            <Repeat className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Aucune facture récurrente</p>
          </div>
        ) : (
          <Table><TableHeader><TableRow>
            <TableHead>Libellé</TableHead>
            <TableHead className="hidden sm:table-cell">Client</TableHead>
            <TableHead className="hidden md:table-cell">Fréquence</TableHead>
            <TableHead>Total</TableHead>
            <TableHead className="hidden md:table-cell">Prochaine date</TableHead>
            <TableHead>Active</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader><TableBody>
            {recurringInvoices.map(r => (
              <TableRow key={r.id}>
                <TableCell className="font-medium">{r.label}</TableCell>
                <TableCell className="hidden sm:table-cell">{r.client?.name || '-'}</TableCell>
                <TableCell className="hidden md:table-cell">
                  <Badge variant="outline">{frequencyLabels[r.frequency] || r.frequency}</Badge>
                </TableCell>
                <TableCell className="font-medium">{fmt(r.total)}</TableCell>
                <TableCell className="hidden md:table-cell">{r.nextDate}</TableCell>
                <TableCell>
                  <Switch checked={r.active} onCheckedChange={() => toggleActive(r)} />
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => { selectRecurring(r.id); navigate('recurring-form') }}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(r.id)}>
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody></Table>
        )}
      </CardContent></Card>
    </motion.div>
  )
}
