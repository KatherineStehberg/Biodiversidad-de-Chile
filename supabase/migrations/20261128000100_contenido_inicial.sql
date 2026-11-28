-- ============================================================================
-- Contenido inicial del portal Biodiversidad.cl
-- ============================================================================
-- NO se aplica sola: revisar y ejecutar a mano en el editor SQL de Supabase
-- (proyecto «Biodiversidad Portal Independiente»).
--
-- Es re-ejecutable: cada INSERT comprueba antes que el registro no exista
-- (por enlace en resources y por título en products), así que correrla dos
-- veces no duplica nada.
--
-- No crea usuarios, consultores, ofertas ni campañas.
--   · El perfil de Katherine Stehberg ya está cargado y aprobado.
--   · El de Josué Valenzuela se crea cuando él tenga cuenta en el portal.
--
-- Enlaces comprobados el 2026-11-28 (responden y muestran la página indicada).
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. Educación (public.resources)
-- ----------------------------------------------------------------------------
INSERT INTO public.resources (title, description, link, "isActive")
SELECT v.title, v.description, v.link, TRUE
FROM (VALUES
  (
    'Blog Biodiversidad.cl',
    'Artículos y noticias de Biodiversidad.cl sobre la naturaleza, los ecosistemas y la conservación en Chile.',
    'https://biodiversidad.cl/blog/'
  ),
  (
    'Biodiversidad — Ministerio del Medio Ambiente',
    'Sección del Ministerio del Medio Ambiente dedicada a la biodiversidad de Chile: políticas, programas y estrategias de conservación.',
    'https://mma.gob.cl/biodiversidad/'
  ),
  (
    'Clasificación de especies según estado de conservación',
    'Sitio oficial del Ministerio del Medio Ambiente con los procesos de clasificación de especies de Chile según su estado de conservación y el acceso al Inventario Nacional de Especies.',
    'https://clasificacionespecies.mma.gob.cl/'
  ),
  (
    'SINIA — Sistema Nacional de Información Ambiental',
    'Información oficial sobre regulación ambiental y estado del medio ambiente en Chile, publicada por el Ministerio del Medio Ambiente.',
    'https://sinia.mma.gob.cl/'
  ),
  (
    'Servicio de Evaluación Ambiental (SEA)',
    'Organismo a cargo del Sistema de Evaluación de Impacto Ambiental (SEIA): guías, normativa y consulta de proyectos.',
    'https://www.sea.gob.cl/'
  )
) AS v (title, description, link)
WHERE NOT EXISTS (
  SELECT 1 FROM public.resources r WHERE r.link = v.link
);

-- ----------------------------------------------------------------------------
-- 2. Marketplace (public.products)
-- ----------------------------------------------------------------------------
-- PENDIENTE: precio. No hay un precio fijo del Diagnóstico Express en el
-- código ni en /landing (allí solo aparecen planes mensuales en UF). Además,
-- products.price es un número sin columna de moneda y la web lo muestra como
-- CLP, así que un valor en UF no se vería bien. Queda en NULL y el catálogo
-- muestra «Precio a consultar».
--
-- seller_id queda en NULL: el catálogo lo muestra como publicado por
-- «Biodiversidad.cl». is_approved = TRUE para que sea visible.
INSERT INTO public.products (title, description, price, category, images, country, city, is_approved)
SELECT
  'Diagnóstico Express de Cumplimiento Ambiental',
  'Servicio de Biodiversidad.cl. En 48 a 72 horas entregamos un diagnóstico claro, una matriz de riesgos y un plan de acción de 30 días para ordenar tu cumplimiento ambiental y reducir la exposición a sanciones. Incluye checklist y levantamiento rápido de evidencias, matriz de riesgos y brechas priorizadas, y plan de 30 días con reunión de cierre. Más información en la página «Diagnóstico Express» del portal.',
  NULL,
  'Servicios',
  '[]'::jsonb,
  'Chile',
  NULL,
  TRUE
WHERE NOT EXISTS (
  SELECT 1 FROM public.products p
  WHERE p.title = 'Diagnóstico Express de Cumplimiento Ambiental'
);

COMMIT;
