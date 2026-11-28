import type { Metadata } from 'next'
import PrivacyPolicy from '@/components/legal/PrivacyPolicy'

export const metadata: Metadata = {
  title: 'Política de Privacidad | Biodiversidad.cl',
  description: 'Política de Privacidad del portal Biodiversidad.cl.',
  alternates: { canonical: '/privacy' },
}

export default function PrivacyPage() {
  return <PrivacyPolicy />
}
