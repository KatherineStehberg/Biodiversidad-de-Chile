/** Datos públicos de contacto del portal. */

/**
 * Correo de contacto publicado en el portal.
 * Se puede cambiar con NEXT_PUBLIC_CONTACT_EMAIL sin tocar el código.
 */
export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || 'holabiodiversidad@gmail.com'

/** Enlace a /contact con el asunto ya rellenado. */
export function contactHref(asunto: string) {
  return `/contact?asunto=${encodeURIComponent(asunto)}`
}
