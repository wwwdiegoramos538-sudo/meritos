'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, PieChart, Pie, Cell, Legend, RadarChart,
  PolarGrid, PolarAngleAxis, Radar
} from 'recharts'
import { ESPECIALIDADES } from '@/lib/utils'

const PIE_COLORS = ['#0f5aab','#fa8d08','#d62b0f','#1a7a45','#c9942a','#1a6bc7','#7c3aed','#e73719']

export default function ReportesPage() {
  const { authFetch, sessionRole } = useAuth()
  const [dash, setDash] = useState<any>(null)
  const [stats, setStats] = useState<any>(null)
  const [grados, setGrados] = useState<any[]>([])
  const [gradoFiltro, setGradoFiltro] = useState('')
  const [anio, setAnio] = useState('2026')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      authFetch('/api/dashboard').then(r => r.json()),
      authFetch(`/api/stats?anio=${anio}`).then(r => r.json()),
      authFetch('/api/grados').then(r => r.json()),
    ]).then(([d, s, g]) => {
      setDash(d)
      setStats(s)
      setGrados(g)
      setLoading(false)
    })
  }, [anio])

  const exportExcel = (tipo: string) => {
    const p = new URLSearchParams({ tipo })
    if (gradoFiltro) p.set('grado_id', gradoFiltro)
    window.open(`/api/export/excel?${p}`, '_blank')
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
      <div>
        <div style={{ width: 40, height: 40, border: '4px solid var(--azul)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }}></div>
        <p style={{ color: 'var(--soft)', fontSize: 14, textAlign: 'center' }}>Cargando reportes...</p>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )

  const s = dash?.stats || {}
  const porMes = dash?.porMes || []
  const topInc = dash?.topIncidencias || []
  const porEsp = (dash?.porEspecialidad || []).map((e: any) => ({
    ...e, nombre: ESPECIALIDADES[e.especialidad] || e.especialidad
  }))
  const porCausal = stats?.porCausal || []
  const semanal   = stats?.semanal   || []
  const porNivel  = stats?.porNivel  || []

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--txt)' }}>📈 Reportes y Estadísticas</h1>
          <p style={{ color: 'var(--soft)', fontSize: 13, marginTop: 2 }}>Instituto Nacional San Luis — Ciclo Escolar {anio}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <select value={anio} onChange={e => setAnio(e.target.value)} style={{ width: 100, padding: '8px 12px' }}>
            {['2026','2025','2024'].map(a => <option key={a}>{a}</option>)}
          </select>
        </div>
      </div>

      {/* KPI cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Estudiantes', value: s.totalEstudiantes||0, icon: '👥', color: 'var(--azul)', bg: 'var(--azul-lite)' },
          { label: 'Deméritos Activos', value: s.totalDemeritosActivos||0, icon: '🔴', color: 'var(--rojo)', bg: '#ffeaea' },
          { label: 'Hoy', value: s.totalDemeritosHoy||0, icon: '⚠️', color: 'var(--naranja-drk)', bg: 'var(--naranja-bg)' },
          { label: 'Reconocimientos', value: s.totalReconocimientos||0, icon: '🏆', color: 'var(--verde)', bg: '#e8f9ef' },
          { label: 'Redenciones', value: s.totalRedenciones||0, icon: '✅', color: 'var(--azul-med)', bg: 'var(--azul-lite)' },
        ].map(c => (
          <div key={c.label} className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, background: c.bg, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{c.icon}</div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: c.color, lineHeight: 1 }}>{(c.value).toLocaleString()}</div>
              <div style={{ fontSize: 11, color: 'var(--soft)', marginTop: 2 }}>{c.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Export panel */}
      <div className="card" style={{ padding: 18, marginBottom: 24 }}>
        <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>📤 Exportar Reportes Excel</h3>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div>
            <label>Filtrar por Grado</label>
            <select value={gradoFiltro} onChange={e => setGradoFiltro(e.target.value)} style={{ width: 220 }}>
              <option value="">Todos los grados</option>
              {grados.map((g: any) => (
                <option key={g.grado_id} value={g.grado_id}>
                  {g.nivel}° {ESPECIALIDADES[g.especialidad]||g.especialidad} — {g.seccion_letra}
                </option>
              ))}
            </select>
          </div>
          <button onClick={() => exportExcel('demeritos')} className="btn-primary" style={{ background: 'var(--rojo)' }}>⚠️ Excel Deméritos</button>
          <button onClick={() => exportExcel('estudiantes')} className="btn-primary" style={{ background: 'var(--azul)' }}>👥 Excel Estudiantes</button>
          <button onClick={() => exportExcel('reconocimientos')} className="btn-primary" style={{ background: 'var(--verde)' }}>🏆 Excel Reconocimientos</button>
        </div>
      </div>

      {/* Row 1: Monthly bar + Weekly line */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, color: 'var(--txt)' }}>📅 Deméritos por Mes — {anio}</h3>
          {porMes.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={porMes} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="mes_nombre" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip cursor={{ fill: 'var(--azul-lite)' }} />
                <Bar dataKey="total" name="Deméritos" fill="var(--azul)" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--soft)', textAlign: 'center', padding: 40, fontSize: 13 }}>Sin datos para {anio}</p>}
        </div>

        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, color: 'var(--txt)' }}>📉 Tendencia Semanal (8 semanas)</h3>
          {semanal.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={semanal}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="semana" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="total" name="Deméritos" stroke="var(--naranja)" strokeWidth={2.5} dot={{ fill: 'var(--naranja)', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--soft)', textAlign: 'center', padding: 40, fontSize: 13 }}>Sin datos suficientes</p>}
        </div>
      </div>

      {/* Row 2: Especialidad pie + Causal bar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, color: 'var(--txt)' }}>🎓 Deméritos por Especialidad</h3>
          {porEsp.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={porEsp} dataKey="demeritos" nameKey="nombre" cx="50%" cy="50%" outerRadius={90} label={({ nombre, demeritos }) => demeritos > 0 ? `${demeritos}` : ''}>
                  {porEsp.map((_: any, i: number) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} />
                <Legend formatter={(v) => <span style={{ fontSize: 11 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--soft)', textAlign: 'center', padding: 40, fontSize: 13 }}>Sin datos</p>}
        </div>

        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, color: 'var(--txt)' }}>📋 Deméritos por Causal — {anio}</h3>
          {porCausal.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={porCausal} layout="vertical" barSize={22}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                <YAxis type="category" dataKey="letra" tick={{ fontSize: 12, fontWeight: 700 }} width={30} tickFormatter={v => `Causal ${v}`} />
                <Tooltip formatter={(v, _, p) => [v, p.payload.descripcion]} />
                <Bar dataKey="total" name="Total" fill="var(--rojo)" radius={[0,6,6,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--soft)', textAlign: 'center', padding: 40, fontSize: 13 }}>Sin datos</p>}
        </div>
      </div>

      {/* Row 3: Nivel bar + Top incidencias */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 20, marginBottom: 20 }}>
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, color: 'var(--txt)' }}>🏫 Deméritos por Nivel Académico</h3>
          {porNivel.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={porNivel.map((n: any) => ({ ...n, nombre: `${n.nivel}° Año` }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="nombre" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="activos" name="Deméritos Activos" fill="var(--rojo)" radius={[6,6,0,0]} />
                <Bar dataKey="estudiantes" name="Estudiantes" fill="var(--azul-lite)" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--soft)', textAlign: 'center', padding: 40, fontSize: 13 }}>Sin datos</p>}
        </div>

        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontWeight: 700, fontSize: 14, color: 'var(--txt)' }}>🔴 Top 10 Incidencias Activas</h3>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Estudiante</th>
                  <th>Especialidad</th>
                  <th>Activos</th>
                  <th>Nivel</th>
                </tr>
              </thead>
              <tbody>
                {topInc.map((t: any, i: number) => (
                  <tr key={t.nie}>
                    <td style={{ fontWeight: 700, color: i < 3 ? 'var(--rojo)' : 'var(--soft)', width: 32 }}>#{i+1}</td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{t.nombre}</div>
                      <div style={{ fontSize: 11, color: 'var(--soft)' }}>{t.nivel}° — Sección {t.seccion_letra}</div>
                    </td>
                    <td style={{ fontSize: 12 }}>{ESPECIALIDADES[t.especialidad]||t.especialidad}</td>
                    <td>
                      <span style={{
                        fontWeight: 800, fontSize: 16,
                        color: t.total >= 15 ? 'var(--rojo)' : t.total >= 10 ? 'var(--naranja-drk)' : 'var(--azul)'
                      }}>{t.total}</span>
                    </td>
                    <td>
                      <span className={`badge ${t.total >= 15 ? 'badge-red' : t.total >= 10 ? 'badge-orange' : 'badge-blue'}`}>
                        {t.total >= 15 ? '🚨 Crítico' : t.total >= 10 ? '⚠️ Alto' : '🔵 Moderado'}
                      </span>
                    </td>
                  </tr>
                ))}
                {topInc.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--soft)', padding: 24, fontSize: 13 }}>Sin incidencias activas 🎉</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
