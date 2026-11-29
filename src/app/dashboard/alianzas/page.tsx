'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import {
  ALLIANCE_STATUSES,
  alianzasApi,
  AlianzasApiError,
  describeError,
  STATUS_LABELS,
  type Alliance,
  type AllianceStatus,
  type Organization,
} from '@/lib/alianzas-api'
import StatusBadge from '@/components/alianzas/StatusBadge'
import AllianceDetail from '@/components/alianzas/AllianceDetail'
import NewOrganizationForm from '@/components/alianzas/NewOrganizationForm'
import NewAllianceForm from '@/components/alianzas/NewAllianceForm'

type Filter = AllianceStatus | 'todas'
type Panel = 'detalle' | 'organizacion' | 'alianza'

// Gestor de alianzas: solo para administradores. Los datos vienen de la API Go
// (repo biodiversidad-alianzas-api), que valida el token y los permisos.
export default function AlianzasPage() {
  const router = useRouter()
  const [token, setToken] = useState<string | null>(null)
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [alliances, setAlliances] = useState<Alliance[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<AlianzasApiError | Error | null>(null)
  const [filter, setFilter] = useState<Filter>('todas')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [panel, setPanel] = useState<Panel>('detalle')
  const [lastOrgId, setLastOrgId] = useState<string | undefined>()

  // 1. Sesión: sin sesión, al login. El token es el mismo de las rutas /api/*.
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) router.replace('/login')
      else setToken(session.access_token)
    })
  }, [router])

  // 2. Datos: organizaciones y alianzas en paralelo.
  const load = useCallback(async (accessToken: string) => {
    try {
      const [orgs, items] = await Promise.all([
        alianzasApi.listOrganizations(accessToken),
        alianzasApi.listAlliances(accessToken),
      ])
      setOrganizations(orgs)
      setAlliances(items)
      setLoadError(null)
    } catch (err) {
      setLoadError(err instanceof Error ? err : new Error(String(err)))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (token) load(token)
  }, [token, load])

  const orgById = useMemo(() => new Map(organizations.map(o => [o.id, o])), [organizations])

  const counts = useMemo(() => {
    const c = Object.fromEntries(ALLIANCE_STATUSES.map(s => [s, 0])) as Record<AllianceStatus, number>
    for (const a of alliances) c[a.status]++
    return c
  }, [alliances])

  // Lo más reciente primero.
  const visible = useMemo(
    () => alliances
      .filter(a => filter === 'todas' || a.status === filter)
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at)),
    [alliances, filter],
  )

  const selected = alliances.find(a => a.id === selectedId) ?? null

  function replaceAlliance(updated: Alliance) {
    setAlliances(prev => prev.map(a => (a.id === updated.id ? updated : a)))
  }

  if (!token || loading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-950 py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white">Gestor de alianzas</h1>
            <p className="text-gray-400 text-sm mt-0.5">
              Organizaciones con las que trabaja Biodiversidad.cl, desde el primer contacto hasta el acuerdo.
            </p>
          </div>
          {!loadError && (
            <div className="flex gap-3">
              <button type="button" onClick={() => setPanel('organizacion')}
                className="text-sm px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg transition border border-neutral-700">
                + Organización
              </button>
              <button type="button" onClick={() => setPanel('alianza')}
                className="text-sm px-4 py-2 bg-green-700 hover:bg-green-600 text-white rounded-lg transition">
                + Alianza
              </button>
            </div>
          )}
        </div>

        {loadError ? (
          <div role="alert" className="p-5 bg-red-900/20 border border-red-800/40 rounded-xl">
            <h2 className="text-red-300 font-semibold mb-1">No se pudo cargar el gestor</h2>
            <p className="text-gray-300 text-sm">{describeError(loadError)}</p>
            {/* Reintentar solo sirve si el problema es de conexión, no de permisos. */}
            {!(loadError instanceof AlianzasApiError && [401, 403].includes(loadError.status)) && (
              <button type="button" onClick={() => { setLoading(true); load(token) }}
                className="mt-3 text-sm text-green-400 hover:text-green-300 font-medium">
                Reintentar →
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Filtro por estado, con cuántas alianzas hay en cada uno */}
            <div className="flex flex-wrap gap-2 mb-6">
              <FilterChip active={filter === 'todas'} onClick={() => setFilter('todas')}
                label="Todas" count={alliances.length} />
              {ALLIANCE_STATUSES.map(s => (
                <FilterChip key={s} active={filter === s} onClick={() => setFilter(s)}
                  label={STATUS_LABELS[s]} count={counts[s]} />
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              <ul className="lg:col-span-2 space-y-3">
                {visible.length === 0 && (
                  <li className="text-sm text-gray-400 p-5 bg-neutral-900 border border-neutral-800 rounded-xl">
                    No hay alianzas en este estado.
                  </li>
                )}
                {visible.map(a => (
                  <li key={a.id}>
                    <button type="button"
                      onClick={() => { setSelectedId(a.id); setPanel('detalle') }}
                      className={`w-full text-left p-4 rounded-xl border transition ${
                        a.id === selectedId && panel === 'detalle'
                          ? 'bg-neutral-800 border-green-700/60'
                          : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700'
                      }`}>
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-white font-medium leading-snug">{a.title}</span>
                        <StatusBadge status={a.status} />
                      </div>
                      <span className="block text-gray-400 text-sm mt-1">
                        {orgById.get(a.organization_id)?.name ?? '—'}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <div className="lg:col-span-3">
                {panel === 'organizacion' && (
                  <NewOrganizationForm token={token}
                    onCancel={() => setPanel('detalle')}
                    onCreated={org => {
                      setOrganizations(prev => [...prev, org])
                      setLastOrgId(org.id)
                      setPanel('alianza')
                    }} />
                )}
                {panel === 'alianza' && (
                  <NewAllianceForm key={lastOrgId ?? 'nueva'} token={token} organizations={organizations}
                    defaultOrganizationId={lastOrgId}
                    onCancel={() => setPanel('detalle')}
                    onCreated={a => {
                      setAlliances(prev => [a, ...prev])
                      setFilter('todas')
                      setSelectedId(a.id)
                      setPanel('detalle')
                    }} />
                )}
                {panel === 'detalle' && (selected ? (
                  <AllianceDetail token={token} alliance={selected}
                    organization={orgById.get(selected.organization_id)}
                    onChanged={replaceAlliance} />
                ) : (
                  <div className="p-8 text-center text-gray-400 text-sm bg-neutral-900 border border-dashed border-neutral-800 rounded-xl">
                    Elige una alianza para ver su historial y avanzarla de estado.
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function FilterChip({ active, onClick, label, count }: {
  active: boolean; onClick: () => void; label: string; count: number
}) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`text-sm px-3 py-1.5 rounded-full border transition ${
        active
          ? 'bg-green-900/40 text-green-200 border-green-700/60'
          : 'bg-neutral-900 text-gray-300 border-neutral-800 hover:border-neutral-700'
      }`}>
      {label} <span className="text-gray-500">{count}</span>
    </button>
  )
}
