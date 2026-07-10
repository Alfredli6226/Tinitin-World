'use client'

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { signIn as nextAuthSignIn, signOut as nextAuthSignOut } from 'next-auth/react'

export type AdminRole = 'super_admin' | 'admin' | 'staff'
export type AdminUser = {
  id: string
  email: string
  name: string
  role: AdminRole
  avatar_url: string | null
}

type AuthState = {
  user: AdminUser | null
  loading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  hasRole: (minRole: AdminRole) => boolean
  isSuperAdmin: boolean
}

const AuthContext = createContext<AuthState>({
  user: null,
  loading: true,
  error: null,
  login: async () => false,
  logout: () => {},
  hasRole: () => false,
  isSuperAdmin: false,
})

const STORAGE_KEY = 'tt_admin_user'

function getStoredUser(): AdminUser | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const ROLE_HIERARCHY: Record<AdminRole, number> = {
  super_admin: 100,
  admin: 80,
  staff: 50,
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(getStoredUser)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const stored = getStoredUser()
    if (stored) {
      setUser(stored)
    }
    setLoading(false)
  }, [])

  const hasRole = useCallback((minRole: AdminRole): boolean => {
    if (!user) return false
    return (ROLE_HIERARCHY[user.role] || 0) >= (ROLE_HIERARCHY[minRole] || 0)
  }, [user])

  const isSuperAdmin = user?.role === 'super_admin'

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    setError(null)
    setLoading(true)

    try {
      const normalizedEmail = email.trim().toLowerCase()
      const normalizedPassword = password.trim()

      const result = await nextAuthSignIn('credentials', {
        email: normalizedEmail,
        password: normalizedPassword,
        redirect: false,
      })

      if (!result?.ok) {
        throw new Error(result?.error || 'Invalid credentials')
      }

      const adminUser: AdminUser = {
        id: '1',
        email: normalizedEmail,
        name: process.env.NEXT_PUBLIC_ADMIN_NAME || 'Admin',
        role: 'super_admin',
        avatar_url: null,
      }
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(adminUser))
      setUser(adminUser)
      setLoading(false)
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed'
      setError(message)
      setLoading(false)
      return false
    }
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY)
    nextAuthSignOut({ redirect: false })
    setUser(null)
    setError(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout, hasRole, isSuperAdmin }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
