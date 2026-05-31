'use client'
import { useEffect } from 'react'
import { useAppStore } from '@/lib/store'

export default function ProductFormView() {
  const store = useAppStore()
  useEffect(() => {
    store.navigate('products')
  }, [store])
  return null
}
