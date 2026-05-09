'use client'
import Link from 'next/link'

export default function NotFound() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 72, marginBottom: 16 }}>🔍</div>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: 'var(--txt)', marginBottom: 8 }}>Página no encontrada</h1>
        <p style={{ color: 'var(--soft)', marginBottom: 24 }}>La ruta solicitada no existe en el sistema.</p>
        <Link href="/dashboard" className="btn-primary" style={{ textDecoration: 'none' }}>← Ir al Dashboard</Link>
      </div>
    </div>
  )
}
