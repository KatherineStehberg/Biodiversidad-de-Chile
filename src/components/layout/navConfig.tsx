import {
  FaHome, FaUserTie, FaShoppingCart, FaBook, FaHandsHelping, FaClipboardCheck,
} from 'react-icons/fa'
import { FiCpu } from 'react-icons/fi'
import type { ReactNode } from 'react'

export type NavItem = {
  label: string
  href: string
  description?: string
  icon: ReactNode
}

export const homeItem: NavItem = {
  label: 'Inicio',
  href: '/',
  icon: <FaHome className="size-4" />,
}

/** Secciones de la comunidad, agrupadas bajo «Explorar». */
export const exploreItems: NavItem[] = [
  { label: 'Consultores', href: '/consultores', description: 'Profesionales y ofertas de trabajo', icon: <FaUserTie className="size-4" /> },
  { label: 'Marketplace', href: '/marketplace', description: 'Productos ecológicos', icon: <FaShoppingCart className="size-4" /> },
  { label: 'Educación', href: '/educacion', description: 'Cursos, guías y webinars', icon: <FaBook className="size-4" /> },
  { label: 'Campañas', href: '/campanas', description: 'Proyectos ambientales de la comunidad', icon: <FaHandsHelping className="size-4" /> },
]

/** Servicios de Biodiversidad.cl. */
export const serviceItems: NavItem[] = [
  { label: 'Tecnología', href: '/tecnologia', icon: <FiCpu className="size-4" /> },
  { label: 'Diagnóstico Express', href: '/landing', icon: <FaClipboardCheck className="size-4" /> },
]

export const membershipItem = { label: 'Ver membresías', href: '/membresias' }

export function isActivePath(pathname: string, href: string) {
  return pathname === href || (href !== '/' && pathname.startsWith(href))
}
