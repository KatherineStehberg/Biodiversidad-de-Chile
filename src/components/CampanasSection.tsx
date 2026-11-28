'use client'

import Link from 'next/link'
import { useState } from 'react'
import { FiArrowRight, FiHeart, FiUsers, FiShare2, FiCheck } from 'react-icons/fi'
import { useHasSession } from '@/hooks/useHasSession'
import { contactHref } from '@/lib/site'

// ─── Campaña piloto ───────────────────────────────────────────────────────────
// Única campaña publicada por ahora. Las cifras son reales: todavía no hay
// aportes registrados. Cuando existan campañas en Supabase, esta lista debería
// venir de la base de datos.

const PILOT = {
  id: 'campana-piloto',
  title: 'Campaña piloto Biodiversidad.cl',
  /** Nombre corto para el asunto del formulario de contacto. */
  shortName: 'piloto Biodiversidad.cl',
  org: 'Biodiversidad.cl',
  description:
    'Primera campaña de la comunidad Biodiversidad.cl para apoyar la conservación y la educación sobre la biodiversidad de Chile. Estamos definiendo sus metas junto a la comunidad: si quieres apoyar o proponer ideas, escríbenos.',
  image: '/assets/hero/hero-campanas.png',
  raised: 0,
  supporters: 0,
}

const IMPACT_STATS = [
  { value: '1', label: 'Campaña piloto' },
  { value: String(PILOT.supporters), label: 'Personas apoyando' },
  { value: `$${PILOT.raised}`, label: 'Aportes recaudados' },
]

// ─── Compartir ────────────────────────────────────────────────────────────────

