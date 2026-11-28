'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import UserMenu from './UserMenu'
import { exploreItems, homeItem, isActivePath, membershipItem, serviceItems, type NavItem } from './navConfig'

export default function MobileMenu({ onClose }: { onClose: () => void }) {
  const pathname = usePathname()

  const row = (item: NavItem) => {
    const active = isActivePath(pathname, item.href)
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onClose}
        className={`flex min-h-11 items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors duration-200 ${
          active ? 'bg-green-600/20 text-green-400' : 'text-gray-300 hover:bg-white/5 hover:text-white'
        }`}
      >
        {item.icon}
        {item.label}
      </Link>
    )
  }

  return (
    <div className="mobile-menu absolute top-full left-0 w-full max-h-[calc(100vh-4rem)] overflow-y-auto bg-neutral-950/98 border-t border-neutral-800 backdrop-blur-xl text-white flex flex-col p-4 gap-1 z-40 shadow-2xl">
      {row(homeItem)}

      <p className="mt-3 mb-1 px-4 text-[11px] font-bold uppercase tracking-widest text-gray-500">Explorar</p>
      {exploreItems.map(row)}

      <p className="mt-3 mb-1 px-4 text-[11px] font-bold uppercase tracking-widest text-gray-500">Servicios</p>
      {serviceItems.map(row)}

      <Link
        href={membershipItem.href}
        onClick={onClose}
        className="mt-4 flex min-h-11 items-center justify-center rounded-full bg-[#1b8415] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-600"
      >
        {membershipItem.label}
      </Link>

      <div className="mt-3 border-t border-neutral-800 pt-3">
        <UserMenu />
      </div>
    </div>
  )
}
