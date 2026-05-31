'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Plus, Search, Trash2, Receipt, DollarSign } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAppStore, apiFetch, type Expense } from '@/lib/store'

const fmt = (n: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n)

const expenseCategories = [
  { key: 'all', label: 'Tous' },
  { key: 'transport', label: 'Transport' },
  { key: 'repas', label: 'Repas' },
  { key: 'bureau', label: 'Bureau' },
  { key: 'materiel', label: 'Matériel' },
  { key: 'autre', label: 'Autre' },
]

const categoryBadgeVariant: Record<string, string> = {
  transport: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
  repas: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
  bureau: 'bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-300',
  materiel: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300',
  autre: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
}

export default function ExpensesView() {
  const expenses = useAppStore(s => s.expenses)
  const navigate = useAppStore(s => s.navigate)
  const selectExpense = useAppStore(s => s.selectExpense)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [categoryFilter, setCategoryFilter] = useState('all')
  const categoryFilterRef = useRef(categoryFilter)
  categoryFilterRef.current = categoryFilter

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const cat = categoryFilterRef.current
      const url = cat === 'all' ? '/api/expenses' : `/api/expenses?category=${cat}`
      const res = await apiFetch(url)
      if (res.ok) {
        const d = await res.json()
        useAppStore.getState().setExpenses(d.expenses)
      }
    } catch {
      toast.error('Erreur de chargement des dépenses')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cette dépense ?')) return
    try {
      const res = await apiFetch(`/api/expenses/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Dépense supprimée')
        load()
      } else {
        const d = await res.json()
        toast.error(d.error)
      }
    } catch {
      toast.error('Erreur')
    }
  }

  const now = new Date()
  const monthlyTotal = expenses
    .filter(e => {
      const d = new Date(e.date)
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    })
    .reduce((sum, e) => sum + e.amount, 0)

  const filtered = expenses.filter(e =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    e.description?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <Card className="bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800">
        <CardContent className="p-6 flex items-center gap-4">
          <div className="p-3 rounded-full bg-emerald-100 dark:bg-emerald-900">
            <DollarSign className="h-6 w-6 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm text-emerald-600 dark:text-emerald-400">Total des dépenses ce mois</p>
            <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{fmt(monthlyTotal)}</p>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3 w-full">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Rechercher une dépense..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-1 overflow-x-auto pb-1">
            {expenseCategories.map(cat => (
              <Button
                key={cat.key}
                variant={categoryFilter === cat.key ? 'default' : 'outline'}
                size="sm"
                className={categoryFilter === cat.key ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''}
                onClick={() => setCategoryFilter(cat.key)}
              >
                {cat.label}
              </Button>
            ))}
          </div>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => { selectExpense(null); navigate('expense-form') }}>  
          <Plus className="h-4 w-4 mr-2" /> Nouvelle dépense
        </Button>
      </div>

      <Card><CardContent className="p-0">
        {loading ? (
          <div className="p-6 text-center text-muted-foreground">Chargement...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <Receipt className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Aucune dépense trouvée</p>
          </div>
        ) : (
          <Table><TableHeader><TableRow>
            <TableHead>Titre</TableHead>
            <TableHead>Montant</TableHead>
            <TableHead className="hidden sm:table-cell">Catégorie</TableHead>
            <TableHead className="hidden md:table-cell">Date</TableHead>
            <TableHead className="hidden lg:table-cell">Description</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader><TableBody>
            {filtered.map(e => (
              <TableRow key={e.id}>
                <TableCell className="font-medium">{e.title}</TableCell>
                <TableCell className="font-medium">{fmt(e.amount)}</TableCell>
                <TableCell className="hidden sm:table-cell">
                  <Badge variant="secondary" className={categoryBadgeVariant[e.category] || ''}>
                    {e.category}
                  </Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell">{e.date}</TableCell>
                <TableCell className="hidden lg:table-cell text-muted-foreground max-w-48 truncate">{e.description || '-'}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => { selectExpense(e.id); navigate('expense-form') }}>
                    <Receipt className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(e.id)}>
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
