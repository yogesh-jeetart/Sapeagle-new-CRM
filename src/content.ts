/**
 * ────────────────────────────────────────────────────────────────────
 *  DEALVANE — the single source of truth for this template.
 *
 *  Brand name, colours, fonts, navigation, page copy, pipeline stages,
 *  task types, image paths and the demo data all start here. Components
 *  only read from this file, so rebranding the whole CRM means editing
 *  the objects below.
 *
 *  Where the rest lives (all referenced from this file):
 *   - src/data/sample.ts   → demo team, companies, contacts, deals, notes, tasks
 *   - src/data/seed.ts     → turns sample.ts into the in-browser database
 *                            (deterministic, dates relative to today)
 *   - src/data/messages.ts → generic UI strings (buttons, field labels,
 *                            toasts). Brand-specific overrides are in
 *                            `messageOverrides` at the bottom of this file.
 *
 *  Order: brand → dataSource → theme → images → nav → crm → copy → messages
 * ────────────────────────────────────────────────────────────────────
 */
import {
  Building2,
  CalendarClock,
  Circle,
  FileText,
  KanbanSquare,
  LayoutDashboard,
  Mail,
  MonitorPlay,
  Phone,
  Repeat2,
  Users,
} from "lucide-react";

import { sample } from "./data/sample";

/* ── Brand ───────────────────────────────────────────────────────── */

export const brand = {
  name: "SapEagle CRM",
  /** Shown under the logo in the sidebar and on the sign-in page. */
  tagline: "Pipeline clarity for small B2B teams",
  title: "SapEagle CRM — the CRM for small B2B sales teams",
  description:
    "Dealvane keeps your pipeline, contacts, companies and follow-ups in one calm workspace, built for B2B sales teams of two to twenty.",
  /** The company that uses the CRM in the demo (shown in the sidebar). */
  workspace: "Tidewell Software",
  supportEmail: "support@dealvane.example",
  /**
   * Optional logo image (e.g. "/images/logo.svg"). Leave empty to use the
   * built-in vane mark (src/components/brand/Logo.tsx), drawn in the theme colours.
   */
  logo: { src: "", alt: "SapEagle CRM" },
};

/* ── Data source ─────────────────────────────────────────────────────
 * "demo"     → in-browser database seeded from src/data/sample.ts. No
 *              backend, no env vars; changes reset on reload.
 * "supabase" → real backend. Needs VITE_SUPABASE_URL and
 *              VITE_SB_PUBLISHABLE_KEY plus the schema in supabase/
 *              (see .genvibe/memory.md → "Supabase").
 */
export const dataSource: { mode: "demo" | "supabase"; latencyMs: number } = {
  mode: "demo",
  /** Fake network delay for the demo database, in ms. */
  latencyMs: 120,
};

/* ── Colours, fonts, shape ───────────────────────────────────────────
 * Written to CSS variables at startup (src/lib/theme.ts). Tailwind names:
 * bg-background, bg-card, bg-sidebar, bg-muted, text-foreground,
 * text-muted-foreground, bg-primary, text-primary-foreground,
 * bg-secondary (teal tint), bg-highlight (amber), bg-highlight-soft,
 * border-border. Keep text ≥ 4.5:1 against its background.
 */
const lightColors = {
  background: "#FAFAF7", // warm ivory canvas
  surface: "#FFFFFF", // cards, menus, dialogs
  sidebar: "#F3F2EC", // sidebar + quiet panels
  muted: "#F0EFE8", // hover fills, chips
  border: "#E6E3DA",
  input: "#DDD9CE",
  foreground: "#1C1B17", // warm ink
  mutedForeground: "#625F56",
  primary: "#0F766E", // deep teal
  primaryForeground: "#FFFFFF",
  primarySoft: "#E2F0EC",
  primarySoftForeground: "#0B5A53",
  highlight: "#F59E0B", // amber
  highlightForeground: "#1C1B17",
  highlightSoft: "#FDF0D5",
  highlightSoftForeground: "#7C4A03",
  destructive: "#C2410C",
  ring: "#0F766E",
  /**
   * Chart marks (validated for contrast and colour-blind separation):
   * [0] revenue bars, [1] "this month" emphasis, [2] chart gridlines.
   */
  chart: ["#0D9488", "#D97706", "#ECE9E1", "#9FCFC6", "#C2410C"],
  /** Backgrounds for initials avatars (text uses `foreground`). */
  avatars: [
    "#DCEDE8",
    "#FBE7C6",
    "#E8E2D5",
    "#D7E6F0",
    "#F2DCD3",
    "#E3E9D4",
    "#E9DFF0",
    "#D9EBE4",
  ],
};

