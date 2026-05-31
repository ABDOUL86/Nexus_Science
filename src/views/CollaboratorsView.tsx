'use client'
import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Plus, Trash2, Copy, Users, UserCheck } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAppStore, apiFetch, type Collaborator } from '@/lib/store'

const roleLabels: Record<string, string> = {
  viewer: 'Lecteur',
  editor: 'Éditeur',
  admin: 'Administrateur',
}

const roleBadgeColors: Record<string, string> = {
  viewer: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  editor: 'bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-300',
  admin: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300',
}

export default function CollaboratorsView() {
  const collaborators = useAppStore(s => s.collaborators)
  const [loading, setLoading] = useState(true)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('viewer')
  const [inviting, setInviting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiFetch('/api/collaborators')
      if (res.ok) {
        const d = await res.json()
        useAppStore.getState().setCollaborators(d.collaborators)
      }
    } catch {
      toast.error('Erreur de chargement')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleInvite = async () => {
    if (!inviteEmail) { toast.error('L\'email est requis'); return }
    setInviting(true)
    try {
      const res = await apiFetch('/api/collaborators', {
        method: 'POST',
        body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
      })
      if (res.ok) {
        toast.success('Invitation envoyée')
        setInviteOpen(false)
        setInviteEmail('')
        setInviteRole('viewer')
        load()
      } else {
        const d = await res.json()
        toast.error(d.error)
      }
    } catch {
      toast.error('Erreur')
    } finally {
      setInviting(false)
    }
  }

  const handleRemove = async (id: string) => {
    if (!confirm('Supprimer ce collaborateur ?')) return
    try {
      const res = await apiFetch(`/api/collaborators/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Collaborateur supprimé')
        load()
      } else {
        const d = await res.json()
        toast.error(d.error)
      }
    } catch {
      toast.error('Erreur')
    }
  }

  const copyInviteLink = (token: string) => {
    const link = `${window.location.origin}/invite?token=${token}`
    navigator.clipboard.writeText(link)
    toast.success('Lien d\'invitation copié')
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Collaborateurs</h2>
        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => setInviteOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Inviter un collaborateur
        </Button>
      </div>

      <Card><CardContent className="p-0">
        {loading ? (
          <div className="p-6 text-center text-muted-foreground">Chargement...</div>
        ) : collaborators.length === 0 ? (
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Aucun collaborateur</p>
          </div>
        ) : (
          <Table><TableHeader><TableRow>
            <TableHead>Email</TableHead>
            <TableHead>Rôle</TableHead>
            <TableHead className="hidden sm:table-cell">Statut</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader><TableBody>
            {collaborators.map(c => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.email}</TableCell>
                <TableCell>
                  <Badge variant="secondary" className={roleBadgeColors[c.role] || ''}>
                    {roleLabels[c.role] || c.role}
                  </Badge>
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  {c.acceptedAt ? (
                    <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                      <UserCheck className="h-3 w-3 mr-1" /> Accepté
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300">
                      En attente
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {!c.acceptedAt && (
                    <Button variant="ghost" size="icon" onClick={() => copyInviteLink(c.inviteToken)} title="Copier le lien d'invitation">
                      <Copy className="h-4 w-4" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => handleRemove(c.id)}>
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody></Table>
        )}
      </CardContent></Card>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Inviter un collaborateur</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Email</Label>
              <Input type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="collaborateur@exemple.fr" />
            </div>
            <div>
              <Label>Rôle</Label>
              <Select value={inviteRole} onValueChange={setInviteRole}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="viewer">Lecteur</SelectItem>
                  <SelectItem value="editor">Éditeur</SelectItem>
                  <SelectItem value="admin">Administrateur</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteOpen(false)}>Annuler</Button>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleInvite} disabled={inviting}>
              {inviting ? 'Envoi...' : 'Inviter'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
