import { motion } from "motion/react";
import {
  AtSign,
  Building2,
  CalendarPlus,
  Mail,
  Newspaper,
  Pencil,
  Phone,
  UserRound,
  UsersRound,
} from "lucide-react";
import {
  ShowBase,
  useGetList,
  useGetManyAggregate,
  useGetOne,
  useShowContext,
  useTranslate,
} from "ra-core";
import { Link } from "react-router";

import { CompanyLogo } from "@/components/brand/CompanyLogo";
import { PersonAvatar } from "@/components/brand/PersonAvatar";
import { DeleteButton } from "@/components/admin/delete-button";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { copy, crm } from "@/content";
import { useIsDesktop } from "@/hooks/use-media";
import {
  formatMoney,
  formatMoneyCompact,
  formatShortDate,
  isOpenStage,
  stageColor,
  stageMeta,
} from "@/lib/format";

import { BackLink } from "../misc/BackLink";
import { formatLocalizedDate } from "../misc/RelativeDate";
import { InfoRow, SideCard } from "../misc/SideCard";
import { AddTask } from "../tasks/AddTask";
import { Task } from "../tasks/Task";
import type { Company, Contact, Deal, Sale, Task as TaskRecord } from "../types";
import { ContactStatusSelector } from "./ContactInputs";
import { ContactMergeButton } from "./ContactMergeButton";
import { contactGender, translateContactGenderLabel } from "./contactModel";
import { ContactTimeline } from "./ContactTimeline";
import { ExportVCardButton } from "./ExportVCardButton";
import { TagsListEdit } from "./TagsListEdit";

export const ContactShow = () => (
  <ShowBase>
    <ContactShowContent />
  </ShowBase>
);

const useContactDeals = (contact?: Contact) =>
  useGetList<Deal>(
    "deals",
    {
      filter: { "contact_ids@cs": `{${contact?.id}}` },
      pagination: { page: 1, perPage: 100 },
      sort: { field: "created_at", order: "DESC" },
    },
    { enabled: contact != null },
  );

const useContactOpenTasks = (contact?: Contact) => {
  const result = useGetList<TaskRecord>(
    "tasks",
    {
      filter: { contact_id: contact?.id },
      pagination: { page: 1, perPage: 200 },
      sort: { field: "due_date", order: "ASC" },
    },
    { enabled: contact != null },
  );
  return { ...result, data: result.data?.filter((task) => !task.done_date) };
};

const ContactShowSkeleton = () => (
  <div className="space-y-5" aria-hidden>
    <Skeleton className="h-5 w-24" />
    <Skeleton className="h-44 w-full rounded-2xl" />
    <div className="grid gap-5 lg:grid-cols-12">
      <Skeleton className="h-96 rounded-2xl lg:col-span-8" />
      <Skeleton className="h-96 rounded-2xl lg:col-span-4" />
    </div>
  </div>
);