const darkColors: typeof lightColors = {
  background: "#0C1413", // deep teal-black
  surface: "#121C1B",
  sidebar: "#091110",
  muted: "#1A2625",
  border: "#243230",
  input: "#2E3E3C",
  foreground: "#ECEAE3",
  mutedForeground: "#9CA8A5",
  primary: "#2DBBA9",
  primaryForeground: "#04211E",
  primarySoft: "#123230",
  primarySoftForeground: "#8EE0D3",
  highlight: "#FBBF24",
  highlightForeground: "#1C1B17",
  highlightSoft: "#3A2C10",
  highlightSoftForeground: "#FCD68E",
  destructive: "#F2855E",
  ring: "#2DBBA9",
  chart: ["#14A394", "#C27C0E", "#22302E", "#2E5E58", "#F2855E"],
  avatars: [
    "#173A35",
    "#3D3115",
    "#2E2B24",
    "#1C3040",
    "#3D2620",
    "#2A3420",
    "#30263D",
    "#1B3830",
  ],
};

export const theme = {
  /** "light" | "dark" | "system" — users can switch in the sidebar menu. */
  defaultMode: "light" as "light" | "dark" | "system",
  radius: "0.8rem",
  fonts: {
    /** Headings, big numbers. Imported in src/main.tsx (Fontsource). */
    display: '"Schibsted Grotesk Variable", ui-sans-serif, system-ui, sans-serif',
    /** Everything else. Imported in src/main.tsx (Fontsource). */
    body: '"Geist Variable", ui-sans-serif, system-ui, sans-serif',
  },
  light: lightColors,
  dark: darkColors,
};

/* ── Images (public/images) ──────────────────────────────────────────
 * Contact portraits, 320×320 WebP. The demo data assigns them by number
 * (`portrait: 1` → avatars[0]); everyone else gets an initials avatar.
 */
export const images = {
  avatars: [
    { src: "/images/avatars/av-1.webp", alt: "Portrait of Amara Okafor", width: 320, height: 320 },
    { src: "/images/avatars/av-2.webp", alt: "Portrait of Kenji Mori", width: 320, height: 320 },
    { src: "/images/avatars/av-3.webp", alt: "Portrait of Elena Vargas", width: 320, height: 320 },
    { src: "/images/avatars/av-4.webp", alt: "Portrait of Martin Kessler", width: 320, height: 320 },
    { src: "/images/avatars/av-5.webp", alt: "Portrait of Layla Haddad", width: 320, height: 320 },
    { src: "/images/avatars/av-6.webp", alt: "Portrait of Rohan Mehta", width: 320, height: 320 },
    { src: "/images/avatars/av-7.webp", alt: "Portrait of Hannah Lindqvist", width: 320, height: 320 },
    { src: "/images/avatars/av-8.webp", alt: "Portrait of Marcus Bell", width: 320, height: 320 },
  ],
};

/* ── Navigation ──────────────────────────────────────────────────── */

export const nav = {
  /** Sidebar (desktop) and bottom tab bar (phone). `to` must match a route. */
  primary: [
    { to: "/", label: "Dashboard", shortLabel: "Home", icon: LayoutDashboard },
    { to: "/deals", label: "Pipeline", shortLabel: "Pipeline", icon: KanbanSquare },
    { to: "/contacts", label: "Contacts", shortLabel: "Contacts", icon: Users },
    { to: "/companies", label: "Companies", shortLabel: "Companies", icon: Building2 },
  ],
  search: "Search",
  searchShortcut: "⌘K",
  newDeal: "New deal",
  menu: {
    profile: "Your profile",
    settings: "Workspace settings",
    team: "Team",
    theme: "Appearance",
    logout: "Sign out",
  },
  themeModes: { light: "Light", dark: "Dark", system: "System" },
  mainLabel: "Main navigation",
  skipToContent: "Skip to content",
};

/* ── CRM configuration ───────────────────────────────────────────────
 * Stage `value`s are stored on every deal; change labels freely, but
 * keep values in sync with src/data/sample.ts. `probability` feeds the
 * weighted pipeline; `color` is the stage dot and chart colour (open
 * stages form one teal ramp, light → dark, checked for contrast in both
 * light and dark mode).
 */
