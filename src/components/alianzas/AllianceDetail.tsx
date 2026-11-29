'use client'

import { useEffect, useState } from 'react'
import {
  alianzasApi,
  describeError,
  STATUS_LABELS,
  type Alliance,
  type AllianceEvent,
  type AllianceStatus,
  type Organization,
} from '@/lib/alianzas-api'
import StatusBadge from './StatusBadge'

const dateFormat = new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium', timeStyle: 'short' })

interface Props {
  token: string
  alliance: Alliance
  organization?: Organization
  onChanged: (updated: Alliance) => void
}

export default function AllianceDetail({ token, alliance, organization, onChanged }: Props) {
  const [events, setEvents] = useState<AllianceEvent[]>([])
  const [eventsError, setEventsError] = useState('')
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState<AllianceStatus | null>(null)
  const [actionError, setActionError] = useState('')

  // Recarga el historial cada vez que la alianza cambia de estado.
  useEffect(() => {
    let cancelled = false
    alianzasApi
      .listEvents(token, alliance.id)
      .then(items => { if (!cancelled) { setEvents(items); setEventsError('') } })
      .catch(err => { if (!cancelled) setEventsError(describeError(err)) })
    return () => { cancelled = true }
  }, [token, alliance.id, alliance.updated_at])

  async function move(to: AllianceStatus) {
    setBusy(to)
    setActionError('')
    try {
      const updated = await alianzasApi.transition(token, alliance.id, to, comment)
      setComment('')
      onChanged(updated)
    } catch (err) {
      setActionError(describeError(err))
    } finally {
      setBusy(null)
    }
  }

  const isFinal = alliance.next_statuses.length === 0

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 space-y-5">
      <div>
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-white font-semibold text-lg leading-snug">{alliance.title}</h2>
          <StatusBadge status={alliance.status} />
        </div>
        <p className="text-gray-400 text-sm mt-1">
          {organization?.name ?? 'Organización desconocida'}
          {organization?.region ? ` · ${organization.region}` : ''}
        </p>
        {alliance.notes && <p className="text-gray-300 text-sm mt-3">{alliance.notes}</p>}
      </div>

      {/* Acciones: solo los estados que la API permite desde el actual */}
      <div className="border-t border-neutral-800 pt-4">
        {isFinal ? (
          <p className="text-sm text-gray-400">
            Esta alianza está en un estado final ({STATUS_LABELS[alliance.status].toLowerCase()}).
          </p>
        ) : (
          <div className="space-y-3">
            <label className="block">
              <span className="text-xs text-gray-400 uppercase tracking-wide">Comentario del cambio (opcional)</span>
              <textarea
                value={comment}
                onChange={e => setComment(e.target.value)}
                rows={2}
                maxLength={1000}
                placeholder="Ej.: Reunión con el equipo de la fundación"
                className="mt-1 w-full rounded-lg bg-neutral-950 border border-neutral-700 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-green-600"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              {alliance.next_statuses.map(to => (
                <button
                  key={to}
                  type="button"
                  disabled={busy !== null}
                  onClick={() => move(to)}
                  className={`text-sm px-4 py-2 rounded-lg transition disabled:opacity-50 ${
                    to === 'descartada'
                      ? 'bg-neutral-800 hover:bg-neutral-700 text-gray-200 border border-neutral-700'
                      : 'bg-green-700 hover:bg-green-600 text-white'
                  }`}
                >
                  {busy === to ? 'Guardando…' : `Pasar a «${STATUS_LABELS[to]}»`}
                </button>
              ))}
            </div>
          </div>
        )}
        {actionError && <p role="alert" className="mt-3 text-sm text-red-400">{actionError}</p>}
      </div>

      {/* Historial */}
      <div className="border-t border-neutral-800 pt-4">
        <h3 className="text-white font-semibold text-sm mb-3">Historial</h3>
        {eventsError ? (
          <p className="text-sm text-red-400">{eventsError}</p>
        ) : (
          <ol className="relative border-l border-neutral-700 ml-1.5 space-y-4">
            {events.map(ev => (
              <li key={ev.id} className="ml-4">
                <span className="absolute -left-[5px] mt-1.5 w-2.5 h-2.5 rounded-full bg-green-500" />
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  {ev.from_status ? (
                    <>
                      <StatusBadge status={ev.from_status} />
                      <span className="text-gray-500">→</span>
                    </>
                  ) : (
                    <span className="text-gray-400">Creada en</span>
                  )}
                  <StatusBadge status={ev.to_status} />
                </div>
                {ev.comment && <p className="text-gray-300 text-sm mt-1">{ev.comment}</p>}
                <p className="text-gray-500 text-xs mt-0.5">
                  {dateFormat.format(new Date(ev.created_at))} · {ev.actor}
                </p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  )
}
