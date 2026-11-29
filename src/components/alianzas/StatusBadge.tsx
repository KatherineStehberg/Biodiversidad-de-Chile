import { STATUS_LABELS, type AllianceStatus } from '@/lib/alianzas-api'

export const STATUS_STYLES: Record<AllianceStatus, string> = {
  contacto_inicial: 'bg-sky-900/30 text-sky-300 border-sky-700/40',
  en_conversacion: 'bg-amber-900/30 text-amber-300 border-amber-700/40',
  propuesta_enviada: 'bg-violet-900/30 text-violet-300 border-violet-700/40',
  acuerdo: 'bg-green-900/30 text-green-300 border-green-700/40',
  descartada: 'bg-neutral-800 text-gray-400 border-neutral-700',
}

export default function StatusBadge({ status }: { status: AllianceStatus }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${STATUS_STYLES[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  )
}
