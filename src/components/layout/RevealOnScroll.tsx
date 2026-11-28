'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Hace aparecer suavemente cada <section> de la página al entrar en pantalla.
 * Respeta «reducir movimiento» del sistema (ver .reveal en globals.css).
 */
export default function RevealOnScroll() {
  const pathname = usePathname()

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const sections = Array.from(document.querySelectorAll<HTMLElement>('body section'))
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' },
    )
    sections.forEach((s) => {
      s.classList.add('reveal')
      observer.observe(s)
    })
    return () => observer.disconnect()
  }, [pathname])

  return null
}
