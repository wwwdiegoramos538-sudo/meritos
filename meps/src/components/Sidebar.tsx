'use client'
import { useAuth } from '@/context/AuthContext'
import { usePathname } from 'next/navigation'
import Link from 'next/link'

interface SidebarProps { isOpen: boolean; onClose: () => void }

const NAV: Record<string, { href: string; label: string; icon: string }[]> = {
  docente: [
    { href: '/dashboard',                    label: 'Dashboard',          icon: '🏠' },
    { href: '/dashboard/estudiantes',        label: 'Mis Estudiantes',    icon: '👥' },
    { href: '/dashboard/demeritos/nuevo',    label: 'Nuevo Demérito',     icon: '⚠️' },
    { href: '/dashboard/reconocimientos/nuevo', label: 'Nuevo Reconocimiento', icon: '🏆' },
    { href: '/dashboard/demeritos',          label: 'Historial Deméritos',icon: '📋' },
    { href: '/dashboard/reconocimientos',    label: 'Reconocimientos',    icon: '🎖️' },
    { href: '/dashboard/notificaciones',     label: 'Notificaciones',     icon: '🔔' },
  ],
  coordinador: [
    { href: '/dashboard',                    label: 'Dashboard',          icon: '📊' },
    { href: '/dashboard/estudiantes',        label: 'Estudiantes',        icon: '👥' },
    { href: '/dashboard/demeritos',          label: 'Deméritos',          icon: '⚠️' },
    { href: '/dashboard/reconocimientos',    label: 'Reconocimientos',    icon: '🏆' },
    { href: '/dashboard/reportes',           label: 'Reportes',           icon: '📈' },
    { href: '/dashboard/notificaciones',     label: 'Notificaciones',     icon: '🔔' },
  ],
  subdirector: [
    { href: '/dashboard',                    label: 'Dashboard',          icon: '📊' },
    { href: '/dashboard/estudiantes',        label: 'Estudiantes',        icon: '👥' },
    { href: '/dashboard/demeritos',          label: 'Deméritos',          icon: '⚠️' },
    { href: '/dashboard/reconocimientos',    label: 'Reconocimientos',    icon: '🏆' },
    { href: '/dashboard/reportes',           label: 'Reportes',           icon: '📈' },
    { href: '/dashboard/maestros',           label: 'Maestros',           icon: '👨‍🏫' },
    { href: '/dashboard/admin',              label: 'Administración',     icon: '⚙️' },
    { href: '/dashboard/notificaciones',     label: 'Notificaciones',     icon: '🔔' },
  ],
  director: [
    { href: '/dashboard',                    label: 'Dashboard',          icon: '📊' },
    { href: '/dashboard/estudiantes',        label: 'Estudiantes',        icon: '👥' },
    { href: '/dashboard/demeritos',          label: 'Deméritos',          icon: '⚠️' },
    { href: '/dashboard/reconocimientos',    label: 'Reconocimientos',    icon: '🏆' },
    { href: '/dashboard/reportes',           label: 'Reportes',           icon: '📈' },
    { href: '/dashboard/maestros',           label: 'Maestros',           icon: '👨‍🏫' },
    { href: '/dashboard/admin',              label: 'Administración',     icon: '⚙️' },
    { href: '/dashboard/notificaciones',     label: 'Notificaciones',     icon: '🔔' },
  ],
}

const ROLE_LABEL: Record<string, string> = {
  docente: 'Maestro/a', coordinador: 'Coordinador/a',
  subdirector: 'Subdirector/a', director: 'Director/a',
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user, sessionRole, logout } = useAuth()
  const pathname = usePathname()
  const items = NAV[sessionRole ?? 'docente'] ?? NAV.docente

  const isActive = (href: string) =>
    href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(href)

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div onClick={onClose} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)',
          zIndex: 39, display: 'block'
        }} />
      )}

      <aside style={{
        width: 242,
        minHeight: '100vh',
        background: 'linear-gradient(175deg, var(--azul-dark) 0%, var(--azul) 60%, #1565c0 100%)',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        left: 0, top: 0, bottom: 0,
        zIndex: 40,
        boxShadow: '4px 0 20px rgba(0,0,0,.18)',
        transition: 'transform .28s cubic-bezier(.4,0,.2,1)',
        transform: isOpen ? 'translateX(0)' : undefined,
      }}>

        {/* Logo area */}
        <div style={{ padding: '22px 18px 16px', borderBottom: '1px solid rgba(255,255,255,.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 42, height: 42, background: 'rgba(255,255,255,.18)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>🏫</div>
            <div>
              <div style={{ color: '#fff', fontWeight: 800, fontSize: 15, lineHeight: 1.1 }}>INSL</div>
              <div style={{ color: 'rgba(255,255,255,.55)', fontSize: 10, fontWeight: 600, letterSpacing: '.5px' }}>SISTEMA MEPS</div>
            </div>
          </div>
        </div>

        {/* User info */}
        <div style={{ padding: '14px 18px 12px', borderBottom: '1px solid rgba(255,255,255,.1)' }}>
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,.45)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.6px', marginBottom: 6 }}>Sesión activa</div>
          <div style={{ color: '#fff', fontWeight: 700, fontSize: 13, lineHeight: 1.3 }}>
            {user?.nombre?.split(' ').slice(0,3).join(' ')}
          </div>
          <div style={{ marginTop: 6 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'rgba(250,141,8,.28)', borderRadius: 20, padding: '3px 10px' }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--naranja-clr)', display: 'inline-block' }}></span>
              <span style={{ color: 'var(--naranja-clr)', fontSize: 11, fontWeight: 700 }}>{ROLE_LABEL[sessionRole??'docente']}</span>
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: '10px 10px', overflowY: 'auto' }}>
          {items.map(item => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`sidebar-link${isActive(item.href) ? ' active' : ''}`}
            >
              <span style={{ fontSize: 16, width: 20, textAlign: 'center', flexShrink: 0 }}>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div style={{ padding: '10px 10px 16px', borderTop: '1px solid rgba(255,255,255,.1)' }}>
          <Link href="/select-role" className="sidebar-link" onClick={onClose}>
            <span style={{ fontSize: 16, width: 20, textAlign: 'center' }}>🔄</span>
            <span>Cambiar Rol</span>
          </Link>
          <button
            onClick={logout}
            className="sidebar-link"
            style={{ width: '100%', border: 'none', background: 'none', textAlign: 'left', cursor: 'pointer', color: 'rgba(255,255,255,.65)' }}
          >
            <span style={{ fontSize: 16, width: 20, textAlign: 'center' }}>🚪</span>
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>
    </>
  )
}
