import { PrismaClient } from '@prisma/client'
import { Pool } from 'pg'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

async function main() {
  console.log('🌱 Seeding MEPS database...')

  // Turnos
  for (const t of [{id:1,n:'Matutino'},{id:2,n:'Vespertino'}]) {
    await prisma.turno.upsert({ where:{turno_id:t.id}, update:{}, create:{turno_id:t.id, nombre:t.n} })
  }

  // Roles
  for (const r of [{id:1,n:'director'},{id:2,n:'administrador'},{id:3,n:'docente'}]) {
    await prisma.rol.upsert({ where:{nombre:r.n}, update:{}, create:{rol_id:r.id, nombre:r.n} })
  }

  // Materias
  const mats = ['Ciudadanía y Valores','Lengua y Literatura','Precalculo','Ciencias y Tecnología','Inglés','Desarrollo Corporal','Módulo']
  for (let i=0; i<mats.length; i++) {
    await prisma.materia.upsert({ where:{materia_id:i+1}, update:{}, create:{materia_id:i+1, nombre:mats[i]} })
  }

  // Grados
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
  for (const [id,nivel,esp,sec] of grados) {
    await prisma.grado.upsert({ where:{grado_id:id as number}, update:{}, create:{grado_id:id as number, nivel:nivel as number, especialidad:esp as string, seccion_letra:sec as string, anio_escolar:2026} })
  }

  // Secciones
  for (let i=0; i<grados.length; i++) {
    await prisma.seccion.upsert({ where:{seccion_id:i+1}, update:{}, create:{seccion_id:i+1, grado_id:grados[i][0] as number, turno_id:1} })
  }

  const pwd = await bcrypt.hash('insal2026', 12)

  // Maestros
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
  ]
  for (const [id,nombre,email,mat,turno,rol] of maestros) {
    await prisma.maestro.upsert({
      where:{email:email as string}, update:{},
      create:{maestro_id:id as number, nombre:nombre as string, email:email as string, contrasena:pwd, materia_id:mat as number|null, turno_id:turno as number, rol_id:rol as number}
    })
  }

  // Director demo
  await prisma.maestro.upsert({
    where:{email:'director@insl.edu.sv'}, update:{},
    create:{nombre:'Pedro Hernandez Martinez', email:'director@insl.edu.sv', contrasena:pwd, turno_id:1, rol_id:1}
  })

  // Demo students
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
  ]
  for (let i=0; i<estudiantes.length; i++) {
    const [nombre, nie, sec, grd] = estudiantes[i]
    const existing = await prisma.estudiante.findFirst({ where:{nie:nie as string} })
    if (!existing) {
      await prisma.estudiante.create({
        data:{
          nombre_completo:nombre as string, nie:nie as string,
          fecha_de_nacimiento:new Date('2007-03-15'),
          telefono:`7777-${String(i).padStart(4,'0')}`,
          direccion:'San Salvador, El Salvador',
          responsable:'Responsable Demo',
          telefono_responsable:'7888-0000',
          grado_id:grd as number, seccion_id:sec as number,
          anio_escolar:2026
        }
      })
    }
  }

  // Catalog data via raw SQL
  await pool.query(`
    INSERT INTO causales_demerito (letra, descripcion) VALUES
      ('A','No saludar al entrar o al salir del aula.'),
      ('B','Omitir «Por favor» al hacer una petición.'),
      ('C','Omitir «Gracias» al recibir un favor, material o atención.'),
      ('D','Usar un tono grosero o irrespetuoso hacia compañeros, docentes o personal.')
    ON CONFLICT (letra) DO NOTHING
  `)
  await pool.query(`
    INSERT INTO opciones_redencion (letra, descripcion) VALUES
      ('A','Cumplir una semana completa con saludos y expresiones de cortesía ejemplares.'),
      ('B','Apoyar voluntariamente en actividades de orden y limpieza escolar.'),
      ('C','Participar en campañas de valores organizadas por el centro educativo.')
    ON CONFLICT (letra) DO NOTHING
  `)
  await pool.query(`
    INSERT INTO tipos_reconocimiento (letra, descripcion) VALUES
      ('A','Diplomas'),('B','Menciones en Murales Escolares')
    ON CONFLICT (letra) DO NOTHING
  `)

  console.log('✅ Seed completado!')
}

main().catch(e => { console.error(e); process.exit(1) }).finally(() => { prisma.$disconnect(); pool.end() })
