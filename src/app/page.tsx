'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import {
  LayoutDashboard, Users, FileText, Bell, Settings, LogOut, Plus, Search,
  Trash2, Edit, Send, Copy, Eye, Check, AlertTriangle, ChevronRight, Menu,
  X, TrendingUp, Euro, Clock, UserCheck, ArrowRight, CheckCircle2, Zap,
  BarChart3, Mail, Phone, MapPin, Building2, Hash, Calendar, Download,
  Package, ClipboardList, Receipt, Repeat, UsersRound, Palette, Webhook,
  CreditCard, Globe, Shield, Crown, Star, Sparkles, Rocket, Gift, ChevronDown,
  DollarSign, Target, PieChart, Activity, BadgePercent, TrendingDown, Heart,
  Gem, Lock, Unlock, UserCog, Database, Server, Cpu, MonitorSmartphone, Play,
} from 'lucide-react'
import {
  Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart as RPieChart, Pie, Cell,
} from 'recharts'
import {
  useAppStore, apiFetch, type InvoiceItem, type Client, type Invoice,
  type Product, type AdminUser, type AdminStats,
} from '@/lib/store'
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
const fmt = (n: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n)

const statusLabel: Record<string, string> = {
  draft: 'Brouillon', sent: 'Envoyée', paid: 'Payée', overdue: 'En retard', cancelled: 'Annulée',
}
const statusColor: Record<string, string> = {
  draft: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  sent: 'bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-300',
  paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300',
  overdue: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
  cancelled: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
}

const planColors: Record<string, string> = {
  free: 'from-slate-400 to-slate-500',
  pro: 'from-violet-500 to-purple-600',
  premium: 'from-amber-400 to-orange-500',
}
const planBadge: Record<string, { bg: string; text: string; icon: typeof Star }> = {
  free: { bg: 'bg-slate-100 text-slate-700', text: 'Gratuit', icon: Gift },
  pro: { bg: 'bg-violet-100 text-violet-700', text: 'Pro', icon: Star },
  premium: { bg: 'bg-amber-100 text-amber-700', text: 'Premium', icon: Crown },
}

const stagger = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } }
const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }

