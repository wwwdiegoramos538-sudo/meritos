'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { ESPECIALIDADES } from '@/lib/utils'
import Link from 'next/link'

export default function NotificacionesPage() {
  const { authFetch } = useAuth()
  const [notifs, setNotifs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    authFetch('/api/notificaciones').then(r => r.json()).then(d => {
      setNotifs(d || [])
      setLoading(false)
    })
  }, [])

  const markRead = async (id: number) => {
    await authFetch('/api/notificaciones', { method: 'PATCH', body: JSON.stringify({ id_notif: id }) })
    setNotifs(prev => prev.map(n => n.id_notif === id ? { ...n, leida: true } : n))
  }

  const markAllRead = async () => {
    for (const n of notifs.filter(n => !n.leida)) await markRead(n.id_notif)
  }

  const LEVEL_STYLES = [
    { bg: 'var(--azul-lite)', border: 'var(--azul)', icon: '📋', color: 'var(--azul)' },
    { bg: 'var(--naranja-bg)', border: 'var(--naranja)', icon: '📞', color: 'var(--naranja-drk)' },
    { bg: '#ffeaea', border: 'var(--rojo)', icon: '⚠️', color: 'var(--rojo)' },
    { bg: '#ffeaea', border: 'var(--rojo)', icon: '🚨', color: 'var(--rojo)' },
  ]

  const TIPO_STYLES: Record<string, { icon: string, label: string }> = {
    demerito: { icon: '⚠️', label: 'Demérito' },
    reconocimiento: { icon: '🏆', label: 'Reconocimiento' },
    redencion: { icon: '✅', label: 'Redención' },
  }

  const unread = notifs.filter(n => !n.leida).length

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--txt)' }}>🔔 Notificaciones</h1>
          <p style={{ color: 'var(--soft)', fontSize: 13, marginTop: 2 }}>{unread} sin leer de {notifs.length} notificaciones</p>
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="btn-outline">✓ Marcar todas como leídas</button>
        )}
      </div>

      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: 'var(--soft)' }}>Cargando...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {notifs.map((n: any) => {
            const lvl = LEVEL_STYLES[Math.min(n.nivel_alerta, 3)]
            const tipo = TIPO_STYLES[n.tipo] || { icon: '📋', label: n.tipo }
            return (
              <div
                key={n.id_notif}
                style={{
                  background: n.leida ? '#fff' : lvl.bg,
                  border: `1.5px solid ${n.leida ? 'var(--border)' : lvl.border}`,
                  borderRadius: 12,
                  padding: '16px 20px',
                  display: 'flex',
                  gap: 14,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  opacity: n.leida ? 0.7 : 1,
                }}
                onClick={() => !n.leida && markRead(n.id_notif)}
              >
                <div style={{ fontSize: 24, flexShrink: 0 }}>{tipo.icon}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: n.leida ? 'var(--txt)' : lvl.color }}>{n.titulo}</div>
                    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                      <span className={`badge ${n.tipo === 'reconocimiento' ? 'badge-green' : n.tipo === 'redencion' ? 'badge-blue' : 'badge-red'}`}>{tipo.label}</span>
                      {!n.leida && <span className="notif-dot" style={{ marginTop: 4 }}></span>}
                    </div>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--soft)', marginTop: 4, whiteSpace: 'pre-line' }}>{n.mensaje}</div>
                  <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 11, color: 'var(--soft)' }}>
                    {n.alumno_nombre && (
                      <Link href={`/dashboard/estudiantes/${n.nie}`} onClick={e => e.stopPropagation()} style={{ color: 'var(--azul)', textDecoration: 'none', fontWeight: 600 }}>
                        👤 {n.alumno_nombre}
                      </Link>
                    )}
                    <span>📅 {new Date(n.fecha_hora).toLocaleString('es-SV')}</span>
                    {n.nivel && <span>🎓 {n.nivel}° {ESPECIALIDADES[n.especialidad]} {n.seccion_letra}</span>}
                  </div>
                </div>
              </div>
            )
          })}
          {notifs.length === 0 && (
            <div className="card" style={{ padding: 40, textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🔕</div>
              <p style={{ color: 'var(--soft)', fontSize: 15 }}>No hay notificaciones</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
