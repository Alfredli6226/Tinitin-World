'use client'

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'

export type CustomerUser = {
  id: string
  name: string
  email: string
  phone: string
}

type CustomerAuthState = {
  user: CustomerUser | null
  loading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<boolean>
  signup: (name: string, email: string, phone: string, password: string) => Promise<boolean>
  logout: () => void
  refreshUser: () => Promise<void>
}

const CustomerAuthContext = createContext<CustomerAuthState>({
  user: null,
  loading: true,
  error: null,
  login: async () => false,
  signup: async () => false,
  logout: () => {},
  refreshUser: async () => {},
})

const STORAGE_KEY = 'tt_customer_user'

function getStoredUser(): CustomerUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function CustomerAuthProvider({ children, tenant }: { children: ReactNode; tenant: string }) {
  const [user, setUser] = useState<CustomerUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const stored = getStoredUser()
    if (stored) {
      setUser(stored)
    }
    setLoading(false)
  }, [])

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setError(null)
    setLoading(true)
    try {
      const res = await fetch(`/api/${tenant}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Login failed')
        setLoading(false)
        return false
      }
      const customerUser: CustomerUser = { id: data.customer.id, name: data.customer.name, email: data.customer.email, phone: data.customer.phone || '' }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customerUser))
      setUser(customerUser)
      setLoading(false)
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
      setLoading(false)
      return false
    }
  }, [tenant])

  const signup = useCallback(async (name: string, email: string, phone: string, password: string): Promise<boolean> => {
    setError(null)
    setLoading(true)
    try {
      const res = await fetch(`/api/${tenant}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email: email.trim().toLowerCase(), phone, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Signup failed')
        setLoading(false)
        return false
      }
      const customerUser: CustomerUser = { id: data.customer.id, name: data.customer.name, email: data.customer.email, phone: data.customer.phone || '' }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customerUser))
      setUser(customerUser)
      setLoading(false)
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signup failed')
      setLoading(false)
      return false
    }
  }, [tenant])

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setUser(null)
    setError(null)
  }, [])

  const refreshUser = useCallback(async () => {
    // Re-fetch if needed
  }, [])

  return (
    <CustomerAuthContext.Provider value={{ user, loading, error, login, signup, logout, refreshUser }}>
      {children}
    </CustomerAuthContext.Provider>
  )
}

export function useCustomerAuth() {
  return useContext(CustomerAuthContext)
}
