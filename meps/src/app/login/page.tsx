'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Error al iniciar sesión'); return }
      login(data.user, data.token)
      router.push('/select-role')
    } catch {
      setError('Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 72, height: 72, background: 'var(--azul)', borderRadius: '50%', marginBottom: 16, boxShadow: 'var(--sh)' }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
            </svg>
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--txt)', letterSpacing: '-0.5px' }}>INSL — Sistema MEPS</h1>
          <p style={{ color: 'var(--soft)', fontSize: 13, marginTop: 4 }}>Méritos, Deméritos y Redenciones</p>
          <p style={{ color: 'var(--soft)', fontSize: 12, marginTop: 2 }}>Instituto Nacional San Luis</p>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: 32 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--txt)', marginBottom: 24 }}>Iniciar Sesión</h2>
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: 16 }}>
              <label>Correo Institucional</label>
              <input
                type="email"
                placeholder="nombre@mined.gob.sv"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label>Contraseña</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>
            {error && (
              <div style={{ background: '#ffeaea', border: '1px solid var(--rojo)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, color: 'var(--rojo)', fontSize: 13 }}>
                {error}
              </div>
            )}
            <button
              type="submit"
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: 12, fontSize: 15 }}
              disabled={loading}
            >
              {loading ? 'Verificando...' : 'Ingresar al Sistema'}
            </button>
          </form>
          <div style={{ marginTop: 20, padding: 14, background: 'var(--azul-lite)', borderRadius: 10, fontSize: 12, color: 'var(--soft)' }}>
            <strong>Credenciales demo:</strong><br/>
            Email: director@insl.edu.sv<br/>
            Contraseña: insal2026
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 12, color: 'var(--soft)' }}>
          © 2026 Instituto Nacional San Luis — MINED El Salvador
        </p>
      </div>
    </div>
  )
}
