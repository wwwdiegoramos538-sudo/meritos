'use client'
import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/context/AuthContext'
import { ESPECIALIDADES, formatDate } from '@/lib/utils'
import Link from 'next/link'

export default function DemeritosPage() {
  const { authFetch } = useAuth()
  const [demeritos, setDemeritos] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const LIMIT = 25

  const fetchDemeritos = useCallback(async () => {
    setLoading(true)
    const res = await authFetch(`/api/demeritos?page=${page}&limit=${LIMIT}`)
    const data = await res.json()
    setDemeritos(data.demeritos || [])
    setTotal(data.total || 0)
    setLoading(false)
  }, [page])

  useEffect(() => { fetchDemeritos() }, [fetchDemeritos])

  const exportExcel = () => window.open('/api/export/excel?tipo=demeritos', '_blank')

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--txt)' }}>⚠️ Historial de Deméritos</h1>
          <p style={{ color: 'var(--soft)', fontSize: 13, marginTop: 2 }}>{total} registros totales</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={exportExcel} className="btn-primary" style={{ background: 'var(--verde)' }}>📊 Exportar Excel</button>
          <Link href="/dashboard/demeritos/nuevo" className="btn-danger" style={{ textDecoration: 'none' }}>⚠️ Nuevo Demérito</Link>
        </div>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--soft)' }}>Cargando...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Estudiante</th>
                  <th>NIE</th>
                  <th>Grado / Especialidad</th>
                  <th>Causal</th>
                  <th>Registrado por</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {demeritos.map((d: any) => (
                  <tr key={d.id_demerito}>
                    <td>
                      <Link href={`/dashboard/estudiantes/${d.nie}`} style={{ fontWeight: 600, color: 'var(--azul)', textDecoration: 'none', fontSize: 13 }}>
                        {d.alumno_nombre || d.nie}
                      </Link>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{d.nie}</td>
                    <td>
                      <div style={{ fontSize: 13 }}>{d.nivel}° Año</div>
                      <div style={{ fontSize: 11, color: 'var(--soft)' }}>{ESPECIALIDADES[d.especialidad] || d.especialidad} — {d.seccion_letra}</div>
                    </td>
                    <td>
                      <span className="badge badge-red">Causal {d.causal_letra}</span>
                      <div style={{ fontSize: 11, color: 'var(--soft)', marginTop: 3, maxWidth: 180 }}>{d.causal_desc}</div>
                    </td>
                    <td style={{ fontSize: 12 }}>
                      {d.maestro_nombre}
                      {d.es_externo && <div style={{ fontSize: 10, color: 'var(--naranja-drk)', fontWeight: 600 }}>Docente externo</div>}
                    </td>
                    <td style={{ fontSize: 12 }}>{formatDate(d.fecha)}</td>
                    <td><span className={`badge ${d.redimido ? 'badge-green' : 'badge-red'}`}>{d.redimido ? '✅ Redimido' : '🔴 Activo'}</span></td>
                  </tr>
                ))}
                {demeritos.length === 0 && (
                  <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--soft)', padding: 30 }}>No hay deméritos registrados</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        {total > LIMIT && (
          <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--soft)' }}>Mostrando {(page-1)*LIMIT+1}–{Math.min(page*LIMIT, total)} de {total}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setPage(p => p-1)} disabled={page===1} className="btn-outline" style={{ padding: '6px 14px', fontSize: 13 }}>← Anterior</button>
              <button onClick={() => setPage(p => p+1)} disabled={page*LIMIT >= total} className="btn-outline" style={{ padding: '6px 14px', fontSize: 13 }}>Siguiente →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
