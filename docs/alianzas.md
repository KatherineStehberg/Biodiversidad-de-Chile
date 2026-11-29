# Gestor de alianzas en el portal

La página `/dashboard/alianzas` es la interfaz en React del gestor de alianzas. Los datos y las reglas viven en una API Go aparte: [`biodiversidad-alianzas-api`](https://github.com/KatherineStehberg/biodiversidad-alianzas-api). Contexto: [ticket #155](https://github.com/KatherineStehberg/ksl-orquestador/issues/155).

> **Estado:** etapa 3. Solo funciona en local, con usuarios y datos **ficticios** del modo de prueba (`NEXT_PUBLIC_USE_MOCK_DATA=true`). La validación con Supabase real y el despliegue llegan en las etapas 4 y 5.

## Cómo encaja

```
Navegador  /dashboard/alianzas  (React, 'use client')
   │  fetch('/api/alianzas/...')  +  Authorization: Bearer <token de la sesión>
   ▼
Servidor Next.js  src/app/api/alianzas/[...path]/route.ts
   │  reenvía a ALIANZAS_API_URL/v1/...  (solo rutas organizations y alliances)
   ▼
API Go  (valida el token y los permisos: 401 / 403)  ──►  Postgres
```

El reenvío pasa por el servidor del portal y no sale directo del navegador, por tres motivos:
- la dirección de la API Go no queda expuesta al navegador;
- no hay que abrir la Content-Security-Policy de `src/middleware.ts`;
- no hay que configurar CORS en la API.

| Archivo | Qué hace |
|---|---|
| `src/app/dashboard/alianzas/page.tsx` | Página: filtro por estado, lista, detalle y formularios |
| `src/components/alianzas/AllianceDetail.tsx` | Detalle: botones con los estados permitidos (`next_statuses`) e historial |
| `src/components/alianzas/NewOrganizationForm.tsx` | Formulario para registrar una organización |
| `src/components/alianzas/NewAllianceForm.tsx` | Formulario para abrir una alianza |
| `src/components/alianzas/StatusBadge.tsx` | Etiqueta de color por estado |
| `src/lib/alianzas-api.ts` | Cliente tipado de la API, con mensajes de error en español |
| `src/app/api/alianzas/[...path]/route.ts` | Reenvío a la API Go |

## Probarlo en local (Windows)

Se necesitan **tres terminales** de PowerShell.

**Terminal 1: base de datos y API Go**, en la carpeta de `biodiversidad-alianzas-api`:

```powershell
terraform -chdir=infra/terraform/local apply
$env:DATABASE_URL   = terraform -chdir=infra/terraform/local output -raw database_url
$env:AUTH_MODE      = "mock"
$env:ADMIN_USER_IDS = "consultor-001"
go run ./cmd/api
```

`consultor-001` es **Ana Martínez García**, la consultora ficticia del modo de prueba del portal. Ella es la administradora del gestor. Carlos (`usuario-001`) no lo es.

**Terminal 2: el portal**, en la carpeta de `Biodiversidad-de-Chile`. La primera vez:

```powershell
$env:CYPRESS_INSTALL_BINARY = "0"; $env:PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD = "1"
npm ci
Copy-Item .env.example .env.local
```

En `.env.local`, deja `NEXT_PUBLIC_USE_MOCK_DATA=true` y define `ALIANZAS_API_URL=http://127.0.0.1:8080`. Luego:

```powershell
npm run dev
```

**Navegador:**
1. Entra a http://localhost:3000/login con `consultor@test.cl` / `test123`.
2. Abre http://localhost:3000/dashboard/alianzas.

## La demo en pantalla

1. **+ Organización** → registra «Fundación Humedal Sur (ficticia)». Al guardar se abre el formulario de alianza con esa organización elegida.
2. **Abrir alianza** → «Monitoreo de aves 2027». Nace en *Contacto inicial*.
3. En el detalle, escribe un comentario y pulsa **Pasar a «En conversación»**, luego a **«Propuesta enviada»** y a **«Acuerdo»**. Solo aparecen los botones que la API permite.
4. El **historial** muestra cada cambio con fecha, comentario y autor (`consultor-001`).
5. Los filtros de arriba cuentan cuántas alianzas hay en cada estado.
6. **Permisos:** cierra sesión y entra como `usuario@test.cl` / `test123`. La página dice «Tu usuario no es administrador del gestor de alianzas» (403 de la API).
7. **API apagada:** detén la API Go (`Ctrl+C`) y recarga. La página explica que no se pudo conectar.

Para limpiar: `Ctrl+C` en las terminales, y en la carpeta de la API `terraform -chdir=infra/terraform/local destroy`.