const PIE_COLORS = ['#059669', '#7c3aed', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899']

// ─── Animated Background Dots ─────────────────────────────────────
function AnimatedDots() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: 4 + (i % 5) * 3,
            height: 4 + (i % 5) * 3,
            background: `rgba(16, 185, 129, ${0.05 + (i % 4) * 0.03})`,
            left: `${(i * 17) % 100}%`,
            top: `${(i * 23) % 100}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.3, 0.7, 0.3],
          }}
          transition={{
            duration: 4 + (i % 3),
            repeat: Infinity,
            delay: i * 0.2,
          }}
        />
      ))}
    </div>
  )
}

// ─── Page ───────────────────────────────────────────────────────────
export default function Page() {
  const currentView = useAppStore(s => s.currentView)
  const user = useAppStore(s => s.user)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    requestAnimationFrame(() => { setMounted(true) })
    if (useAppStore.getState().user) useAppStore.getState().navigate('dashboard')
  }, [])

  if (!mounted) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-gray-950 dark:via-gray-900 dark:to-emerald-950">
      <motion.div animate={{ scale: [0.8, 1.1, 1] }} transition={{ duration: 0.8 }} className="flex flex-col items-center gap-4">
        <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/30">
          <FileText className="h-8 w-8 text-white" />
        </div>
        <Skeleton className="h-6 w-32 rounded-full" />
      </motion.div>
    </div>
  )

  return (
    <AnimatePresence mode="wait">
      {currentView === 'landing' && <LandingPage key="landing" />}
      {currentView === 'login' && <LoginPage key="login" />}
      {currentView === 'register' && <RegisterPage key="register" />}
      {!['landing', 'login', 'register'].includes(currentView) && user && <MainLayout key="main" />}
    </AnimatePresence>
  )
}

// ─── Landing Page ────────────────────────────────────────────────────
function LandingPage() {
  const navigate = useAppStore((s) => s.navigate)

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-gray-950 dark:via-gray-900 dark:to-emerald-950 overflow-hidden">
      <AnimatedDots />

      {/* Navbar */}
      <motion.nav initial={{ y: -100 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 100 }} className="fixed top-0 left-0 right-0 z-50 border-b bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <motion.div whileHover={{ rotate: 10, scale: 1.1 }} className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <FileText className="h-5 w-5 text-white" />
            </motion.div>
            <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-600 bg-clip-text text-transparent bg-[length:200%] animate-[gradient_3s_ease_infinite]">FacturaFlow</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" className="hover:bg-emerald-50" onClick={() => navigate('login')}>Se connecter</Button>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Button className="bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/25" onClick={() => navigate('register')}>
                <Sparkles className="h-4 w-4 mr-2" />S&apos;inscrire
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, type: 'spring' }}>
            <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 2, repeat: Infinity }}>
              <Badge className="mb-6 bg-gradient-to-r from-violet-100 to-purple-100 text-violet-700 hover:from-violet-100 hover:to-purple-100 border-violet-200 shadow-sm">
                <Rocket className="h-3 w-3 mr-1" /> Nouveau — Mode Admin &amp; Abonnements
              </Badge>
            </motion.div>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
              Gérez vos factures{' '}
              <span className="bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 bg-clip-text text-transparent">simplement</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              FacturaFlow simplifie la facturation et la gestion de vos clients. Créez, envoyez et suivez vos factures en quelques clics.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                <Button size="lg" className="bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 text-white h-14 px-10 text-base shadow-xl shadow-emerald-500/30 rounded-2xl" onClick={() => navigate('register')}>
                  Commencer gratuitement <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </motion.div>
              <Button variant="outline" size="lg" className="h-14 px-10 text-base rounded-2xl border-2 hover:bg-emerald-50">
                <Play className="h-4 w-4 mr-2 text-emerald-500" /> Voir la démo
              </Button>
            </div>
          </motion.div>

          {/* Floating Stats */}
          <div className="flex justify-center gap-8 mt-16">
            {[
              { num: '10K+', label: 'Utilisateurs', color: 'from-emerald-400 to-teal-400' },
              { num: '500K+', label: 'Factures', color: 'from-violet-400 to-purple-400' },
              { num: '99.9%', label: 'Uptime', color: 'from-amber-400 to-orange-400' },
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 + i * 0.15, type: 'spring' }} className="text-center">
                <div className={`text-2xl sm:text-3xl font-bold bg-gradient-to-r ${s.color} bg-clip-text text-transparent`}>{s.num}</div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Tout ce dont vous avez besoin</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Un outil complet pour gérer votre activité de A à Z</p>
          </motion.div>
          <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Users, title: 'Gestion des clients', desc: 'Gérez votre portefeuille clients avec toutes les informations nécessaires.', color: 'from-emerald-400 to-teal-500', bg: 'bg-emerald-50' },
              { icon: FileText, title: 'Facturation facile', desc: 'Créez des factures professionnelles en quelques secondes avec calcul automatique.', color: 'from-violet-400 to-purple-500', bg: 'bg-violet-50' },
              { icon: BarChart3, title: 'Dashboard vivant', desc: 'Visualisez votre chiffre d\'affaires et le suivi de vos factures en temps réel.', color: 'from-amber-400 to-orange-500', bg: 'bg-amber-50' },
              { icon: Bell, title: 'Relances automatiques', desc: 'Envoyez des relances douces, urgentes ou finales à vos clients en retard.', color: 'from-rose-400 to-pink-500', bg: 'bg-rose-50' },
              { icon: CreditCard, title: 'Abonnements', desc: 'Plans Gratuit, Pro et Premium avec paiement sécurisé en un clic.', color: 'from-cyan-400 to-blue-500', bg: 'bg-cyan-50' },
              { icon: Shield, title: 'Mode Admin', desc: 'Gérez vos utilisateurs, surveillez la plateforme avec un panel admin complet.', color: 'from-indigo-400 to-blue-500', bg: 'bg-indigo-50' },
              { icon: Repeat, title: 'Factures récurrentes', desc: 'Automatisez vos factures mensuelles, trimestrielles ou annuelles.', color: 'from-fuchsia-400 to-pink-500', bg: 'bg-fuchsia-50' },
              { icon: Globe, title: 'Multi-devises', desc: 'Facturez en EUR, USD, GBP et bien d\'autres devises internationales.', color: 'from-teal-400 to-green-500', bg: 'bg-teal-50' },
            ].map((f, i) => (
              <motion.div key={i} variants={fadeUp}>
                <motion.div whileHover={{ y: -8, transition: { type: 'spring', stiffness: 300 } }} className="h-full">
                  <Card className="h-full border-0 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group">
                    <CardHeader>
                      <motion.div whileHover={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 0.5 }} className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-3 shadow-lg group-hover:scale-110 transition-transform`}>
                        <f.icon className="h-7 w-7 text-white" />
                      </motion.div>
                      <CardTitle className="text-lg">{f.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-transparent via-emerald-50/50 to-transparent">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Tarifs simples et transparents</h2>
            <p className="text-muted-foreground text-lg">Choisissez le plan qui correspond à vos besoins</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { name: 'Gratuit', price: '0€', period: '/mois', features: ['5 clients', '10 factures/mois', 'Dashboard basique', 'Support par email'], cta: 'Commencer', gradient: 'from-slate-400 to-slate-500', border: '' },
              { name: 'Pro', price: '19€', period: '/mois', features: ['Clients illimités', 'Factures illimitées', 'Dashboard avancé', 'Relances automatiques', 'Export PDF', 'Support prioritaire'], cta: 'Essai gratuit 14j', gradient: 'from-violet-500 to-purple-600', border: 'border-violet-400 shadow-xl shadow-violet-500/15' },
              { name: 'Premium', price: '49€', period: '/mois', features: ['Tout dans Pro', 'Multi-utilisateurs', 'Intégrations comptables', 'API personnalisée', 'Branding personnalisé', 'Manager dédié'], cta: 'Contacter les ventes', gradient: 'from-amber-400 to-orange-500', border: '' },
            ].map((plan, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.2 }} whileHover={{ y: -6 }}>
                <Card className={`relative h-full ${plan.border} overflow-hidden`}>
                  <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${plan.gradient}`} />
                  <CardHeader className="pt-8">
                    <CardTitle className="text-xl">{plan.name}</CardTitle>
                    <div className="mt-4">
                      <span className="text-4xl font-extrabold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">{plan.price}</span>
                      <span className="text-muted-foreground">{plan.period}</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {plan.features.map((f, j) => (
                        <motion.li key={j} initial={{ x: -10, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 + j * 0.08 }} className="flex items-center gap-2 text-sm">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />{f}
                        </motion.li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    <Button className={`w-full bg-gradient-to-r ${plan.gradient} text-white shadow-lg hover:shadow-xl transition-shadow rounded-xl`} onClick={() => navigate('register')}>{plan.cta}</Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 via-teal-500 to-cyan-500" />
        <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 6, repeat: Infinity }} className="absolute -top-32 -right-32 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <motion.div animate={{ scale: [1.1, 1, 1.1] }} transition={{ duration: 5, repeat: Infinity }} className="absolute -bottom-32 -left-32 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="relative max-w-3xl mx-auto text-center text-white">
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-3xl sm:text-4xl font-bold mb-4">Prêt à simplifier votre facturation ?</motion.h2>
          <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="text-emerald-100 text-lg mb-8">Rejoignez des milliers d&apos;entreprises qui font confiance à FacturaFlow</motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button size="lg" className="bg-white text-emerald-700 hover:bg-emerald-50 h-14 px-10 text-base rounded-2xl shadow-2xl">
              Créer un compte gratuit <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-400 flex items-center justify-center">
              <FileText className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">FacturaFlow</span>
          </div>
          <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} FacturaFlow. Tous droits réservés.</p>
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
      const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setUser(data.user, data.token)
      toast.success('Connexion réussie !')
      navigate('dashboard')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Erreur de connexion')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-gray-950 dark:via-gray-900 dark:to-emerald-950 px-4 relative overflow-hidden">
      <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 8, repeat: Infinity }} className="absolute top-20 right-20 w-72 h-72 bg-emerald-400/10 rounded-full blur-3xl" />
      <motion.div animate={{ scale: [1.1, 1, 1.1] }} transition={{ duration: 7, repeat: Infinity }} className="absolute bottom-20 left-20 w-72 h-72 bg-teal-400/10 rounded-full blur-3xl" />
      <motion.div initial={{ opacity: 0, scale: 0.9, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 200 }} className="w-full max-w-md relative">
        <Card className="shadow-2xl border-0 overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400" />
          <CardHeader className="text-center">
            <motion.div whileHover={{ rotate: [0, 10, -10, 0] }} className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-400 flex items-center justify-center shadow-xl shadow-emerald-500/30">
              <FileText className="h-8 w-8 text-white" />
            </motion.div>
            <CardTitle className="text-2xl font-bold">Connexion</CardTitle>
            <CardDescription>Connectez-vous à votre compte FacturaFlow</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="vous@exemple.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="focus:ring-emerald-500" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>
                <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button type="submit" className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/25 rounded-xl h-11" disabled={loading}>
                  {loading ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full" /> : 'Se connecter'}
                </Button>
              </motion.div>
            </form>
          </CardContent>
          <CardFooter className="justify-center">
            <p className="text-sm text-muted-foreground">Pas de compte ? <span role="button" tabIndex={0} onClick={() => navigate('register')} onKeyDown={(e) => { if (e.key === 'Enter') navigate('register') }} className="text-emerald-600 hover:underline font-medium cursor-pointer">S&apos;inscrire</span></p>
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
  const [plan, setPlan] = useState('free')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, password, plan }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setUser(data.user, data.token)
      toast.success('Compte créé avec succès !')
      navigate('dashboard')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Erreur d'inscription")
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-gray-950 dark:via-gray-900 dark:to-emerald-950 px-4 py-8 relative overflow-hidden">
      <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 9, repeat: Infinity }} className="absolute top-10 left-10 w-64 h-64 bg-violet-400/10 rounded-full blur-3xl" />
      <motion.div animate={{ scale: [1.1, 0.9, 1.1] }} transition={{ duration: 8, repeat: Infinity }} className="absolute bottom-10 right-10 w-64 h-64 bg-amber-400/10 rounded-full blur-3xl" />
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 200 }} className="w-full max-w-md relative">
        <Card className="shadow-2xl border-0 overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-violet-400 via-emerald-400 to-amber-400" />
          <CardHeader className="text-center">
            <motion.div whileHover={{ rotate: [0, 10, -10, 0] }} className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-xl shadow-violet-500/30">
              <Sparkles className="h-8 w-8 text-white" />
            </motion.div>
            <CardTitle className="text-2xl font-bold">Créer un compte</CardTitle>
            <CardDescription>Choisissez votre plan et commencez</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Nom complet</Label>
                <Input placeholder="Jean Dupont" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" placeholder="vous@exemple.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Mot de passe</Label>
                <Input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
              </div>
              <div className="space-y-2">
                <Label>Plan</Label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { v: 'free', label: 'Gratuit', price: '0€', color: 'border-slate-300 hover:border-slate-400 bg-slate-50' },
                    { v: 'pro', label: 'Pro', price: '19€/m', color: 'border-violet-300 hover:border-violet-400 bg-violet-50' },
                    { v: 'premium', label: 'Premium', price: '49€/m', color: 'border-amber-300 hover:border-amber-400 bg-amber-50' },
                  ].map((p) => (
                    <motion.button key={p.v} type="button" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => setPlan(p.v)} className={`p-3 rounded-xl border-2 text-center transition-all ${p.color} ${plan === p.v ? 'ring-2 ring-offset-2 ring-emerald-500 scale-105' : ''}`}>
                      <div className="font-semibold text-sm">{p.label}</div>
                      <div className="text-xs text-muted-foreground">{p.price}</div>
                    </motion.button>
                  ))}
                </div>
              </div>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button type="submit" className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/25 rounded-xl h-11" disabled={loading}>
                  {loading ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full" /> : 'Créer mon compte'}
                </Button>
              </motion.div>
            </form>
          </CardContent>
          <CardFooter className="justify-center">
            <p className="text-sm text-muted-foreground">Déjà un compte ? <span role="button" tabIndex={0} onClick={() => navigate('login')} onKeyDown={(e) => { if (e.key === 'Enter') navigate('login') }} className="text-emerald-600 hover:underline font-medium cursor-pointer">Se connecter</span></p>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  )
}

// ─── Sidebar ────────────────────────────────────────────────────────
const navItemsDef = [
  { view: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard, gradient: 'from-emerald-400 to-teal-400' },
  { view: 'clients' as const, label: 'Clients', icon: Users, gradient: 'from-blue-400 to-indigo-400' },
  { view: 'products' as const, label: 'Produits', icon: Package, gradient: 'from-violet-400 to-purple-400' },
  { view: 'invoices' as const, label: 'Factures', icon: FileText, gradient: 'from-amber-400 to-orange-400' },
  { view: 'quotes' as const, label: 'Devis', icon: ClipboardList, gradient: 'from-cyan-400 to-blue-400' },
  { view: 'expenses' as const, label: 'Dépenses', icon: Receipt, gradient: 'from-rose-400 to-pink-400' },
  { view: 'recurring' as const, label: 'Récurrentes', icon: Repeat, gradient: 'from-fuchsia-400 to-pink-400' },
  { view: 'reminders' as const, label: 'Relances', icon: Bell, gradient: 'from-red-400 to-rose-400' },
  { view: 'companies' as const, label: 'Entreprises', icon: Building2, gradient: 'from-teal-400 to-green-400' },
  { view: 'collaborators' as const, label: 'Équipe', icon: UsersRound, gradient: 'from-indigo-400 to-blue-400' },
  { view: 'templates' as const, label: 'Templates', icon: Palette, gradient: 'from-pink-400 to-rose-400' },
  { view: 'webhooks' as const, label: 'Webhooks', icon: Webhook, gradient: 'from-gray-400 to-slate-500' },
]

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const currentView = useAppStore(s => s.currentView)
  const navigate = useAppStore(s => s.navigate)
  const logout = useAppStore(s => s.logout)
  const user = useAppStore(s => s.user)

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-slate-50 to-white dark:from-gray-900 dark:to-gray-950">
      <div className="p-5">
        <div className="flex items-center gap-2.5">
          <motion.div whileHover={{ rotate: 10 }} className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/25">
            <FileText className="h-5 w-5 text-white" />
          </motion.div>
          <span className="text-lg font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">FacturaFlow</span>
        </div>
        {/* Plan Badge */}
        {user && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="mt-3">
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r ${planColors[user.plan || 'free']} text-white shadow-sm`}>
            {user.plan === 'premium' ? <Crown className="h-3 w-3" /> : user.plan === 'pro' ? <Star className="h-3 w-3" /> : <Gift className="h-3 w-3" />}
            {(planBadge[user.plan || 'free'] || planBadge.free).text}
          </div>
        </motion.div>}
      </div>
      <Separator className="bg-gradient-to-r from-transparent via-emerald-200 dark:via-emerald-800 to-transparent" />
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto max-h-[calc(100vh-250px)]">
        {navItemsDef.map((item, i) => (
          <motion.button
            key={item.view}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: i * 0.03 }}
            onClick={() => { navigate(item.view); onClose?.() }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
              currentView === item.view
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/25'
                : 'text-muted-foreground hover:bg-gradient-to-r hover:from-emerald-50 hover:to-teal-50 hover:text-emerald-700 dark:hover:from-emerald-950 dark:hover:to-teal-950 dark:hover:text-emerald-300'
            }`}
          >
            <item.icon className="h-4.5 w-4.5" />
            {item.label}
            {currentView === item.view && <motion.div layoutId="activeIndicator" className="ml-auto h-2 w-2 rounded-full bg-white" />}
          </motion.button>
        ))}
        {user?.role === 'admin' && (
          <>
            <Separator className="my-2 bg-gradient-to-r from-transparent via-red-200 to-transparent" />
            <motion.button initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }} onClick={() => { navigate('admin'); onClose?.() }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${currentView === 'admin' || currentView === 'admin-users' ? 'bg-gradient-to-r from-red-500 to-rose-500 text-white shadow-lg shadow-red-500/25' : 'text-red-500 hover:bg-red-50 dark:hover:bg-red-950'}`}>
              <Shield className="h-4.5 w-4.5" />Admin
            </motion.button>
          </>
        )}
      </nav>
      <Separator />
      <div className="p-3 space-y-1">
        <button onClick={() => { navigate('subscription'); onClose?.() }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-amber-600 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950 transition-colors">
          <CreditCard className="h-4.5 w-4.5" />Abonnement
        </button>
        <button onClick={() => { navigate('settings'); onClose?.() }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:bg-muted transition-colors">
          <Settings className="h-4.5 w-4.5" />Paramètres
        </button>
        <button onClick={() => { logout(); onClose?.() }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950 transition-colors">
          <LogOut className="h-4.5 w-4.5" />Déconnexion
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
    <div className="min-h-screen flex bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 dark:from-gray-950 dark:via-gray-900 dark:to-emerald-950/20">
      <aside className="hidden md:flex w-64 border-r border-slate-200/80 dark:border-gray-800 bg-white dark:bg-gray-900 flex-col fixed top-0 left-0 bottom-0 z-30 shadow-sm">
        <SidebarContent />
      </aside>
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="p-0 w-64"><SidebarContent onClose={closeSidebar} /></SheetContent>
      </Sheet>
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        <header className="h-16 border-b border-slate-200/80 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl flex items-center justify-between px-4 md:px-6 sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSidebarOpen(true)}>
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-lg font-bold">{navItemsDef.find((n) => n.view === currentView)?.label || currentView === 'subscription' ? 'Abonnement' : currentView === 'settings' ? 'Paramètres' : currentView === 'admin' ? 'Admin' : currentView === 'admin-users' ? 'Gestion utilisateurs' : 'Dashboard'}</h1>
          </div>
          <div className="flex items-center gap-3">
            <motion.div whileHover={{ scale: 1.05 }} className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r ${planColors[user?.plan || 'free']} text-white shadow-sm`}>
              {(planBadge[user?.plan || 'free'] || planBadge.free).text}
            </motion.div>
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold">{user?.name}</p>
              {user?.company && <p className="text-xs text-muted-foreground">{user.company}</p>}
            </div>
            <motion.div whileHover={{ scale: 1.1 }} className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <span className="text-sm font-bold text-white">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
            </motion.div>
          </div>
        </header>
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
            {currentView === 'product-form' && <RedirectView targetView="products" key="pf" />}
            {currentView === 'recurring' && <RecurringView key="rec" />}
            {currentView === 'recurring-form' && <RecurringFormView key="rf" />}
            {currentView === 'reminders' && <RemindersView key="rem" />}
            {currentView === 'companies' && <CompaniesView key="comp" />}
            {currentView === 'company-form' && <CompanyFormView key="cf2" />}
            {currentView === 'collaborators' && <CollaboratorsView key="coll" />}
            {currentView === 'templates' && <TemplatesView key="tpl" />}
            {currentView === 'webhooks' && <WebhooksView key="wh" />}
            {currentView === 'settings' && <SettingsView key="set" />}
            {currentView === 'subscription' && <SubscriptionView key="sub" />}
            {currentView === 'admin' && <AdminView key="adm" />}
            {currentView === 'admin-users' && <AdminUsersView key="au" />}
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

// ─── Animated Counter ─────────────────────────────────────────────
function AnimatedNumber({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    let start = 0
    const duration = 1200
    const step = value / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= value) { setDisplay(value); clearInterval(timer) }
      else setDisplay(Math.round(start))
    }, 16)
    return () => clearInterval(timer)
  }, [value])
  return <span>{prefix}{display.toLocaleString('fr-FR')}{suffix}</span>
}

// ─── KPI Card ──────────────────────────────────────────────────────
function KpiCard({ label, value, icon: Icon, color }: { label: string; value: string; icon: typeof Euro; color: string }) {
  return (
    <motion.div whileHover={{ y: -4, scale: 1.01 }} transition={{ type: 'spring', stiffness: 300 }}>
      <Card className="overflow-hidden border-0 shadow-md hover:shadow-lg transition-shadow">
        <div className={`h-1 bg-gradient-to-r ${color}`} />
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground font-medium">{label}</p>
              <div className="text-2xl font-bold mt-1">{value}</div>
            </div>
            <div className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center shadow-lg`}>
              <Icon className="h-6 w-6 text-white" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ─── Dashboard View ───────────────────────────────────────────────────
function DashboardView() {
  const stats = useAppStore(s => s.stats)
  const navigate = useAppStore(s => s.navigate)
  const selectInvoice = useAppStore(s => s.selectInvoice)
  const selectClient = useAppStore(s => s.selectClient)
  const selectQuote = useAppStore(s => s.selectQuote)
  const [statsLoading, setStatsLoading] = useState(true)

  const loadStats = useCallback(async () => {
    setStatsLoading(true)
    try {
      const res = await apiFetch('/api/stats')
      if (res.ok) { const data = await res.json(); useAppStore.getState().setStats(data) }
    } catch { toast.error('Erreur de chargement des statistiques') }
    finally { setStatsLoading(false) }
  }, [])
  useEffect(() => { loadStats() }, [loadStats])

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div variants={fadeUp}><KpiCard label="CA total" value={fmt(stats?.totalRevenue || 0)} icon={Euro} color="from-emerald-400 to-teal-500" /></motion.div>
        <motion.div variants={fadeUp}><KpiCard label="En attente" value={fmt(stats?.pendingAmount || 0)} icon={Clock} color="from-amber-400 to-orange-500" /></motion.div>
        <motion.div variants={fadeUp}><KpiCard label="En retard" value={String(stats?.overdueCount || 0)} icon={AlertTriangle} color="from-red-400 to-rose-500" /></motion.div>
        <motion.div variants={fadeUp}><KpiCard label="Clients" value={String(stats?.totalClients || 0)} icon={UserCheck} color="from-blue-400 to-indigo-500" /></motion.div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="lg:col-span-2">
          <Card className="overflow-hidden border-0 shadow-md">
            <div className="h-1 bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400" />
            <CardHeader><CardTitle className="text-lg">Revenus mensuels</CardTitle><CardDescription>Les 6 derniers mois</CardDescription></CardHeader>
            <CardContent>
              {statsLoading ? <Skeleton className="h-64 w-full" /> : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={stats?.monthlyRevenue || []}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip formatter={(value: number) => [fmt(value), 'Revenu']} />
                    <Bar dataKey="revenue" fill="url(#barGradient)" radius={[8, 8, 0, 0]} />
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#14b8a6" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
          <Card className="overflow-hidden border-0 shadow-md h-full">
            <div className="h-1 bg-gradient-to-r from-violet-400 to-purple-500" />
            <CardHeader><CardTitle className="text-lg">Actions rapides</CardTitle></CardHeader>
            <CardContent className="space-y-2.5">
              {[
                { label: 'Nouvelle facture', icon: Plus, color: 'from-emerald-500 to-teal-500', view: 'invoice-form', select: selectInvoice },
                { label: 'Nouveau client', icon: Plus, color: 'from-blue-500 to-indigo-500', view: 'client-form', select: selectClient },
                { label: 'Nouveau devis', icon: Plus, color: 'from-violet-500 to-purple-500', view: 'quote-form', select: selectQuote },
              ].map((a, i) => (
                <motion.div key={i} whileHover={{ x: 4 }} whileTap={{ scale: 0.98 }}>
                  <Button className={`w-full justify-start bg-gradient-to-r ${a.color} text-white shadow-md rounded-xl`} onClick={() => { a.select(null); navigate(a.view as 'invoice-form') }}>
                    <a.icon className="h-4 w-4 mr-2" />{a.label}
                  </Button>
                </motion.div>
              ))}
              {[
                { label: 'Produits', icon: Package, view: 'products' },
                { label: 'Dépenses', icon: Receipt, view: 'expenses' },
                { label: 'Relances', icon: Bell, view: 'reminders' },
              ].map((a, i) => (
                <motion.div key={i} whileHover={{ x: 4 }}>
                  <Button variant="outline" className="w-full justify-start rounded-xl" onClick={() => navigate(a.view as 'products')}>
                    <a.icon className="h-4 w-4 mr-2 text-muted-foreground" />{a.label}
                  </Button>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Invoices */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <Card className="overflow-hidden border-0 shadow-md">
          <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500" />
          <CardHeader className="flex flex-row items-center justify-between">
            <div><CardTitle className="text-lg">Factures récentes</CardTitle><CardDescription>Vos 5 dernières factures</CardDescription></div>
            <Button variant="outline" size="sm" className="rounded-xl" onClick={() => navigate('invoices')}>Voir tout <ChevronRight className="h-4 w-4 ml-1" /></Button>
          </CardHeader>
          <CardContent>
            {statsLoading ? <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full rounded-xl" />)}</div> :
            !stats?.recentInvoices?.length ? <p className="text-muted-foreground text-center py-8">Aucune facture</p> : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>Numéro</TableHead><TableHead>Client</TableHead><TableHead>Montant</TableHead><TableHead>Statut</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {stats.recentInvoices.map((inv) => (
                      <TableRow key={inv.id} className="cursor-pointer hover:bg-emerald-50/50" onClick={() => { selectInvoice(inv.id); navigate('invoice-detail') }}>
                        <TableCell className="font-medium">{inv.number}</TableCell>
                        <TableCell>{inv.client?.name || '-'}</TableCell>
                        <TableCell>{fmt(inv.total)}</TableCell>
                        <TableCell><Badge className={`${statusColor[inv.status] || ''} text-xs`}>{statusLabel[inv.status] || inv.status}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}

// ─── Delete Confirm Dialog ──────────────────────────────────────────
function DeleteConfirmDialog({ onConfirm, label }: { onConfirm: () => void; label: string }) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-red-500" /></Button></DialogTrigger>
      <DialogContent><DialogHeader><DialogTitle>Confirmer la suppression</DialogTitle><DialogDescription>Voulez-vous vraiment supprimer {label} ?</DialogDescription></DialogHeader>
      <DialogFooter>
        <Button variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
        <Button className="bg-red-500 hover:bg-red-600 text-white" onClick={() => { onConfirm(); setOpen(false) }}>Supprimer</Button>
      </DialogFooter></DialogContent>
    </Dialog>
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
    try { const res = await apiFetch('/api/clients'); if (res.ok) { const d = await res.json(); useAppStore.getState().setClients(d.clients) } }
    catch { toast.error('Erreur de chargement') } finally { setLoading(false) }
  }, [])
  useEffect(() => { loadClients() }, [loadClients])

  const handleDelete = async (id: string) => {
    try { const res = await apiFetch(`/api/clients/${id}`, { method: 'DELETE' }); if (res.ok) { toast.success('Client supprimé'); loadClients() } }
    catch { toast.error('Erreur') }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Rechercher un client..." className="pl-9 rounded-xl" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
          <Button className="bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-lg shadow-emerald-500/25 rounded-xl" onClick={() => { selectClient(null); navigate('client-form') }}>
            <Plus className="h-4 w-4 mr-2" />Nouveau client
          </Button>
        </motion.div>
      </div>
      <Card className="overflow-hidden border-0 shadow-md">
        <div className="h-1 bg-gradient-to-r from-blue-400 to-indigo-400" />
        <CardContent className="p-0">
          {loading ? <div className="p-6 space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full rounded-xl" />)}</div> :
          clients.filter(c => c.name.toLowerCase().includes(search.toLowerCase())).length === 0 ? (
            <div className="text-center py-16"><Users className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" /><p className="text-muted-foreground">Aucun client trouvé</p></div>
          ) : (
            <Table><TableHeader><TableRow><TableHead>Nom</TableHead><TableHead className="hidden sm:table-cell">Email</TableHead><TableHead className="hidden md:table-cell">Téléphone</TableHead><TableHead className="hidden lg:table-cell">Ville</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>{clients.filter(c => c.name.toLowerCase().includes(search.toLowerCase())).map((client, i) => (
              <motion.tr key={client.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="cursor-pointer hover:bg-emerald-50/50 border-b">
                <TableCell className="font-medium">{client.name}</TableCell>
                <TableCell className="hidden sm:table-cell">{client.email || '-'}</TableCell>
                <TableCell className="hidden md:table-cell">{client.phone || '-'}</TableCell>
                <TableCell className="hidden lg:table-cell">{client.city || '-'}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => { selectClient(client.id); navigate('client-form') }}><Edit className="h-4 w-4" /></Button>
                  <DeleteConfirmDialog onConfirm={() => handleDelete(client.id)} label={client.name} />
                </TableCell>
              </motion.tr>
            ))}</TableBody></Table>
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
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', city: '', zipCode: '', country: 'France', notes: '' })
  const isEditing = !!selectedClientId
  const editingClient = selectedClientId ? clients.find((c) => c.id === selectedClientId) : null

  useEffect(() => {
    if (editingClient) setForm({ name: editingClient.name, email: editingClient.email || '', phone: editingClient.phone || '', address: editingClient.address || '', city: editingClient.city || '', zipCode: editingClient.zipCode || '', country: editingClient.country || 'France', notes: editingClient.notes || '' })
  }, [editingClient])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) { toast.error('Le nom est requis'); return }
    setLoading(true)
    try {
      const res = isEditing ? await apiFetch(`/api/clients/${selectedClientId}`, { method: 'PUT', body: JSON.stringify(form) }) : await apiFetch('/api/clients', { method: 'POST', body: JSON.stringify(form) })
      if (res.ok) { toast.success(isEditing ? 'Client mis à jour' : 'Client créé'); navigate('clients') }
      else { const d = await res.json(); throw new Error(d.error) }
    } catch (err: unknown) { toast.error(err instanceof Error ? err.message : 'Erreur') }
    finally { setLoading(false) }
  }

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
      <Card className="max-w-2xl mx-auto overflow-hidden border-0 shadow-md">
        <div className="h-1.5 bg-gradient-to-r from-blue-400 to-indigo-500" />
        <CardHeader><CardTitle>{isEditing ? 'Modifier le client' : 'Nouveau client'}</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Nom *</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
              <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
              <div className="space-y-2"><Label>Téléphone</Label><Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="space-y-2"><Label>Ville</Label><Input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} /></div>
            </div>
            <div className="space-y-2"><Label>Adresse</Label><Input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Code postal</Label><Input value={form.zipCode} onChange={e => setForm({ ...form, zipCode: e.target.value })} /></div>
              <div className="space-y-2"><Label>Pays</Label><Input value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} /></div>
            </div>
            <div className="space-y-2"><Label>Notes</Label><Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={3} /></div>
            <div className="flex gap-3 pt-4">
              <Button type="submit" className="bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-lg shadow-emerald-500/25 rounded-xl" disabled={loading}>
                {loading ? 'Enregistrement...' : isEditing ? 'Mettre à jour' : 'Créer le client'}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate('clients')}>Annuler</Button>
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
  const filterRef = useRef(statusFilter); filterRef.current = statusFilter

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const url = filterRef.current !== 'all' ? `/api/invoices?status=${filterRef.current}` : '/api/invoices'
      const res = await apiFetch(url)
      if (res.ok) { const d = await res.json(); useAppStore.getState().setInvoices(d.invoices) }
    } catch { toast.error('Erreur') } finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])

  const handleDelete = async (id: string) => {
    try { const res = await apiFetch(`/api/invoices/${id}`, { method: 'DELETE' }); if (res.ok) { toast.success('Supprimée'); load() } } catch { toast.error('Erreur') }
  }

  const filtered = invoices.filter(inv => inv.number.toLowerCase().includes(search.toLowerCase()) || inv.client?.name?.toLowerCase().includes(search.toLowerCase()))
  const statuses = ['all', 'draft', 'sent', 'paid', 'overdue', 'cancelled']

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:max-w-xs"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Rechercher..." className="pl-9 rounded-xl" value={search} onChange={e => setSearch(e.target.value)} /></div>
          <Tabs value={statusFilter} onValueChange={v => setStatusFilter(v)}><TabsList className="rounded-xl">{statuses.map(s => <TabsTrigger key={s} value={s} className="text-xs px-3">{s === 'all' ? 'Toutes' : statusLabel[s] || s}</TabsTrigger>)}</TabsList></Tabs>
        </div>
        <Button className="bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25 rounded-xl" onClick={() => { selectInvoice(null); navigate('invoice-form') }}><Plus className="h-4 w-4 mr-2" />Nouvelle facture</Button>
      </div>
      <Card className="overflow-hidden border-0 shadow-md"><div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500" />
        <CardContent className="p-0">
          {loading ? <div className="p-6 space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full rounded-xl" />)}</div> :
          filtered.length === 0 ? <div className="text-center py-16"><FileText className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" /><p className="text-muted-foreground">Aucune facture</p></div> : (
            <Table><TableHeader><TableRow><TableHead>Numéro</TableHead><TableHead>Client</TableHead><TableHead className="hidden md:table-cell">Date</TableHead><TableHead>Total TTC</TableHead><TableHead>Statut</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>{filtered.map((inv, i) => (
              <motion.tr key={inv.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="cursor-pointer hover:bg-amber-50/50 border-b" onClick={() => { selectInvoice(inv.id); navigate('invoice-detail') }}>
                <TableCell className="font-medium">{inv.number}</TableCell>
                <TableCell>{inv.client?.name || '-'}</TableCell>
                <TableCell className="hidden md:table-cell">{inv.issueDate}</TableCell>
                <TableCell className="font-semibold">{fmt(inv.total)}</TableCell>
                <TableCell><Badge className={`${statusColor[inv.status] || ''} text-xs`}>{statusLabel[inv.status] || inv.status}</Badge></TableCell>
                <TableCell className="text-right" onClick={e => e.stopPropagation()}>
                  <Button variant="ghost" size="icon" onClick={() => { selectInvoice(inv.id); navigate('invoice-detail') }}><Eye className="h-4 w-4" /></Button>
                  <DeleteConfirmDialog onConfirm={() => handleDelete(inv.id)} label="cette facture" />
                </TableCell>
              </motion.tr>
            ))}</TableBody></Table>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ─── Invoice Form View ────────────────────────────────────────────────
function InvoiceFormView() {
  const selectedInvoiceId = useAppStore(s => s.selectedInvoiceId)
  const invoices = useAppStore(s => s.invoices)
  const clients = useAppStore(s => s.clients)
  const navigate = useAppStore(s => s.navigate)
  const [loading, setLoading] = useState(false)
  const [clientList, setClientList] = useState<Client[]>([])
  const [form, setForm] = useState({ clientId: '', issueDate: new Date().toISOString().split('T')[0], dueDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0], items: [{ description: '', quantity: 1, unitPrice: 0 }], taxRate: 20, notes: '', currency: 'EUR', status: 'draft', generatePaymentLink: false })
  const isEditing = !!selectedInvoiceId

  const loadClients = useCallback(async () => {
    try { const res = await apiFetch('/api/clients'); if (res.ok) { const d = await res.json(); setClientList(d.clients) } } catch { /* ok */ }
  }, [])
  useEffect(() => { loadClients() }, [loadClients])

  useEffect(() => {
    if (isEditing && selectedInvoiceId) {
      const inv = invoices.find(i => i.id === selectedInvoiceId)
      if (inv) {
        const parsed = typeof inv.items === 'string' ? JSON.parse(inv.items) : inv.items
        setForm({ clientId: inv.clientId, issueDate: inv.issueDate, dueDate: inv.dueDate, items: parsed.length ? parsed : [{ description: '', quantity: 1, unitPrice: 0 }], taxRate: inv.taxRate, notes: inv.notes || '', currency: inv.currency, status: inv.status, generatePaymentLink: false })
      }
    }
  }, [isEditing, selectedInvoiceId, invoices])

  const addItem = () => setForm(f => ({ ...f, items: [...f.items, { description: '', quantity: 1, unitPrice: 0 }] }))
  const removeItem = (i: number) => setForm(f => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }))
  const updateItem = (i: number, field: string, value: string | number) => setForm(f => ({ ...f, items: f.items.map((item, idx) => idx === i ? { ...item, [field]: value } : item) }))

  const subtotal = form.items.reduce((s, item) => s + item.quantity * item.unitPrice, 0)
  const taxAmount = subtotal * (form.taxRate / 100)
  const total = subtotal + taxAmount

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.clientId) { toast.error('Sélectionnez un client'); return }
    if (!form.items.some(i => i.description.trim())) { toast.error('Ajoutez au moins un article'); return }
    setLoading(true)
    try {
      const body = { ...form, items: form.items }
      const res = isEditing ? await apiFetch(`/api/invoices/${selectedInvoiceId}`, { method: 'PUT', body: JSON.stringify(body) }) : await apiFetch('/api/invoices', { method: 'POST', body: JSON.stringify(body) })
      if (res.ok) { toast.success(isEditing ? 'Facture mise à jour' : 'Facture créée'); navigate('invoices') }
      else { const d = await res.json(); throw new Error(d.error) }
    } catch (err: unknown) { toast.error(err instanceof Error ? err.message : 'Erreur') }
    finally { setLoading(false) }
  }

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
      <Card className="max-w-3xl mx-auto overflow-hidden border-0 shadow-md"><div className="h-1.5 bg-gradient-to-r from-amber-400 to-orange-500" />
        <CardHeader><CardTitle>{isEditing ? 'Modifier la facture' : 'Nouvelle facture'}</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2"><Label>Client *</Label><Select value={form.clientId} onValueChange={v => setForm({ ...form, clientId: v })}><SelectTrigger><SelectValue placeholder="Choisir..." /></SelectTrigger><SelectContent>{clientList.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-2"><Label>Date d'émission *</Label><Input type="date" value={form.issueDate} onChange={e => setForm({ ...form, issueDate: e.target.value })} required /></div>
              <div className="space-y-2"><Label>Date d'échéance *</Label><Input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} required /></div>
            </div>
            <div><Label>Articles</Label>
              <div className="space-y-3 mt-2">
                {form.items.map((item, i) => (
                  <motion.div key={i} layout initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3 items-end">
                    <div className="flex-1"><Label className="text-xs">Description</Label><Input value={item.description} onChange={e => updateItem(i, 'description', e.target.value)} placeholder="Article" /></div>
                    <div className="w-20"><Label className="text-xs">Qté</Label><Input type="number" value={item.quantity} onChange={e => updateItem(i, 'quantity', Number(e.target.value))} min="1" /></div>
                    <div className="w-28"><Label className="text-xs">Prix HT</Label><Input type="number" step="0.01" value={item.unitPrice} onChange={e => updateItem(i, 'unitPrice', Number(e.target.value))} /></div>
                    <div className="w-24 text-right font-medium text-sm">{fmt(item.quantity * item.unitPrice)}</div>
                    <Button variant="ghost" size="icon" onClick={() => removeItem(i)}><X className="h-4 w-4 text-red-500" /></Button>
                  </motion.div>
                ))}
                <Button variant="outline" size="sm" onClick={addItem} className="rounded-xl"><Plus className="h-4 w-4 mr-1" />Ajouter</Button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2"><Label>TVA (%)</Label><Input type="number" value={form.taxRate} onChange={e => setForm({ ...form, taxRate: Number(e.target.value) })} /></div>
              <div className="space-y-2"><Label>Devise</Label><Select value={form.currency} onValueChange={v => setForm({ ...form, currency: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="EUR">EUR</SelectItem><SelectItem value="USD">USD</SelectItem><SelectItem value="GBP">GBP</SelectItem></SelectContent></Select></div>
              <div className="space-y-2"><Label>Statut</Label><Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="draft">Brouillon</SelectItem><SelectItem value="sent">Envoyée</SelectItem><SelectItem value="paid">Payée</SelectItem></SelectContent></Select></div>
            </div>
            <div className="space-y-2"><Label>Notes</Label><Textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} /></div>
            <Card className="bg-gradient-to-r from-amber-50 to-orange-50 border-0 p-4 rounded-xl">
              <div className="flex justify-between text-sm"><span>Sous-total HT</span><span>{fmt(subtotal)}</span></div>
              <div className="flex justify-between text-sm mt-1"><span>TVA ({form.taxRate}%)</span><span>{fmt(taxAmount)}</span></div>
              <Separator className="my-2" />
              <div className="flex justify-between font-bold text-lg"><span>Total TTC</span><span className="text-emerald-600">{fmt(total)}</span></div>
            </Card>
            <div className="flex gap-3 pt-2">
              <Button type="submit" className="bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25 rounded-xl" disabled={loading}>
                {loading ? 'Enregistrement...' : isEditing ? 'Mettre à jour' : 'Créer la facture'}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate('invoices')}>Annuler</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ─── Redirect helper ──────────────────────────────────────────────
function RedirectView({ targetView }: { targetView: string }) {
  const navigate = useAppStore(s => s.navigate)
  useEffect(() => { navigate(targetView as 'products') }, [navigate, targetView])
  return null
}

// ─── Invoice Detail View ────────────────────────────────────────────
function InvoiceDetailView() {
  const selectedInvoiceId = useAppStore(s => s.selectedInvoiceId)
  const invoices = useAppStore(s => s.invoices)
  const navigate = useAppStore(s => s.navigate)
  const [fetchedInvoice, setFetchedInvoice] = useState<Invoice | null>(null)
  const [loading, setLoading] = useState(false)

  const invoice = invoices.find(i => i.id === selectedInvoiceId) || fetchedInvoice

  useEffect(() => {
    if (!selectedInvoiceId || invoices.find(i => i.id === selectedInvoiceId)) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true)
    apiFetch(`/api/invoices/${selectedInvoiceId}`).then(res => {
      if (res.ok) res.json().then(d => setFetchedInvoice(d.invoice)).finally(() => setLoading(false))
      else setLoading(false)
    }).catch(() => setLoading(false))
  }, [selectedInvoiceId, invoices])

  const updateStatus = async (status: string) => {
    if (!selectedInvoiceId) return
    try {
      const res = await apiFetch(`/api/invoices/${selectedInvoiceId}`, { method: 'PUT', body: JSON.stringify({ status }) })
      if (res.ok) { toast.success('Statut mis à jour'); const d = await res.json(); setInvoice(d.invoice) }
    } catch { toast.error('Erreur') }
  }

  if (loading) return <div className="p-6"><Skeleton className="h-64 w-full rounded-xl" /></div>
  if (!invoice) return <p className="text-center py-8 text-muted-foreground">Facture non trouvée</p>

  const items = typeof invoice.items === 'string' ? JSON.parse(invoice.items) : invoice.items

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div><h2 className="text-2xl font-bold">{invoice.number}</h2><p className="text-muted-foreground">{invoice.client?.name || 'Client'}</p></div>
        <Badge className={`${statusColor[invoice.status] || ''} text-sm px-4 py-1.5`}>{statusLabel[invoice.status] || invoice.status}</Badge>
      </div>
      <Card className="overflow-hidden border-0 shadow-md"><div className="h-1.5 bg-gradient-to-r from-amber-400 to-orange-500" />
        <CardContent className="p-6">
          <Table><TableHeader><TableRow><TableHead>Description</TableHead><TableHead className="text-right">Qté</TableHead><TableHead className="text-right">Prix HT</TableHead><TableHead className="text-right">Total</TableHead></TableRow></TableHeader>
          <TableBody>{items.map((item: InvoiceItem, i: number) => <TableRow key={i}><TableCell>{item.description}</TableCell><TableCell className="text-right">{item.quantity}</TableCell><TableCell className="text-right">{fmt(item.unitPrice)}</TableCell><TableCell className="text-right font-medium">{fmt(item.quantity * item.unitPrice)}</TableCell></TableRow>)}</TableBody></Table>
          <Separator className="my-4" />
          <div className="flex justify-end"><div className="w-64 space-y-2">
            <div className="flex justify-between text-sm"><span>Sous-total</span><span>{fmt(invoice.subtotal)}</span></div>
            <div className="flex justify-between text-sm"><span>TVA ({invoice.taxRate}%)</span><span>{fmt(invoice.taxAmount)}</span></div>
            <Separator /><div className="flex justify-between font-bold text-lg"><span>Total TTC</span><span className="text-emerald-600">{fmt(invoice.total)}</span></div>
          </div></div>
        </CardContent>
      </Card>
      <Card className="overflow-hidden border-0 shadow-md"><CardHeader><CardTitle className="text-lg">Actions</CardTitle></CardHeader><CardContent className="flex flex-wrap gap-3">
        {invoice.status !== 'paid' && <Button className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl" onClick={() => updateStatus('paid')}><Check className="h-4 w-4 mr-2" />Marquer payée</Button>}
        {invoice.status === 'draft' && <Button className="bg-gradient-to-r from-sky-500 to-blue-500 text-white rounded-xl" onClick={() => updateStatus('sent')}><Send className="h-4 w-4 mr-2" />Marquer envoyée</Button>}
        {invoice.status === 'sent' && <Button className="bg-gradient-to-r from-red-500 to-rose-500 text-white rounded-xl" onClick={() => updateStatus('overdue')}><AlertTriangle className="h-4 w-4 mr-2" />Marquer en retard</Button>}
        <Button variant="outline" className="rounded-xl" onClick={() => { useAppStore.getState().selectInvoice(invoice.id); navigate('invoice-form') }}><Edit className="h-4 w-4 mr-2" />Modifier</Button>
        <Button variant="outline" className="rounded-xl" onClick={() => navigate('invoices')}><ArrowRight className="h-4 w-4 mr-2" />Retour</Button>
      </CardContent></Card>
    </motion.div>
  )
}

