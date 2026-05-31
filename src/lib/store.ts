import { create } from 'zustand'

// ─── Invoice Items ───────────────────────────────────────────────
export interface InvoiceItem {
  description: string
  quantity: number
  unitPrice: number
}

// ─── Client ──────────────────────────────────────────────────────
export interface Client {
  id: string
  userId: string
  name: string
  email: string | null
  phone: string | null
  address: string | null
  city: string | null
  zipCode: string | null
  country: string
  notes: string | null
  createdAt: string
  updatedAt: string
}

// ─── Invoice ──────────────────────────────────────────────────────
export interface Invoice {
  id: string
  userId: string
  clientId: string
  number: string
  status: string
  issueDate: string
  dueDate: string
  items: string
  subtotal: number
  taxRate: number
  taxAmount: number
  total: number
  notes: string | null
  currency: string
  paymentLink: string | null
  paidAt: string | null
  companyId: string | null
  createdAt: string
  updatedAt: string
  client?: Client
  reminders?: Reminder[]
}

// ─── Reminder ────────────────────────────────────────────────────
export interface Reminder {
  id: string
  invoiceId: string
  type: string
  message: string | null
  sentAt: string
  status: string
}

// ─── Product ─────────────────────────────────────────────────────
export interface Product {
  id: string
  userId: string
  name: string
  description: string | null
  unitPrice: number
  tvaRate: number
  unit: string
  category: string | null
  createdAt: string
  updatedAt: string
}

// ─── Quote (Devis) ──────────────────────────────────────────────
export interface Quote {
  id: string
  userId: string
  clientId: string
  number: string
  status: string
  issueDate: string
  validUntil: string
  items: string
  subtotal: number
  taxRate: number
  taxAmount: number
  total: number
  notes: string | null
  createdAt: string
  updatedAt: string
  client?: Client
  companyId?: string | null
}

// ─── Expense (Note de frais) ─────────────────────────────────────
export interface Expense {
  id: string
  userId: string
  title: string
  amount: number
  date: string
  category: string
  description: string | null
  clientId: string | null
  receiptUrl: string | null
  createdAt: string
  updatedAt: string
}

// ─── Recurring Invoice ──────────────────────────────────────────
export interface RecurringInvoice {
  id: string
  userId: string
  clientId: string
  label: string
  items: string
  subtotal: number
  taxRate: number
  taxAmount: number
  total: number
  frequency: string
  nextDate: string
  active: boolean
  notes: string | null
  createdAt: string
  updatedAt: string
  client?: Client
}

// ─── Company ─────────────────────────────────────────────────────
export interface Company {
  id: string
  userId: string
  name: string
  siret: string | null
  email: string | null
  phone: string | null
  address: string | null
  city: string | null
  zipCode: string | null
  country: string
  logo: string | null
  primary: boolean
  createdAt: string
  updatedAt: string
}

// ─── Collaborator ────────────────────────────────────────────────
export interface Collaborator {
  id: string
  userId: string
  email: string
  role: string
  inviteToken: string
  acceptedAt: string | null
  createdAt: string
}

// ─── Invoice Template ───────────────────────────────────────────
export interface InvoiceTemplate {
  id: string
  userId: string
  name: string
  primary: boolean
  color: string
  logo: string | null
  footer: string | null
  notes: string | null
  createdAt: string
  updatedAt: string
}

// ─── Webhook ──────────────────────────────────────────────────────
export interface Webhook {
  id: string
  userId: string
  url: string
  events: string
  secret: string
  active: boolean
  lastTrigger: string | null
  createdAt: string
  updatedAt: string
}

// ─── Stats ────────────────────────────────────────────────────────
export interface Stats {
  totalRevenue: number
  pendingAmount: number
  overdueCount: number
  totalClients: number
  monthlyRevenue: { month: string; revenue: number }[]
  recentInvoices: (Invoice & { client?: Client })[]
  projectedRevenue: number
  totalExpenses: number
  quotesPending: number
  totalQuotes: number
  quotesAcceptedAmount: number
}

