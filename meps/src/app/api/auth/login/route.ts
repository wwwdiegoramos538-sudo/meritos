import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { comparePassword, generateToken } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  try {
    const { email, password } = await req.json()
    if (!email || !password) return NextResponse.json({ error: 'Credenciales requeridas' }, { status: 400 })

    const result = await pool.query(`
      SELECT m.*, r.nombre as rol_nombre, t.nombre as turno_nombre, mat.nombre as materia_nombre
      FROM maestros m
      LEFT JOIN roles r ON r.rol_id=m.rol_id
      LEFT JOIN turno t ON t.turno_id=m.turno_id
      LEFT JOIN materia mat ON mat.materia_id=m.materia_id
      WHERE LOWER(m.email)=LOWER($1) AND m.activo=true
    `, [email])

    if (!result.rows.length) return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 401 })
    const maestro = result.rows[0]

    const valid = await comparePassword(password, maestro.contrasena)
    if (!valid) return NextResponse.json({ error: 'Contraseña incorrecta' }, { status: 401 })

    const token = generateToken({ maestro_id: maestro.maestro_id, nombre: maestro.nombre, rol: maestro.rol_nombre, rol_id: maestro.rol_id })

    return NextResponse.json({
      token,
      user: { maestro_id: maestro.maestro_id, nombre: maestro.nombre, email: maestro.email, rol: maestro.rol_nombre, rol_id: maestro.rol_id, turno: maestro.turno_nombre, materia: maestro.materia_nombre }
    })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 })
  } finally {
    await pool.end()
  }
}
