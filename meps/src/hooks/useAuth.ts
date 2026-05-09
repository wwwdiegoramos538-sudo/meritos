'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import type { User } from '@/types'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const stored = localStorage.getItem('meps_user')
    const storedToken = localStorage.getItem('meps_token')
    if (stored && storedToken) {
      setUser(JSON.parse(stored))
      setToken(storedToken)
    }
    setLoading(false)
  }, [])

  const login = (u: User, t: string) => {
    setUser(u)
    setToken(t)
    localStorage.setItem('meps_user', JSON.stringify(u))
    localStorage.setItem('meps_token', t)
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('meps_user')
    localStorage.removeItem('meps_token')
    router.push('/login')
  }

  const authFetch = async (url: string, options: RequestInit = {}) => {
    return fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      }
    })
  }

  return { user, token, loading, login, logout, authFetch }
}
