import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { verifyToken } from '@/lib/auth'

const getPool = () => new Pool({ connectionString: process.env.DATABASE_URL })

export async function GET(req: NextRequest) {
  const pool = getPool()
  const { searchParams } = new URL(req.url)
  const nie = searchParams.get('nie')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '20')
  const offset = (page - 1) * limit

  try {
    const params: any[] = []
    let whereClause = nie ? 'WHERE d.nie = $1' : ''
    if (nie) params.push(nie)

    const dataParams = [...params, limit, offset]
    const result = await pool.query(`
      SELECT d.*, c.descripcion as causal_desc, m.nombre as maestro_nombre,
        e.nombre_completo as alumno_nombre, g.especialidad, g.nivel, g.seccion_letra,
        CASE WHEN o.maestro_id IS NOT NULL AND o.maestro_id != d.id_maestro THEN true ELSE false END as es_externo
      FROM demeritos d
      LEFT JOIN causales_demerito c ON c.id_causal = d.id_causal
      LEFT JOIN maestros m ON m.maestro_id = d.id_maestro
      LEFT JOIN estudiantes e ON e.nie = d.nie
      LEFT JOIN grados g ON g.grado_id = e.grado_id
      LEFT JOIN orientador o ON o.grado_id = e.grado_id AND o.activo = true
      ${whereClause}
      ORDER BY d.creado_en DESC
      LIMIT $${params.length+1} OFFSET $${params.length+2}
    `, dataParams)

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM demeritos${nie ? ' WHERE nie=$1' : ''}`,
      nie ? [nie] : []
    )

    return NextResponse.json({
      demeritos: result.rows,
      total: parseInt(countResult.rows[0].count),
      page, limit
    })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  } finally {
    await pool.end()
  }
}

export async function POST(req: NextRequest) {
  const auth = req.headers.get('authorization')?.slice(7)
  const payload = verifyToken(auth || '') as any
  if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const pool = getPool()
  try {
    const body = await req.json()
    const { nie, id_causal, causal_letra, observacion, sexo_alumno } = body

    const estResult = await pool.query(`
      SELECT e.*, g.especialidad, g.nivel, g.seccion_letra, o.maestro_id as orientador_id
      FROM estudiantes e
      LEFT JOIN grados g ON g.grado_id = e.grado_id
      LEFT JOIN orientador o ON o.grado_id = e.grado_id AND o.activo = true
      WHERE e.nie = $1
    `, [nie])

    if (!estResult.rows.length) return NextResponse.json({ error: 'Estudiante no encontrado' }, { status: 404 })

    const est = estResult.rows[0]
    const es_externo = est.orientador_id && est.orientador_id !== payload.maestro_id

    const result = await pool.query(`
      INSERT INTO demeritos (nie, id_causal, causal_letra, id_maestro, observacion, sexo_alumno)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING *
    `, [nie, id_causal, causal_letra, payload.maestro_id, observacion, sexo_alumno])

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM demeritos WHERE nie=$1 AND redimido=false`, [nie]
    )
    const total = parseInt(countResult.rows[0].count)
    let nivel_alerta = 0
    let titulo = 'Nuevo Demérito Registrado'
    if (total >= 15) { nivel_alerta = 3; titulo = '🚨 CRÍTICO: Alumno no puede ser promovido' }
    else if (total >= 10) { nivel_alerta = 2; titulo = '🔴 Suspensión de privilegios' }
    else if (total >= 6) { nivel_alerta = 1; titulo = '📞 Comunicar a familia' }

    let mensaje = `${est.nombre_completo} | Causal ${causal_letra} | Por: ${payload.nombre}`
    if (es_externo) mensaje += '\n[Docente externo a la sección]'

    await pool.query(`
      INSERT INTO notificaciones (nie, tipo, nivel_alerta, titulo, mensaje)
      VALUES ($1, 'demerito', $2, $3, $4)
    `, [nie, nivel_alerta, titulo, mensaje])

    return NextResponse.json({ demerito: result.rows[0], es_externo, nivel_alerta, total_activos: total })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Error al registrar' }, { status: 500 })
  } finally {
    await pool.end()
  }
}
