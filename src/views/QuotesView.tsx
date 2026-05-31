'use client'
import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Plus, Search, Trash2, FileText } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAppStore, apiFetch, type Quote } from '@/lib/store'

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

const statusTabs = [
  { key: 'all', label: 'Tous' },
  { key: 'draft', label: 'Brouillons' },
  { key: 'sent', label: 'Envoyés' },
  { key: 'accepted', label: 'Acceptés' },
  { key: 'rejected', label: 'Refusés' },
  { key: 'converted', label: 'Convertis' },
]

export default function QuotesView() {
  const quotes = useAppStore(s => s.quotes)
  const navigate = useAppStore(s => s.navigate)
  const selectQuote = useAppStore(s => s.selectQuote)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiFetch('/api/quotes')
      if (res.ok) {
        const d = await res.json()
        useAppStore.getState().setQuotes(d.quotes)
      }
    } catch {
      toast.error('Erreur de chargement des devis')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce devis ?')) return
    try {
      const res = await apiFetch(`/api/quotes/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Devis supprimé')
        load()
      } else {
        const d = await res.json()
        toast.error(d.error)
      }
    } catch {
      toast.error('Erreur')
    }
  }

  const openDetail = (quote: Quote) => {
    selectQuote(quote.id)
    navigate('quote-detail')
  }

  const filtered = quotes.filter(q => {
    const matchStatus = statusFilter === 'all' || q.status === statusFilter
    const matchSearch = q.number.toLowerCase().includes(search.toLowerCase()) ||
      q.client?.name.toLowerCase().includes(search.toLowerCase())
    return matchStatus && matchSearch
  })

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3 w-full">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Rechercher un devis..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-1 overflow-x-auto pb-1">
            {statusTabs.map(tab => (
              <Button
                key={tab.key}
                variant={statusFilter === tab.key ? 'default' : 'outline'}
                size="sm"
                className={statusFilter === tab.key ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''}
                onClick={() => setStatusFilter(tab.key)}
              >
                {tab.label}
              </Button>
            ))}
          </div>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => { selectQuote(null); navigate('quote-form') }}>
          <Plus className="h-4 w-4 mr-2" /> Nouveau devis
        </Button>
      </div>

      <Card><CardContent className="p-0">
        {loading ? (
          <div className="p-6 text-center text-muted-foreground">Chargement...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Aucun devis trouvé</p>
          </div>
        ) : (
          <Table><TableHeader><TableRow>
            <TableHead>Numéro</TableHead>
            <TableHead>Client</TableHead>
            <TableHead className="hidden sm:table-cell">Statut</TableHead>
            <TableHead>Total</TableHead>
            <TableHead className="hidden md:table-cell">Valide jusqu&apos;au</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader><TableBody>
            {filtered.map(q => (
              <TableRow key={q.id} className="cursor-pointer hover:bg-muted/50" onClick={() => openDetail(q)}>
                <TableCell className="font-medium">{q.number}</TableCell>
                <TableCell>{q.client?.name || '-'}</TableCell>
                <TableCell className="hidden sm:table-cell">
                  <Badge variant="secondary" className={statusColors[q.status] || ''}>
                    {statusLabels[q.status] || q.status}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium">{fmt(q.total)}</TableCell>
                <TableCell className="hidden md:table-cell">{q.validUntil}</TableCell>
                <TableCell className="text-right" onClick={e => e.stopPropagation()}>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(q.id)}>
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
