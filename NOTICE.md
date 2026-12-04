# Notices

This template is based on **Atomic CRM by Marmelab (MIT)** — https://github.com/marmelab/atomic-crm —
which builds on shadcn-admin-kit (Marmelab, MIT), shadcn/ui (MIT), Radix UI (MIT) and ra-core /
react-admin (Marmelab, MIT). The upstream licence text is kept in `LICENSE`.

What changed for GenVibe:

- The upstream monorepo was flattened into one Vite app that runs with `yarn install && yarn dev`.
- Demo mode is the default: an in-browser database (ra-data-fakerest) seeded from `src/data/`, with no
  backend and no environment variables. The Supabase provider, schema and edge functions are kept
  (`supabase/`, `src/SupabaseApp.tsx`) but are optional.
- Rebranded as "Dealvane" and restyled: warm ivory surfaces, deep teal primary, amber highlights, new
  fonts, dark mode, a new dashboard (KPI tiles, revenue chart, pipeline by stage, due tasks, closing
  soon, activity, hot contacts), a restyled kanban pipeline, contact and company pages with activity
  timelines, and a tasks page.
- All copy, colours, navigation, pipeline stages and demo data live in `src/content.ts` (data in
  `src/data/sample.ts`, built deterministically with dates relative to today).
- Removed upstream branding, Gravatar and favicon lookups for avatars and logos, react-admin telemetry,
  and the inbound-email / MCP cards in demo mode. Company logos are inline SVG glyphs or letter marks.

Fonts: Schibsted Grotesk and Geist (SIL Open Font License 1.1), self-hosted via Fontsource.
Icons: Lucide (ISC License). Drag and drop: @hello-pangea/dnd (Apache-2.0).

Images in `public/images`: AI-generated for GenVibe (contact portraits, `avatars/av-1.webp` … `av-8.webp`).

"Dealvane", "Tidewell Software" and every company, person, deal, note, quote and number in this template
are fictional. Phone numbers use the 555 range and every email domain ends in `.example`.
