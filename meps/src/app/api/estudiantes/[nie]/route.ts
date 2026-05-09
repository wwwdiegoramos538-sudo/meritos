import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'

export async function GET(req: NextRequest, { params }: { params: Promise<{ nie: string }> }) {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  try {
    const { nie } = await params
    const result = await pool.query(`
      SELECT e.*, g.nivel, g.especialidad, g.seccion_letra,
        t.nombre as turno_nombre
      FROM estudiantes e
      LEFT JOIN grados g ON g.grado_id=e.grado_id
      LEFT JOIN seccion s ON s.seccion_id=e.seccion_id
      LEFT JOIN turno t ON t.turno_id=s.turno_id
      WHERE e.nie=$1
    `, [nie])
    if (!result.rows.length) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
    const e = result.rows[0]
    return NextResponse.json({
      ...e,
      grado: { grado_id: e.grado_id, nivel: e.nivel, especialidad: e.especialidad, seccion_letra: e.seccion_letra },
      seccion: { seccion_id: e.seccion_id, turno: { nombre: e.turno_nombre } }
    })
  } catch (e) {
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  } finally {
    await pool.end()
  }
}
