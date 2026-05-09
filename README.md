# Aperture — Biotech IT Service Catalog

A reference IT Service Catalog for a clinical-stage biotech IT operations team. 15 services, ITIL-aligned SLAs, Run / Grow / Transform spend categorization, mock real-time dashboards, and an AI service-discovery agent powered by Claude Haiku 4.5.

Built as a portfolio piece — not a real product, not a real company. Service definitions follow ITIL 4 conventions; financial classification follows the Run / Grow / Transform framework.

## Stack

- React 18 + TypeScript + Vite
- Vercel Edge Functions (V8 isolate runtime, sub-50ms cold start)
- Anthropic Claude Haiku 4.5 via the Messages API
- Hosted on Vercel; DNS via Cloudflare

## Structure

```
catalog/
├── api/
│   └── chat.ts             Vercel Edge Function — AI service-discovery agent
├── src/
│   ├── App.tsx             Page composition
│   ├── main.tsx            Entry
│   ├── index.css           Design system (CSS variables, layout, components)
│   ├── lib/types.ts        ITIL-aligned type definitions
│   ├── data/catalog.ts     15 services, fully populated
│   └── components/
│       ├── AIAgent.tsx     Chat UI for the service-discovery agent
│       ├── ServiceDetail.tsx
│       ├── Dashboard.tsx
│       └── BudgetView.tsx  Run / Grow / Transform visualization
├── vercel.json
├── vite.config.ts
└── package.json
```

## Local development

```bash
npm install
npm run dev          # Frontend only, on http://localhost:5173
```

The AI agent (`/api/chat`) is a Vercel Edge Function. To exercise it locally:

```bash
npm i -g vercel
vercel dev
```

`vercel dev` will prompt for project linkage and load env vars from your Vercel project (or from `.env.local`).

Set the API key in `.env.local`:

```
ANTHROPIC_API_KEY=sk-ant-...
```

## Deployment

1. Push this directory to a new GitHub repo (`catalog`).
2. In the Vercel dashboard: **New Project → Import Git Repository → catalog**. Vercel auto-detects Vite.
3. **Project → Settings → Environment Variables**: add `ANTHROPIC_API_KEY` (Production, Preview, Development).
4. **Project → Settings → Domains**: add `catalog.rithvikburra.com`. Vercel will show the required DNS records.
5. In Cloudflare: add the CNAME shown by Vercel (typically `catalog → cname.vercel-dns.com`). Set the record to **DNS only** (gray cloud) until SSL is confirmed; you can re-enable proxying afterward.
6. Wait for SSL provisioning (~1 minute), then visit `https://catalog.rithvikburra.com`.

## Cost control

Recruiters opening the live demo will trigger calls to the Haiku endpoint. Cost protection lives at three layers:

- **Per-conversation cap.** `api/chat.ts` truncates to the last 16 messages and 4,000 chars per message.
- **Output cap.** `max_tokens: 700`.
- **Account budget.** Set a monthly budget in `https://console.anthropic.com/settings/billing` (recommended: \$10/mo cap; Haiku is cheap enough that this covers heavy demo traffic).

Per-request cost on Haiku 4.5 with the full catalog as context is roughly fractional cents.

## Editing the catalog

All service data lives in `src/data/catalog.ts`. The `Service` type in `src/lib/types.ts` documents every field. To add a new service:

1. Append a new object to the `services` array in `catalog.ts` with a fresh `SVC-NNN` ID.
2. The catalog UI, dashboard, budget view, and AI agent context all rebuild automatically.

## Frameworks referenced

- ITIL 4 — service catalog conventions, request fulfillment, change management
- GAMP 5 — categorization of GxP computer systems
- FDA 21 CFR Part 11 — electronic records / electronic signatures
- Run / Grow / Transform — IT financial governance categorization

## Disclaimer

All companies, ticket counts, SLA percentages, and budget figures are illustrative. The catalog is sized and structured to be plausible for a Phase I/II clinical-stage biotech; it is not modeled on any specific company's IT operating environment.
