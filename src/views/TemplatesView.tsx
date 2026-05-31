'use client'
import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Palette, Star } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useAppStore, apiFetch, type InvoiceTemplate } from '@/lib/store'

export default function TemplatesView() {
  const invoiceTemplates = useAppStore(s => s.invoiceTemplates)
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editTemplate, setEditTemplate] = useState<InvoiceTemplate | null>(null)
  const [form, setForm] = useState({
    name: '',
    color: '#059669',
    footer: '',
    notes: '',
    primary: false,
  })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiFetch('/api/templates')
      if (res.ok) {
        const d = await res.json()
        useAppStore.getState().setInvoiceTemplates(d.templates)
      }
    } catch {
      toast.error('Erreur de chargement')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const openNew = () => {
    setEditTemplate(null)
    setForm({ name: '', color: '#059669', footer: '', notes: '', primary: false })
    setOpen(true)
  }

  const openEdit = (t: InvoiceTemplate) => {
    setEditTemplate(t)
    setForm({
      name: t.name,
      color: t.color,
      footer: t.footer || '',
      notes: t.notes || '',
      primary: t.primary,
    })
    setOpen(true)
  }

  const handleSave = async () => {
    if (!form.name) { toast.error('Le nom est requis'); return }
    try {
      const res = editTemplate
        ? await apiFetch(`/api/templates/${editTemplate.id}`, { method: 'PUT', body: JSON.stringify(form) })
        : await apiFetch('/api/templates', { method: 'POST', body: JSON.stringify(form) })
      if (res.ok) {
        toast.success(editTemplate ? 'Modèle modifié' : 'Modèle créé')
        setOpen(false)
        load()
      } else {
        const d = await res.json()
        toast.error(d.error)
      }
    } catch {
      toast.error('Erreur')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce modèle ?')) return
    try {
      const res = await apiFetch(`/api/templates/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Modèle supprimé')
        load()
      } else {
        const d = await res.json()
        toast.error(d.error)
      }
    } catch {
      toast.error('Erreur')
    }
  }

  const setPrimary = async (id: string) => {
    try {
      const res = await apiFetch(`/api/templates/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ primary: true }),
      })
      if (res.ok) {
        toast.success('Modèle défini comme principal')
        load()
      }
    } catch {
      toast.error('Erreur')
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-muted-foreground">Chargement...</div>
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Modèles de facture</h2>
        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={openNew}>
          <Plus className="h-4 w-4 mr-2" /> Nouveau modèle
        </Button>
      </div>

      {invoiceTemplates.length === 0 ? (
        <Card><CardContent className="text-center py-12">
          <Palette className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Aucun modèle de facture</p>
        </CardContent></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {invoiceTemplates.map(t => (
            <Card key={t.id} className={t.primary ? 'border-emerald-300 dark:border-emerald-700' : ''}>
              <CardContent className="p-6 space-y-3">
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold">{t.name}</h3>
                  {t.primary && (
                    <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                      <Star className="h-3 w-3 mr-1" /> Principal
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-md border" style={{ backgroundColor: t.color }} />
                  <span className="text-sm text-muted-foreground font-mono">{t.color}</span>
                </div>
                {t.footer && (
                  <p className="text-sm text-muted-foreground truncate" title={t.footer}>
                    {t.footer}
                  </p>
                )}
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => openEdit(t)}>
                    <Edit className="h-3.5 w-3.5 mr-1" /> Modifier
                  </Button>
                  {!t.primary && (
                    <Button variant="outline" size="sm" className="text-emerald-600" onClick={() => setPrimary(t.id)}>
                      <Star className="h-3.5 w-3.5 mr-1" /> Principal
                    </Button>
                  )}
                  <Button variant="outline" size="sm" className="text-red-500" onClick={() => handleDelete(t.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editTemplate ? 'Modifier le modèle' : 'Nouveau modèle'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nom</Label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex : Classique" />
            </div>
            <div>
              <Label>Couleur</Label>
              <div className="flex items-center gap-3">
                <input type="color" value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} className="w-12 h-10 rounded border cursor-pointer" />
                <Input value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} className="flex-1 font-mono" />
              </div>
            </div>
            <div>
              <Label>Pied de page</Label>
              <Textarea value={form.footer} onChange={e => setForm({ ...form, footer: e.target.value })} placeholder="Texte affiché en bas de la facture..." rows={2} />
            </div>
            <div>
              <Label>Notes par défaut</Label>
              <Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Notes pré-remplies..." rows={2} />
            </div>
            <div className="flex items-center gap-3">
              <input type="checkbox" id="primary-check" checked={form.primary} onChange={e => setForm({ ...form, primary: e.target.checked })} className="rounded" />
              <Label htmlFor="primary-check">Définir comme modèle principal</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleSave}>{editTemplate ? 'Modifier' : 'Créer'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
