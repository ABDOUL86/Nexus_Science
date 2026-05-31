'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import {
  LayoutDashboard,
  Users,
  FileText,
  Bell,
  Settings,
  LogOut,
  Plus,
  Search,
  Trash2,
  Edit,
  Send,
  Copy,
  Eye,
  Check,
  AlertTriangle,
  ChevronRight,
  Menu,
  X,
  TrendingUp,
  Euro,
  Clock,
  UserCheck,
  DollarSign,
  ArrowRight,
  CheckCircle2,
  Zap,
  BarChart3,
  Mail,
  Phone,
  MapPin,
  Building2,
  Hash,
  Calendar,
  Download,
  Package,
  ClipboardList,
  Receipt,
  Repeat,
  UsersRound,
  Palette,
  Webhook,
  CreditCard,
  Globe,
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { useAppStore, apiFetch, type InvoiceItem, type Client, type Invoice, type Product } from '@/lib/store'
import ProductsView from '@/views/ProductsView'
import QuotesView from '@/views/QuotesView'
import QuoteFormView from '@/views/QuoteFormView'
import QuoteDetailView from '@/views/QuoteDetailView'
import ExpensesView from '@/views/ExpensesView'
import ExpenseFormView from '@/views/ExpenseFormView'
import RecurringView from '@/views/RecurringView'
import RecurringFormView from '@/views/RecurringFormView'
import CompaniesView from '@/views/CompaniesView'
import CompanyFormView from '@/views/CompanyFormView'
import CollaboratorsView from '@/views/CollaboratorsView'
import TemplatesView from '@/views/TemplatesView'
import WebhooksView from '@/views/WebhooksView'

// ─── Helpers ────────────────────────────────────────────────────────
const fmt = (n: number) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n)

const statusLabel = (s: string) => {
  const map: Record<string, string> = {
    draft: 'Brouillon',
    sent: 'Envoyée',
    paid: 'Payée',
    overdue: 'En retard',
    cancelled: 'Annulée',
  }
  return map[s] || s
}

const statusColor = (s: string) => {
  const map: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    sent: 'bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-300',
    paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300',
    overdue: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
    cancelled: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
  }
  return map[s] || ''
}

const reminderLabel = (t: string) => {
  const map: Record<string, string> = {
    gentle: 'Relance douce',
    urgent: 'Relance urgente',
    final: 'Dernier avis',
  }
  return map[t] || t
}

const reminderColor = (t: string) => {
  const map: Record<string, string> = {
    gentle: 'bg-amber-100 text-amber-700',
    urgent: 'bg-orange-100 text-orange-700',
    final: 'bg-red-100 text-red-700',
  }
  return map[t] || ''
}

// ─── Page ───────────────────────────────────────────────────────────
export default function Page() {
  const currentView = useAppStore(s => s.currentView)
  const user = useAppStore(s => s.user)
  const [mounted, setMounted] = useState(false)

  // Use requestAnimationFrame to avoid lint error about setState in effect
  useEffect(() => {
    requestAnimationFrame(() => {
      setMounted(true)
    })
    // Check stored session
    if (useAppStore.getState().user) {
      useAppStore.getState().navigate('dashboard')
    }
  }, [])

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-emerald-600 flex items-center justify-center">
            <FileText className="h-7 w-7 text-white" />
          </div>
          <Skeleton className="h-6 w-32" />
        </div>
      </div>
    )
  }

  return (
    <AnimatePresence mode="wait">
      {currentView === 'landing' && <LandingPage key="landing" />}
      {currentView === 'login' && <LoginPage key="login" />}
      {currentView === 'register' && <RegisterPage key="register" />}
      {!['landing', 'login', 'register'].includes(currentView) && user && (
        <MainLayout key="main" />
      )}
    </AnimatePresence>
  )
}

