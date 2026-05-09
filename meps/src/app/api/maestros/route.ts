import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'

export async function GET(req: NextRequest) {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  try {
    const result = await pool.query(`
      SELECT m.*, r.nombre as rol_nombre, t.nombre as turno_nombre, mat.nombre as materia_nombre
      FROM maestros m
      LEFT JOIN roles r ON r.rol_id=m.rol_id
      LEFT JOIN turno t ON t.turno_id=m.turno_id
      LEFT JOIN materia mat ON mat.materia_id=m.materia_id
      WHERE m.activo=true ORDER BY m.nombre
    `)
    return NextResponse.json(result.rows.map((m: any) => ({
      ...m,
      rol: { nombre: m.rol_nombre },
      turno: { nombre: m.turno_nombre },
      materia: { nombre: m.materia_nombre }
    })))
  } catch (e) {
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  } finally {
    await pool.end()
  }
}
