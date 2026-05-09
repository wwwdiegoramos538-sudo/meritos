'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import Sidebar from '@/components/Sidebar'
import Navbar from '@/components/Navbar'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, sessionRole, loading } = useAuth()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    if (!loading) {
      if (!user)        router.push('/login')
      else if (!sessionRole) router.push('/select-role')
    }
  }, [user, sessionRole, loading])

  if (loading || !user || !sessionRole) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 40, height: 40, border: '4px solid var(--azul)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin .8s linear infinite', margin: '0 auto 12px' }}></div>
          <p style={{ color: 'var(--soft)', fontSize: 13 }}>Cargando sistema...</p>
        </div>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main area — always offset by 242px (sidebar width) */}
      <div style={{
        marginLeft: 242,
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        minHeight: '100vh',
      }}>
        <Navbar onMenuToggle={() => setSidebarOpen(p => !p)} />
        <main style={{ flex: 1, padding: '24px 28px', maxWidth: '100%', overflowX: 'hidden' }}>
          {children}
        </main>
        <footer style={{ padding: '12px 28px', borderTop: '1px solid var(--border)', fontSize: 11, color: 'var(--soft)', textAlign: 'center' }}>
          © 2026 Instituto Nacional San Luis — Ministerio de Educación de El Salvador · Sistema MEPS v1.0
        </footer>
      </div>
    </div>
  )
}
