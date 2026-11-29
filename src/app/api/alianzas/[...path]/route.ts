import { NextRequest, NextResponse } from 'next/server'

// Puente entre el navegador y la API Go del gestor de alianzas
// (repo biodiversidad-alianzas-api). El navegador llama a /api/alianzas/...,
// y este handler reenvía la solicitud a ALIANZAS_API_URL/v1/... con el mismo
// encabezado Authorization. Ventajas:
//  - la dirección de la API Go no se expone al navegador;
//  - no hace falta abrir la Content-Security-Policy ni configurar CORS.
// La API Go es la que valida el token y los permisos (401/403).

// Solo se reenvían las rutas del gestor; cualquier otra responde 404.
const ALLOWED_PATH = /^(organizations|alliances)(\/[0-9A-Za-z-]{1,64})?(\/(transitions|events))?$/
const MAX_BODY_BYTES = 64 * 1024
const TIMEOUT_MS = 10_000

type Params = { params: Promise<{ path: string[] }> }

function apiError(status: number, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status })
}

async function forward(request: NextRequest, { params }: Params) {
  const baseUrl = process.env.ALIANZAS_API_URL
  if (!baseUrl) {
    return apiError(503, 'not_configured', 'El gestor de alianzas no está configurado (falta ALIANZAS_API_URL).')
  }

  const { path } = await params
  const subpath = path.join('/')
  if (!ALLOWED_PATH.test(subpath)) {
    return apiError(404, 'not_found', 'Ruta no encontrada')
  }

  const headers = new Headers({ Accept: 'application/json' })
  const auth = request.headers.get('authorization')
  if (auth) headers.set('Authorization', auth)

  let body: string | undefined
  if (request.method === 'POST') {
    body = await request.text()
    if (body.length > MAX_BODY_BYTES) {
      return apiError(413, 'payload_too_large', 'El cuerpo de la solicitud es demasiado grande')
    }
    headers.set('Content-Type', 'application/json; charset=utf-8')
  }

  const target = `${baseUrl.replace(/\/+$/, '')}/v1/${subpath}${request.nextUrl.search}`
  try {
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body,
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    return new NextResponse(await upstream.text(), {
      status: upstream.status,
      headers: { 'Content-Type': upstream.headers.get('content-type') ?? 'application/json; charset=utf-8' },
    })
  } catch {
    return apiError(503, 'api_unavailable', 'No se pudo conectar con la API del gestor de alianzas.')
  }
}

export const GET = forward
export const POST = forward
