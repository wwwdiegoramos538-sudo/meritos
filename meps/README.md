# 🏫 MEPS — Sistema de Méritos, Deméritos y Redenciones
## Instituto Nacional San Luis (INSL) — MINED El Salvador

---

## 📋 Descripción

Sistema web institucional para gestionar el comportamiento estudiantil mediante:
- **Deméritos**: Registro de faltas (Causales A, B, C, D — Art. 3)
- **Reconocimientos**: Méritos y diplomas (Tipos A, B — Art. 7)
- **Redenciones**: Proceso de redimir deméritos (Opciones A, B, C — Art. 6)
- **Dashboard**: Estadísticas, gráficas y reportes completos
- **Notificaciones**: Alertas automáticas al registrar eventos
- **Exportaciones**: Excel y PDF

---

## 🚀 Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | Next.js 15, React 19, TypeScript, TailwindCSS |
| Backend | Next.js API Routes |
| Base de Datos | PostgreSQL + Prisma ORM |
| Autenticación | JWT (jsonwebtoken + bcryptjs) |
| Gráficas | Recharts |
| Exportación | XLSX (SheetJS) |
| Deploy | Railway |

---

## ⚙️ Instalación Local

### 1. Clonar y instalar

```bash
git clone <repo>
cd meps-insl
npm install
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env.local
```

Editar `.env.local`:
```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/meps_insl"
JWT_SECRET="tu-secreto-seguro-aqui"
```

### 3. Preparar la base de datos

```bash
# Crear base de datos PostgreSQL
createdb meps_insl

# Crear tablas principales con Prisma
npx prisma db push

# Crear tablas del sistema de deméritos
psql $DATABASE_URL -f scripts/setup-db.sql

# Sembrar datos iniciales
npx ts-node scripts/seed.ts
```

### 4. Ejecutar

```bash
npm run dev
# Abre http://localhost:3000
```

---

## 🔐 Credenciales

| Usuario | Contraseña | Rol |
|---------|-----------|-----|
| director@insl.edu.sv | insal2026 | Director |
| pedro.hernandez@mined.gob.sv | insal2026 | Director |
| gisela.bonilla@mined.gob.sv | insal2026 | Administrador |
| cualquier @mined.gob.sv | insal2026 | Docente |

> Al ingresar, se muestra la pantalla de selección de rol.

---

## 🚂 Despliegue en Railway

### Opción A: Deploy desde GitHub

1. Conectar repositorio en [railway.app](https://railway.app)
2. Agregar base de datos PostgreSQL en Railway
3. Configurar variables de entorno:
   - `DATABASE_URL` → Railway la genera automáticamente
   - `JWT_SECRET` → Generar uno seguro
4. El deploy se hace automático

### Opción B: Railway CLI

```bash
npm install -g @railway/cli
railway login
railway init
railway add --database postgresql
railway up
```

### Variables de entorno en Railway

```
DATABASE_URL   → (Railway lo genera automáticamente al agregar PostgreSQL)
JWT_SECRET     → meps-insl-production-secret-change-this
NODE_ENV       → production
```

### Post-deploy: Inicializar DB

Desde Railway Console o conectando con `railway connect`:
```bash
# Crear tablas del sistema de deméritos
psql $DATABASE_URL -f scripts/setup-db.sql

# Ejecutar seeds
railway run npx ts-node scripts/seed.ts
```

---

## 📂 Estructura del Proyecto

```
meps-insl/
├── src/
│   ├── app/
│   │   ├── api/               # API Routes (Next.js)
│   │   │   ├── auth/login/    # Autenticación
│   │   │   ├── estudiantes/   # CRUD estudiantes
│   │   │   ├── demeritos/     # Deméritos
│   │   │   ├── reconocimientos/
│   │   │   ├── redenciones/
│   │   │   ├── notificaciones/
│   │   │   ├── dashboard/     # Estadísticas
│   │   │   ├── causales/      # Catálogos
│   │   │   ├── grados/
│   │   │   ├── maestros/
│   │   │   └── export/excel/  # Exportaciones
│   │   ├── login/             # Página de login
│   │   ├── select-role/       # Selección de rol
│   │   └── dashboard/         # Dashboard principal
│   │       ├── page.tsx       # Dashboard home
│   │       ├── estudiantes/   # Gestión estudiantes
│   │       ├── demeritos/     # Deméritos
│   │       ├── reconocimientos/
│   │       ├── reportes/      # Reportes avanzados
│   │       ├── notificaciones/
│   │       ├── maestros/
│   │       └── admin/         # Panel director
│   ├── components/
│   │   ├── Sidebar.tsx
│   │   └── Navbar.tsx
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── lib/
│   │   ├── db.ts              # Prisma client
│   │   ├── auth.ts            # JWT helpers
│   │   └── utils.ts           # Utilidades
│   └── types/
│       └── index.ts
├── prisma/
│   └── schema.prisma
├── scripts/
│   ├── seed.ts                # Datos iniciales
│   └── setup-db.sql           # Tablas deméritos
├── railway.json
├── .env.example
└── README.md
```

---

## 🎨 Paleta Institucional

| Variable | Color | Uso |
|----------|-------|-----|
| `--azul` | #0f5aab | Color principal institucional |
| `--naranja` | #fa8d08 | Alertas, acciones |
| `--rojo` | #d62b0f | Deméritos, errores |
| `--verde` | #1a7a45 | Reconocimientos, éxito |
| `--dorado` | #c9942a | Elementos destacados |

---

## 🔔 Sistema de Alertas

| Deméritos | Nivel | Acción |
|-----------|-------|--------|
| 3 | Aviso | Reflexión escrita |
| 6 | Medio | Comunicación a familia |
| 10 | Alto | Suspensión de privilegios |
| 15 | Crítico | ⚠️ No puede ser promovido |

---

## 👥 Roles del Sistema

| Rol | Permisos |
|-----|---------|
| **Maestro/a** | Ver sus alumnos, registrar deméritos/méritos/redenciones |
| **Coordinador/a** | Dashboard completo, estadísticas, exportaciones |
| **Subdirector/a** | Acceso administrativo, ver maestros |
| **Director/a** | Acceso total, panel de administración |

> **Nota**: Todos los maestros pueden registrar deméritos a cualquier alumno. Si el alumno no es de su sección, se muestra aviso de "docente externo".

---

## 📄 Licencia

Sistema desarrollado para uso institucional del **Instituto Nacional San Luis** bajo las regulaciones del **Ministerio de Educación de El Salvador**.