// ─── User ─────────────────────────────────────────────────────────
export interface User {
  id: string
  email: string
  name: string
  company: string | null
  siret: string | null
  address: string | null
  city: string | null
  zipCode: string | null
  country: string
  phone: string | null
  currency: string
  language: string
  apiToken: string | null
  role: string
  plan: string
  subscriptionEndsAt: string | null
  active: boolean
  createdAt: string
  updatedAt: string
}

// ─── Admin User (for admin panel) ────────────────────────────────
export interface AdminUser {
  id: string
  email: string
  name: string
  company: string | null
  role: string
  plan: string
  active: boolean
  createdAt: string
  updatedAt: string
  _count: {
    clients: number
    invoices: number
    products: number
    quotes: number
  }
}

// ─── Admin Stats ─────────────────────────────────────────────────
export interface AdminStats {
  totalUsers: number
  activeUsers: number
  proUsers: number
  premiumUsers: number
  totalClients: number
  totalInvoices: number
  totalProducts: number
  totalQuotes: number
  totalExpenses: number
  totalRevenue: number
  usersByPlan: { plan: string; _count: { id: number } }[]
}

// ─── View ────────────────────────────────────────────────────────
type View =
  | 'landing'
  | 'login'
  | 'register'
  | 'dashboard'
  | 'clients'
  | 'client-form'
  | 'invoices'
  | 'invoice-form'
  | 'invoice-detail'
  | 'quotes'
  | 'quote-form'
  | 'quote-detail'
  | 'expenses'
  | 'expense-form'
  | 'products'
  | 'product-form'
  | 'recurring'
  | 'recurring-form'
  | 'reminders'
  | 'companies'
  | 'company-form'
  | 'collaborators'
  | 'templates'
  | 'webhooks'
  | 'settings'
  | 'subscription'
  | 'admin'
  | 'admin-users'

// ─── Toast ────────────────────────────────────────────────────────
interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}

// ─── App State ───────────────────────────────────────────────────
interface AppState {
  currentView: View
  user: User | null
  token: string | null

  selectedClientId: string | null
  selectedInvoiceId: string | null
  selectedQuoteId: string | null
  selectedProductId: string | null
  selectedExpenseId: string | null
  selectedRecurringId: string | null
  selectedCompanyId: string | null

  clients: Client[]
  invoices: Invoice[]
  reminders: Reminder[]
  products: Product[]
  quotes: Quote[]
  expenses: Expense[]
  recurringInvoices: RecurringInvoice[]
  companies: Company[]
  collaborators: Collaborator[]
  invoiceTemplates: InvoiceTemplate[]
  webhooks: Webhook[]

  stats: Stats | null
  adminUsers: AdminUser[]
  adminStats: AdminStats | null

  loading: boolean
  toasts: Toast[]

  navigate: (view: View) => void
  setUser: (user: User | null, token?: string | null) => void
  logout: () => void
  setToken: (token: string | null) => void

  selectClient: (id: string | null) => void
  selectInvoice: (id: string | null) => void
  selectQuote: (id: string | null) => void
  selectProduct: (id: string | null) => void
  selectExpense: (id: string | null) => void
  selectRecurring: (id: string | null) => void
  selectCompany: (id: string | null) => void

  setClients: (clients: Client[]) => void
  setInvoices: (invoices: Invoice[]) => void
  setStats: (stats: Stats) => void
  setReminders: (reminders: Reminder[]) => void
  setProducts: (products: Product[]) => void
  setQuotes: (quotes: Quote[]) => void
  setExpenses: (expenses: Expense[]) => void
  setRecurringInvoices: (recurring: RecurringInvoice[]) => void
  setCompanies: (companies: Company[]) => void
  setCollaborators: (collaborators: Collaborator[]) => void
  setInvoiceTemplates: (templates: InvoiceTemplate[]) => void
  setWebhooks: (webhooks: Webhook[]) => void
  setAdminUsers: (users: AdminUser[]) => void
  setAdminStats: (stats: AdminStats) => void
  setLoading: (loading: boolean) => void

