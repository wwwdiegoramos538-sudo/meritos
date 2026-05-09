import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString('es-SV', {
    year: 'numeric', month: '2-digit', day: '2-digit'
  })
}

export function formatDateTime(date: Date | string) {
  return new Date(date).toLocaleString('es-SV', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit'
  })
}

export const ESPECIALIDADES: Record<string, string> = {
  'G':   'General',
  'APS': 'Salud y Bienestar Social',
  'SE':  'Sistemas Eléctricos',
  'LyA': 'Logística y Aduanas',
  'AC':  'Administrativo Contable',
  'DS':  'Desarrollo de Software',
  'DG':  'Diseño Gráfico',
}

export const ROLES_DISPLAY: Record<string, string> = {
  'director':      'Director/a',
  'administrador': 'Coordinador/a',
  'docente':       'Maestro/a',
}

export const NIVEL_LABEL: Record<number, string> = {
  1: 'Primer Año',
  2: 'Segundo Año',
  3: 'Tercer Año',
}
