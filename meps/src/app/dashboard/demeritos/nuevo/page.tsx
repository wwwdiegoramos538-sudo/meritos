'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useSearchParams, useRouter } from 'next/navigation'
import { ESPECIALIDADES } from '@/lib/utils'
import Link from 'next/link'

export default function NuevoDemeritoPage() {
  const { authFetch, user } = useAuth()
  const searchParams = useSearchParams()
  const router = useRouter()
  const preNie = searchParams.get('nie') || ''

  const [busqueda, setBusqueda] = useState(preNie)
  const [estudiantes, setEstudiantes] = useState<any[]>([])
  const [estudianteSelected, setEstudianteSelected] = useState<any>(null)
  const [causales, setCausales] = useState<any[]>([])
  const [causalId, setCausalId] = useState('')
  const [observacion, setObservacion] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    authFetch('/api/causales').then(r => r.json()).then(d => setCausales(d.causales || []))
    if (preNie) {
      authFetch(`/api/estudiantes/${preNie}`).then(r => r.json()).then(e => {
        if (!e.error) setEstudianteSelected(e)
      })
    }
  }, [])

  const searchEstudiantes = async () => {
    if (!busqueda.trim()) return
    setSearching(true)
    const res = await authFetch(`/api/estudiantes?q=${busqueda}&limit=10`)
    const data = await res.json()
    setEstudiantes(data.estudiantes || [])
    setSearching(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!estudianteSelected || !causalId) return
    setLoading(true)
    const causal = causales.find((c: any) => c.id_causal == causalId)
    const res = await authFetch('/api/demeritos', {
      method: 'POST',
      body: JSON.stringify({
        nie: estudianteSelected.nie,
        id_causal: parseInt(causalId),
        causal_letra: causal?.letra,
        observacion,
        sexo_alumno: 'H'
      })
    })
    const data = await res.json()
    setResult(data)
    setLoading(false)
  }

  if (result) {
    return (
      <div style={{ maxWidth: 520, margin: '0 auto' }}>
        <div className="card" style={{ padding: 32, textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>{result.nivel_alerta >= 3 ? '🚨' : result.nivel_alerta >= 2 ? '⚠️' : '✅'}</div>
          <h2 style={{ fontWeight: 800, fontSize: 20, marginBottom: 8, color: 'var(--txt)' }}>
            Demérito Registrado
          </h2>
          {result.es_externo && (
            <div style={{ background: 'var(--naranja-bg)', border: '1px solid var(--naranja)', borderRadius: 10, padding: 12, margin: '12px 0', fontSize: 13, color: 'var(--naranja-drk)' }}>
              ⚡ Demérito agregado por docente externo a la sección
            </div>
          )}
          <div style={{ background: 'var(--bg)', borderRadius: 10, padding: 16, margin: '16px 0', fontSize: 14 }}>
            <p><strong>Deméritos activos:</strong> {result.total_activos}</p>
            {result.nivel_alerta >= 3 && <p style={{ color: 'var(--rojo)', fontWeight: 700, marginTop: 8 }}>🚨 No puede ser promovido de grado</p>}
            {result.nivel_alerta === 2 && <p style={{ color: 'var(--naranja-drk)', fontWeight: 600, marginTop: 8 }}>⚠️ Suspensión de privilegios</p>}
            {result.nivel_alerta === 1 && <p style={{ color: 'var(--naranja-drk)', marginTop: 8 }}>📞 Comunicar a familia</p>}
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <button onClick={() => { setResult(null); setEstudianteSelected(null); setBusqueda(''); setObservacion(''); setCausalId('') }} className="btn-primary">
              + Nuevo Demérito
            </button>
            <Link href={`/dashboard/estudiantes/${estudianteSelected?.nie}`} className="btn-outline" style={{ textDecoration: 'none' }}>
              Ver Expediente
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 800, color: 'var(--txt)' }}>⚠️ Registrar Demérito</h1>
        <p style={{ color: 'var(--soft)', fontSize: 13, marginTop: 4 }}>Instrumento No. 001 — MINED El Salvador</p>
      </div>

      {/* Student search */}
      <div className="card" style={{ padding: 20, marginBottom: 16 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 14, fontSize: 14 }}>1. Seleccionar Estudiante</h3>
        {estudianteSelected ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--azul-lite)', borderRadius: 10, padding: '12px 16px' }}>
            <div>
              <div style={{ fontWeight: 700 }}>{estudianteSelected.nombre_completo}</div>
              <div style={{ fontSize: 12, color: 'var(--soft)' }}>NIE: {estudianteSelected.nie} · {estudianteSelected.grado?.nivel}° {ESPECIALIDADES[estudianteSelected.grado?.especialidad]} {estudianteSelected.grado?.seccion_letra}</div>
            </div>
            <button onClick={() => setEstudianteSelected(null)} style={{ background: 'none', border: 'none', color: 'var(--soft)', cursor: 'pointer', fontSize: 18 }}>✕</button>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                placeholder="Buscar por nombre o NIE..."
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && searchEstudiantes()}
              />
              <button onClick={searchEstudiantes} className="btn-primary" style={{ whiteSpace: 'nowrap' }}>
                {searching ? '...' : '🔍 Buscar'}
              </button>
            </div>
            {estudiantes.length > 0 && (
              <div style={{ marginTop: 8, border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
                {estudiantes.map((e: any) => (
                  <div
                    key={e.estudiante_id}
                    onClick={() => { setEstudianteSelected(e); setEstudiantes([]) }}
                    style={{ padding: '10px 14px', cursor: 'pointer', borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }}
                    onMouseEnter={el => (el.currentTarget.style.background = 'var(--azul-lite)')}
                    onMouseLeave={el => (el.currentTarget.style.background = '#fff')}
                  >
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{e.nombre_completo}</div>
                    <div style={{ fontSize: 11, color: 'var(--soft)' }}>NIE: {e.nie} · {e.grado?.nivel}° {ESPECIALIDADES[e.grado?.especialidad]} {e.grado?.seccion_letra}</div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <div className="card" style={{ padding: 20, marginBottom: 16 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 14, fontSize: 14 }}>2. Seleccionar Causal (Art. 3)</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {causales.map((c: any) => (
              <label
                key={c.id_causal}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                  padding: '12px 14px',
                  border: `2px solid ${causalId == c.id_causal ? 'var(--rojo)' : 'var(--border)'}`,
                  borderRadius: 10,
                  cursor: 'pointer',
                  background: causalId == c.id_causal ? '#ffeaea' : '#fff',
                  transition: 'all 0.15s'
                }}
              >
                <input
                  type="radio"
                  name="causal"
                  value={c.id_causal}
                  checked={causalId == c.id_causal}
                  onChange={e => setCausalId(e.target.value)}
                  style={{ width: 'auto', marginTop: 2 }}
                />
                <div>
                  <strong style={{ color: 'var(--rojo)', fontSize: 13 }}>Causal {c.letra}</strong>
                  <div style={{ fontSize: 13, color: 'var(--txt)', marginTop: 2 }}>{c.descripcion}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: 20, marginBottom: 20 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 14, fontSize: 14 }}>3. Observación (Opcional)</h3>
          <textarea
            rows={3}
            value={observacion}
            onChange={e => setObservacion(e.target.value)}
            placeholder="Describir la situación con detalle..."
          />
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="submit"
            className="btn-danger"
            disabled={!estudianteSelected || !causalId || loading}
            style={{ flex: 1, justifyContent: 'center', padding: 14, fontSize: 15 }}
          >
            {loading ? 'Registrando...' : '⚠️ Registrar Demérito'}
          </button>
          <Link href="/dashboard/estudiantes" className="btn-outline" style={{ textDecoration: 'none', padding: '14px 20px' }}>
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  )
}
