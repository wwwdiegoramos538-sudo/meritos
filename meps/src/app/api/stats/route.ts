import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'

export async function GET(req: NextRequest) {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  const { searchParams } = new URL(req.url)
  const anio = searchParams.get('anio') || '2026'

  try {
    const [mensual, semanal, porCausal, porNivel] = await Promise.all([
      pool.query(`
        SELECT TO_CHAR(fecha,'YYYY-MM') AS mes,
               TO_CHAR(fecha,'Mon YYYY') AS etiqueta,
               COUNT(*) AS total,
               COUNT(*) FILTER (WHERE redimido) AS redimidos
        FROM demeritos
        WHERE EXTRACT(YEAR FROM fecha)=$1
        GROUP BY mes, etiqueta ORDER BY mes
      `, [anio]),
      pool.query(`
        SELECT TO_CHAR(DATE_TRUNC('week',fecha),'DD/MM') AS semana,
               COUNT(*) AS total
        FROM demeritos
        WHERE fecha >= CURRENT_DATE - INTERVAL '8 weeks'
        GROUP BY semana ORDER BY semana
      `),
      pool.query(`
        SELECT c.letra, c.descripcion, COUNT(*) AS total
        FROM demeritos d
        JOIN causales_demerito c ON c.id_causal=d.id_causal
        WHERE EXTRACT(YEAR FROM d.fecha)=$1
        GROUP BY c.letra, c.descripcion ORDER BY total DESC
      `, [anio]),
      pool.query(`
        SELECT g.nivel,
               COUNT(DISTINCT d.id_demerito) FILTER (WHERE NOT d.redimido) AS activos,
               COUNT(DISTINCT e.estudiante_id) AS estudiantes
        FROM grados g
        LEFT JOIN estudiantes e ON e.grado_id=g.grado_id AND e.anio_escolar=2026
        LEFT JOIN demeritos d ON d.nie=e.nie
        GROUP BY g.nivel ORDER BY g.nivel
      `),
    ])

    return NextResponse.json({
      mensual: mensual.rows,
      semanal: semanal.rows,
      porCausal: porCausal.rows,
      porNivel: porNivel.rows,
    })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  } finally {
    await pool.end()
  }
}
