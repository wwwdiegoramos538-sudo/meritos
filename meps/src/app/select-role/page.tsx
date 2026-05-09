'use client'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { useEffect } from 'react'

const ROLES = [
  { id: 'docente', label: 'Maestro/a', desc: 'Registrar deméritos, méritos y redenciones de estudiantes', icon: '👨‍🏫', color: 'var(--azul)' },
  { id: 'coordinador', label: 'Coordinador/a', desc: 'Dashboard completo con estadísticas y reportes', icon: '📊', color: 'var(--verde)' },
  { id: 'subdirector', label: 'Subdirector/a', desc: 'Acceso administrativo y control del sistema', icon: '🏛️', color: 'var(--naranja-drk)' },
  { id: 'director', label: 'Director/a', desc: 'Acceso total: auditoría, usuarios y reportes generales', icon: '👔', color: 'var(--azul-dark)' },
]

export default function SelectRolePage() {
  const { user, setSessionRole, logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!user) router.push('/login')
  }, [user])

  const handleRole = (roleId: string) => {
    setSessionRole(roleId)
    router.push('/dashboard')
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 560 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🏫</div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--txt)' }}>Bienvenido/a, {user?.nombre?.split(' ')[0]}</h1>
          <p style={{ color: 'var(--soft)', marginTop: 6 }}>Selecciona tu rol para esta sesión</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {ROLES.map(r => (
            <button
              key={r.id}
              onClick={() => handleRole(r.id)}
              style={{
                background: '#fff',
                border: `2px solid var(--border)`,
                borderRadius: 16,
                padding: '20px 16px',
                cursor: 'pointer',
                textAlign: 'center',
                transition: 'all 0.2s',
                boxShadow: 'var(--sh-sm)'
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = r.color
                ;(e.currentTarget as HTMLButtonElement).style.boxShadow = `0 8px 24px rgba(0,0,0,0.12)`
                ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)'
                ;(e.currentTarget as HTMLButtonElement).style.boxShadow = 'var(--sh-sm)'
                ;(e.currentTarget as HTMLButtonElement).style.transform = 'none'
              }}
            >
              <div style={{ fontSize: 36, marginBottom: 10 }}>{r.icon}</div>
              <div style={{ fontWeight: 700, color: r.color, marginBottom: 6 }}>{r.label}</div>
              <div style={{ fontSize: 12, color: 'var(--soft)', lineHeight: 1.4 }}>{r.desc}</div>
            </button>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <button onClick={logout} style={{ background: 'none', border: 'none', color: 'var(--soft)', fontSize: 13, cursor: 'pointer', textDecoration: 'underline' }}>
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  )
}
