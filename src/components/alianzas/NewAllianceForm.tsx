'use client'

import { useState, type FormEvent } from 'react'
import { alianzasApi, describeError, type Alliance, type Organization } from '@/lib/alianzas-api'

const inputClass =
  'mt-1 w-full rounded-lg bg-neutral-950 border border-neutral-700 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-green-600'

interface Props {
  token: string
  organizations: Organization[]
  defaultOrganizationId?: string
  onCreated: (alliance: Alliance) => void
  onCancel: () => void
}

export default function NewAllianceForm({ token, organizations, defaultOrganizationId, onCreated, onCancel }: Props) {
  const [organizationId, setOrganizationId] = useState(defaultOrganizationId ?? organizations[0]?.id ?? '')
  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      onCreated(await alianzasApi.createAlliance(token, { organization_id: organizationId, title, notes }))
    } catch (err) {
      setError(describeError(err))
    } finally {
      setSaving(false)
    }
  }

  if (organizations.length === 0) {
    return (
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 text-sm text-gray-400">
        Primero registra una organización.
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 space-y-4">
      <h2 className="text-white font-semibold">Nueva alianza</h2>
      <p className="text-gray-400 text-sm -mt-2">Toda alianza empieza en «Contacto inicial».</p>
      <label className="block">
        <span className="text-xs text-gray-400 uppercase tracking-wide">Organización</span>
        <select value={organizationId} onChange={e => setOrganizationId(e.target.value)} className={inputClass}>
          {organizations.map(o => (
            <option key={o.id} value={o.id}>{o.name}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="text-xs text-gray-400 uppercase tracking-wide">Título</span>
        <input value={title} onChange={e => setTitle(e.target.value)} required maxLength={200}
          placeholder="Monitoreo de aves 2027" className={inputClass} />
      </label>
      <label className="block">
        <span className="text-xs text-gray-400 uppercase tracking-wide">Notas (opcional)</span>
        <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} maxLength={2000}
          className={inputClass} />
      </label>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={saving}
          className="text-sm px-4 py-2 bg-green-700 hover:bg-green-600 text-white rounded-lg transition disabled:opacity-50">
          {saving ? 'Guardando…' : 'Abrir alianza'}
        </button>
        <button type="button" onClick={onCancel}
          className="text-sm px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg transition border border-neutral-700">
          Cancelar
        </button>
      </div>
    </form>
  )
}
