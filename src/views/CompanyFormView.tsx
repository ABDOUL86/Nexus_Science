'use client'
import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowLeft, Save } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useAppStore, apiFetch, type Company } from '@/lib/store'

export default function CompanyFormView() {
  const selectedCompanyId = useAppStore(s => s.selectedCompanyId)
  const navigate = useAppStore(s => s.navigate)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [name, setName] = useState('')
  const [siret, setSiret] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [zipCode, setZipCode] = useState('')
  const [country, setCountry] = useState('France')
  const [primary, setPrimary] = useState(false)
  const isEdit = !!selectedCompanyId

  const loadCompany = useCallback(async () => {
    if (!selectedCompanyId) return
    setLoading(true)
    try {
      const res = await apiFetch(`/api/companies/${selectedCompanyId}`)
      if (res.ok) {
        const d = await res.json()
        const c: Company = d.company
        setName(c.name)
        setSiret(c.siret || '')
        setEmail(c.email || '')
        setPhone(c.phone || '')
        setAddress(c.address || '')
        setCity(c.city || '')
        setZipCode(c.zipCode || '')
        setCountry(c.country)
        setPrimary(c.primary)
      }
    } catch {
      toast.error('Erreur de chargement')
    } finally {
      setLoading(false)
    }
  }, [selectedCompanyId])

  useEffect(() => { loadCompany() }, [loadCompany])

  const handleSave = async () => {
    if (!name) { toast.error('Le nom est requis'); return }

    setSaving(true)
    try {
      const body = { name, siret: siret || null, email: email || null, phone: phone || null, address: address || null, city: city || null, zipCode: zipCode || null, country, primary }
      const res = isEdit
        ? await apiFetch(`/api/companies/${selectedCompanyId}`, { method: 'PUT', body: JSON.stringify(body) })
        : await apiFetch('/api/companies', { method: 'POST', body: JSON.stringify(body) })
      if (res.ok) {
        toast.success(isEdit ? 'Entreprise modifiée' : 'Entreprise créée')
        navigate('companies')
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
        <Button variant="ghost" size="icon" onClick={() => navigate('companies')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h2 className="text-xl font-semibold">{isEdit ? 'Modifier l\'entreprise' : 'Nouvelle entreprise'}</h2>
      </div>

      <Card><CardContent className="p-6 space-y-4">
        <div>
          <Label>Nom de l&apos;entreprise</Label>
          <Input value={name} onChange={e => setName(e.target.value)} placeholder="Ex : Ma SARL" />
        </div>
        <div>
          <Label>SIRET</Label>
          <Input value={siret} onChange={e => setSiret(e.target.value)} placeholder="Ex : 123 456 789 00012" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Email</Label>
            <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="contact@entreprise.fr" />
          </div>
          <div>
            <Label>Téléphone</Label>
            <Input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+33 1 23 45 67 89" />
          </div>
        </div>
        <div>
          <Label>Adresse</Label>
          <Input value={address} onChange={e => setAddress(e.target.value)} placeholder="12 rue de la Paix" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label>Ville</Label>
            <Input value={city} onChange={e => setCity(e.target.value)} placeholder="Paris" />
          </div>
          <div>
            <Label>Code postal</Label>
            <Input value={zipCode} onChange={e => setZipCode(e.target.value)} placeholder="75002" />
          </div>
          <div>
            <Label>Pays</Label>
            <Input value={country} onChange={e => setCountry(e.target.value)} placeholder="France" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Switch checked={primary} onCheckedChange={setPrimary} />
          <Label>Définir comme entreprise principale</Label>
        </div>
      </CardContent></Card>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={() => navigate('companies')}>Annuler</Button>
        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4 mr-2" /> {saving ? 'Enregistrement...' : isEdit ? 'Modifier' : 'Créer'}
        </Button>
      </div>
    </motion.div>
  )
}