export const crm = {
  currency: "USD",
  locale: "en-US",
  wonStage: "won",
  lostStage: "lost",
  dealStages: [
    { value: "lead", label: "Lead", color: "#4FB3A6", probability: 0.1 },
    { value: "qualified", label: "Qualified", color: "#25998C", probability: 0.25 },
    { value: "proposal", label: "Proposal", color: "#0F7C71", probability: 0.5 },
    { value: "negotiation", label: "Negotiation", color: "#0A5E56", probability: 0.75 },
    { value: "won", label: "Won", color: "#F59E0B", probability: 1 },
    { value: "lost", label: "Lost", color: "#C2410C", probability: 0 },
  ],
  /** Stages that are NOT counted as open pipeline. */
  dealPipelineStatuses: ["won", "lost"],
  dealCategories: [
    { value: "new-business", label: "New business" },
    { value: "expansion", label: "Expansion" },
    { value: "renewal", label: "Renewal" },
    { value: "services", label: "Services" },
  ],
  companySectors: [
    { value: "logistics", label: "Logistics & transport" },
    { value: "wholesale", label: "Wholesale & distribution" },
    { value: "manufacturing", label: "Manufacturing" },
    { value: "healthcare", label: "Healthcare" },
    { value: "construction", label: "Construction & real estate" },
    { value: "professional-services", label: "Professional services" },
    { value: "food-beverage", label: "Food & beverage" },
    { value: "hospitality", label: "Hospitality" },
    { value: "education", label: "Education" },
    { value: "energy", label: "Energy & utilities" },
    { value: "technology", label: "Technology" },
    { value: "financial-services", label: "Financial services" },
  ],
  /** Contact temperature, set when you log a note. */
  noteStatuses: [
    { value: "cold", label: "Cold", color: "#7C9CB4" },
    { value: "warm", label: "Warm", color: "#E0A526" },
    { value: "hot", label: "Hot", color: "#E0603A" },
    { value: "in-contract", label: "In contract", color: "#0F766E" },
  ],
  taskTypes: [
    { value: "call", label: "Call" },
    { value: "email", label: "Email" },
    { value: "meeting", label: "Meeting" },
    { value: "demo", label: "Demo" },
    { value: "follow-up", label: "Follow-up" },
    { value: "proposal", label: "Proposal" },
    { value: "none", label: "Other" },
  ],
  /** Icon per task type `value` (unknown types use `none`). */
  taskTypeIcons: {
    call: Phone,
    email: Mail,
    meeting: CalendarClock,
    demo: MonitorPlay,
    "follow-up": Repeat2,
    proposal: FileText,
    none: Circle,
  } as Record<string, typeof Phone>,
};

/* ── Demo data ───────────────────────────────────────────────────────
 * Team, companies, contacts, deals, notes and tasks for the demo
 * database. Edit them in src/data/sample.ts. The signed-in demo user is
 * the first member of `sample.team`.
 */
export const sampleData = sample;

/* ── Page copy ───────────────────────────────────────────────────── */

