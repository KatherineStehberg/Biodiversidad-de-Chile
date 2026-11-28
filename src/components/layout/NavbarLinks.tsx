'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { FiChevronDown } from 'react-icons/fi'
import { exploreItems, homeItem, isActivePath, membershipItem, serviceItems } from './navConfig'

const linkBase =
  'nav-underline relative flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200'

export default function NavbarLinks() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLLIElement>(null)

  const exploreActive = exploreItems.some((i) => isActivePath(pathname, i.href))

  // Cerrar al cambiar de página, al hacer clic fuera o con Escape
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const linkClass = (active: boolean) =>
    `${linkBase} ${active ? 'is-active text-white' : 'text-gray-300 hover:bg-white/5 hover:text-white'}`

  return (
    <ul className="flex items-center gap-1">
      <li>
        <Link href={homeItem.href} className={linkClass(isActivePath(pathname, homeItem.href))}>
          {homeItem.label}
        </Link>
      </li>

      <li ref={wrapRef} className="relative">
        <button
          type="button"
          aria-expanded={open}
          aria-haspopup="true"
          onClick={() => setOpen((v) => !v)}
          className={`${linkClass(exploreActive)} ${open ? 'bg-white/5 text-white' : ''}`}
        >
          Explorar
          <FiChevronDown className={`size-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
        </button>

        {open && (
          <div className="nav-dropdown absolute left-0 top-full mt-3 w-[34rem] grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-neutral-950/95 p-3 shadow-2xl shadow-black/50 backdrop-blur-xl">
            {exploreItems.map((item) => {
              const active = isActivePath(pathname, item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group flex gap-3 rounded-xl p-3 transition-colors duration-200 ${
                    active ? 'bg-green-600/15' : 'hover:bg-white/5'
                  }`}
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-green-900/40 text-green-400 transition-transform duration-200 group-hover:scale-110">
                    {item.icon}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-white">{item.label}</span>
                    <span className="block text-xs text-gray-400">{item.description}</span>
                  </span>
                </Link>
              )
            })}
          </div>
        )}
      </li>

      {serviceItems.map((item) => (
        <li key={item.href}>
          <Link href={item.href} className={linkClass(isActivePath(pathname, item.href))}>
            {item.label}
          </Link>
        </li>
      ))}

      <li className="ml-2">
        <Link
          href={membershipItem.href}
          className={`btn-lift inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold text-white transition-all duration-200 ${
            isActivePath(pathname, membershipItem.href)
              ? 'bg-green-600 ring-2 ring-green-400/40'
              : 'bg-[#1b8415] hover:bg-green-600'
          }`}
        >
          {membershipItem.label}
        </Link>
      </li>
    </ul>
  )
}