  addToast: (message: string, type?: Toast['type']) => void
  removeToast: (id: string) => void
}

// ─── Store ───────────────────────────────────────────────────────
export const useAppStore = create<AppState>((set) => ({
  currentView: 'landing',

  user: (() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('facturaflow_user')
      if (saved) {
        try { return JSON.parse(saved) } catch { return null }
      }
    }
    return null
  })(),

  token: (() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('facturaflow_token') || null
    }
    return null
  })(),

  selectedClientId: null,
  selectedInvoiceId: null,
  selectedQuoteId: null,
  selectedProductId: null,
  selectedExpenseId: null,
  selectedRecurringId: null,
  selectedCompanyId: null,

  clients: [],
  invoices: [],
  reminders: [],
  products: [],
  quotes: [],
  expenses: [],
  recurringInvoices: [],
  companies: [],
  collaborators: [],
  invoiceTemplates: [],
  webhooks: [],

  stats: null,
  adminUsers: [],
  adminStats: null,

  loading: false,
  toasts: [],

  navigate: (view) => set({ currentView: view }),

  setUser: (user, token) => {
    if (typeof window !== 'undefined') {
      if (user) localStorage.setItem('facturaflow_user', JSON.stringify(user))
      else localStorage.removeItem('facturaflow_user')
      if (token) localStorage.setItem('facturaflow_token', token)
    }
    set({ user, token: token || null })
  },

  setToken: (token) => {
    if (typeof window !== 'undefined') {
      if (token) localStorage.setItem('facturaflow_token', token)
      else localStorage.removeItem('facturaflow_token')
    }
    set({ token })
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('facturaflow_user')
      localStorage.removeItem('facturaflow_token')
    }
    set({
      user: null,
      token: null,
      currentView: 'landing',
      selectedClientId: null, selectedInvoiceId: null, selectedQuoteId: null,
      selectedProductId: null, selectedExpenseId: null, selectedRecurringId: null,
      selectedCompanyId: null,
      clients: [], invoices: [], reminders: [], products: [], quotes: [],
      expenses: [], recurringInvoices: [], companies: [], collaborators: [],
      invoiceTemplates: [], webhooks: [],
      stats: null, adminUsers: [], adminStats: null,
    })
  },

  selectClient: (id) => set({ selectedClientId: id }),
  selectInvoice: (id) => set({ selectedInvoiceId: id }),
  selectQuote: (id) => set({ selectedQuoteId: id }),
  selectProduct: (id) => set({ selectedProductId: id }),
  selectExpense: (id) => set({ selectedExpenseId: id }),
  selectRecurring: (id) => set({ selectedRecurringId: id }),
  selectCompany: (id) => set({ selectedCompanyId: id }),

  setClients: (clients) => set({ clients }),
  setInvoices: (invoices) => set({ invoices }),
  setStats: (stats) => set({ stats }),
  setReminders: (reminders) => set({ reminders }),
  setProducts: (products) => set({ products }),
  setQuotes: (quotes) => set({ quotes }),
  setExpenses: (expenses) => set({ expenses }),
  setRecurringInvoices: (recurringInvoices) => set({ recurringInvoices }),
  setCompanies: (companies) => set({ companies }),
  setCollaborators: (collaborators) => set({ collaborators }),
  setInvoiceTemplates: (invoiceTemplates) => set({ invoiceTemplates }),
  setWebhooks: (webhooks) => set({ webhooks }),
  setAdminUsers: (adminUsers) => set({ adminUsers }),
  setAdminStats: (adminStats) => set({ adminStats }),
  setLoading: (loading) => set({ loading }),

  addToast: (message, type = 'success') => {
    const id = Math.random().toString(36).slice(2)
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }))
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }))
    }, 4000)
  },
  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}))

// ─── API helper with auth header ─────────────────────────────────
export async function apiFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const { token } = useAppStore.getState()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`
  return fetch(url, { ...options, headers })
}
