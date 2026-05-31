'use client'
import { useEffect } from 'react'
import { useAppStore } from '@/lib/store'

export default function ProductFormView() {
  const navigate = useAppStore(s => s.navigate)
  useEffect(() => {
    navigate('products')
  }, [navigate])
  return null
}
