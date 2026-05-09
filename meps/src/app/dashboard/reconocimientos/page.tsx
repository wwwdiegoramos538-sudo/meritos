'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { ESPECIALIDADES, formatDate } from '@/lib/utils'
import Link from 'next/link'

export default function ReconocimientosPage() {
  const { authFetch } = useAuth()
  const [reconocimientos, setReconocimientos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    authFetch('/api/reconocimientos').then(r => r.json()).then(d => {
      setReconocimientos(d || [])
      setLoading(false)
    })
  }, [])

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--txt)' }}>🏆 Reconocimientos</h1>
          <p style={{ color: 'var(--soft)', fontSize: 13, marginTop: 2 }}>{reconocimientos.length} registros</p>
        </div>
        <Link href="/dashboard/reconocimientos/nuevo" className="btn-success" style={{ textDecoration: 'none' }}>🏆 Nuevo Reconocimiento</Link>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--soft)' }}>Cargando...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr><th>Estudiante</th><th>NIE</th><th>Tipo</th><th>Descripción</th><th>Observación</th><th>Registrado por</th><th>Fecha</th></tr>
              </thead>
              <tbody>
                {reconocimientos.map((r: any) => (
                  <tr key={r.id_reconocimiento}>
                    <td>
                      <Link href={`/dashboard/estudiantes/${r.nie}`} style={{ fontWeight: 600, color: 'var(--azul)', textDecoration: 'none', fontSize: 13 }}>
                        {r.alumno_nombre || r.nie}
                      </Link>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{r.nie}</td>
                    <td><span className="badge badge-orange">Tipo {r.tipo_letra}</span></td>
                    <td style={{ fontSize: 12 }}>{r.tipo_desc}</td>
                    <td style={{ fontSize: 12, color: 'var(--soft)' }}>{r.observacion || '—'}</td>
                    <td style={{ fontSize: 12 }}>{r.maestro_nombre}</td>
                    <td style={{ fontSize: 12 }}>{formatDate(r.fecha)}</td>
                  </tr>
                ))}
                {reconocimientos.length === 0 && (
                  <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--soft)', padding: 30 }}>No hay reconocimientos registrados</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