export const copy = {
  loading: "Loading your pipeline…",
  dates: { today: "Today", yesterday: "Yesterday" },
  dashboard: {
    greeting: {
      morning: "Good morning",
      afternoon: "Good afternoon",
      evening: "Good evening",
    },
    subtitle: "Here's where your pipeline stands today.",
    kpis: {
      pipeline: { label: "Open pipeline", hint: "weighted" },
      won: { label: "Won this month", hint: "deals closed" },
      winRate: { label: "Win rate", hint: "last 90 days" },
      tasks: { label: "Tasks due today", hint: "overdue" },
    },
    vsLastMonth: "vs last month",
    revenue: {
      title: "Revenue won",
      subtitle: "Closed-won deals, last six months",
      thisMonth: "This month",
      earlier: "Earlier months",
      tableCaption: "Revenue won per month",
      empty: "Won deals will show up here month by month.",
    },
    stages: {
      title: "Pipeline by stage",
      subtitle: "Open deals by value",
      cta: "Open pipeline",
      dealCount: "%{n} deal |||| %{n} deals",
      weighted: "Weighted forecast",
    },
    tasks: {
      title: "Due today",
      overdue: "Overdue",
      today: "Today",
      empty: "Nothing due today. Enjoy the quiet.",
      cta: "All tasks",
    },
    activity: {
      title: "Recent activity",
      cta: "Load more",
    },
    hotContacts: {
      title: "Hot contacts",
      subtitle: "People you should talk to this week",
      empty: "Mark a contact as Hot when you log a note and they'll show up here.",
    },
    closing: {
      title: "Closing soon",
      subtitle: "Expected in the next 30 days",
      empty: "No open deals are expected to close in the next 30 days.",
    },
    empty: {
      title: "Your CRM is ready",
      body: "Add your first contacts or import a CSV to get started.",
      addContact: "Add a contact",
    },
  },
  pipeline: {
    title: "Pipeline",
    summary: "%{count} open deals · %{total} open · %{weighted} weighted",
    lostCollapsed: "Lost",
    expandLost: "Show lost deals",
    collapseLost: "Hide lost deals",
    emptyColumn: "Drop a deal here",
    closes: "Closes %{date}",
    overdue: "Past close date",
    allOwners: "All owners",
    ownerLabel: "Owner",
  },
  deal: {
    stage: "Stage",
    amount: "Value",
    weighted: "Weighted",
    closeDate: "Expected close",
    owner: "Owner",
    category: "Type",
    created: "Opened",
    contacts: "Contacts",
    about: "About this deal",
    notes: "Notes",
    overdue: "Overdue",
    moveTo: "Move to %{stage}",
    close: "Close",
  },
  contacts: {
    title: "Contacts",
    subtitle: "%{count} person |||| %{count} people",
    columns: {
      name: "Name",
      company: "Company",
      status: "Status",
      lastActivity: "Last activity",
    },
    timeline: {
      title: "Activity",
      noteAdded: "Note",
      taskDone: "Completed task",
      dealCreated: "Deal opened",
      contactCreated: "Added to %{brand}",
      empty: "No activity yet. Log a call or add a note to start the timeline.",
    },
    stats: {
      openDeals: "Pipeline",
      openTasks: "Tasks",
      lastActivity: "Last seen",
    },
    about: "About",
    deals: "Deals",
    tasks: "Tasks",
    tags: "Tags",
    email: "Email",
    call: "Call",
    fields: {
      email: "Email",
      phone: "Phone",
      company: "Company",
      owner: "Owner",
      added: "Added",
      pronouns: "Pronouns",
      background: "Background",
      newsletter: "Subscribed to the newsletter",
    },
    noDeals: "No deals with this contact yet.",
    noTasks: "No open tasks.",
    tabs: { activity: "Activity", tasks: "Tasks", about: "About", deals: "Deals" },
  },
  companies: {
    title: "Companies",
    subtitle: "%{count} account |||| %{count} accounts",
    openPipeline: "Open pipeline",
    people: "%{n} person |||| %{n} people",
    deals: "%{n} deal |||| %{n} deals",
    noDeals: "No open deals",
    stats: {
      pipeline: "Pipeline",
      won: "Won",
      contacts: "People",
      deals: "Deals",
    },
    tabs: { activity: "Activity", contacts: "People", deals: "Deals", about: "About" },
    about: "About",
    fields: {
      website: "Website",
      phone: "Phone",
      address: "Address",
      sector: "Sector",
      size: "Size",
      revenue: "Revenue",
      owner: "Account owner",
      added: "Added",
    },
    addContact: "Add contact",
    newDeal: "New deal",
    noContacts: "No contacts at this company yet.",
    noDealsYet: "No deals with this company yet.",
    archived: "archived",
  },
  tasks: {
    title: "Tasks",
    subtitle: "%{open} open · %{today} due today",
    due: {
      today: "Today",
      tomorrow: "Tomorrow",
      overdue: "Overdue",
    },
    actions: {
      complete: "Mark as done",
      reopen: "Mark as not done",
    },
    mine: "Mine",
    everyone: "Everyone",
    allTypes: "All types",
    groups: {
      overdue: "Overdue",
      today: "Today",
      tomorrow: "Tomorrow",
      thisWeek: "This week",
      later: "Later",
      done: "Completed recently",
    },
    empty: "You're all caught up. New tasks will land here.",
    noneDone: "Completed tasks from the last seven days show up here.",
    upcoming: "Upcoming",
    add: "Add task",
    regarding: "with %{name}",
  },
  auth: {
    heading: "Welcome back",
    subheading: "Sign in to your workspace.",
    demoHint: "Demo mode: any email and password will sign you in.",
    quote:
      "We replaced three spreadsheets and a whiteboard with Dealvane. Monday pipeline reviews take ten minutes now.",
    quoteAuthor: "Rosa Delgado",
    quoteRole: "Sales Lead, Harborline Freight",
    highlights: [
      { label: "Open pipeline", value: "$1.1M" },
      { label: "Win rate", value: "68%" },
      { label: "Follow-ups on time", value: "94%" },
    ],
    footer: "Demo workspace · data resets when you reload",
  },
};

/* ── UI strings ──────────────────────────────────────────────────────
 * Generic strings live in src/data/messages.ts. Anything that mentions
 * the brand is overridden here so a rename touches one file.
 */
export const messageOverrides = {
  crm: {
    auth: { welcome_title: `Welcome to ${brand.name}` },
    profile: {
      inbound: {
        description: `Send or CC emails to your workspace's inbound address and ${brand.name} files them as notes on the matching contacts.`,
      },
    },
  },
};
