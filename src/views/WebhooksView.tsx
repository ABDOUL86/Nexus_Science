'use client'
import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Plus, Trash2, Copy, Webhook, Link } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useAppStore, apiFetch, type Webhook } from '@/lib/store'

const availableEvents = [
  { value: 'invoice.paid', label: 'Facture payée' },
  { value: 'invoice.created', label: 'Facture créée' },
  { value: 'invoice.overdue', label: 'Facture en retard' },
  { value: 'quote.accepted', label: 'Devis accepté' },
]

export default function WebhooksView() {
  const webhooks = useAppStore(s => s.webhooks)
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState('')
  const [events, setEvents] = useState<string[]>([])
  const [adding, setAdding] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiFetch('/api/webhooks')
      if (res.ok) {
        const d = await res.json()
        useAppStore.getState().setWebhooks(d.webhooks)
      }
    } catch {
      toast.error('Erreur de chargement')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleAdd = async () => {
    if (!url) { toast.error('L\'URL est requise'); return }
    if (events.length === 0) { toast.error('Sélectionnez au moins un événement'); return }

    setAdding(true)
    try {
      const res = await apiFetch('/api/webhooks', {
        method: 'POST',
        body: JSON.stringify({ url, events, active: true }),
      })
      if (res.ok) {
        toast.success('Webhook créé')
        setOpen(false)
        setUrl('')
        setEvents([])
        load()
      } else {
        const d = await res.json()
        toast.error(d.error)
      }
    } catch {
      toast.error('Erreur')
    } finally {
      setAdding(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce webhook ?')) return
    try {
      const res = await apiFetch(`/api/webhooks/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Webhook supprimé')
        load()
      }
    } catch {
      toast.error('Erreur')
    }
  }

  const toggleActive = async (wh: Webhook) => {
    try {
      const res = await apiFetch(`/api/webhooks/${wh.id}`, {
        method: 'PUT',
        body: JSON.stringify({ active: !wh.active }),
      })
      if (res.ok) {
        toast.success(wh.active ? 'Webhook désactivé' : 'Webhook activé')
        load()
      }
    } catch {
      toast.error('Erreur')
    }
  }

  const copySecret = (secret: string) => {
    navigator.clipboard.writeText(secret)
    toast.success('Secret copié')
  }

  const toggleEvent = (event: string) => {
    setEvents(prev =>
      prev.includes(event) ? prev.filter(e => e !== event) : [...prev, event]
    )
  }

  const parseEvents = (eventsStr: string): string[] => {
    try {
      return JSON.parse(eventsStr)
    } catch {
      return []
    }
  }

  const getEventLabel = (event: string) => {
    return availableEvents.find(e => e.value === event)?.label || event
  }

  const truncateUrl = (url: string, maxLen = 40) => {
    return url.length > maxLen ? url.substring(0, maxLen) + '...' : url
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Webhooks</h2>
        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => { setUrl(''); setEvents([]); setOpen(true) }}>
          <Plus className="h-4 w-4 mr-2" /> Nouveau webhook
        </Button>
      </div>

      <Card><CardContent className="p-0">
        {loading ? (
          <div className="p-6 text-center text-muted-foreground">Chargement...</div>
        ) : webhooks.length === 0 ? (
          <div className="text-center py-12">
            <Webhook className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Aucun webhook configuré</p>
          </div>
        ) : (
          <Table><TableHeader><TableRow>
            <TableHead>URL</TableHead>
            <TableHead className="hidden sm:table-cell">Événements</TableHead>
            <TableHead>Actif</TableHead>
            <TableHead className="hidden md:table-cell">Dernier déclenchement</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader><TableBody>
            {webhooks.map(wh => {
              const eventsList = parseEvents(wh.events)
              return (
                <TableRow key={wh.id}>
                  <TableCell className="font-mono text-sm" title={wh.url}>
                    <div className="flex items-center gap-2">
                      <Link className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                      {truncateUrl(wh.url)}
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {eventsList.map(ev => (
                        <Badge key={ev} variant="outline" className="text-xs">{getEventLabel(ev)}</Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Switch checked={wh.active} onCheckedChange={() => toggleActive(wh)} />
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground text-sm">
                    {wh.lastTrigger ? new Date(wh.lastTrigger).toLocaleDateString('fr-FR') : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => copySecret(wh.secret)} title="Copier le secret">
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(wh.id)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody></Table>
        )}
      </CardContent></Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nouveau webhook</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>URL</Label>
              <Input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://exemple.com/webhook" />
            </div>
            <div>
              <Label>Événements</Label>
              <div className="space-y-2 mt-2">
                {availableEvents.map(event => (
                  <label key={event.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={events.includes(event.value)}
                      onChange={() => toggleEvent(event.value)}
                      className="rounded"
                    />
                    <span className="text-sm">{event.label}</span>
                    <Badge variant="outline" className="text-xs font-mono">{event.value}</Badge>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleAdd} disabled={adding}>
              {adding ? 'Création...' : 'Créer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
