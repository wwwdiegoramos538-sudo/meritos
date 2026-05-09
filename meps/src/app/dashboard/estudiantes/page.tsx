'use client'
import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/context/AuthContext'
import { ESPECIALIDADES, NIVEL_LABEL } from '@/lib/utils'
import Link from 'next/link'

export default function EstudiantesPage() {
  const { authFetch } = useAuth()
  const [estudiantes, setEstudiantes] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [grados, setGrados] = useState<any[]>([])
  const [gradoFiltro, setGradoFiltro] = useState('')
  const [espFiltro, setEspFiltro] = useState('')
  const [page, setPage] = useState(1)

  const LIMIT = 20

  const fetchEstudiantes = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: page.toString(), limit: LIMIT.toString() })
    if (q) params.set('q', q)
    if (gradoFiltro) params.set('grado_id', gradoFiltro)
    if (espFiltro) params.set('especialidad', espFiltro)
    const res = await authFetch(`/api/estudiantes?${params}`)
    const data = await res.json()
    setEstudiantes(data.estudiantes || [])
    setTotal(data.total || 0)
    setLoading(false)
  }, [q, gradoFiltro, espFiltro, page])

  useEffect(() => { fetchEstudiantes() }, [fetchEstudiantes])
  useEffect(() => {
    authFetch('/api/grados').then(r => r.json()).then(setGrados)
  }, [])

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); setPage(1); fetchEstudiantes() }

  const exportExcel = () => {
    const params = new URLSearchParams({ tipo: 'estudiantes' })
    if (gradoFiltro) params.set('grado_id', gradoFiltro)
    window.open(`/api/export/excel?${params}`, '_blank')
  }

  const especialidades = [...new Set(grados.map((g: any) => g.especialidad))]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--txt)' }}>👥 Estudiantes</h1>
          <p style={{ color: 'var(--soft)', fontSize: 13, marginTop: 2 }}>{total} estudiantes inscritos — Ciclo 2026</p>
        </div>
        <button onClick={exportExcel} className="btn-primary" style={{ background: 'var(--verde)' }}>
          📊 Exportar Excel
        </button>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: 16, marginBottom: 20 }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 220px' }}>
            <label>Buscar por nombre o NIE</label>
            <input placeholder="Ej: Carlos López o 12345678-9" value={q} onChange={e => setQ(e.target.value)} />
          </div>
          <div style={{ flex: '0 0 180px' }}>
            <label>Especialidad</label>
            <select value={espFiltro} onChange={e => setEspFiltro(e.target.value)}>
              <option value="">Todas</option>
              {especialidades.map(e => <option key={e} value={e}>{ESPECIALIDADES[e] || e}</option>)}
            </select>
          </div>
          <div style={{ flex: '0 0 160px' }}>
            <label>Grado</label>
            <select value={gradoFiltro} onChange={e => setGradoFiltro(e.target.value)}>
              <option value="">Todos</option>
              {grados.map((g: any) => (
                <option key={g.grado_id} value={g.grado_id}>{g.nivel}° {ESPECIALIDADES[g.especialidad] || g.especialidad} {g.seccion_letra}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary">🔍 Buscar</button>
        </form>
      </div>

      {/* Table */}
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
                  <th>Año / Especialidad</th>
                  <th>Sección</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {estudiantes.map((e: any) => (
                  <tr key={e.estudiante_id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 34, height: 34, background: 'var(--azul-lite)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--azul)', fontSize: 13, flexShrink: 0 }}>
                          {e.nombre_completo?.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{e.nombre_completo}</div>
                          <div style={{ fontSize: 11, color: 'var(--soft)' }}>{e.responsable}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{e.nie}</td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{e.grado?.nivel}° Año</div>
                      <div style={{ fontSize: 11, color: 'var(--soft)' }}>{ESPECIALIDADES[e.grado?.especialidad] || e.grado?.especialidad}</div>
                    </td>
                    <td>
                      <span className="badge badge-blue">{e.grado?.seccion_letra}</span>
                    </td>
                    <td>
                      <span className={`badge ${e.estado ? 'badge-green' : 'badge-gray'}`}>{e.estado ? 'Activo' : 'Inactivo'}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Link href={`/dashboard/estudiantes/${e.nie}`} className="btn-primary" style={{ padding: '5px 12px', fontSize: 12 }}>
                          Ver Expediente
                        </Link>
                        <Link href={`/dashboard/demeritos/nuevo?nie=${e.nie}`} className="btn-danger" style={{ padding: '5px 12px', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4, textDecoration: 'none', borderRadius: 8 }}>
                          ⚠️ Demérito
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
                {estudiantes.length === 0 && (
                  <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--soft)', padding: 30 }}>No se encontraron estudiantes</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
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
