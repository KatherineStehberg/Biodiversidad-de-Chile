// Cliente del gestor de alianzas (API Go en el repo biodiversidad-alianzas-api).
// Las llamadas pasan por /api/alianzas/... (ver src/app/api/alianzas/[...path]/route.ts)
// con el token de la sesión de Supabase del usuario.

export type AllianceStatus =
  | 'contacto_inicial'
  | 'en_conversacion'
  | 'propuesta_enviada'
  | 'acuerdo'
  | 'descartada'

export const ALLIANCE_STATUSES: AllianceStatus[] = [
  'contacto_inicial',
  'en_conversacion',
  'propuesta_enviada',
  'acuerdo',
  'descartada',
]

export const STATUS_LABELS: Record<AllianceStatus, string> = {
  contacto_inicial: 'Contacto inicial',
  en_conversacion: 'En conversación',
  propuesta_enviada: 'Propuesta enviada',
  acuerdo: 'Acuerdo',
  descartada: 'Descartada',
}

export type OrgKind = 'ong' | 'empresa' | 'municipio' | 'universidad' | 'otro'

export const ORG_KIND_LABELS: Record<OrgKind, string> = {
  ong: 'ONG / Fundación',
  empresa: 'Empresa',
  municipio: 'Municipio',
  universidad: 'Universidad',
  otro: 'Otro',
}

export interface Organization {
  id: string
  name: string
  kind: OrgKind
  region: string
  website: string
  created_at: string
}

export interface Alliance {
  id: string
  organization_id: string
  title: string
  status: AllianceStatus
  notes: string
  created_at: string
  updated_at: string
  next_statuses: AllianceStatus[]
}

export interface AllianceEvent {
  id: string
  alliance_id: string
  from_status: AllianceStatus | null
  to_status: AllianceStatus
  comment: string
  actor: string
  created_at: string
}

export interface NewOrganization {
  name: string
  kind: OrgKind
  region: string
  website: string
}

export interface NewAlliance {
  organization_id: string
  title: string
  notes: string
}

/** Error con el formato de la API: {"error": {"code", "message", "field"?}}. */
export class AlianzasApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public field?: string,
  ) {
    super(message)
    this.name = 'AlianzasApiError'
  }
}

async function request<T>(token: string, method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api/alianzas/${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    })
  } catch {
    throw new AlianzasApiError(0, 'network_error', 'No se pudo conectar con el portal.')
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const err = data?.error
    throw new AlianzasApiError(
      res.status,
      err?.code ?? 'unknown_error',
      err?.message ?? `Error ${res.status}`,
      err?.field,
    )
  }
  return data as T
}

export const alianzasApi = {
  listOrganizations: (token: string) =>
    request<{ items: Organization[] }>(token, 'GET', 'organizations').then(r => r.items),

  createOrganization: (token: string, input: NewOrganization) =>
    request<Organization>(token, 'POST', 'organizations', input),

  listAlliances: (token: string) =>
    request<{ items: Alliance[] }>(token, 'GET', 'alliances').then(r => r.items),

  createAlliance: (token: string, input: NewAlliance) =>
    request<Alliance>(token, 'POST', 'alliances', input),

  transition: (token: string, allianceId: string, to: AllianceStatus, comment: string) =>
    request<Alliance>(token, 'POST', `alliances/${allianceId}/transitions`, { to, comment }),

  listEvents: (token: string, allianceId: string) =>
    request<{ items: AllianceEvent[] }>(token, 'GET', `alliances/${allianceId}/events`).then(r => r.items),
}

/** Mensaje claro para mostrar en pantalla según el error. */
export function describeError(err: unknown): string {
  if (!(err instanceof AlianzasApiError)) return 'Ocurrió un error inesperado.'
  switch (err.code) {
    case 'unauthorized':
      return 'Tu sesión no es válida. Vuelve a iniciar sesión.'
    case 'forbidden':
      return 'Tu usuario no es administrador del gestor de alianzas.'
    case 'api_unavailable':
      return 'No se pudo conectar con la API del gestor. ¿Está corriendo? Revisa docs/alianzas.md.'
    case 'not_configured':
      return 'El gestor de alianzas no está configurado en este entorno (falta ALIANZAS_API_URL).'
    default:
      return err.message
  }
}