// ─── Reminders View ──────────────────────────────────────────────────
function RemindersView() {
  const invoices = useAppStore(s => s.invoices)
  const navigate = useAppStore(s => s.navigate)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try { const res = await apiFetch('/api/invoices?status=sent'); if (res.ok) { const d = await res.json(); useAppStore.getState().setInvoices(d.invoices) } }
    catch { toast.error('Erreur') } finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])

  const sendReminder = async (id: string, type: string) => {
    try { const res = await apiFetch(`/api/invoices/${id}/remind`, { method: 'POST', body: JSON.stringify({ type }) }); if (res.ok) toast.success('Relance envoyée') } catch { toast.error('Erreur') }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <h2 className="text-xl font-bold">Relances — Factures envoyées</h2>
      <Card className="overflow-hidden border-0 shadow-md"><div className="h-1 bg-gradient-to-r from-red-400 to-rose-500" /><CardContent className="p-0">
        {loading ? <div className="p-6"><Skeleton className="h-64 w-full rounded-xl" /></div> :
        invoices.length === 0 ? <div className="text-center py-16"><Bell className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" /><p className="text-muted-foreground">Aucune facture envoyée en attente</p></div> : (
          <Table><TableHeader><TableRow><TableHead>Numéro</TableHead><TableHead>Client</TableHead><TableHead>Total</TableHead><TableHead>Date</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
          <TableBody>{invoices.map(inv => (
            <TableRow key={inv.id} className="hover:bg-red-50/50">
              <TableCell className="font-medium">{inv.number}</TableCell><TableCell>{inv.client?.name || '-'}</TableCell>
              <TableCell>{fmt(inv.total)}</TableCell><TableCell>{inv.issueDate}</TableCell>
              <TableCell className="text-right"><div className="flex justify-end gap-1">
                <Button variant="ghost" size="sm" className="text-amber-600 hover:bg-amber-50" onClick={() => sendReminder(inv.id, 'gentle')}>Douce</Button>
                <Button variant="ghost" size="sm" className="text-orange-600 hover:bg-orange-50" onClick={() => sendReminder(inv.id, 'urgent')}>Urgente</Button>
                <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => sendReminder(inv.id, 'final')}>Finale</Button>
              </div></TableCell>
            </TableRow>
          ))}</TableBody></Table>
        )}
      </CardContent></Card>
    </motion.div>
  )
}

