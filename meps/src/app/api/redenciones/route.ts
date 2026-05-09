import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { verifyToken } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const auth = req.headers.get('authorization')?.slice(7)
  const payload = verifyToken(auth || '') as any
  if (!payload) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  const client = await pool.connect()
  try {
    const { nie, id_demerito, id_opcion, opcion_letra, observacion } = await req.json()
    await client.query('BEGIN')
    const movResult = await client.query(`
      INSERT INTO movimientos_redencion (nie, id_demerito, id_opcion, opcion_letra, id_maestro, observacion)
      VALUES ($1,$2,$3,$4,$5,$6) RETURNING *
    `, [nie, id_demerito, id_opcion, opcion_letra, payload.maestro_id, observacion])

    await client.query(`
      UPDATE demeritos SET redimido=true, fecha_redencion=NOW(), id_mov_redencion=$1
      WHERE id_demerito=$2
    `, [movResult.rows[0].id_mov, id_demerito])

    const estResult = await client.query(`SELECT nombre_completo FROM estudiantes WHERE nie=$1`, [nie])
    const nombre = estResult.rows[0]?.nombre_completo || nie

    await client.query(`
      INSERT INTO notificaciones (nie, tipo, nivel_alerta, titulo, mensaje)
      VALUES ($1,'redencion',0,$2,$3)
    `, [nie, '✅ Demérito Redimido', `${nombre} | Opción ${opcion_letra} | Por: ${payload.nombre}`])

    await client.query('COMMIT')
    return NextResponse.json(movResult.rows[0])
  } catch (e) {
    await client.query('ROLLBACK')
    console.error(e)
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  } finally {
    client.release()
    await pool.end()
  }
}