function ShareButton() {
  const [copied, setCopied] = useState(false)

  const share = async () => {
    const url = `${window.location.origin}/campanas#${PILOT.id}`
    const data = { title: PILOT.title, text: PILOT.description, url }
    try {
      if (navigator.share) {
        await navigator.share(data)
        return
      }
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch (err) {
      // Si la persona cancela el diálogo de compartir no hacemos nada.
      if (err instanceof DOMException && err.name === 'AbortError') return
      window.prompt('Copia este enlace para compartir la campaña:', url)
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      aria-label="Compartir campaña"
      className="flex items-center gap-1.5 rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-3 text-sm text-gray-400 hover:text-white hover:border-neutral-600 transition-all duration-200"
    >
      {copied ? <FiCheck size={15} className="text-green-400" /> : <FiShare2 size={15} />}
      <span className="hidden sm:inline" aria-live="polite">{copied ? 'Enlace copiado' : 'Compartir'}</span>
    </button>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function CampanasSection() {
  const hasSession = useHasSession()
  const supportHref = contactHref(`Apoyar campaña ${PILOT.shortName}`)
  // No existe aún un formulario para crear campañas: con sesión, se coordina por contacto.
  const createHref = hasSession ? contactHref('Crear una campaña') : '/registro'

  return (
    <>
      {/* ── HERO ── */}
      <section className="relative min-h-[480px] flex items-center justify-center overflow-hidden bg-neutral-950">
        <div className="absolute inset-0 bg-[url('/assets/hero/hero-campanas.png')] bg-cover bg-center opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-950/30 via-neutral-950/20 to-neutral-950" />
        <div className="absolute top-20 left-1/4 h-64 w-64 rounded-full bg-green-600/10 blur-[90px]" />
        <div className="absolute bottom-10 right-1/4 h-48 w-48 rounded-full bg-emerald-500/8 blur-[70px]" />

        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-green-800/40 bg-green-900/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-green-400 mb-6">
            <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
            Comunidad Verde
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-4">
            Súmate a las{' '}
            <span className="bg-gradient-to-r from-green-400 to-emerald-300 bg-clip-text text-transparent">
              Campañas Verdes
            </span>
          </h1>
          <p className="text-gray-400 text-lg max-w-xl mx-auto mb-8">
            Apoya proyectos ambientales de la comunidad y sé parte del cambio. Estamos comenzando con una campaña piloto.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={`#${PILOT.id}`}
              className="inline-flex items-center gap-2 rounded-full bg-green-600 px-7 py-3 font-semibold text-white hover:bg-green-500 transition-colors duration-200"
            >
              Ver campaña
              <FiArrowRight size={16} />
            </a>
            <Link
              href={createHref}
              className="inline-flex items-center gap-2 rounded-full border border-neutral-700 bg-neutral-900/80 backdrop-blur-sm px-7 py-3 font-semibold text-gray-300 hover:border-green-700 hover:text-green-300 transition-all duration-200"
            >
              Crear campaña
            </Link>
          </div>
        </div>
      </section>

      {/* ── CIFRAS ── */}
      <section className="bg-neutral-950 py-10">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-3 gap-3">
            {IMPACT_STATS.map(s => (
              <div key={s.label} className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5 text-center">
                <div className="text-3xl font-extrabold bg-gradient-to-r from-green-400 to-emerald-300 bg-clip-text text-transparent">
                  {s.value}
                </div>
                <div className="text-xs text-gray-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CAMPAÑA PILOTO ── */}
      <section id={PILOT.id} className="scroll-mt-24 bg-neutral-950 pb-16">
        <div className="max-w-5xl mx-auto px-4">
          <div className="group relative rounded-2xl border border-green-800/30 bg-neutral-900 overflow-hidden hover:border-green-700/50 transition-all duration-300">
            <div className="flex flex-col md:flex-row">
              {/* Imagen */}
              <div className="relative md:w-2/5 h-56 md:h-auto overflow-hidden bg-[url('/assets/hero/hero-campanas.png')] bg-cover bg-center">
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/80 to-transparent md:hidden" />
                <span className="absolute top-4 left-4 inline-flex items-center rounded-full bg-neutral-950/85 backdrop-blur-sm border border-yellow-500/50 px-3 py-1 text-xs font-semibold text-yellow-300">
                  Campaña piloto
                </span>
              </div>

              {/* Contenido */}
              <div className="md:w-3/5 p-6 md:p-8 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-gray-500 mb-1">{PILOT.org}</p>
                  <h2 className="text-2xl font-bold text-white mb-3">{PILOT.title}</h2>
                  <p className="text-gray-400 leading-relaxed text-sm mb-6">{PILOT.description}</p>

                  <div className="bg-neutral-800/60 rounded-xl p-4 mb-5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl font-extrabold text-white">${PILOT.raised}</span>
                      <span className="text-sm font-bold text-green-400">0%</span>
                    </div>
                    <div className="w-full bg-neutral-700 rounded-full h-2 mb-2" />
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>Meta: por definir</span>
                      <span className="flex items-center gap-1"><FiUsers size={10} /> {PILOT.supporters} personas apoyando</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Link
                    href={supportHref}
                    className="flex-1 text-center rounded-xl bg-green-600 py-3 text-sm font-bold text-white hover:bg-green-500 transition-colors duration-200"
                  >
                    Donar ahora
                  </Link>
                  <Link
                    href={supportHref}
                    className="flex-1 text-center rounded-xl bg-green-600/15 border border-green-800/30 py-3 text-sm font-semibold text-green-400 hover:bg-green-600 hover:text-white hover:border-green-600 transition-all duration-200"
                  >
                    Apoyar
                  </Link>
                  <ShareButton />
                </div>
                <p className="mt-3 text-xs text-gray-500">
                  Aún no recibimos pagos en línea: al donar o apoyar te llevamos al formulario de contacto.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA CREAR CAMPAÑA ── */}
      <section className="bg-neutral-950 pb-16">
        <div className="max-w-5xl mx-auto px-4">
          <div className="relative rounded-2xl overflow-hidden border border-green-800/30 bg-gradient-to-br from-green-950/60 to-neutral-900 p-8 md:p-12">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-40 w-96 rounded-full bg-green-600/10 blur-[70px]" />
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
              <div className="flex-1 text-center md:text-left">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-green-600/20 border border-green-600/30 mb-4">
                  <FiHeart className="text-green-400" size={22} />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">¿Tienes una causa verde?</h3>
                <p className="text-gray-400 max-w-md">
                  Si eres una ONG, un municipio o un emprendimiento, cuéntanos tu proyecto y te ayudamos a publicarlo como campaña.
                </p>
              </div>
              <div className="flex-1 w-full">
                <ul className="space-y-2 mb-6">
                  {[
                    'Crea tu cuenta o ingresa',
                    'Cuéntanos los datos de tu campaña',
                    'El equipo la revisa y publica',
                    'Comienza a recibir apoyo',
                  ].map((step, i) => (
                    <li key={step} className="flex items-center gap-3 text-sm text-gray-400">
                      <span className="shrink-0 flex h-6 w-6 items-center justify-center rounded-full bg-green-900/40 border border-green-800/40 text-xs font-bold text-green-400">
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ul>
                <Link
                  href={createHref}
                  className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-500 transition-colors duration-200 w-full justify-center md:w-auto"
                >
                  Crear campaña
                  <FiArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
