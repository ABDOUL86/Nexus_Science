'use client'
import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Building2, Mail, Phone, Star } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAppStore, apiFetch, type Company } from '@/lib/store'

export default function CompaniesView() {
  const companies = useAppStore(s => s.companies)
  const navigate = useAppStore(s => s.navigate)
  const selectCompany = useAppStore(s => s.selectCompany)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiFetch('/api/companies')
      if (res.ok) {
        const d = await res.json()
        useAppStore.getState().setCompanies(d.companies)
      }
    } catch {
      toast.error('Erreur de chargement')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cette entreprise ?')) return
    try {
      const res = await apiFetch(`/api/companies/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Entreprise supprimée')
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
      const res = await apiFetch(`/api/companies/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ primary: true }),
      })
      if (res.ok) {
        toast.success('Entreprise définie comme principale')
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
        <h2 className="text-xl font-semibold">Entreprises</h2>
        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => { selectCompany(null); navigate('company-form') }}>  
          <Plus className="h-4 w-4 mr-2" /> Nouvelle entreprise
        </Button>
      </div>

      {companies.length === 0 ? (
        <Card><CardContent className="text-center py-12">
          <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Aucune entreprise enregistrée</p>
        </CardContent></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map(c => (
            <Card key={c.id} className={c.primary ? 'border-emerald-300 dark:border-emerald-700' : ''}>
              <CardContent className="p-6 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-muted-foreground" />
                    <h3 className="font-semibold">{c.name}</h3>
                    {c.primary && (
                      <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                        <Star className="h-3 w-3 mr-1" /> Principale
                      </Badge>
                    )}
                  </div>
                </div>
                {c.siret && <p className="text-sm text-muted-foreground">SIRET : {c.siret}</p>}
                {c.email && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-3.5 w-3.5" /> {c.email}
                  </div>
                )}
                {c.phone && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="h-3.5 w-3.5" /> {c.phone}
                  </div>
                )}
                {c.address && (
                  <p className="text-sm text-muted-foreground">
                    {[c.address, c.city, c.zipCode].filter(Boolean).join(', ')}
                  </p>
                )}
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => { selectCompany(c.id); navigate('company-form') }}>
                    <Edit className="h-3.5 w-3.5 mr-1" /> Modifier
                  </Button>
                  {!c.primary && (
                    <Button variant="outline" size="sm" className="text-emerald-600" onClick={() => setPrimary(c.id)}>
                      <Star className="h-3.5 w-3.5 mr-1" /> Principale
                    </Button>
                  )}
                  <Button variant="outline" size="sm" className="text-red-500" onClick={() => handleDelete(c.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </motion.div>
  )
}
