// CommonJS seed — run with: node scripts/seed.js
require('dotenv').config({ path: '.env.local' })
const { Pool } = require('pg')
const bcrypt = require('bcryptjs')

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

async function main() {
  console.log('🌱 Seeding MEPS INSL database...')

  const pwd = await bcrypt.hash('insal2026', 12)

  // ── Turnos ──
  await pool.query(`INSERT INTO turno (turno_id, nombre) VALUES (1,'Matutino'),(2,'Vespertino') ON CONFLICT (turno_id) DO NOTHING`)

  // ── Roles ──
  await pool.query(`INSERT INTO roles (rol_id, nombre, activo) VALUES (1,'director',true),(2,'administrador',true),(3,'docente',true) ON CONFLICT (rol_id) DO NOTHING`)

  // ── Materias ──
  const mats = ['Ciudadanía y Valores','Lengua y Literatura','Precalculo','Ciencias y Tecnología','Inglés','Desarrollo Corporal','Módulo']
  for (let i = 0; i < mats.length; i++) {
    await pool.query(`INSERT INTO materia (materia_id, nombre) VALUES ($1,$2) ON CONFLICT (materia_id) DO NOTHING`, [i+1, mats[i]])
  }

  // ── Grados ──
  const grados = [
    [1,1,'G','A'],[2,1,'G','B'],[3,1,'G','C'],[4,1,'G','D'],[5,1,'G','E'],[6,1,'G','F'],
    [7,1,'APS','A'],[8,1,'APS','B'],[9,1,'SE','A'],[10,1,'LyA','A'],[11,1,'AC','A'],
    [12,1,'DS','A'],[13,1,'DS','B'],[14,1,'DG','A'],
    [15,2,'G','A'],[16,2,'G','B'],[17,2,'G','C'],[18,2,'G','D'],
    [19,2,'APS','A'],[20,2,'APS','B'],[21,2,'SE','A'],[22,2,'LyA','A'],
    [23,2,'AC','A'],[24,2,'DS','A'],[25,2,'DS','B'],[26,2,'DG','A'],
    [27,3,'APS','A'],[28,3,'APS','B'],[29,3,'SE','A'],[30,3,'LyA','A'],
    [31,3,'AC','A'],[32,3,'DS','A'],[33,3,'DG','A'],
  ]
  for (const [id, nivel, esp, sec] of grados) {
    await pool.query(
      `INSERT INTO grados (grado_id, nivel, especialidad, seccion_letra, activo, anio_escolar) VALUES ($1,$2,$3,$4,true,2026) ON CONFLICT (grado_id) DO NOTHING`,
      [id, nivel, esp, sec]
    )
  }

  // ── Secciones ──
  for (let i = 0; i < grados.length; i++) {
    await pool.query(
      `INSERT INTO seccion (seccion_id, grado_id, turno_id) VALUES ($1,$2,1) ON CONFLICT (seccion_id) DO NOTHING`,
      [i+1, grados[i][0]]
    )
  }

  // ── Maestros ──
  const maestros = [
    [1,'Pedro Hernandez Martinez','pedro.hernandez@mined.gob.sv',7,1,1],
    [2,'Gisela Mayerlin Bonilla','gisela.bonilla@mined.gob.sv',5,1,2],
    [3,'Noe Antonio Lopez','noe.lopez@mined.gob.sv',3,1,2],
    [4,'Norma Gissela Rivera de Lopez','norma.rivera@mined.gob.sv',1,1,2],
    [5,'Ursula Delmy Garay de Gutierrez','ursula.garay@mined.gob.sv',2,1,2],
    [6,'Jorge David Flores Vasquez','jorge.flores@mined.gob.sv',1,1,3],
    [7,'Mercedes del Carmen Minero Minero','mercedes.minero@mined.gob.sv',5,1,3],
    [8,'Roberto Antonio Martinez','roberto.martinez@mined.gob.sv',3,1,3],
    [9,'Fiorela Margarita Velis Velasco','fiorela.velis@mined.gob.sv',4,1,3],
    [10,'Ana Bella Guadalupe Perez','ana.perez@mined.gob.sv',4,1,3],
    [11,'Glenda del Carmen Marquez de Ayala','glenda.marquez@mined.gob.sv',2,1,3],
    [12,'Martina del Carmen Aguilar Cardenas','martina.aguilar@mined.gob.sv',2,1,3],
    [13,'Luis Roberto Ramirez Guzman','luis.ramirez@mined.gob.sv',6,1,3],
    [14,'Jose Lorenzo Henriquez Calles','jose.henriquez@mined.gob.sv',3,1,3],
    [15,'Doris Alejandra Hernandez','doris.hernandez@mined.gob.sv',2,1,3],
    [16,'Victoria Guadalupe Perez','victoria.perez@mined.gob.sv',4,1,3],
    [17,'Salvador de Jesus Antonio Gutierrez','salvador.gutierrez@mined.gob.sv',null,1,2],
    [18,'Heidi Odaly Hernandez Morales','heidi.hernandez@mined.gob.sv',null,1,2],
    [19,'Hector Alexander Villalta Oviedo','hector.villalta@mined.gob.sv',3,1,3],
    [20,'Ruth Noemi Rodriguez','ruth.rodriguez@mined.gob.sv',2,2,2],
    [99,'Director Demo','director@insl.edu.sv',null,1,1],
  ]
  for (const [id, nombre, email, mat, turno, rol] of maestros) {
    await pool.query(
      `INSERT INTO maestros (maestro_id, nombre, email, contrasena, materia_id, turno_id, rol_id, activo)
       VALUES ($1,$2,$3,$4,$5,$6,$7,true)
       ON CONFLICT (email) DO UPDATE SET contrasena=$4`,
      [id, nombre, email, pwd, mat, turno, rol]
    )
  }

  // ── Estudiantes demo ──
  const estudiantes = [
    ['Carlos Alberto Martinez López','12345678-1',1,1],
    ['Maria Fernanda Gonzalez Ramos','23456789-2',1,7],
    ['Juan Pablo Rodriguez Flores','34567890-3',1,12],
    ['Ana Sofia Hernandez Perez','45678901-4',2,15],
    ['Luis Fernando Castro Mendez','56789012-5',2,19],
    ['Karla Beatriz Ramirez Torres','67890123-6',2,24],
    ['Diego Alejandro Lopez Vasquez','78901234-7',3,27],
    ['Jennifer Paola Morales Cruz','89012345-8',3,32],
    ['Roberto Carlos Sanchez Diaz','90123456-9',1,9],
    ['Valeria Isabel Gutierrez Amaya','01234567-0',1,10],
    ['Oscar Enrique Fuentes Mejia','11223344-5',1,11],
    ['Daniela Paola Serrano Coreas','22334455-6',2,22],
    ['Miguel Angel Blanco Molina','33445566-7',3,29],
    ['Stephanie Nicole Rivas Campos','44556677-8',1,13],
    ['Bryan Josue Contreras Zelaya','55667788-9',2,25],
    ['Alejandro Jose Perez Orellana','66778899-1',1,4],
    ['Fatima del Carmen Molina Cruz','77889900-2',3,31],
    ['Kevin Josue Herrera Ramirez','88990011-3',1,8],
    ['Lucia Beatriz Campos Vasquez','99001122-4',2,20],
    ['Emilio Ramon Torres Flores','00112233-6',3,33],
  ]
  for (let i = 0; i < estudiantes.length; i++) {
    const [nombre, nie, sec, grd] = estudiantes[i]
    await pool.query(
      `INSERT INTO estudiantes
         (nombre_completo, nie, fecha_de_nacimiento, telefono, direccion, responsable,
          telefono_responsable, grado_id, seccion_id, anio_escolar, estado)
       VALUES ($1,$2,'2007-03-15',$3,'San Salvador, El Salvador','Responsable Demo',
               '7888-0000',$4,$5,2026,true)
       ON CONFLICT (nie) DO NOTHING`,
      [nombre, nie, `7777-${String(i).padStart(4,'0')}`, grd, sec]
    )
  }

  // ── Orientadores ──
  await pool.query(`INSERT INTO orientador (maestro_id, grado_id, anio_escolar, activo)
    VALUES (6,1,2026,true),(7,7,2026,true),(8,12,2026,true),(9,15,2026,true),(10,19,2026,true)
    ON CONFLICT DO NOTHING`)

  // ── Catálogos de deméritos ──
  await pool.query(`INSERT INTO causales_demerito (letra, descripcion) VALUES
    ('A','No saludar al entrar o al salir del aula.'),
    ('B','Omitir "Por favor" al hacer una petición.'),
    ('C','Omitir "Gracias" al recibir un favor, material o atención.'),
    ('D','Usar un tono grosero o irrespetuoso hacia compañeros, docentes o personal.')
    ON CONFLICT (letra) DO NOTHING`)

  await pool.query(`INSERT INTO opciones_redencion (letra, descripcion) VALUES
    ('A','Cumplir una semana completa con saludos y expresiones de cortesía ejemplares.'),
    ('B','Apoyar voluntariamente en actividades de orden y limpieza escolar.'),
    ('C','Participar en campañas de valores organizadas por el centro educativo.')
    ON CONFLICT (letra) DO NOTHING`)

  await pool.query(`INSERT INTO tipos_reconocimiento (letra, descripcion) VALUES
    ('A','Diplomas'),
    ('B','Menciones en Murales Escolares')
    ON CONFLICT (letra) DO NOTHING`)

  // ── Sample deméritos para demo ──
  await pool.query(`INSERT INTO demeritos (nie, id_causal, causal_letra, id_maestro, observacion, sexo_alumno)
    VALUES
    ('12345678-1',1,'A',6,'No saludó al ingresar al aula de computación','H'),
    ('12345678-1',2,'B',6,'No usó por favor al pedir prestado material','H'),
    ('12345678-1',3,'C',8,'No agradeció la corrección recibida','H'),
    ('23456789-2',4,'D',7,'Habló de manera irrespetuosa a un compañero','M'),
    ('34567890-3',1,'A',8,'No saludó al entrar al taller','H'),
    ('45678901-4',2,'B',9,'Solicitó permiso sin usar la palabra por favor','M'),
    ('90123456-9',1,'A',6,'Omitió saludo al llegar tarde al aula','H'),
    ('90123456-9',3,'C',6,'No agradeció a la secretaria el trámite realizado','H')
    ON CONFLICT DO NOTHING`)

  console.log('✅ Seed completado exitosamente!')
  console.log('─────────────────────────────────────────')
  console.log('Credenciales de acceso:')
  console.log('  director@insl.edu.sv     → insal2026')
  console.log('  pedro.hernandez@mined.gob.sv → insal2026')
  console.log('  gisela.bonilla@mined.gob.sv  → insal2026')
  console.log('  Todos los @mined.gob.sv  → insal2026')
}

main().catch(e => { console.error('❌ Error:', e.message); process.exit(1) }).finally(() => pool.end())
