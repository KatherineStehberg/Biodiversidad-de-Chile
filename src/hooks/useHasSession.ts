'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

/**
 * Indica si hay una sesión iniciada en Supabase.
 * Devuelve null mientras se comprueba, para no mostrar un destino equivocado.
 */
export function useHasSession(): boolean | null {
  const [hasSession, setHasSession] = useState<boolean | null>(null)

  useEffect(() => {
    let active = true
    supabase.auth
      .getSession()
      .then(({ data }) => active && setHasSession(!!data.session))
      .catch(() => active && setHasSession(false))
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setHasSession(!!session)
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  return hasSession
}
