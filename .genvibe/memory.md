<!-- genvibe-memory covers:lgnSvAWTAZVphv6r -->
## What this app is
Dealvane, a CRM for small B2B sales teams, with demo workspace “Tidewell Software.” A rename to SapEagle CRM was requested; the agent claims it was applied but it has not been checked. Vite 8, React 19, TypeScript, Tailwind CSS 4, ra-core (headless react-admin), shadcn/ui and lucide-react. Browser-based seeded demo; no backend or environment variables required in demo mode. Scripts: `yarn dev`, `yarn build`, `yarn typecheck`.

## Working (confirmed)
- Page `/` passed a crash check with no failed backend request, including after the latest deal-card changes (check: crash check on `/`).

## Claimed, not yet confirmed
- Agent claims the Pipeline supports adding custom stages between columns with a name, description and color; editing, moving and deleting custom stages; adding deals to custom stages; and dragging deals between stages. It claims deleting a stage moves its deals to a neighboring stage after confirmation, and the six default stages remain unchanged.
- Agent claims it ran `npx tsc --noEmit -p .` and it exited 0. Crash checks on `/` passed after Pipeline and deal-card changes; these do not confirm those features work.
- Agent claims Pipeline deal cards now have a follow-up calendar popup for date, time, type (Call, Email, WhatsApp or Meeting) and notes; a chip showing the next follow-up date, with overdue styling; and an AI menu with AI Email, AI Follow-up, AI Reschedule, AI Call, AI WhatsApp, AI Summary and AI Suggestions. Drafts are editable and regenerable; sending and starting a call only show a confirmation message; applying an AI Reschedule suggestion updates the follow-up.
- Agent claims the left sidebar was replaced by top navigation tabs for Dashboard, Pipeline, Contacts and Companies; Search (⌘K), New deal and account menu are on the right. Tasks were removed from main navigation, though `/tasks` remains accessible by URL; phone navigation has the same four tabs.
- Agent claims SapEagle CRM is now the name in the top bar, page title and logo text, and the “NB” profile avatar was removed from the top bar. The desktop bar no longer has profile, settings, theme or sign-out menu; sign-out may only be reachable from phone view. Not checked.
- Agent claims it ran `yarn install` and started `yarn dev`.
- The app includes a dashboard with pipeline KPIs, revenue chart, pipeline by stage, due-today and closing-soon lists, activity and hot contacts; pipeline kanban with drag and drop and owner filter; deal sheet with notes; contacts and company lists and detail pages; tasks by due date; settings; profile; team; CSV import/export; global search; light/dark/system theme; and a demo sign-in accepting any email and password.

## Open bugs
- Demo data resets on reload — reported 1×; tried: —
- Supabase mode is untested — reported 1×; tried: —

## Design
Light by default: canvas `#FAFAF7`, cards `#FFFFFF`, sidebar `#F3F2EC`, ink `#1C1B17`, muted text `#625F56`, primary teal `#0F766E` (soft `#E2F0EC`), highlight amber `#F59E0B` (soft `#FDF0D5`), destructive `#C2410C`. Dark: canvas `#0C1413`, cards `#121C1B`, teal `#2DBBA9`, amber `#FBBF24`. Schibsted Grotesk for headings and big numbers (`font-display`); Geist for body. Radius `0.8rem`; `surface` utility means card with 1px border and soft shadow; tabular figures for money. Motion: count-up KPIs, chart reveal, kanban drag; respects `prefers-reduced-motion`.

## Structure
- `src/content.ts`: brand, `dataSource` (demo | supabase), theme colours/fonts, image paths, nav, CRM config and page copy.
- `src/data/sample.ts`: demo team, companies, contacts, deals, notes, tasks; `src/data/seed.ts` builds the in-browser DB; `src/data/messages.ts` generic UI strings.
- `src/lib/theme.ts` writes theme to CSS variables; `src/lib/logos.ts` glyph logos and letter marks; `src/components/brand/` contains Logo, PersonAvatar and CompanyLogo; portraits in `public/images/avatars/`.
- `src/components/crm/` has feature folders including dashboard, deals, contacts, companies, tasks, notes, tags, settings, login and layout, plus providers/fakerest and providers/supabase. `src/components/admin/` has shadcn-admin-kit building blocks; `src/components/ui/` has shadcn/ui.
- Custom Pipeline files claimed changed: `src/components/crm/deals/customStages.ts`, `StageDialog.tsx`, `DealColumn.tsx`, `DealListContent.tsx`, `DealInputs.tsx`.
- Follow-up and AI action files claimed changed: `src/components/crm/deals/followUps.ts`, `DealActions.tsx`, `DealCard.tsx`.
- Supabase setup: set `dataSource.mode = "supabase"` in `content.ts`, add `VITE_SUPABASE_URL` and `VITE_SB_PUBLISHABLE_KEY` to `.env`, apply `supabase/` migrations; `src/App.tsx` then loads `src/SupabaseApp.tsx`.
- Navigation-related files claimed changed: `src/components/crm/layout/TopNav.tsx`, `AppSidebar.tsx`, `Layout.tsx`, `MobileBars.tsx`, and `src/content.ts`. Rename/removal changes claimed in `src/content.ts`, `src/components/crm/layout/TopNav.tsx`.

## User preferences & rules
- Asked to rename the CRM to “SapEagle CRM” and remove the “NB” profile.
- Asked to delete the selected navigation item, remove the left sidebar, and use horizontal top tabs: Dashboard, Pipeline, Contacts, Companies, Search.
- Asked to add custom Pipeline stages at any position, with Stage Name, Description and Color; allow deals in custom stages, drag-and-drop between stages, and custom-stage editing, deletion and reordering. Keep default stages Lead, Qualified, Proposal, Negotiation, Won and Lost unchanged.
- Asked for Pipeline deal cards to have a calendar follow-up icon, scheduling date/time, notes and type (Call, Email, WhatsApp or Meeting), and show the next scheduled follow-up date. Also asked for AI action icons/menu on every card for AI-powered features.
- Edit `src/content.ts` first (data in `src/data/sample.ts`); keep the design system (tokens, `surface`, fonts, radius); never hard-code copy, colours or stage values in components.
- Stage, category and sector values must match between `content.ts` and `sample.ts`; demo mode must work without environment variables; images are WebP with width/height; no real company names or logos.