// ─── Settings View ───────────────────────────────────────────────────
function SettingsView() {
  const user = useAppStore(s => s.user)
  const setUser = useAppStore(s => s.setUser)
  const navigate = useAppStore(s => s.navigate)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', company: '', phone: '', address: '', city: '', zipCode: '', country: 'France', currency: 'EUR', language: 'fr' })

  useEffect(() => {
    if (user) setForm({ name: user.name, email: user.email, company: user.company || '', phone: user.phone || '', address: user.address || '', city: user.city || '', zipCode: user.zipCode || '', country: user.country || 'France', currency: user.currency || 'EUR', language: user.language || 'fr' })
  }, [user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await apiFetch('/api/settings', { method: 'PUT', body: JSON.stringify(form) })
      if (res.ok) { const d = await res.json(); setUser(d.user); toast.success('Paramètres mis à jour') }
      else { const d = await res.json(); throw new Error(d.error) }
    } catch (err: unknown) { toast.error(err instanceof Error ? err.message : 'Erreur') }
    finally { setLoading(false) }
  }

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
      <Card className="max-w-2xl mx-auto overflow-hidden border-0 shadow-md"><div className="h-1.5 bg-gradient-to-r from-slate-400 to-gray-500" />
        <CardHeader><CardTitle>Paramètres</CardTitle><CardDescription>Gérez votre profil et préférences</CardDescription></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Nom</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
              <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
              <div className="space-y-2"><Label>Entreprise</Label><Input value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} /></div>
              <div className="space-y-2"><Label>Téléphone</Label><Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="space-y-2"><Label>Devise</Label><Select value={form.currency} onValueChange={v => setForm({ ...form, currency: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="EUR">EUR</SelectItem><SelectItem value="USD">USD</SelectItem><SelectItem value="GBP">GBP</SelectItem></SelectContent></Select></div>
              <div className="space-y-2"><Label>Langue</Label><Select value={form.language} onValueChange={v => setForm({ ...form, language: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="fr">Français</SelectItem><SelectItem value="en">English</SelectItem></SelectContent></Select></div>
            </div>
            <div className="space-y-2"><Label>Adresse</Label><Input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Ville</Label><Input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} /></div>
              <div className="space-y-2"><Label>Code postal</Label><Input value={form.zipCode} onChange={e => setForm({ ...form, zipCode: e.target.value })} /></div>
            </div>
            <div className="flex gap-3 pt-4">
              <Button type="submit" className="bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-lg shadow-emerald-500/25 rounded-xl" disabled={loading}>{loading ? '...' : 'Enregistrer'}</Button>
              <Button variant="outline" onClick={() => navigate('dashboard')}>Annuler</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ─── Subscription View ─────────────────────────────────────────────
function SubscriptionView() {
  const user = useAppStore(s => s.user)
  const setUser = useAppStore(s => s.setUser)
  const [checkoutLoading, setCheckoutLoading] = useState(false)

  const handleCheckout = async (plan: string) => {
    if (plan === user?.plan) { toast.info('Vous avez déjà ce plan'); return }
    setCheckoutLoading(true)
    try {
      const res = await apiFetch('/api/subscription/checkout', { method: 'POST', body: JSON.stringify({ plan, paymentMethod: 'card' }) })
      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
        toast.success(`Plan ${plan.toUpperCase()} activé !`)
      } else { const d = await res.json(); throw new Error(d.error) }
    } catch (err: unknown) { toast.error(err instanceof Error ? err.message : 'Erreur de paiement') }
    finally { setCheckoutLoading(false) }
  }

  const plans = [
    { name: 'Gratuit', price: '0€', period: '/mois', features: ['5 clients', '10 factures/mois', 'Dashboard basique', 'Support email'], gradient: 'from-slate-400 to-slate-500', value: 'free' },
    { name: 'Pro', price: '19€', period: '/mois', features: ['Clients illimités', 'Factures illimitées', 'Dashboard avancé', 'Relances auto', 'Export PDF', 'Support prioritaire'], gradient: 'from-violet-500 to-purple-600', value: 'pro', popular: true },
    { name: 'Premium', price: '49€', period: '/mois', features: ['Tout dans Pro', 'Multi-utilisateurs', 'API personnalisée', 'Branding', 'Manager dédié', 'FEC Export'], gradient: 'from-amber-400 to-orange-500', value: 'premium' },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold">Votre abonnement</h2>
        <p className="text-muted-foreground">Gérez votre plan et vos facturations</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {plans.map((plan, i) => {
          const isCurrent = user?.plan === plan.value
          return (
            <motion.div key={plan.value} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }} whileHover={{ y: -6 }}>
              <Card className={`relative h-full overflow-hidden ${plan.popular ? 'border-violet-400 shadow-xl shadow-violet-500/10' : 'border-0 shadow-md'}`}>
                {plan.popular && <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-400 to-purple-500" />}
                {isCurrent && <div className="absolute top-3 right-3"><Badge className="bg-emerald-100 text-emerald-700"><Check className="h-3 w-3 mr-1" />Actif</Badge></div>}
                <CardHeader className="pt-8"><CardTitle>{plan.name}</CardTitle><div className="mt-3"><span className="text-3xl font-extrabold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">{plan.price}</span><span className="text-muted-foreground">{plan.period}</span></div></CardHeader>
                <CardContent><ul className="space-y-2">{plan.features.map((f, j) => <li key={j} className="flex items-center gap-2 text-sm"><CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />{f}</li>)}</ul></CardContent>
                <CardFooter>
                  {isCurrent ? <Button variant="outline" className="w-full rounded-xl" disabled>Plan actuel</Button> :
                    <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="w-full">
                      <Button className={`w-full bg-gradient-to-r ${plan.gradient} text-white shadow-lg rounded-xl`} onClick={() => handleCheckout(plan.value)} disabled={checkoutLoading}>
                        {checkoutLoading ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full" /> : `Passer à ${plan.name}`}
                      </Button>
                    </motion.div>
                  }
                </CardFooter>
              </Card>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}

// ─── Admin View ──────────────────────────────────────────────────────
function AdminView() {
  const adminStats = useAppStore(s => s.adminStats)
  const navigate = useAppStore(s => s.navigate)
  const [loading, setLoading] = useState(true)

  const loadStats = useCallback(async () => {
    setLoading(true)
    try { const res = await apiFetch('/api/admin/stats'); if (res.ok) { const d = await res.json(); useAppStore.getState().setAdminStats(d) } }
    catch { toast.error('Erreur') } finally { setLoading(false) }
  }, [])
  useEffect(() => { loadStats() }, [loadStats])

  const stats = adminStats
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-500 flex items-center justify-center shadow-lg shadow-red-500/25"><Shield className="h-5 w-5 text-white" /></div><div><h2 className="text-xl font-bold">Panel Admin</h2><p className="text-sm text-muted-foreground">Gestion de la plateforme</p></div></div>
        <Button className="bg-gradient-to-r from-red-500 to-rose-500 text-white shadow-lg shadow-red-500/25 rounded-xl" onClick={() => navigate('admin-users')}><Users className="h-4 w-4 mr-2" />Gérer utilisateurs</Button>
      </div>
      {loading ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-28 w-full rounded-xl" />)}</div> : (
        <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.div variants={fadeUp}><KpiCard label="Utilisateurs" value={String(stats?.totalUsers || 0)} icon={Users} color="from-blue-400 to-indigo-500" /></motion.div>
          <motion.div variants={fadeUp}><KpiCard label="CA Plateforme" value={fmt(stats?.totalRevenue || 0)} icon={DollarSign} color="from-emerald-400 to-teal-500" /></motion.div>
          <motion.div variants={fadeUp}><KpiCard label="Factures" value={String(stats?.totalInvoices || 0)} icon={FileText} color="from-amber-400 to-orange-500" /></motion.div>
          <motion.div variants={fadeUp}><KpiCard label="Dépenses" value={fmt(stats?.totalExpenses || 0)} icon={TrendingDown} color="from-rose-400 to-pink-500" /></motion.div>
        </motion.div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div whileHover={{ y: -4 }}><Card className="border-0 shadow-md overflow-hidden"><div className="h-1 bg-gradient-to-r from-slate-400 to-slate-500" /><CardContent className="p-5 text-center"><div className="text-2xl font-bold">{stats?.free || 0}</div><div className="text-sm text-muted-foreground">Plan Gratuit</div></CardContent></Card></motion.div>
        <motion.div whileHover={{ y: -4 }}><Card className="border-0 shadow-md overflow-hidden"><div className="h-1 bg-gradient-to-r from-violet-400 to-purple-500" /><CardContent className="p-5 text-center"><div className="text-2xl font-bold">{stats?.proUsers || 0}</div><div className="text-sm text-muted-foreground">Plan Pro</div></CardContent></Card></motion.div>
        <motion.div whileHover={{ y: -4 }}><Card className="border-0 shadow-md overflow-hidden"><div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500" /><CardContent className="p-5 text-center"><div className="text-2xl font-bold">{stats?.premiumUsers || 0}</div><div className="text-sm text-muted-foreground">Plan Premium</div></CardContent></Card></motion.div>
        <motion.div whileHover={{ y: -4 }}><Card className="border-0 shadow-md overflow-hidden"><div className="h-1 bg-gradient-to-r from-emerald-400 to-teal-500" /><CardContent className="p-5 text-center"><div className="text-2xl font-bold">{stats?.totalClients || 0}</div><div className="text-sm text-muted-foreground">Clients total</div></CardContent></Card></motion.div>
      </div>
    </motion.div>
  )
}

// ─── Admin Users View ────────────────────────────────────────────────
function AdminUsersView() {
  const adminUsers = useAppStore(s => s.adminUsers)
  const navigate = useAppStore(s => s.navigate)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try { const res = await apiFetch('/api/admin/users'); if (res.ok) { const d = await res.json(); useAppStore.getState().setAdminUsers(d.users) } }
    catch { toast.error('Erreur') } finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])

  const toggleActive = async (id: string, active: boolean) => {
    try { const res = await apiFetch(`/api/admin/users/${id}`, { method: 'PUT', body: JSON.stringify({ active: !active }) }); if (res.ok) { toast.success(active ? 'Utilisateur désactivé' : 'Utilisateur activé'); load() } }
    catch { toast.error('Erreur') }
  }

  const changeRole = async (id: string, role: string) => {
    try { const res = await apiFetch(`/api/admin/users/${id}`, { method: 'PUT', body: JSON.stringify({ role }) }); if (res.ok) { toast.success('Rôle modifié'); load() } }
    catch { toast.error('Erreur') }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-bold">Gestion des utilisateurs</h2><p className="text-sm text-muted-foreground">{adminUsers.length} utilisateurs</p></div>
        <Button variant="outline" className="rounded-xl" onClick={() => navigate('admin')}><ArrowRight className="h-4 w-4 mr-2" />Retour admin</Button>
      </div>
      <Card className="overflow-hidden border-0 shadow-md"><div className="h-1 bg-gradient-to-r from-red-400 to-rose-500" /><CardContent className="p-0">
        {loading ? <div className="p-6"><Skeleton className="h-64 w-full rounded-xl" /></div> : (
          <Table><TableHeader><TableRow><TableHead>Nom</TableHead><TableHead>Email</TableHead><TableHead>Plan</TableHead><TableHead>Rôle</TableHead><TableHead>Statut</TableHead><TableHead>Factures</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
          <TableBody>{adminUsers.map(u => (
            <TableRow key={u.id} className={!u.active ? 'opacity-50' : ''}>
              <TableCell className="font-medium">{u.name}</TableCell>
              <TableCell>{u.email}</TableCell>
              <TableCell><Badge className={`bg-gradient-to-r ${planColors[u.plan]} text-white text-xs`}>{u.plan}</Badge></TableCell>
              <TableCell><Badge className={u.role === 'admin' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'}>{u.role}</Badge></TableCell>
              <TableCell><Badge className={u.active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}>{u.active ? 'Actif' : 'Inactif'}</Badge></TableCell>
              <TableCell>{u._count?.invoices || 0}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="sm" onClick={() => changeRole(u.id, u.role === 'admin' ? 'user' : 'admin')} className={u.role === 'admin' ? 'text-red-600' : 'text-blue-600'}>
                    {u.role === 'admin' ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => toggleActive(u.id, u.active)} className={u.active ? 'text-amber-600' : 'text-emerald-600'}>
                    {u.active ? <UserCog className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}</TableBody></Table>
        )}
      </CardContent></Card>
    </motion.div>
  )
}
