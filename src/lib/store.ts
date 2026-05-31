import { create } from 'zustand'

export interface InvoiceItem {
  description: string
  quantity: number
  unitPrice: number
}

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
  createdAt: string
  updatedAt: string
  client?: Client
  reminders?: Reminder[]
}

export interface Reminder {
  id: string
  invoiceId: string
  type: string
  message: string | null
  sentAt: string
  status: string
}

export interface Stats {
  totalRevenue: number
  pendingAmount: number
  overdueCount: number
  totalClients: number
  monthlyRevenue: { month: string; revenue: number }[]
  recentInvoices: (Invoice & { client?: Client })[]
}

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
  createdAt: string
  updatedAt: string
}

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
  | 'reminders'
  | 'settings'

interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}

interface AppState {
  currentView: View
  user: User | null
  selectedClientId: string | null
  selectedInvoiceId: string | null
  clients: Client[]
  invoices: Invoice[]
  stats: Stats | null
  reminders: Reminder[]
  loading: boolean
  toasts: Toast[]

  // Navigation
  navigate: (view: View) => void

  // Auth
  setUser: (user: User | null) => void
  logout: () => void

  // Selection
  selectClient: (id: string | null) => void
  selectInvoice: (id: string | null) => void

  // Data
  setClients: (clients: Client[]) => void
  setInvoices: (invoices: Invoice[]) => void
  setStats: (stats: Stats) => void
  setReminders: (reminders: Reminder[]) => void
  setLoading: (loading: boolean) => void

  // Toasts
  addToast: (message: string, type?: Toast['type']) => void
  removeToast: (id: string) => void
}

export const useAppStore = create<AppState>((set) => ({
  currentView: 'landing',
  user: (() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('facturaflow_user')
      if (saved) {
        try {
          return JSON.parse(saved)
        } catch {
          return null
        }
      }
    }
    return null
  })(),
  selectedClientId: null,
  selectedInvoiceId: null,
  clients: [],
  invoices: [],
  stats: null,
  reminders: [],
  loading: false,
  toasts: [],

  navigate: (view) => set({ currentView: view }),

  setUser: (user) => {
    if (typeof window !== 'undefined') {
      if (user) {
        localStorage.setItem('facturaflow_user', JSON.stringify(user))
      } else {
        localStorage.removeItem('facturaflow_user')
      }
    }
    set({ user })
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('facturaflow_user')
    }
    set({
      user: null,
      currentView: 'landing',
      clients: [],
      invoices: [],
      stats: null,
      reminders: [],
      selectedClientId: null,
      selectedInvoiceId: null,
    })
  },

  selectClient: (id) => set({ selectedClientId: id }),
  selectInvoice: (id) => set({ selectedInvoiceId: id }),

  setClients: (clients) => set({ clients }),
  setInvoices: (invoices) => set({ invoices }),
  setStats: (stats) => set({ stats }),
  setReminders: (reminders) => set({ reminders }),
  setLoading: (loading) => set({ loading }),

  addToast: (message, type = 'success') => {
    const id = Math.random().toString(36).slice(2)
    set((state) => ({
      toasts: [...state.toasts, { id, message, type }],
    }))
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }))
    }, 4000)
  },

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}))

// API helper with auth header
export async function apiFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const user = useAppStore.getState().user
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (user) {
    headers['X-User-Id'] = user.id
  }
  return fetch(url, { ...options, headers })
}
