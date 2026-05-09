import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import * as XLSX from 'xlsx'

export async function GET(req: NextRequest) {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  const { searchParams } = new URL(req.url)
  const grado_id = searchParams.get('grado_id')
  const tipo = searchParams.get('tipo') || 'demeritos'

  try {
    let rows: any[] = []

    if (tipo === 'demeritos') {
      const params: any[] = []
      const where = grado_id ? `WHERE e.grado_id=$${params.push(grado_id)}` : ''
      const res = await pool.query(`
        SELECT e.nombre_completo AS "Estudiante", e.nie AS "NIE",
          g.nivel AS "Año", g.especialidad AS "Especialidad", g.seccion_letra AS "Sección",
          c.letra AS "Causal", c.descripcion AS "Descripción",
          d.observacion AS "Observación", m.nombre AS "Registrado por",
          TO_CHAR(d.fecha,'DD/MM/YYYY') AS "Fecha",
          CASE WHEN d.redimido THEN 'Sí' ELSE 'No' END AS "Redimido"
        FROM demeritos d
        LEFT JOIN estudiantes e ON e.nie=d.nie
        LEFT JOIN grados g ON g.grado_id=e.grado_id
        LEFT JOIN causales_demerito c ON c.id_causal=d.id_causal
        LEFT JOIN maestros m ON m.maestro_id=d.id_maestro
        ${where} ORDER BY d.fecha DESC
      `, params)
      rows = res.rows
    } else if (tipo === 'estudiantes') {
      const params: any[] = []
      const where = grado_id ? `AND e.grado_id=$${params.push(grado_id)}` : ''
      const res = await pool.query(`
        SELECT e.nombre_completo AS "Estudiante", e.nie AS "NIE",
          g.nivel AS "Año", g.especialidad AS "Especialidad", g.seccion_letra AS "Sección",
          COUNT(DISTINCT d.id_demerito) FILTER (WHERE NOT d.redimido) AS "Deméritos Activos",
          COUNT(DISTINCT d.id_demerito)                                AS "Total Deméritos",
          COUNT(DISTINCT r.id_reconocimiento)                          AS "Reconocimientos",
          COUNT(DISTINCT mv.id_mov)                                    AS "Redenciones"
        FROM estudiantes e
        LEFT JOIN grados g ON g.grado_id=e.grado_id
        LEFT JOIN demeritos d ON d.nie=e.nie
        LEFT JOIN reconocimientos r ON r.nie=e.nie
        LEFT JOIN movimientos_redencion mv ON mv.nie=e.nie
        WHERE e.anio_escolar=2026 ${where}
        GROUP BY e.estudiante_id, e.nombre_completo, e.nie,
                 g.nivel, g.especialidad, g.seccion_letra
        ORDER BY "Deméritos Activos" DESC NULLS LAST
      `, params)
      rows = res.rows
    } else if (tipo === 'reconocimientos') {
      const res = await pool.query(`
        SELECT e.nombre_completo AS "Estudiante", e.nie AS "NIE",
          g.nivel AS "Año", g.especialidad AS "Especialidad",
          t.letra AS "Tipo", t.descripcion AS "Descripción",
          r.observacion AS "Observación", m.nombre AS "Registrado por",
          TO_CHAR(r.fecha,'DD/MM/YYYY') AS "Fecha"
        FROM reconocimientos r
        LEFT JOIN estudiantes e ON e.nie=r.nie
        LEFT JOIN grados g ON g.grado_id=e.grado_id
        LEFT JOIN tipos_reconocimiento t ON t.id_tipo=r.id_tipo
        LEFT JOIN maestros m ON m.maestro_id=r.id_maestro
        ORDER BY r.fecha DESC
      `)
      rows = res.rows
    }

    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(rows)
    // Auto column widths
    const colWidths = rows.length > 0
      ? Object.keys(rows[0]).map(k => ({ wch: Math.max(k.length, 14) }))
      : []
    ws['!cols'] = colWidths
    XLSX.utils.book_append_sheet(wb, ws, tipo.charAt(0).toUpperCase() + tipo.slice(1))
    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

    return new NextResponse(buf, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="INSL_${tipo}_${new Date().toISOString().slice(0,10)}.xlsx"`,
      },
    })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Error generando Excel' }, { status: 500 })
  } finally {
    await pool.end()
  }
}
