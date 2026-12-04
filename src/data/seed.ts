/**
 * Builds the demo database from src/data/sample.ts.
 *
 * - Deterministic: a fixed-seed random generator only picks times of day and
 *   note wording, so every load shows the same data.
 * - Relative: every date is computed from "now", so the dashboard always has
 *   tasks due today, deals closing this month and fresh activity.
 */
import type { ConfigurationContextValue } from "@/components/crm/root/ConfigurationContext";
import type {
  Company,
  Contact,
  ContactNote,
  Deal,
  DealNote,
  Sale,
  Tag,
  Task,
} from "@/components/crm/types";
import { glyphLogoDataUri } from "@/lib/logos";
import { images, sampleData } from "@/content";
import type { SampleContact } from "./sample";

export interface Db {
  companies: Company[];
  contacts: Contact[];
  contact_notes: ContactNote[];
  deals: Deal[];
  deal_notes: DealNote[];
  sales: Sale[];
  tags: Tag[];
  tasks: Task[];
  configuration: Array<{ id: number; config: ConfigurationContextValue }>;
}

const DAY = 24 * 60 * 60 * 1000;

/** Small, fast, seedable PRNG (mulberry32). */
const createRandom = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const pad = (n: number) => String(n).padStart(2, "0");
const toLocalDateString = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const createSeed = (now = new Date()): Db => {
  const random = createRandom(20261015);
  const pick = <T>(list: T[]) => list[Math.floor(random() * list.length)];

  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  /** A moment `daysAgo` days back during working hours, never in the future. */
  const pastTime = (daysAgo: number) => {
    const day = new Date(startOfToday.getTime() - daysAgo * DAY);
    const minutes = 8 * 60 + Math.floor(random() * 9.5 * 60); // 08:00–17:30
    const date = new Date(day.getTime() + minutes * 60 * 1000);
    if (date.getTime() >= now.getTime()) {
      // Today, but that time hasn't come yet: place it shortly before now.
      return new Date(now.getTime() - (5 + Math.floor(random() * 85)) * 60 * 1000);
    }
    return date;
  };

  /** A moment `daysFromToday` days ahead (or back) at a plausible meeting time. */
  const dayAt = (daysFromToday: number) => {
    const day = new Date(startOfToday.getTime() + daysFromToday * DAY);
    const slots = [9 * 60, 10 * 60, 11 * 60 + 30, 13 * 60 + 30, 15 * 60, 16 * 60 + 30];
    return new Date(day.getTime() + pick(slots) * 60 * 1000);
  };

  /** When a won/lost deal closed: `at` (0–1) through the month `monthsAgo` back. */
  const closedAt = ({ monthsAgo, at }: { monthsAgo: number; at: number }) => {
    const monthStart = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1, 9, 30);
    if (monthsAgo === 0) {
      const elapsed = Math.max(now.getTime() - monthStart.getTime(), 60 * 60 * 1000);
      const date = new Date(monthStart.getTime() + elapsed * at);
      return date.getTime() < now.getTime() ? date : new Date(now.getTime() - 30 * 60 * 1000);
    }
    const monthEnd = new Date(now.getFullYear(), now.getMonth() - monthsAgo + 1, 1);
    const span = monthEnd.getTime() - monthStart.getTime() - DAY;
    return new Date(monthStart.getTime() + span * at);
  };

  const { team, tags, companies, contacts, deals, contactNotes, noteTemplates, dealNotes, tasks } =
    sampleData;

  // Ids start at 1, like a real database (0 is falsy and trips `if (id)` checks).
  const ownerId = (index: number) => index + 1;

  /* Sales team */
  const sales: Sale[] = team.map((member, index) => ({
    id: index + 1,
    user_id: String(index + 1),
    first_name: member.first,
    last_name: member.last,
    email: member.email,
    secondary_emails: [],
    administrator: !!member.administrator,
    disabled: false,
    password: "demo",
  }));

  /* Tags */
  const tagIdByKey = new Map(tags.map((tag, index) => [tag.key, index + 1]));
  const dbTags: Tag[] = tags.map((tag, index) => ({
    id: index + 1,
    name: tag.name,
    color: tag.color,
  }));

  /* Companies */
  const companyIdByKey = new Map(companies.map((company, index) => [company.key, index + 1]));
  const dbCompanies: Company[] = companies.map((company, index) => ({
    id: index + 1,
    name: company.name,
    logo: company.glyph
      ? ({
          src: glyphLogoDataUri(company.glyph, company.color),
          title: `${company.name} logo`,
        } as Company["logo"])
      : ({ src: "", title: "" } as Company["logo"]),
    sector: company.sector,
    size: company.size,
    linkedin_url: "",
    website: `https://www.${company.domain}`,
    phone_number: `(${company.areaCode}) 555-01${pad(10 + ((index * 37) % 89))}`,
    address: company.address,
    zipcode: company.zip,
    city: company.city,
    state_abbr: company.state,
    sales_id: ownerId(company.owner),
    created_at: pastTime(company.addedDaysAgo).toISOString(),
    description: company.description,
    revenue: company.revenue,
    tax_identifier: "",
    country: "USA",
    context_links: [],
    nb_contacts: 0,
    nb_deals: 0,
  }));

  /* Contacts */
  const contactIdByKey = new Map(contacts.map((contact, index) => [contact.key, index + 1]));
  const contactByKey = new Map(contacts.map((contact) => [contact.key, contact]));
  const companyOf = (contact: SampleContact) =>
    companies[companyIdByKey.get(contact.company)! - 1];

  const companyRecord = (companyId: number) => dbCompanies[companyId - 1];
  const dbContacts: Contact[] = contacts.map((contact, index) => {
    const id = index + 1;
    const company = companyOf(contact);
    const companyId = companyIdByKey.get(contact.company)!;
    const companyRow = companyRecord(companyId);
    companyRow.nb_contacts = (companyRow.nb_contacts ?? 0) + 1;
    const portrait = contact.portrait ? images.avatars[contact.portrait - 1] : undefined;
    return {
      id,
      first_name: contact.first,
      last_name: contact.last,
      gender: contact.gender,
      title: contact.title,
      company_id: companyId,
      company_name: company.name,
      email_jsonb: [
        { email: `${contact.first.toLowerCase()}@${company.domain}`, type: "Work" },
      ],
      phone_jsonb: [
        { number: `(${company.areaCode}) 555-01${pad((id * 53 + 17) % 100)}`, type: "Work" },
      ],
      background: contact.background,
      avatar: portrait ? { src: portrait.src, title: portrait.alt } : undefined,
      linkedin_url: null,
      first_seen: pastTime(contact.addedDaysAgo).toISOString(),
      last_seen: pastTime(contact.lastSeenDaysAgo).toISOString(),
      has_newsletter: !!contact.newsletter,
      status: contact.status,
      tags: contact.tags
        .map((key) => tagIdByKey.get(key))
        .filter((tagId): tagId is number => tagId != null),
      sales_id: ownerId(contact.owner),
      nb_tasks: 0,
    };
  });
  const contactRecord = (contactId: number) => dbContacts[contactId - 1];

  /* Contact notes: hand-written ones, plus one templated note for everyone else */
  const dbContactNotes: ContactNote[] = [];
  contacts.forEach((contact) => {
    const contactId = contactIdByKey.get(contact.key)!;
    const company = companyOf(contact);
    const notes = contactNotes[contact.key] ?? [
      {
        daysAgo: contact.lastSeenDaysAgo,
        owner: contact.owner,
        status: contact.status,
        text: pick(noteTemplates[contact.status])
          .replaceAll("{first}", contact.first)
          .replaceAll("{company}", company.name),
      },
    ];
    notes.forEach((note) => {
      const date = pastTime(note.daysAgo);
      dbContactNotes.push({
        id: dbContactNotes.length + 1,
        contact_id: contactId,
        text: note.text,
        date: date.toISOString(),
        sales_id: ownerId(note.owner),
        status: note.status ?? contact.status,
      });
      // Last activity is the most recent note.
      const record = contactRecord(contactId);
      if (date.toISOString() > record.last_seen) record.last_seen = date.toISOString();
    });
  });

  /* Deals */
  const stageCounters: Record<string, number> = {};
  const dbDeals: Deal[] = deals.map((deal, index) => {
    const id = index + 1;
    const companyId = companyIdByKey.get(deal.company)!;
    const companyRow = companyRecord(companyId);
    companyRow.nb_deals = (companyRow.nb_deals ?? 0) + 1;
    const created = pastTime(deal.createdDaysAgo);
    const closed = deal.closed ? closedAt(deal.closed) : undefined;
    const lastNote = dealNotes[deal.key]?.[0];
    const updated = closed ?? (lastNote ? pastTime(lastNote.daysAgo) : created);
    const stageIndex = stageCounters[deal.stage] ?? 0;
    stageCounters[deal.stage] = stageIndex + 1;
    return {
      id,
      name: deal.name,
      company_id: companyId,
      contact_ids: deal.contacts
        .map((key) => contactIdByKey.get(key))
        .filter((contactId): contactId is number => contactId != null),
      category: deal.category,
      stage: deal.stage,
      description: deal.description,
      amount: deal.amount,
      created_at: created.toISOString(),
      updated_at: (updated < created ? created : updated).toISOString(),
      archived_at:
        deal.archived && closed
          ? new Date(Math.min(closed.getTime() + 2 * DAY, now.getTime() - DAY)).toISOString()
          : undefined,
      expected_closing_date: toLocalDateString(
        closed ?? new Date(startOfToday.getTime() + (deal.closeInDays ?? 30) * DAY),
      ),
      sales_id: ownerId(deal.owner),
      index: stageIndex,
    };
  });
  const dealIdByKey = new Map(deals.map((deal, index) => [deal.key, index + 1]));

  /* Deal notes */
  const dbDealNotes: DealNote[] = [];
  Object.entries(dealNotes).forEach(([dealKey, notes]) => {
    const dealId = dealIdByKey.get(dealKey);
    if (dealId == null) return;
    notes.forEach((note) => {
      dbDealNotes.push({
        id: dbDealNotes.length + 1,
        deal_id: dealId,
        text: note.text,
        date: pastTime(note.daysAgo).toISOString(),
        sales_id: ownerId(note.owner),
      });
    });
  });

  /* Tasks */
  const dbTasks: Task[] = tasks
    .filter((task) => contactByKey.has(task.contact))
    .map((task, index) => {
      const contactId = contactIdByKey.get(task.contact)!;
      const due = dayAt(task.dueInDays);
      const done = task.doneDaysAgo != null ? pastTime(task.doneDaysAgo) : null;
      const contactRow = contactRecord(contactId);
      if (!done) contactRow.nb_tasks = (contactRow.nb_tasks ?? 0) + 1;
      const createdDaysAgo = Math.max(1, -task.dueInDays + 4);
      return {
        id: index + 1,
        contact_id: contactId,
        type: task.type,
        text: task.text,
        due_date: due.toISOString(),
        done_date: done ? done.toISOString() : null,
        sales_id: ownerId(task.owner),
        created_at: pastTime(Math.min(createdDaysAgo, 30)).toISOString(),
      };
    });

  return {
    sales,
    tags: dbTags,
    companies: dbCompanies,
    contacts: dbContacts,
    contact_notes: dbContactNotes,
    deals: dbDeals,
    deal_notes: dbDealNotes,
    tasks: dbTasks,
    configuration: [{ id: 1, config: {} as ConfigurationContextValue }],
  };
};
