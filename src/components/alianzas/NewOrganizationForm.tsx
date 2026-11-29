'use client'

import { useState, type FormEvent } from 'react'
import {
  alianzasApi,
  describeError,
  ORG_KIND_LABELS,
  type OrgKind,
  type Organization,
} from '@/lib/alianzas-api'

const inputClass =
  'mt-1 w-full rounded-lg bg-neutral-950 border border-neutral-700 px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-green-600'

interface Props {
  token: string
  onCreated: (org: Organization) => void
  onCancel: () => void
}

export default function NewOrganizationForm({ token, onCreated, onCancel }: Props) {
  const [name, setName] = useState('')
  const [kind, setKind] = useState<OrgKind>('ong')
  const [region, setRegion] = useState('')
  const [website, setWebsite] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      onCreated(await alianzasApi.createOrganization(token, { name, kind, region, website }))
    } catch (err) {
      setError(describeError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 space-y-4">
      <h2 className="text-white font-semibold">Registrar organización</h2>
      <label className="block">
        <span className="text-xs text-gray-400 uppercase tracking-wide">Nombre</span>
        <input value={name} onChange={e => setName(e.target.value)} required maxLength={200}
          placeholder="Fundación Humedal Sur (ficticia)" className={inputClass} />
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="text-xs text-gray-400 uppercase tracking-wide">Tipo</span>
          <select value={kind} onChange={e => setKind(e.target.value as OrgKind)} className={inputClass}>
            {Object.entries(ORG_KIND_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-xs text-gray-400 uppercase tracking-wide">Región</span>
          <input value={region} onChange={e => setRegion(e.target.value)} maxLength={100}
            placeholder="Los Ríos" className={inputClass} />
        </label>
      </div>
      <label className="block">
        <span className="text-xs text-gray-400 uppercase tracking-wide">Sitio web (opcional)</span>
        <input value={website} onChange={e => setWebsite(e.target.value)} maxLength={300}
          placeholder="https://example.org" className={inputClass} />
      </label>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={saving}
          className="text-sm px-4 py-2 bg-green-700 hover:bg-green-600 text-white rounded-lg transition disabled:opacity-50">
          {saving ? 'Guardando…' : 'Registrar'}
        </button>
        <button type="button" onClick={onCancel}
          className="text-sm px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg transition border border-neutral-700">
          Cancelar
        </button>
      </div>
    </form>
  )
}
