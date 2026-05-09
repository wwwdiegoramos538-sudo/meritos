'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'

interface NavbarProps {
  onMenuToggle: () => void
}

export default function Navbar({ onMenuToggle }: NavbarProps) {
  const { user, sessionRole, authFetch } = useAuth()
  const [notifs, setNotifs] = useState<any[]>([])
  const [showNotifs, setShowNotifs] = useState(false)
  const [unread, setUnread] = useState(0)

  const ROLE_LABELS: Record<string, string> = {
    docente: 'Maestro/a', coordinador: 'Coordinador/a',
    subdirector: 'Subdirector/a', director: 'Director/a'
  }

  useEffect(() => {
    loadNotifs()
    const interval = setInterval(loadNotifs, 15000)
    return () => clearInterval(interval)
  }, [])

  const loadNotifs = async () => {
    try {
      const res = await authFetch('/api/notificaciones')
      if (res.ok) {
        const data = await res.json()
        setNotifs(data)
        setUnread(data.filter((n: any) => !n.leida).length)
      }
    } catch {}
  }

  const markRead = async (id: number) => {
    await authFetch('/api/notificaciones', {
      method: 'PATCH',
      body: JSON.stringify({ id_notif: id })
    })
    setNotifs(prev => prev.map(n => n.id_notif === id ? { ...n, leida: true } : n))
    setUnread(prev => Math.max(0, prev - 1))
  }

  const NOTIF_COLORS = ['var(--azul)', 'var(--naranja)', 'var(--rojo)', '#7c3aed']
  const NOTIF_BG = ['var(--azul-lite)', 'var(--naranja-bg)', '#ffeaea', '#f3e8ff']

  return (
    <header style={{
      height: 60,
      background: '#fff',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 20px',
      gap: 16,
      position: 'sticky',
      top: 0,
      zIndex: 20,
      boxShadow: 'var(--sh-sm)'
    }}>
      <button
        onClick={onMenuToggle}
        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, borderRadius: 8, color: 'var(--soft)' }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
        </svg>
      </button>

      <div style={{ flex: 1 }}>
        <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--azul)' }}>MEPS</span>
        <span style={{ fontSize: 12, color: 'var(--soft)', marginLeft: 8 }}>Instituto Nacional San Luis</span>
      </div>

      {/* Notifications */}
      <div style={{ position: 'relative' }}>
        <button
          onClick={() => setShowNotifs(!showNotifs)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, borderRadius: 10, color: 'var(--soft)', position: 'relative' }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          {unread > 0 && (
            <span style={{ position: 'absolute', top: 2, right: 2, background: 'var(--rojo)', color: '#fff', fontSize: 9, fontWeight: 700, borderRadius: '50%', width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>

        {showNotifs && (
          <div style={{
            position: 'absolute', right: 0, top: 44, width: 340, background: '#fff',
            borderRadius: 14, boxShadow: 'var(--sh-lg)', border: '1px solid var(--border)', zIndex: 100
          }}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              Notificaciones
              {unread > 0 && <span className="badge badge-red">{unread} nuevas</span>}
            </div>
            <div style={{ maxHeight: 320, overflowY: 'auto' }}>
              {notifs.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', color: 'var(--soft)', fontSize: 13 }}>Sin notificaciones</div>
              ) : notifs.map((n: any) => (
                <div
                  key={n.id_notif}
                  onClick={() => markRead(n.id_notif)}
                  style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid var(--border)',
                    cursor: 'pointer',
                    background: n.leida ? '#fff' : NOTIF_BG[Math.min(n.nivel_alerta, 3)],
                    transition: 'background 0.2s'
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: 13, color: NOTIF_COLORS[Math.min(n.nivel_alerta, 3)] }}>{n.titulo}</div>
                  <div style={{ fontSize: 12, color: 'var(--soft)', marginTop: 3, lineHeight: 1.4 }}>{n.mensaje}</div>
                  <div style={{ fontSize: 11, color: 'var(--soft)', marginTop: 4 }}>
                    {new Date(n.fecha_hora).toLocaleString('es-SV')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* User chip */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg)', padding: '6px 12px', borderRadius: 30 }}>
        <div style={{ width: 28, height: 28, background: 'var(--azul)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 700 }}>
          {user?.nombre?.charAt(0) || 'U'}
        </div>
        <div style={{ fontSize: 12 }}>
          <div style={{ fontWeight: 600, color: 'var(--txt)', lineHeight: 1.2 }}>{user?.nombre?.split(' ')[0]}</div>
          <div style={{ color: 'var(--soft)', fontSize: 10 }}>{ROLE_LABELS[sessionRole || '']}</div>
        </div>
      </div>
    </header>
  )
}
