'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { ESPECIALIDADES, formatDate } from '@/lib/utils'
import { useParams } from 'next/navigation'
import Link from 'next/link'

type Tab = 'demeritos' | 'reconocimientos' | 'redenciones'

export default function ExpedientePage() {
  const { nie } = useParams<{ nie: string }>()
  const { authFetch } = useAuth()
  const [estudiante, setEstudiante] = useState<any>(null)
  const [demeritos, setDemeritos] = useState<any[]>([])
  const [reconocimientos, setReconocimientos] = useState<any[]>([])
  const [tab, setTab] = useState<Tab>('demeritos')
  const [loading, setLoading] = useState(true)
  const [showRedencion, setShowRedencion] = useState<any>(null)
  const [opciones, setOpciones] = useState<any[]>([])
  const [obsRedencion, setObsRedencion] = useState('')
  const [opcionSelected, setOpcionSelected] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    Promise.all([
      authFetch(`/api/estudiantes/${nie}`).then(r => r.json()),
      authFetch(`/api/demeritos?nie=${nie}&limit=100`).then(r => r.json()),
      authFetch(`/api/reconocimientos?nie=${nie}`).then(r => r.json()),
      authFetch('/api/causales').then(r => r.json()),
    ]).then(([est, dem, rec, cat]) => {
      setEstudiante(est)
      setDemeritos(dem.demeritos || [])
      setReconocimientos(rec || [])
      setOpciones(cat.opciones || [])
      setLoading(false)
    })
  }, [nie])

  const handleRedimir = async () => {
    if (!opcionSelected || !showRedencion) return
    setSaving(true)
    const opcion = opciones.find((o: any) => o.id_opcion == opcionSelected)
    await authFetch('/api/redenciones', {
      method: 'POST',
      body: JSON.stringify({
        nie,
        id_demerito: showRedencion.id_demerito,
        id_opcion: parseInt(opcionSelected),
        opcion_letra: opcion?.letra,
        observacion: obsRedencion
      })
    })
    setSaving(false)
    setShowRedencion(null)
    setObsRedencion('')
    setOpcionSelected('')
    // Refresh
    const res = await authFetch(`/api/demeritos?nie=${nie}&limit=100`)
    const data = await res.json()
    setDemeritos(data.demeritos || [])
  }

  const demeritosActivos = demeritos.filter(d => !d.redimido).length
  const alertLevel = demeritosActivos >= 15 ? 3 : demeritosActivos >= 10 ? 2 : demeritosActivos >= 6 ? 1 : demeritosActivos >= 3 ? 0.5 : 0

  if (loading) return <div style={{ textAlign: 'center', padding: 40, color: 'var(--soft)' }}>Cargando expediente...</div>
  if (!estudiante || estudiante.error) return <div style={{ textAlign: 'center', padding: 40 }}>Estudiante no encontrado</div>

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <Link href="/dashboard/estudiantes" style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 12px', fontSize: 13, color: 'var(--soft)', textDecoration: 'none' }}>
          ← Volver
        </Link>
        <h1 style={{ fontSize: 18, fontWeight: 800, color: 'var(--txt)' }}>Expediente del Estudiante</h1>
      </div>

      {/* Profile card */}
      <div className="card" style={{ padding: 24, marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div style={{ width: 72, height: 72, background: 'var(--azul)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 28, fontWeight: 800, flexShrink: 0 }}>
            {estudiante.nombre_completo?.charAt(0)}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--txt)', marginBottom: 4 }}>{estudiante.nombre_completo}</h2>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
              <span className="badge badge-blue">NIE: {estudiante.nie}</span>
              <span className="badge badge-blue">{estudiante.grado?.nivel}° Año</span>
              <span className="badge badge-blue">{ESPECIALIDADES[estudiante.grado?.especialidad] || estudiante.grado?.especialidad}</span>
              <span className="badge badge-blue">Sección {estudiante.grado?.seccion_letra}</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--soft)', display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              <span>📞 {estudiante.telefono}</span>
              <span>👤 Responsable: {estudiante.responsable}</span>
            </div>
          </div>
          {/* Alert level */}
          <div style={{ textAlign: 'center', padding: '12px 20px', background: demeritosActivos >= 15 ? '#ffeaea' : demeritosActivos >= 10 ? 'var(--naranja-bg)' : demeritosActivos >= 3 ? 'var(--azul-lite)' : '#e8f9ef', borderRadius: 12 }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: demeritosActivos >= 15 ? 'var(--rojo)' : demeritosActivos >= 10 ? 'var(--naranja-drk)' : demeritosActivos >= 3 ? 'var(--azul)' : 'var(--verde)' }}>
              {demeritosActivos}
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--soft)' }}>Deméritos Activos</div>
          </div>
        </div>

        {/* Alert banner */}
        {demeritosActivos >= 15 && (
          <div style={{ marginTop: 16, background: '#ffeaea', border: '1px solid var(--rojo)', borderRadius: 10, padding: '10px 16px', color: 'var(--rojo)', fontWeight: 700, fontSize: 13 }}>
            🚨 CRÍTICO: Este alumno NO puede ser promovido de grado (≥15 deméritos activos)
          </div>
        )}
        {demeritosActivos >= 10 && demeritosActivos < 15 && (
          <div style={{ marginTop: 16, background: 'var(--naranja-bg)', border: '1px solid var(--naranja)', borderRadius: 10, padding: '10px 16px', color: 'var(--naranja-drk)', fontWeight: 600, fontSize: 13 }}>
            ⚠️ Suspensión de privilegios — {demeritosActivos} deméritos activos
          </div>
        )}

        {/* Action buttons */}
        <div style={{ marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link href={`/dashboard/demeritos/nuevo?nie=${nie}`} className="btn-danger" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            ⚠️ Agregar Demérito
          </Link>
          <Link href={`/dashboard/reconocimientos/nuevo?nie=${nie}`} className="btn-success" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            🏆 Agregar Reconocimiento
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 0, borderBottom: '2px solid var(--border)' }}>
        {([['demeritos', `⚠️ Deméritos (${demeritos.length})`], ['reconocimientos', `🏆 Reconocimientos (${reconocimientos.length})`]] as [Tab, string][]).map(([t, label]) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: '10px 20px',
              background: 'none',
              border: 'none',
              borderBottom: tab === t ? '2px solid var(--azul)' : '2px solid transparent',
              marginBottom: -2,
              cursor: 'pointer',
              fontWeight: tab === t ? 700 : 500,
              color: tab === t ? 'var(--azul)' : 'var(--soft)',
              fontSize: 13
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="card" style={{ marginTop: 0, borderTopLeftRadius: 0, borderTopRightRadius: 0, overflow: 'hidden' }}>
        {tab === 'demeritos' && (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Causal</th>
                  <th>Descripción</th>
                  <th>Observación</th>
                  <th>Registrado por</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {demeritos.map(d => (
                  <tr key={d.id_demerito}>
                    <td style={{ fontSize: 12 }}>{formatDate(d.fecha)}</td>
                    <td><span className="badge badge-red">Causal {d.causal_letra}</span></td>
                    <td style={{ fontSize: 12, maxWidth: 220 }}>{d.causal_desc}</td>
                    <td style={{ fontSize: 12, color: 'var(--soft)' }}>{d.observacion || '—'}</td>
                    <td style={{ fontSize: 12 }}>
                      {d.maestro_nombre}
                      {d.es_externo && <div style={{ fontSize: 10, color: 'var(--naranja-drk)', fontWeight: 600 }}>Docente externo</div>}
                    </td>
                    <td>
                      <span className={`badge ${d.redimido ? 'badge-green' : 'badge-red'}`}>{d.redimido ? '✅ Redimido' : '🔴 Activo'}</span>
                    </td>
                    <td>
                      {!d.redimido && (
                        <button onClick={() => setShowRedencion(d)} className="btn-success" style={{ padding: '4px 10px', fontSize: 11 }}>
                          Redimir
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {demeritos.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--soft)', padding: 20 }}>Sin deméritos registrados</td></tr>}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'reconocimientos' && (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr><th>Fecha</th><th>Tipo</th><th>Descripción</th><th>Observación</th><th>Por</th></tr>
              </thead>
              <tbody>
                {reconocimientos.map((r: any) => (
                  <tr key={r.id_reconocimiento}>
                    <td style={{ fontSize: 12 }}>{formatDate(r.fecha)}</td>
                    <td><span className="badge badge-orange">Tipo {r.tipo_letra}</span></td>
                    <td style={{ fontSize: 12 }}>{r.tipo_desc}</td>
                    <td style={{ fontSize: 12, color: 'var(--soft)' }}>{r.observacion || '—'}</td>
                    <td style={{ fontSize: 12 }}>{r.maestro_nombre}</td>
                  </tr>
                ))}
                {reconocimientos.length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--soft)', padding: 20 }}>Sin reconocimientos registrados</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Redención modal */}
      {showRedencion && (
        <div className="modal-overlay" onClick={() => setShowRedencion(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontWeight: 700, marginBottom: 4, fontSize: 16 }}>✅ Redimir Demérito</h3>
            <p style={{ color: 'var(--soft)', fontSize: 13, marginBottom: 20 }}>Causal {showRedencion.causal_letra}: {showRedencion.causal_desc}</p>
            <div style={{ marginBottom: 16 }}>
              <label>Opción de Redención (Art. 6)</label>
              <select value={opcionSelected} onChange={e => setOpcionSelected(e.target.value)}>
                <option value="">Seleccionar opción...</option>
                {opciones.map((o: any) => <option key={o.id_opcion} value={o.id_opcion}>Opción {o.letra}: {o.descripcion}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: 20 }}>
              <label>Observación adicional</label>
              <textarea rows={3} value={obsRedencion} onChange={e => setObsRedencion(e.target.value)} placeholder="Observaciones sobre la redención..." />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn-success" onClick={handleRedimir} disabled={saving || !opcionSelected} style={{ flex: 1 }}>
                {saving ? 'Guardando...' : '✅ Confirmar Redención'}
              </button>
              <button className="btn-outline" onClick={() => setShowRedencion(null)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
