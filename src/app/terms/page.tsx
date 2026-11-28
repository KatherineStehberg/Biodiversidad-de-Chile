import type { Metadata } from 'next'
import TermsOfUse from '@/components/legal/TermsOfUse'

export const metadata: Metadata = {
  title: 'Términos de Uso | Biodiversidad.cl',
  description: 'Términos de Uso del portal Biodiversidad.cl.',
  alternates: { canonical: '/terms' },
}

export default function TermsPage() {
  return <TermsOfUse />
}
