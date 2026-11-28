'use client';

import OfferCard from './ui/OfferCard';
import { useState } from 'react';
import OfferSidePanel from './OfferSidePanel';

interface OfferItem {
  id: string;
  title: string;
  description?: string;
  location?: { country?: string; city?: string };
  contact?: string;
  salaryMin?: number;
  salaryMax?: number;
  modality?: string;
  employmentType?: string;
  tags?: string[];
}

export default function OfferGrid({ items }: { items?: OfferItem[] }) {
  const offers = items ?? [];

  const [selected, setSelected] = useState<string | null>(null);
  const selectedOffer = offers.find(c => c.id === selected) || null;

  if (offers.length === 0) {
    return (
      <section className="py-12 px-4 max-w-6xl mx-auto">
        <div className="rounded-2xl border border-dashed border-neutral-700 bg-neutral-900/60 px-6 py-12 text-center">
          <h2 className="text-lg font-semibold text-white">Todavía no hay ofertas de trabajo publicadas</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-gray-400">
            Si buscas consultores ambientales para un proyecto o convocatoria, publica la primera oferta.
          </p>
          <a
            href="#publicar-oferta"
            className="mt-6 inline-flex items-center rounded-full bg-green-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-500"
          >
            + Publicar oferta
          </a>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 px-4 max-w-6xl mx-auto">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {offers.map(offer => (
          <div key={offer.id} onClick={() => setSelected(offer.id)}>
            <OfferCard {...offer} />
          </div>
        ))}
      </div>

      <OfferSidePanel offer={selectedOffer} onClose={() => setSelected(null)} />
    </section>
  );
}