// ─── Landing Page ────────────────────────────────────────────────────
function LandingPage() {
  const navigate = useAppStore((s) => s.navigate)

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center">
              <FileText className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
              FacturaFlow
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={() => navigate('login')}>
              Se connecter
            </Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={() => navigate('register')}
            >
              S&apos;inscrire gratuitement
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge className="mb-6 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
              <Zap className="h-3 w-3 mr-1" /> Nouveau — Gestion de relances automatiques
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6">
              Gérez vos factures{' '}
              <span className="bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-400 bg-clip-text text-transparent">
                simplement
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              FacturaFlow simplifie la facturation et la gestion de vos clients.
              Créez, envoyez et suivez vos factures en quelques clics.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                size="lg"
                className="bg-emerald-600 hover:bg-emerald-700 text-white h-12 px-8 text-base"
                onClick={() => navigate('register')}
              >
                Commencer gratuitement
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button variant="outline" size="lg" className="h-12 px-8 text-base">
                Voir la démo
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Tout ce dont vous avez besoin</h2>
            <p className="text-muted-foreground text-lg">
              Un outil complet pour gérer votre activité de A à Z
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: <Users className="h-6 w-6" />,
                title: 'Gestion des clients',
                desc: 'Gérez votre portefeuille clients avec toutes les informations nécessaires.',
                color: 'bg-emerald-100 text-emerald-600',
              },
              {
                icon: <FileText className="h-6 w-6" />,
                title: 'Facturation facile',
                desc: 'Créez des factures professionnelles en quelques secondes avec calcul automatique.',
                color: 'bg-teal-100 text-teal-600',
              },
              {
                icon: <BarChart3 className="h-6 w-6" />,
                title: 'Tableau de bord',
                desc: 'Visualisez votre chiffre d\'affaires et le suivi de vos factures en temps réel.',
                color: 'bg-amber-100 text-amber-600',
              },
              {
                icon: <Bell className="h-6 w-6" />,
                title: 'Relances automatiques',
                desc: 'Envoyez des relances douces, urgentes ou finales à vos clients en retard.',
                color: 'bg-rose-100 text-rose-600',
              },
            ].map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="h-full hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className={`h-12 w-12 rounded-lg ${f.color} flex items-center justify-center mb-2`}>
                      {f.icon}
                    </div>
                    <CardTitle className="text-lg">{f.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{f.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Tarifs simples et transparents</h2>
            <p className="text-muted-foreground text-lg">
              Choisissez le plan qui correspond à vos besoins
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                name: 'Gratuit',
                price: '0€',
                period: '/mois',
                features: ['5 clients', '10 factures/mois', 'Tableau de bord basique', 'Support par email'],
                cta: 'Commencer',
                popular: false,
              },
              {
                name: 'Pro',
                price: '19€',
                period: '/mois',
                features: [
                  'Clients illimités',
                  'Factures illimitées',
                  'Tableau de bord avancé',
                  'Relances automatiques',
                  'Export PDF',
                  'Support prioritaire',
                ],
                cta: 'Essai gratuit 14 jours',
                popular: true,
              },
              {
                name: 'Premium',
                price: '49€',
                period: '/mois',
                features: [
                  'Tout dans Pro',
                  'Multi-utilisateurs',
                  'Intégrations comptables',
                  'API personnalisée',
                  'Branding personnalisé',
                  'Manager de compte dédié',
                ],
                cta: 'Contacter les ventes',
                popular: false,
              },
            ].map((plan, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
              >
                <Card
                  className={`relative h-full ${
                    plan.popular
                      ? 'border-emerald-600 shadow-xl shadow-emerald-600/10'
                      : ''
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-emerald-600 text-white hover:bg-emerald-600">
                        Populaire
                      </Badge>
                    </div>
                  )}
                  <CardHeader className="pt-8">
                    <CardTitle className="text-xl">{plan.name}</CardTitle>
                    <div className="mt-4">
                      <span className="text-4xl font-bold">{plan.price}</span>
                      <span className="text-muted-foreground">{plan.period}</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {plan.features.map((f, j) => (
                        <li key={j} className="flex items-center gap-2 text-sm">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    <Button
                      className={`w-full ${
                        plan.popular
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : ''
                      }`}
                      variant={plan.popular ? 'default' : 'outline'}
                      onClick={() => navigate('register')}
                    >
                      {plan.cta}
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-emerald-600 to-teal-500">
        <div className="max-w-3xl mx-auto text-center text-white">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Prêt à simplifier votre facturation ?
          </h2>
          <p className="text-emerald-100 text-lg mb-8">
            Rejoignez des milliers d&apos;entreprises qui font confiance à FacturaFlow
          </p>
          <Button
            size="lg"
            className="bg-white text-emerald-700 hover:bg-emerald-50 h-12 px-8 text-base"
            onClick={() => navigate('register')}
          >
            Créer un compte gratuit
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-emerald-600 flex items-center justify-center">
              <FileText className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold">FacturaFlow</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} FacturaFlow. Tous droits réservés.
          </p>
        </div>
      </footer>
    </div>
  )
}

// ─── Login Page ───────────────────────────────────────────────────────
function LoginPage() {
  const navigate = useAppStore((s) => s.navigate)
  const setUser = useAppStore((s) => s.setUser)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setUser(data.user)
      toast.success('Connexion réussie !')
      navigate('dashboard')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Erreur de connexion')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-12 w-12 rounded-xl bg-emerald-600 flex items-center justify-center">
              <FileText className="h-7 w-7 text-white" />
            </div>
            <CardTitle className="text-2xl">Connexion</CardTitle>
            <CardDescription>
              Connectez-vous à votre compte FacturaFlow
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="vous@exemple.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                disabled={loading}
              >
                {loading ? 'Connexion...' : 'Se connecter'}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="justify-center">
            <p className="text-sm text-muted-foreground">
              Pas de compte ?{' '}
              <span
                role="button"
                tabIndex={0}
                onClick={() => navigate('register')}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') navigate('register') }}
                className="text-emerald-600 hover:underline font-medium cursor-pointer"
              >
                S&apos;inscrire
              </span>
            </p>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  )
}

// ─── Register Page ──────────────────────────────────────────────────
function RegisterPage() {
  const navigate = useAppStore((s) => s.navigate)
  const setUser = useAppStore((s) => s.setUser)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setUser(data.user)
      toast.success('Compte créé avec succès !')
      navigate('dashboard')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Erreur d'inscription")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-12 w-12 rounded-xl bg-emerald-600 flex items-center justify-center">
              <FileText className="h-7 w-7 text-white" />
            </div>
            <CardTitle className="text-2xl">Créer un compte</CardTitle>
            <CardDescription>
              Inscrivez-vous pour commencer à utiliser FacturaFlow
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom complet</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Jean Dupont"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-email">Email</Label>
                <Input
                  id="reg-email"
                  type="email"
                  placeholder="vous@exemple.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-password">Mot de passe</Label>
                <Input
                  id="reg-password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                disabled={loading}
              >
                {loading ? 'Création...' : 'Créer mon compte'}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="justify-center">
            <p className="text-sm text-muted-foreground">
              Déjà un compte ?{' '}
              <span
                role="button"
                tabIndex={0}
                onClick={() => navigate('login')}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') navigate('login') }}
                className="text-emerald-600 hover:underline font-medium cursor-pointer"
              >
                Se connecter
              </span>
            </p>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  )
}

// ─── Sidebar Content (extracted to avoid render-time component creation) ────
const navItemsDef = [
  { view: 'dashboard' as const, label: 'Tableau de bord', icon: LayoutDashboard },
  { view: 'clients' as const, label: 'Clients', icon: Users },
  { view: 'products' as const, label: 'Produits', icon: Package },
  { view: 'invoices' as const, label: 'Factures', icon: FileText },
  { view: 'quotes' as const, label: 'Devis', icon: ClipboardList },
  { view: 'expenses' as const, label: 'Dépenses', icon: Receipt },
  { view: 'recurring' as const, label: 'Récurrentes', icon: Repeat },
  { view: 'reminders' as const, label: 'Relances', icon: Bell },
  { view: 'companies' as const, label: 'Entreprises', icon: Building2 },
  { view: 'collaborators' as const, label: 'Équipe', icon: UsersRound },
  { view: 'templates' as const, label: 'Templates', icon: Palette },
  { view: 'webhooks' as const, label: 'Webhooks', icon: Webhook },
  { view: 'settings' as const, label: 'Paramètres', icon: Settings },
]

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const currentView = useAppStore(s => s.currentView)
  const navigate = useAppStore(s => s.navigate)
  const logout = useAppStore(s => s.logout)

  return (
    <div className="flex flex-col h-full">
      <div className="p-6">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center">
            <FileText className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
            FacturaFlow
          </span>
        </div>
      </div>
      <Separator />
      <nav className="flex-1 p-3 space-y-1">
        {navItemsDef.map((item) => (
          <button
            key={item.view}
            onClick={() => {
              navigate(item.view)
              onClose?.()
            }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              currentView === item.view
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </button>
        ))}
      </nav>
      <Separator />
      <div className="p-3">
        <button
          onClick={() => {
            logout()
            onClose?.()
          }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 transition-colors"
        >
          <LogOut className="h-5 w-5" />
          Déconnexion
        </button>
      </div>
    </div>
  )
}

// ─── Main Layout ────────────────────────────────────────────────────
function MainLayout() {
  const currentView = useAppStore(s => s.currentView)
  const user = useAppStore(s => s.user)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const closeSidebar = useCallback(() => setSidebarOpen(false), [])

  return (
    <div className="min-h-screen flex bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 border-r bg-card flex-col fixed top-0 left-0 bottom-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar (Sheet) */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="p-0 w-64">
          <SidebarContent onClose={closeSidebar} />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        {/* Top Bar */}
        <header className="h-16 border-b bg-card flex items-center justify-between px-4 md:px-6 sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-lg font-semibold">
              {navItemsDef.find((n) => n.view === currentView)?.label || 'Tableau de bord'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium">{user?.name}</p>
              {user?.company && (
                <p className="text-xs text-muted-foreground">{user.company}</p>
              )}
            </div>
            <div className="h-9 w-9 rounded-full bg-emerald-100 flex items-center justify-center">
              <span className="text-sm font-semibold text-emerald-700">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6">
          <AnimatePresence mode="wait">
            {currentView === 'dashboard' && <DashboardView key="dash" />}
            {currentView === 'clients' && <ClientsView key="clients" />}
            {currentView === 'client-form' && <ClientFormView key="cf" />}
            {currentView === 'invoices' && <InvoicesView key="inv" />}
            {currentView === 'invoice-form' && <InvoiceFormView key="if" />}
            {currentView === 'invoice-detail' && <InvoiceDetailView key="id" />}
            {currentView === 'quotes' && <QuotesView key="quotes" />}
            {currentView === 'quote-form' && <QuoteFormView key="qf" />}
            {currentView === 'quote-detail' && <QuoteDetailView key="qd" />}
            {currentView === 'expenses' && <ExpensesView key="exp" />}
            {currentView === 'expense-form' && <ExpenseFormView key="ef" />}
            {currentView === 'products' && <ProductsView key="prod" />}
            {currentView === 'product-form' && <ProductFormView key="pf" />}
            {currentView === 'recurring' && <RecurringView key="rec" />}
            {currentView === 'recurring-form' && <RecurringFormView key="rf" />}
            {currentView === 'reminders' && <RemindersView key="rem" />}
            {currentView === 'companies' && <CompaniesView key="comp" />}
            {currentView === 'company-form' && <CompanyFormView key="cf2" />}
            {currentView === 'collaborators' && <CollaboratorsView key="coll" />}
            {currentView === 'templates' && <TemplatesView key="tpl" />}
            {currentView === 'webhooks' && <WebhooksView key="wh" />}
            {currentView === 'settings' && <SettingsView key="set" />}
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

// ─── Dashboard View ───────────────────────────────────────────────────
function DashboardView() {
  const stats = useAppStore(s => s.stats)
  const navigate = useAppStore(s => s.navigate)
  const selectInvoice = useAppStore(s => s.selectInvoice)
  const selectClient = useAppStore(s => s.selectClient)
  const selectQuote = useAppStore(s => s.selectQuote)
  const selectExpense = useAppStore(s => s.selectExpense)
  const [statsLoading, setStatsLoading] = useState(true)

  const loadStats = useCallback(async () => {
    setStatsLoading(true)
    try {
      const res = await apiFetch('/api/stats')
      if (res.ok) {
        const data = await res.json()
        useAppStore.getState().setStats(data)
      }
    } catch {
      toast.error('Erreur de chargement des statistiques')
    } finally {
      setStatsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadStats()
  }, [loadStats])

  const kpis = [
    {
      label: "Chiffre d'affaires total",
      value: fmt(stats?.totalRevenue || 0),
      icon: Euro,
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'Factures en attente',
      value: fmt(stats?.pendingAmount || 0),
      icon: Clock,
      color: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Factures en retard',
      value: String(stats?.overdueCount || 0),
      icon: AlertTriangle,
      color: 'text-red-600 bg-red-50',
    },
    {
      label: 'Nombre de clients',
      value: String(stats?.totalClients || 0),
      icon: UserCheck,
      color: 'text-sky-600 bg-sky-50',
    },
    {
      label: 'Devis en attente',
      value: String(stats?.quotesPending || 0),
      icon: ClipboardList,
      color: 'text-violet-600 bg-violet-50',
    },
    {
      label: 'Dépenses du mois',
      value: fmt(stats?.totalExpenses || 0),
      icon: Receipt,
      color: 'text-orange-600 bg-orange-50',
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{kpi.label}</p>
                  <div className="text-2xl font-bold mt-1">
                    {statsLoading ? (
                      <Skeleton className="h-8 w-24" />
                    ) : (
                      kpi.value
                    )}
                  </div>
                </div>
                <div className={`h-12 w-12 rounded-lg ${kpi.color} flex items-center justify-center`}>
                  <kpi.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chart + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Revenus mensuels</CardTitle>
            <CardDescription>Les 6 derniers mois</CardDescription>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={stats?.monthlyRevenue || []}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" fontSize={12} className="text-muted-foreground" />
                  <YAxis fontSize={12} className="text-muted-foreground" />
                  <Tooltip
                    formatter={(value: number) => [fmt(value), 'Revenu']}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                    }}
                  />
                  <Bar dataKey="revenue" fill="oklch(0.52 0.14 155)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Actions rapides</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              className="w-full justify-start bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={() => {
                selectInvoice(null)
                navigate('invoice-form')
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle facture
            </Button>
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => {
                selectClient(null)
                navigate('client-form')
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              Nouveau client
            </Button>
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => {
                selectQuote(null)
                navigate('quote-form')
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              Nouveau devis
            </Button>
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => {
                selectExpense(null)
                navigate('expense-form')
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle dépense
            </Button>
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => navigate('reminders')}
            >
              <Bell className="h-4 w-4 mr-2" />
              Voir les relances
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Invoices */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">Factures récentes</CardTitle>
            <CardDescription>Vos 5 dernières factures</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('invoices')}
          >
            Voir tout
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </CardHeader>
        <CardContent>
          {statsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : stats?.recentInvoices?.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              Aucune facture pour le moment
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Numéro</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Montant</TableHead>
                    <TableHead>Statut</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats?.recentInvoices?.map((inv) => (
                    <TableRow
                      key={inv.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => {
                        selectInvoice(inv.id)
                        navigate('invoice-detail')
                      }}
                    >
                      <TableCell className="font-medium">{inv.number}</TableCell>
                      <TableCell>{inv.client?.name || '-'}</TableCell>
                      <TableCell>{fmt(inv.total)}</TableCell>
                      <TableCell>
                        <Badge className={`${statusColor(inv.status)} text-xs`}>
                          {statusLabel(inv.status)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ─── Clients View ─────────────────────────────────────────────────────
function ClientsView() {
  const clients = useAppStore(s => s.clients)
  const navigate = useAppStore(s => s.navigate)
  const selectClient = useAppStore(s => s.selectClient)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const loadClients = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiFetch('/api/clients')
      if (res.ok) {
        const data = await res.json()
        useAppStore.getState().setClients(data.clients)
      }
    } catch {
      toast.error('Erreur de chargement des clients')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadClients()
  }, [loadClients])

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.toLowerCase()) ||
      c.city?.toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async (id: string) => {
    try {
      const res = await apiFetch(`/api/clients/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Client supprimé')
        loadClients()
      }
    } catch {
      toast.error('Erreur de suppression')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un client..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button
          className="bg-emerald-600 hover:bg-emerald-700 text-white"
          onClick={() => {
            selectClient(null)
            navigate('client-form')
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          Nouveau client
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredClients.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Aucun client trouvé</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead className="hidden sm:table-cell">Email</TableHead>
                    <TableHead className="hidden md:table-cell">Téléphone</TableHead>
                    <TableHead className="hidden lg:table-cell">Ville</TableHead>
                    <TableHead className="hidden lg:table-cell">Factures</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredClients.map((client) => (
                    <TableRow key={client.id}>
                      <TableCell className="font-medium">{client.name}</TableCell>
                      <TableCell className="hidden sm:table-cell">{client.email || '-'}</TableCell>
                      <TableCell className="hidden md:table-cell">{client.phone || '-'}</TableCell>
                      <TableCell className="hidden lg:table-cell">{client.city || '-'}</TableCell>
                      <TableCell className="hidden lg:table-cell">
                        {(client as unknown as Record<string, unknown>)._count
                          ? ((client as unknown as Record<string, Record<string, number>>)._count?.invoices ?? 0)
                          : 0}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              selectClient(client.id)
                              navigate('client-form')
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <DeleteConfirmDialog
                            onConfirm={() => handleDelete(client.id)}
                            label="ce client"
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ─── Client Form View ────────────────────────────────────────────────
function ClientFormView() {
  const selectedClientId = useAppStore(s => s.selectedClientId)
  const clients = useAppStore(s => s.clients)
  const navigate = useAppStore(s => s.navigate)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    zipCode: '',
    country: 'France',
    notes: '',
  })

  const isEditing = !!selectedClientId
  const editingClient = selectedClientId
    ? clients.find((c) => c.id === selectedClientId)
    : null

  useEffect(() => {
    if (editingClient) {
      setForm({
        name: editingClient.name,
        email: editingClient.email || '',
        phone: editingClient.phone || '',
        address: editingClient.address || '',
        city: editingClient.city || '',
        zipCode: editingClient.zipCode || '',
        country: editingClient.country || 'France',
        notes: editingClient.notes || '',
      })
    }
  }, [editingClient])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) {
      toast.error('Le nom du client est requis')
      return
    }
    setLoading(true)
    try {
      if (isEditing) {
        const res = await apiFetch(`/api/clients/${selectedClientId}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        })
        if (res.ok) toast.success('Client mis à jour')
        else {
          const d = await res.json()
          throw new Error(d.error)
        }
      } else {
        const res = await apiFetch('/api/clients', {
          method: 'POST',
          body: JSON.stringify(form),
        })
        if (res.ok) toast.success('Client créé')
        else {
          const d = await res.json()
          throw new Error(d.error)
        }
      }
      navigate('clients')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>{isEditing ? 'Modifier le client' : 'Nouveau client'}</CardTitle>
          <CardDescription>
            {isEditing
              ? 'Modifiez les informations du client'
              : 'Remplissez les informations du nouveau client'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="client-name">Nom *</Label>
                <Input
                  id="client-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Nom du client"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="client-email">Email</Label>
                <Input
                  id="client-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="client@exemple.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="client-phone">Téléphone</Label>
                <Input
                  id="client-phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+33 6 12 34 56 78"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="client-city">Ville</Label>
                <Input
                  id="client-city"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Paris"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="client-address">Adresse</Label>
              <Input
                id="client-address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="123 Rue de la Paix"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="client-zip">Code postal</Label>
                <Input
                  id="client-zip"
                  value={form.zipCode}
                  onChange={(e) => setForm({ ...form, zipCode: e.target.value })}
                  placeholder="75001"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="client-country">Pays</Label>
                <Input
                  id="client-country"
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  placeholder="France"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="client-notes">Notes</Label>
              <Textarea
                id="client-notes"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Notes internes..."
                rows={3}
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                disabled={loading}
              >
                {loading ? 'Enregistrement...' : isEditing ? 'Mettre à jour' : 'Créer le client'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('clients')}
              >
                Annuler
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ─── Invoices View ───────────────────────────────────────────────────
function InvoicesView() {
  const invoices = useAppStore(s => s.invoices)
  const navigate = useAppStore(s => s.navigate)
  const selectInvoice = useAppStore(s => s.selectInvoice)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const statusFilterRef = useRef(statusFilter)
  statusFilterRef.current = statusFilter

  const loadInvoices = useCallback(async () => {
    setLoading(true)
    try {
      const filter = statusFilterRef.current
      const url = filter !== 'all' ? `/api/invoices?status=${filter}` : '/api/invoices'
      const res = await apiFetch(url)
      if (res.ok) {
        const data = await res.json()
        useAppStore.getState().setInvoices(data.invoices)
      }
    } catch {
      toast.error('Erreur de chargement des factures')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadInvoices()
  }, [loadInvoices])

  const filtered = invoices.filter(
    (inv) =>
      inv.number.toLowerCase().includes(search.toLowerCase()) ||
      inv.client?.name?.toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async (id: string) => {
    try {
      const res = await apiFetch(`/api/invoices/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Facture supprimée')
        loadInvoices()
      }
    } catch {
      toast.error('Erreur de suppression')
    }
  }

  const statuses = [
    { value: 'all', label: 'Toutes' },
    { value: 'draft', label: 'Brouillon' },
    { value: 'sent', label: 'Envoyée' },
    { value: 'paid', label: 'Payée' },
    { value: 'overdue', label: 'En retard' },
    { value: 'cancelled', label: 'Annulée' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher une facture..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Tabs value={statusFilter} onValueChange={setStatusFilter}>
            <TabsList>
              {statuses.map((s) => (
                <TabsTrigger key={s.value} value={s.value} className="text-xs px-3">
                  {s.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
        <Button
          className="bg-emerald-600 hover:bg-emerald-700 text-white"
          onClick={() => {
            selectInvoice(null)
            navigate('invoice-form')
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          Nouvelle facture
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Aucune facture trouvée</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Numéro</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead className="hidden md:table-cell">Date</TableHead>
                    <TableHead className="hidden lg:table-cell">Échéance</TableHead>
                    <TableHead>Total TTC</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((inv) => (
                    <TableRow
                      key={inv.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => {
                        selectInvoice(inv.id)
                        navigate('invoice-detail')
                      }}
                    >
                      <TableCell className="font-medium">{inv.number}</TableCell>
                      <TableCell>{inv.client?.name || '-'}</TableCell>
                      <TableCell className="hidden md:table-cell">{inv.issueDate}</TableCell>
                      <TableCell className="hidden lg:table-cell">{inv.dueDate}</TableCell>
                      <TableCell>{fmt(inv.total)}</TableCell>
                      <TableCell>
                        <Badge className={`${statusColor(inv.status)} text-xs`}>
                          {statusLabel(inv.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation()
                              selectInvoice(inv.id)
                              navigate('invoice-detail')
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <DeleteConfirmDialog
                            onConfirm={() => handleDelete(inv.id)}
                            label="cette facture"
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ─── Invoice Form View ───────────────────────────────────────────────
function InvoiceFormView() {
  const clients = useAppStore(s => s.clients)
  const invoices = useAppStore(s => s.invoices)
  const selectedInvoiceId = useAppStore(s => s.selectedInvoiceId)
  const navigate = useAppStore(s => s.navigate)
  const [loading, setLoading] = useState(false)
  const [clientsLoading, setClientsLoading] = useState(true)
  const [items, setItems] = useState<InvoiceItem[]>([
    { description: '', quantity: 1, unitPrice: 0 },
  ])
  const [form, setForm] = useState({
    clientId: '',
    status: 'draft',
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    taxRate: 20,
    notes: '',
  })

  const isEditing = !!selectedInvoiceId
  const editingInvoice = selectedInvoiceId
    ? invoices.find((inv) => inv.id === selectedInvoiceId)
    : null

  // Load clients for dropdown
  useEffect(() => {
    const loadClients = async () => {
      setClientsLoading(true)
      try {
        const res = await apiFetch('/api/clients')
        if (res.ok) {
          const data = await res.json()
          useAppStore.getState().setClients(data.clients)
        }
      } catch {
        // silent
      } finally {
        setClientsLoading(false)
      }
    }
    loadClients()
  }, [])

  // Populate form if editing
  useEffect(() => {
    if (editingInvoice) {
      setForm({
        clientId: editingInvoice.clientId,
        status: editingInvoice.status,
        issueDate: editingInvoice.issueDate,
        dueDate: editingInvoice.dueDate,
        taxRate: editingInvoice.taxRate,
        notes: editingInvoice.notes || '',
      })
      try {
        const parsed = JSON.parse(editingInvoice.items)
        setItems(parsed.length > 0 ? parsed : [{ description: '', quantity: 1, unitPrice: 0 }])
      } catch {
        setItems([{ description: '', quantity: 1, unitPrice: 0 }])
      }
    }
  }, [editingInvoice])

  const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)))
  }

  const addItem = () => {
    setItems((prev) => [...prev, { description: '', quantity: 1, unitPrice: 0 }])
  }

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems((prev) => prev.filter((_, i) => i !== index))
    }
  }

  const subtotal = items.reduce((s, item) => s + item.quantity * item.unitPrice, 0)
  const taxAmount = subtotal * (form.taxRate / 100)
  const total = subtotal + taxAmount

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.clientId) {
      toast.error('Veuillez sélectionner un client')
      return
    }
    setLoading(true)
    try {
      const body = {
        ...form,
        items: JSON.stringify(items),
      }

      if (isEditing) {
        const res = await apiFetch(`/api/invoices/${selectedInvoiceId}`, {
          method: 'PUT',
          body: JSON.stringify(body),
        })
        if (res.ok) toast.success('Facture mise à jour')
        else {
          const d = await res.json()
          throw new Error(d.error)
        }
      } else {
        const res = await apiFetch('/api/invoices', {
          method: 'POST',
          body: JSON.stringify(body),
        })
        if (res.ok) toast.success('Facture créée')
        else {
          const d = await res.json()
          throw new Error(d.error)
        }
      }
      navigate('invoices')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>{isEditing ? 'Modifier la facture' : 'Nouvelle facture'}</CardTitle>
          <CardDescription>
            {isEditing ? 'Modifiez les détails de la facture' : 'Créez une nouvelle facture'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Top section */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Client *</Label>
                <Select value={form.clientId} onValueChange={(v) => setForm({ ...form, clientId: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner..." />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Statut</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Brouillon</SelectItem>
                    <SelectItem value="sent">Envoyée</SelectItem>
                    <SelectItem value="paid">Payée</SelectItem>
                    <SelectItem value="overdue">En retard</SelectItem>
                    <SelectItem value="cancelled">Annulée</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Date d&apos;émission</Label>
                <Input
                  type="date"
                  value={form.issueDate}
                  onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Date d&apos;échéance</Label>
                <Input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                />
              </div>
            </div>

            <Separator />

            {/* Line Items */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold">Lignes de facture</h3>
                <Button type="button" variant="outline" size="sm" onClick={addItem}>
                  <Plus className="h-3 w-3 mr-1" /> Ajouter une ligne
                </Button>
              </div>
              <div className="space-y-3">
                {items.map((item, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2 items-end">
                    <div className="col-span-12 sm:col-span-5">
                      {index === 0 && <Label className="text-xs text-muted-foreground mb-1 block">Description</Label>}
                      <Input
                        placeholder="Description..."
                        value={item.description}
                        onChange={(e) => updateItem(index, 'description', e.target.value)}
                      />
                    </div>
                    <div className="col-span-4 sm:col-span-2">
                      {index === 0 && <Label className="text-xs text-muted-foreground mb-1 block">Quantité</Label>}
                      <Input
                        type="number"
                        min="0"
                        step="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                      />
                    </div>
                    <div className="col-span-5 sm:col-span-2">
                      {index === 0 && <Label className="text-xs text-muted-foreground mb-1 block">Prix unit.</Label>}
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) => updateItem(index, 'unitPrice', Number(e.target.value))}
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-2 flex items-center justify-between gap-1">
                      {index === 0 && <Label className="text-xs text-muted-foreground mb-1 block">Total</Label>}
                      {!index && <span />}
                      <span className="text-sm font-medium whitespace-nowrap">
                        {fmt(item.quantity * item.unitPrice)}
                      </span>
                      {items.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => removeItem(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Totals */}
            <div className="max-w-xs ml-auto space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Sous-total HT</span>
                <span>{fmt(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-sm gap-2">
                <Label className="text-muted-foreground whitespace-nowrap">Taux TVA (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={form.taxRate}
                  onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) })}
                  className="w-20 text-right"
                />
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Montant TVA</span>
                <span>{fmt(taxAmount)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total TTC</span>
                <span className="text-emerald-600">{fmt(total)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="inv-notes">Notes</Label>
              <Textarea
                id="inv-notes"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Conditions de paiement, remarques..."
                rows={3}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                disabled={loading}
              >
                {loading ? 'Enregistrement...' : isEditing ? 'Mettre à jour' : 'Créer la facture'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('invoices')}
              >
                Annuler
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ─── Invoice Detail View ────────────────────────────────────────────
function InvoiceDetailView() {
  const selectedInvoiceId = useAppStore(s => s.selectedInvoiceId)
  const navigate = useAppStore(s => s.navigate)
  const selectInvoice = useAppStore(s => s.selectInvoice)
  const user = useAppStore(s => s.user)
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      if (!selectedInvoiceId) return
      setLoading(true)
      try {
        const res = await apiFetch(`/api/invoices/${selectedInvoiceId}`)
        if (res.ok) {
          const data = await res.json()
          setInvoice(data.invoice)
        }
      } catch {
        toast.error('Erreur de chargement')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [selectedInvoiceId])

  const handleSend = async () => {
    if (!invoice) return
    try {
      const res = await apiFetch(`/api/invoices/${invoice.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'sent' }),
      })
      if (res.ok) {
        toast.success('Facture envoyée')
        const data = await res.json()
        setInvoice(data.invoice)
      }
    } catch {
      toast.error("Erreur lors de l'envoi")
    }
  }

  const handleMarkPaid = async () => {
    if (!invoice) return
    try {
      const res = await apiFetch(`/api/invoices/${invoice.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'paid' }),
      })
      if (res.ok) {
        toast.success('Facture marquée comme payée')
        const data = await res.json()
        setInvoice(data.invoice)
      }
    } catch {
      toast.error('Erreur')
    }
  }

  const handleDuplicate = async () => {
    if (!invoice) return
    try {
      const now = new Date()
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const invData = {
        clientId: invoice.clientId,
        status: 'draft',
        issueDate: now.toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        items: invoice.items,
        taxRate: invoice.taxRate,
        notes: invoice.notes,
      }
      const res = await apiFetch('/api/invoices', {
        method: 'POST',
        body: JSON.stringify(invData),
      })
      if (res.ok) {
        toast.success('Facture dupliquée')
        navigate('invoices')
      }
    } catch {
      toast.error('Erreur de duplication')
    }
  }

  const handleDelete = async () => {
    if (!invoice) return
    try {
      const res = await apiFetch(`/api/invoices/${invoice.id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Facture supprimée')
        navigate('invoices')
      }
    } catch {
      toast.error('Erreur de suppression')
    }
  }

  const handleRemind = async () => {
    if (!invoice) return
    try {
      const res = await apiFetch(`/api/invoices/${invoice.id}/remind`, {
        method: 'POST',
      })
      if (res.ok) {
        toast.success('Relance envoyée')
        // Reload invoice
        const reloadRes = await apiFetch(`/api/invoices/${invoice.id}`)
        if (reloadRes.ok) {
          const data = await reloadRes.json()
          setInvoice(data.invoice)
        }
      }
    } catch {
      toast.error("Erreur lors de l'envoi de la relance")
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  if (!invoice) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Facture non trouvée</p>
      </div>
    )
  }

  let parsedItems: InvoiceItem[] = []
  try {
    parsedItems = JSON.parse(invoice.items)
  } catch {
    parsedItems = []
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          onClick={() => {
            selectInvoice(invoice.id)
            navigate('invoice-form')
          }}
        >
          <Edit className="h-4 w-4 mr-2" />
          Modifier
        </Button>
        {invoice.status === 'draft' && (
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleSend}>
            <Send className="h-4 w-4 mr-2" />
            Envoyer
          </Button>
        )}
        {(invoice.status === 'sent' || invoice.status === 'overdue') && (
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleMarkPaid}>
            <Check className="h-4 w-4 mr-2" />
            Marquer payée
          </Button>
        )}
        <Button variant="outline" onClick={handleDuplicate}>
          <Copy className="h-4 w-4 mr-2" />
          Dupliquer
        </Button>
        {(invoice.status === 'overdue' || invoice.status === 'sent') && (
          <Button variant="outline" className="text-amber-600" onClick={handleRemind}>
            <Bell className="h-4 w-4 mr-2" />
            Envoyer relance
          </Button>
        )}
        <Button
          variant="outline"
          onClick={() => window.open(`/api/invoices/${invoice.id}/pdf`, '_blank')}
        >
          <Download className="h-4 w-4 mr-2" />
          Telecharger PDF
        </Button>
        <DeleteConfirmDialog onConfirm={handleDelete} label="cette facture" />
        <Button variant="ghost" onClick={() => navigate('invoices')}>
          Retour
        </Button>
      </div>

      {/* Overdue Warning */}
      {invoice.status === 'overdue' && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg dark:bg-red-900/20 dark:border-red-800">
          <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0" />
          <div>
            <p className="font-medium text-red-700 dark:text-red-400">Facture en retard de paiement</p>
            <p className="text-sm text-red-600/80 dark:text-red-400/80">
              La date d&apos;échéance était le {invoice.dueDate}
            </p>
          </div>
        </div>
      )}

      {/* Invoice Preview */}
      <Card className="max-w-4xl mx-auto">
        <CardContent className="p-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between mb-8 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="h-10 w-10 rounded-lg bg-emerald-600 flex items-center justify-center">
                  <FileText className="h-6 w-6 text-white" />
                </div>
                <span className="text-xl font-bold text-emerald-700">FacturaFlow</span>
              </div>
              <div className="text-sm text-muted-foreground space-y-1">
                {user?.company && <p className="font-medium">{user.company}</p>}
                <p>{user?.name}</p>
                {user?.address && <p>{user.address}</p>}
                {(user?.zipCode || user?.city) && (
                  <p>{user.zipCode} {user.city}</p>
                )}
                {user?.siret && <p>SIRET : {user.siret}</p>}
              </div>
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-bold mb-2">FACTURE</h2>
              <div className="text-sm text-muted-foreground space-y-1">
                <div className="flex items-center justify-end gap-2">
                  <Hash className="h-3 w-3" />
                  <span className="font-medium">{invoice.number}</span>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <Calendar className="h-3 w-3" />
                  <span>Émise le {invoice.issueDate}</span>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <Clock className="h-3 w-3" />
                  <span>Échéance : {invoice.dueDate}</span>
                </div>
              </div>
              <div className="mt-3">
                <Badge className={`${statusColor(invoice.status)} text-xs`}>
                  {statusLabel(invoice.status)}
                </Badge>
              </div>
            </div>
          </div>

          {/* Client Info */}
          <div className="mb-8 p-4 bg-muted/50 rounded-lg">
            <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Facturé à</p>
            <div className="text-sm space-y-1">
              <p className="font-medium">{invoice.client?.name}</p>
              {invoice.client?.email && (
                <div className="flex items-center gap-1">
                  <Mail className="h-3 w-3 text-muted-foreground" />
                  {invoice.client.email}
                </div>
              )}
              {invoice.client?.address && (
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-muted-foreground" />
                  {invoice.client.address}, {invoice.client.zipCode} {invoice.client.city}
                </div>
              )}
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto mb-8">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Quantité</TableHead>
                  <TableHead className="text-right">Prix unitaire</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {parsedItems.map((item, i) => (
                  <TableRow key={i}>
                    <TableCell>{item.description || '-'}</TableCell>
                    <TableCell className="text-right">{item.quantity}</TableCell>
                    <TableCell className="text-right">{fmt(item.unitPrice)}</TableCell>
                    <TableCell className="text-right font-medium">
                      {fmt(item.quantity * item.unitPrice)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Totals */}
          <div className="max-w-xs ml-auto space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Sous-total HT</span>
              <span>{fmt(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                TVA ({invoice.taxRate}%)
              </span>
              <span>{fmt(invoice.taxAmount)}</span>
            </div>
            <Separator />
            <div className="flex justify-between font-bold text-lg">
              <span>Total TTC</span>
              <span className="text-emerald-600">{fmt(invoice.total)}</span>
            </div>
          </div>

          {/* Notes */}
          {invoice.notes && (
            <div className="mt-8 pt-6 border-t">
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Notes</p>
              <p className="text-sm text-muted-foreground">{invoice.notes}</p>
            </div>
          )}

          {/* Reminders History */}
          {invoice.reminders && invoice.reminders.length > 0 && (
            <div className="mt-6 pt-6 border-t">
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-3">
                Historique des relances
              </p>
              <div className="space-y-2">
                {invoice.reminders.map((r) => (
                  <div key={r.id} className="flex items-center gap-3 text-sm">
                    <Badge className={`${reminderColor(r.type)} text-xs`}>
                      {reminderLabel(r.type)}
                    </Badge>
                    <span className="text-muted-foreground">
                      {new Date(r.sentAt).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ─── Reminders View ──────────────────────────────────────────────────
function RemindersView() {
  const navigate = useAppStore(s => s.navigate)
  const selectInvoice = useAppStore(s => s.selectInvoice)
  const [reminders, setReminders] = useState<
    { id: string; invoiceId: string; type: string; message: string | null; sentAt: string; status: string; invoice: Invoice }[]
  >([])
  const [loading, setLoading] = useState(true)
  const [typeFilter, setTypeFilter] = useState('all')

  useEffect(() => {
    const loadReminders = async () => {
      setLoading(true)
      try {
        const res = await apiFetch('/api/invoices')
        if (res.ok) {
          const data = await res.json()
          const allReminders: typeof reminders = []
          for (const inv of data.invoices) {
            if (inv.reminders && inv.reminders.length > 0) {
              for (const r of inv.reminders) {
                allReminders.push({ ...r, invoice: inv })
              }
            }
          }
          // Sort by sentAt desc
          allReminders.sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime())
          setReminders(allReminders)
        }
      } catch {
        toast.error('Erreur de chargement des relances')
      } finally {
        setLoading(false)
      }
    }
    loadReminders()
  }, [])

  const filtered = typeFilter === 'all' ? reminders : reminders.filter((r) => r.type === typeFilter)

  const handleSendReminder = async (invoiceId: string) => {
    try {
      const res = await apiFetch(`/api/invoices/${invoiceId}/remind`, { method: 'POST' })
      if (res.ok) {
        toast.success('Relance envoyée')
        // Reload
        const invRes = await apiFetch('/api/invoices')
        if (invRes.ok) {
          const data = await invRes.json()
          const allReminders: typeof reminders = []
          for (const inv of data.invoices) {
            if (inv.reminders && inv.reminders.length > 0) {
              for (const r of inv.reminders) {
                allReminders.push({ ...r, invoice: inv })
              }
            }
          }
          allReminders.sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime())
          setReminders(allReminders)
        }
      }
    } catch {
      toast.error("Erreur lors de l'envoi")
    }
  }

  // Overdue invoices without reminders
  const [overdueInvoices, setOverdueInvoices] = useState<Invoice[]>([])
  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiFetch('/api/invoices?status=overdue')
        if (res.ok) {
          const data = await res.json()
          setOverdueInvoices(data.invoices)
        }
      } catch {
        // silent
      }
    }
    load()
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Overdue Invoices needing action */}
      {overdueInvoices.length > 0 && (
        <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-900/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-700">
              <AlertTriangle className="h-5 w-5" />
              Factures en retard nécessitant une relance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {overdueInvoices.map((inv) => (
              <div
                key={inv.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 bg-white dark:bg-card rounded-lg border"
              >
                <div>
                  <p className="font-medium">{inv.number}</p>
                  <p className="text-sm text-muted-foreground">
                    {inv.client?.name} — {fmt(inv.total)}
                  </p>
                </div>
                <Button
                  size="sm"
                  className="bg-amber-500 hover:bg-amber-600 text-white"
                  onClick={() => handleSendReminder(inv.id)}
                >
                  <Send className="h-3 w-3 mr-1" />
                  Envoyer relance
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Reminders List */}
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold">Historique des relances</h2>
        <Tabs value={typeFilter} onValueChange={setTypeFilter}>
          <TabsList>
            <TabsTrigger value="all" className="text-xs px-3">
              Toutes
            </TabsTrigger>
            <TabsTrigger value="gentle" className="text-xs px-3">
              Douces
            </TabsTrigger>
            <TabsTrigger value="urgent" className="text-xs px-3">
              Urgentes
            </TabsTrigger>
            <TabsTrigger value="final" className="text-xs px-3">
              Finales
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12">
              <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Aucune relance envoyée</p>
            </div>
          ) : (
            <div className="divide-y">
              {filtered.map((r) => (
                <div
                  key={r.id}
                  className="p-4 hover:bg-muted/30 transition-colors cursor-pointer"
                  onClick={() => {
                    selectInvoice(r.invoiceId)
                    navigate('invoice-detail')
                  }}
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge className={`${reminderColor(r.type)} text-xs`}>
                          {reminderLabel(r.type)}
                        </Badge>
                        <span className="font-medium">{r.invoice.number}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Client : {r.invoice.client?.name} — {fmt(r.invoice.total)}
                      </p>
                      {r.message && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{r.message}</p>
                      )}
                    </div>
                    <div className="text-right text-sm text-muted-foreground">
                      {new Date(r.sentAt).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ─── Settings View ───────────────────────────────────────────────────
function SettingsView() {
  const setUser = useAppStore(s => s.setUser)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    siret: '',
    address: '',
    city: '',
    zipCode: '',
    country: 'France',
    phone: '',
  })

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await apiFetch('/api/settings')
        if (res.ok) {
          const data = await res.json()
          const u = data.user
          setForm({
            name: u.name || '',
            email: u.email || '',
            company: u.company || '',
            siret: u.siret || '',
            address: u.address || '',
            city: u.city || '',
            zipCode: u.zipCode || '',
            country: u.country || 'France',
            phone: u.phone || '',
          })
        }
      } catch {
        toast.error('Erreur de chargement')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.email) {
      toast.error('Nom et email sont requis')
      return
    }
    setSaving(true)
    try {
      const res = await apiFetch('/api/settings', {
        method: 'PUT',
        body: JSON.stringify(form),
      })
      if (res.ok) {
        const data = await res.json()
        useAppStore.getState().setUser(data.user)
        toast.success('Paramètres mis à jour')
      } else {
        const d = await res.json()
        throw new Error(d.error)
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Erreur')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-80 w-full" />
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Paramètres de l&apos;entreprise</CardTitle>
          <CardDescription>
            Gérez les informations de votre entreprise et votre profil
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="set-name">Nom *</Label>
                <Input
                  id="set-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="set-email">Email *</Label>
                <Input
                  id="set-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="set-company">Entreprise</Label>
                <Input
                  id="set-company"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  placeholder="Ma Société SARL"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="set-siret">SIRET</Label>
                <Input
                  id="set-siret"
                  value={form.siret}
                  onChange={(e) => setForm({ ...form, siret: e.target.value })}
                  placeholder="123 456 789 00012"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="set-phone">Téléphone</Label>
                <Input
                  id="set-phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+33 6 12 34 56 78"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="set-city">Ville</Label>
                <Input
                  id="set-city"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Paris"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="set-address">Adresse</Label>
              <Input
                id="set-address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="123 Rue de la Paix"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="set-zip">Code postal</Label>
                <Input
                  id="set-zip"
                  value={form.zipCode}
                  onChange={(e) => setForm({ ...form, zipCode: e.target.value })}
                  placeholder="75001"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="set-country">Pays</Label>
                <Input
                  id="set-country"
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  placeholder="France"
                />
              </div>
            </div>
            <div className="pt-4">
              <Button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                disabled={saving}
              >
                {saving ? 'Enregistrement...' : 'Sauvegarder'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ─── Delete Confirmation Dialog ──────────────────────────────────────
function DeleteConfirmDialog({ onConfirm, label }: { onConfirm: () => void; label: string }) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
          <Trash2 className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirmer la suppression</DialogTitle>
          <DialogDescription>
            Êtes-vous sûr de vouloir supprimer {label} ? Cette action est irréversible.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Annuler
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              onConfirm()
              setOpen(false)
            }}
          >
            Supprimer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
