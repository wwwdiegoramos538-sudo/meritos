import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'

export async function GET(req: NextRequest) {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q') || ''
  const grado_id = searchParams.get('grado_id')
  const especialidad = searchParams.get('especialidad')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '20')
  const offset = (page-1)*limit

  try {
    const conditions = ['e.anio_escolar=2026']
    const params: any[] = []
    if (q) {
      params.push(`%${q}%`)
      conditions.push(`(e.nombre_completo ILIKE $${params.length} OR e.nie LIKE $${params.length})`)
    }
    if (grado_id) { params.push(parseInt(grado_id)); conditions.push(`e.grado_id=$${params.length}`) }
    if (especialidad) { params.push(especialidad); conditions.push(`g.especialidad=$${params.length}`) }

    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : ''
    const dataParams = [...params, limit, offset]

    const [dataResult, countResult] = await Promise.all([
      pool.query(`
        SELECT e.*, g.nivel, g.especialidad, g.seccion_letra, g.grado_id,
          t.nombre as turno_nombre
        FROM estudiantes e
        LEFT JOIN grados g ON g.grado_id=e.grado_id
        LEFT JOIN seccion s ON s.seccion_id=e.seccion_id
        LEFT JOIN turno t ON t.turno_id=s.turno_id
        ${where}
        ORDER BY e.nombre_completo
        LIMIT $${params.length+1} OFFSET $${params.length+2}
      `, dataParams),
      pool.query(`SELECT COUNT(*) FROM estudiantes e LEFT JOIN grados g ON g.grado_id=e.grado_id ${where}`, params)
    ])

    const estudiantes = dataResult.rows.map((e: any) => ({
      ...e,
      grado: { grado_id: e.grado_id, nivel: e.nivel, especialidad: e.especialidad, seccion_letra: e.seccion_letra },
      seccion: { seccion_id: e.seccion_id, turno: { nombre: e.turno_nombre } }
    }))

    return NextResponse.json({ estudiantes, total: parseInt(countResult.rows[0].count), page, limit })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  } finally {
    await pool.end()
  }
}
