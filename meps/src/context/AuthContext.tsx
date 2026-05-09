'use client'
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import type { User } from '@/types'

interface AuthContextType {
  user: User | null
  token: string | null
  sessionRole: string | null
  loading: boolean
  login: (u: User, t: string) => void
  setSessionRole: (role: string) => void
  logout: () => void
  authFetch: (url: string, options?: RequestInit) => Promise<Response>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [sessionRole, setSessionRoleState] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const stored = localStorage.getItem('meps_user')
    const storedToken = localStorage.getItem('meps_token')
    const storedRole = localStorage.getItem('meps_session_role')
    if (stored && storedToken) {
      setUser(JSON.parse(stored))
      setToken(storedToken)
      if (storedRole) setSessionRoleState(storedRole)
    }
    setLoading(false)
  }, [])

  const login = (u: User, t: string) => {
    setUser(u)
    setToken(t)
    localStorage.setItem('meps_user', JSON.stringify(u))
    localStorage.setItem('meps_token', t)
  }

  const setSessionRole = (role: string) => {
    setSessionRoleState(role)
    localStorage.setItem('meps_session_role', role)
  }

  const logout = () => {
    setUser(null); setToken(null); setSessionRoleState(null)
    localStorage.removeItem('meps_user')
    localStorage.removeItem('meps_token')
    localStorage.removeItem('meps_session_role')
    router.push('/login')
  }

  const authFetch = useCallback(async (url: string, options: RequestInit = {}) => {
    return fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...(options.headers || {})
      }
    })
  }, [token])

  return (
    <AuthContext.Provider value={{ user, token, sessionRole, loading, login, setSessionRole, logout, authFetch }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
