'use client'
import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Plus, Search, Edit, Trash2, Package, Tag } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAppStore, apiFetch, type Product } from '@/lib/store'

const fmt = (n: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n)
const units = ['unité', 'heure', 'jour', 'mois', 'kg', 'm²', 'm³', 'km', 'forfait']
const categories = ['Service', 'Produit', 'Abonnement', 'Formation', 'Consulting', 'Autre']

export default function ProductsView() {
  const products = useAppStore(s => s.products)
  const navigate = useAppStore(s => s.navigate)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editProduct, setEditProduct] = useState<Product | null>(null)
  const [form, setForm] = useState({ name: '', description: '', unitPrice: 0, tvaRate: 20, unit: 'unité', category: 'Service' })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiFetch('/api/products')
      if (res.ok) { const d = await res.json(); useAppStore.getState().setProducts(d.products) }
    } catch { toast.error('Erreur de chargement') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const openNew = () => { setEditProduct(null); setForm({ name: '', description: '', unitPrice: 0, tvaRate: 20, unit: 'unité', category: 'Service' }); setOpen(true) }
  const openEdit = (p: Product) => { setEditProduct(p); setForm({ name: p.name, description: p.description || '', unitPrice: p.unitPrice, tvaRate: p.tvaRate, unit: p.unit, category: p.category || 'Service' }); setOpen(true) }

  const handleSave = async () => {
    try {
      const res = editProduct
        ? await apiFetch(`/api/products/${editProduct.id}`, { method: 'PUT', body: JSON.stringify(form) })
        : await apiFetch('/api/products', { method: 'POST', body: JSON.stringify(form) })
      if (res.ok) { toast.success(editProduct ? 'Produit modifié' : 'Produit créé'); setOpen(false); load() }
      else { const d = await res.json(); toast.error(d.error) }
    } catch { toast.error('Erreur') }
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await apiFetch(`/api/products/${id}`, { method: 'DELETE' })
      if (res.ok) { toast.success('Produit supprimé'); load() }
    } catch { toast.error('Erreur') }
  }

  const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.category?.toLowerCase().includes(search.toLowerCase()))

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Rechercher un produit..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={openNew}>
          <Plus className="h-4 w-4 mr-2" /> Nouveau produit
        </Button>
      </div>
      <Card><CardContent className="p-0">
        {loading ? (
          <div className="p-6 text-center text-muted-foreground">Chargement...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Aucun produit trouvé</p>
          </div>
        ) : (
          <Table><TableHeader><TableRow>
            <TableHead>Nom</TableHead>
            <TableHead className="hidden sm:table-cell">Catégorie</TableHead>
            <TableHead>Prix unitaire</TableHead>
            <TableHead className="hidden sm:table-cell">TVA</TableHead>
            <TableHead className="hidden md:table-cell">Unité</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader><TableBody>
            {filtered.map(p => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell className="hidden sm:table-cell">{p.category ? <Badge variant="outline">{p.category}</Badge> : '-'}</TableCell>
                <TableCell>{fmt(p.unitPrice)}</TableCell>
                <TableCell className="hidden sm:table-cell">{p.tvaRate}%</TableCell>
                <TableCell className="hidden md:table-cell">{p.unit}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(p)}><Edit className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody></Table>
        )}
      </CardContent></Card>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editProduct ? 'Modifier le produit' : 'Nouveau produit'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Nom</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
            <div><Label>Description</Label><Input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Prix unitaire HT</Label><Input type="number" step="0.01" value={form.unitPrice} onChange={e => setForm({ ...form, unitPrice: Number(e.target.value) })} /></div>
              <div><Label>Taux TVA (%)</Label><Input type="number" value={form.tvaRate} onChange={e => setForm({ ...form, tvaRate: Number(e.target.value) })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Unité</Label><Select value={form.unit} onValueChange={v => setForm({ ...form, unit: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{units.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent></Select></div>
              <div><Label>Catégorie</Label><Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleSave}>{editProduct ? 'Modifier' : 'Créer'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
