'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { ESPECIALIDADES } from '@/lib/utils'
import Link from 'next/link'

export default function DashboardPage() {
  const { authFetch, sessionRole, user } = useAuth()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    authFetch('/api/dashboard').then(r => r.json()).then(d => { setData(d); setLoading(false) })
  }, [])

  if (loading) return <div style={{ textAlign: 'center', padding: 40, color: 'var(--soft)' }}>Cargando estadísticas...</div>

  const PIE_COLORS = ['#0f5aab','#fa8d08','#d62b0f','#1a7a45','#c9942a','#1a6bc7','#7c3aed']

  const stats = data?.stats || {}
  const recientes = data?.recientes || []
  const topInc = data?.topIncidencias || []
  const porEsp = data?.porEspecialidad || []
  const porMes = data?.porMes || []

  const statCards = [
    { label: 'Estudiantes', value: stats.totalEstudiantes || 0, icon: '👥', color: 'var(--azul)', bg: 'var(--azul-lite)' },
    { label: 'Deméritos Hoy', value: stats.totalDemeritosHoy || 0, icon: '⚠️', color: 'var(--rojo)', bg: '#ffeaea' },
    { label: 'Deméritos Activos', value: stats.totalDemeritosActivos || 0, icon: '🔴', color: 'var(--naranja-drk)', bg: 'var(--naranja-bg)' },
    { label: 'Reconocimientos', value: stats.totalReconocimientos || 0, icon: '🏆', color: 'var(--verde)', bg: '#e8f9ef' },
    { label: 'Redenciones', value: stats.totalRedenciones || 0, icon: '✅', color: 'var(--azul-med)', bg: 'var(--azul-lite)' },
  ]

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--txt)' }}>
          Buenos días, {user?.nombre?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--soft)', fontSize: 13, marginTop: 4 }}>
          {new Date().toLocaleDateString('es-SV', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} — Año Escolar 2026
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 24 }}>
        {statCards.map(s => (
          <div key={s.label} className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 48, height: 48, background: s.bg, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value.toLocaleString()}</div>
              <div style={{ fontSize: 12, color: 'var(--soft)', marginTop: 3, fontWeight: 500 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Monthly chart */}
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15, color: 'var(--txt)' }}>📈 Deméritos por Mes — 2026</h3>
          {porMes.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={porMes}>
                <XAxis dataKey="mes_nombre" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="total" fill="var(--azul)" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--soft)', textAlign: 'center', padding: 40 }}>Sin datos</p>}
        </div>

        {/* Pie by especialidad */}
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 15, color: 'var(--txt)' }}>🎓 Por Especialidad</h3>
          {porEsp.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={porEsp} dataKey="demeritos" nameKey="especialidad" cx="50%" cy="50%" outerRadius={75} label={({especialidad, demeritos}) => demeritos > 0 ? `${especialidad}:${demeritos}` : ''} labelLine={false}>
                  {porEsp.map((_: any, i: number) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : <p style={{ color: 'var(--soft)', textAlign: 'center', padding: 40 }}>Sin datos</p>}
        </div>
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Recent activity */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontWeight: 700, fontSize: 15, color: 'var(--txt)' }}>🕐 Actividad Reciente</h3>
          </div>
          <div style={{ maxHeight: 280, overflowY: 'auto' }}>
            {recientes.map((r: any, i: number) => (
              <div key={i} style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 18 }}>{r.tipo === 'demerito' ? '⚠️' : '🏆'}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--txt)' }}>{r.alumno || r.nie}</div>
                  <div style={{ fontSize: 12, color: 'var(--soft)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.descripcion}</div>
                  <div style={{ fontSize: 11, color: 'var(--soft)', marginTop: 2 }}>Por: {r.maestro} · {new Date(r.fecha).toLocaleDateString('es-SV')}</div>
                </div>
              </div>
            ))}
            {recientes.length === 0 && <p style={{ padding: 20, color: 'var(--soft)', textAlign: 'center', fontSize: 13 }}>Sin actividad reciente</p>}
          </div>
        </div>

        {/* Top incidencias */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontWeight: 700, fontSize: 15, color: 'var(--txt)' }}>🔴 Top Incidencias Activas</h3>
          </div>
          <div style={{ maxHeight: 280, overflowY: 'auto' }}>
            {topInc.map((t: any, i: number) => (
              <Link key={i} href={`/dashboard/estudiantes/${t.nie}`} style={{ textDecoration: 'none' }}>
                <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', transition: 'background 0.15s' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--txt)' }}>
                      <span style={{ color: 'var(--soft)', fontSize: 11, marginRight: 6 }}>#{i+1}</span>{t.nombre}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--soft)', marginTop: 2 }}>
                      {ESPECIALIDADES[t.especialidad] || t.especialidad} — {t.nivel}° {t.seccion_letra}
                    </div>
                  </div>
                  <div style={{ background: t.total >= 15 ? '#ffeaea' : t.total >= 10 ? 'var(--naranja-bg)' : 'var(--azul-lite)', borderRadius: 8, padding: '4px 10px', fontWeight: 800, fontSize: 16, color: t.total >= 15 ? 'var(--rojo)' : t.total >= 10 ? 'var(--naranja-drk)' : 'var(--azul)' }}>
                    {t.total}
                  </div>
                </div>
              </Link>
            ))}
            {topInc.length === 0 && <p style={{ padding: 20, color: 'var(--soft)', textAlign: 'center', fontSize: 13 }}>Sin incidencias activas</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