const ContactShowContent = () => {
  const { record, isPending } = useShowContext<Contact>();
  const isDesktop = useIsDesktop();
  if (isPending || !record) return <ContactShowSkeleton />;

  return (
    <div>
      <BackLink to="/contacts" label={copy.contacts.title} />
      <ContactHeader contact={record} />
      {isDesktop ? (
        <div className="mt-5 grid grid-cols-12 items-start gap-5">
          <section className="surface col-span-8 p-5 xl:p-6">
            <h2 className="mb-4 font-display text-[0.95rem] font-semibold">
              {copy.contacts.timeline.title}
            </h2>
            <ContactTimeline contact={record} />
          </section>
          <aside className="col-span-4 flex flex-col gap-5">
            <ContactAboutCard contact={record} />
            <ContactTasksCard contact={record} />
            <ContactDealsCard contact={record} />
            <SideCard title={copy.contacts.tags}>
              <TagsListEdit />
            </SideCard>
          </aside>
        </div>
      ) : (
        <Tabs defaultValue="activity" className="mt-4">
          <TabsList className="grid h-10 w-full grid-cols-4">
            <TabsTrigger value="activity">{copy.contacts.tabs.activity}</TabsTrigger>
            <TabsTrigger value="tasks">{copy.contacts.tabs.tasks}</TabsTrigger>
            <TabsTrigger value="about">{copy.contacts.tabs.about}</TabsTrigger>
            <TabsTrigger value="deals">{copy.contacts.tabs.deals}</TabsTrigger>
          </TabsList>
          <TabsContent value="activity" className="mt-4">
            <section className="surface p-4">
              <ContactTimeline contact={record} />
            </section>
          </TabsContent>
          <TabsContent value="tasks" className="mt-4">
            <ContactTasksCard contact={record} />
          </TabsContent>
          <TabsContent value="about" className="mt-4 flex flex-col gap-4">
            <ContactAboutCard contact={record} />
            <SideCard title={copy.contacts.tags}>
              <TagsListEdit />
            </SideCard>
          </TabsContent>
          <TabsContent value="deals" className="mt-4">
            <ContactDealsCard contact={record} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="min-w-0 rounded-xl bg-muted/70 px-3 py-2.5">
    <p className="truncate text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
      {label}
    </p>
    <p className="mt-1 truncate font-display text-lg font-semibold">{value}</p>
  </div>
);

const ContactHeader = ({ contact }: { contact: Contact }) => {
  const { data: company } = useGetOne<Company>(
    "companies",
    { id: contact.company_id! },
    { enabled: contact.company_id != null },
  );
  const { data: deals } = useContactDeals(contact);
  const { data: openTasks } = useContactOpenTasks(contact);
  const lastActivity = formatShortDate(contact.last_seen);
  const openValue = (deals ?? [])
    .filter((deal) => !deal.archived_at && isOpenStage(deal.stage))
    .reduce((sum, deal) => sum + deal.amount, 0);
  const email = contact.email_jsonb?.[0]?.email;
  const phone = contact.phone_jsonb?.[0]?.number;

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="surface p-5 sm:p-6"
    >
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-4 sm:gap-5">
          <PersonAvatar
            firstName={contact.first_name}
            lastName={contact.last_name}
            src={contact.avatar?.src}
            size="2xl"
            className="size-16 sm:size-[4.5rem]"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h1 className="font-display text-[1.6rem] font-semibold leading-tight tracking-[-0.025em] sm:text-[1.9rem]">
                {contact.first_name} {contact.last_name}
              </h1>
              <ContactStatusSelector />
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
              <span>{contact.title}</span>
              {company ? (
                <>
                  <span aria-hidden>·</span>
                  <Link
                    to={`/companies/${company.id}/show`}
                    className="inline-flex items-center gap-1.5 font-medium text-foreground hover:underline"
                  >
                    <CompanyLogo name={company.name} src={company.logo?.src} size="xs" />
                    {company.name}
                  </Link>
                </>
              ) : null}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {email ? (
                <Button asChild variant="outline" size="sm" className="bg-card">
                  <a href={`mailto:${email}`}>
                    <Mail className="size-4" />
                    {copy.contacts.email}
                  </a>
                </Button>
              ) : null}
              {phone ? (
                <Button asChild variant="outline" size="sm" className="bg-card">
                  <a href={`tel:${phone.replace(/[^\d+]/g, "")}`}>
                    <Phone className="size-4" />
                    {copy.contacts.call}
                  </a>
                </Button>
              ) : null}
              <Button asChild variant="outline" size="sm" className="bg-card">
                <Link to={`/contacts/${contact.id}`}>
                  <Pencil className="size-4" />
                  <EditLabel />
                </Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 xl:w-[400px]">
          <Stat label={copy.contacts.stats.openDeals} value={formatMoneyCompact(openValue)} />
          <Stat label={copy.contacts.stats.openTasks} value={String(openTasks?.length ?? 0)} />
          <Stat label={copy.contacts.stats.lastActivity} value={lastActivity} />
        </div>
      </div>
    </motion.section>
  );
};

const EditLabel = () => {
  const translate = useTranslate();
  return <>{translate("ra.action.edit")}</>;
};

const ContactAboutCard = ({ contact }: { contact: Contact }) => {
  const translate = useTranslate();
  const f = copy.contacts.fields;
  const { data: company } = useGetOne<Company>(
    "companies",
    { id: contact.company_id! },
    { enabled: contact.company_id != null },
  );
  const { data: owners } = useGetManyAggregate<Sale>("sales", {
    ids: contact.sales_id != null ? [contact.sales_id] : [],
  });
  const owner = owners?.[0];
  const gender = contactGender.find((g) => g.value === contact.gender);

  return (
    <SideCard title={copy.contacts.about}>
      <div className="flex flex-col">
        {contact.email_jsonb?.map((item) => (
          <InfoRow key={item.email} icon={AtSign} label={`${f.email} · ${item.type}`}>
            <a href={`mailto:${item.email}`} className="hover:text-primary hover:underline">
              {item.email}
            </a>
          </InfoRow>
        ))}
        {contact.phone_jsonb?.map((item) => (
          <InfoRow key={item.number} icon={Phone} label={`${f.phone} · ${item.type}`}>
            <a href={`tel:${item.number.replace(/[^\d+]/g, "")}`} className="tabular hover:text-primary">
              {item.number}
            </a>
          </InfoRow>
        ))}
        {company ? (
          <InfoRow icon={Building2} label={f.company}>
            <Link to={`/companies/${company.id}/show`} className="hover:text-primary hover:underline">
              {company.name}
            </Link>
          </InfoRow>
        ) : null}
        {owner ? (
          <InfoRow icon={UsersRound} label={f.owner}>
            <span className="inline-flex items-center gap-2">
              <PersonAvatar firstName={owner.first_name} lastName={owner.last_name} size="xs" />
              {owner.first_name} {owner.last_name}
            </span>
          </InfoRow>
        ) : null}
        {gender ? (
          <InfoRow icon={UserRound} label={f.pronouns}>
            {translateContactGenderLabel(gender, translate)}
          </InfoRow>
        ) : null}
        <InfoRow icon={CalendarPlus} label={f.added}>
          {formatLocalizedDate(contact.first_seen, crm.locale)}
        </InfoRow>
        {contact.has_newsletter ? (
          <InfoRow icon={Newspaper} label={f.newsletter}>
            ✓
          </InfoRow>
        ) : null}
      </div>
      {contact.background ? (
        <div className="mt-3 rounded-xl bg-muted/70 p-3">
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
            {f.background}
          </p>
          <p className="mt-1 text-sm leading-relaxed">{contact.background}</p>
        </div>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
        <ExportVCardButton />
        <ContactMergeButton />
        <DeleteButton
          size="sm"
          variant="ghost"
          className="h-8 rounded-lg text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
        />
      </div>
    </SideCard>
  );
};

const ContactTasksCard = ({ contact }: { contact: Contact }) => {
  const { data: tasks } = useContactOpenTasks(contact);
  return (
    <SideCard title={copy.contacts.tasks} action={<AddTask />}>
      {tasks?.length ? (
        <div className="-mx-2 flex flex-col">
          {tasks.map((task) => (
            <Task key={task.id} task={task} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{copy.contacts.noTasks}</p>
      )}
    </SideCard>
  );
};

const ContactDealsCard = ({ contact }: { contact: Contact }) => {
  const { data: deals } = useContactDeals(contact);
  return (
    <SideCard title={copy.contacts.deals}>
      {deals?.length ? (
        <ul className="-mx-2 flex flex-col">
          {deals.map((deal) => (
            <li key={deal.id}>
              <Link
                to={`/deals/${deal.id}/show`}
                className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-muted/70"
              >
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: stageColor(deal.stage) }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{deal.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {stageMeta(deal.stage)?.label}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-semibold tabular">
                  {formatMoney(deal.amount)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">{copy.contacts.noDeals}</p>
      )}
    </SideCard>
  );
};
