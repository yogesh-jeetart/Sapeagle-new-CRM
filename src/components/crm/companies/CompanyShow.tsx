import { motion } from "motion/react";
import {
  Banknote,
  CalendarPlus,
  ChevronRight,
  Globe,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Tag,
  UserPlus,
  Users,
  UsersRound,
} from "lucide-react";
import {
  ShowBase,
  useGetList,
  useGetManyAggregate,
  useShowContext,
  useTranslate,
} from "ra-core";
import { Link } from "react-router";

import { CompanyLogo } from "@/components/brand/CompanyLogo";
import { PersonAvatar } from "@/components/brand/PersonAvatar";
import { DeleteButton } from "@/components/admin/delete-button";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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

import { ActivityLog } from "../activity/ActivityLog";
import { BackLink } from "../misc/BackLink";
import { formatLocalizedDate } from "../misc/RelativeDate";
import { InfoRow, SideCard } from "../misc/SideCard";
import { StatusPill } from "../misc/Status";
import { useConfigurationContext } from "../root/ConfigurationContext";
import type { Company, Contact, Deal, Sale } from "../types";
import { getTranslatedCompanySizeLabel } from "./getTranslatedCompanySizeLabel";
import { sizes } from "./sizes";

export const CompanyShow = () => (
  <ShowBase>
    <CompanyShowContent />
  </ShowBase>
);

const useCompanyContacts = (company: Company) =>
  useGetList<Contact>("contacts", {
    filter: { company_id: company.id },
    pagination: { page: 1, perPage: 200 },
    sort: { field: "last_seen", order: "DESC" },
  });

const useCompanyDeals = (company: Company) =>
  useGetList<Deal>("deals", {
    filter: { company_id: company.id },
    pagination: { page: 1, perPage: 200 },
    sort: { field: "updated_at", order: "DESC" },
  });

const CompanyShowContent = () => {
  const { record, isPending } = useShowContext<Company>();
  const isDesktop = useIsDesktop();
  if (isPending || !record) {
    return (
      <div className="space-y-5" aria-hidden>
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  const main = (
    <div className="flex flex-col gap-5">
      <SectionCard title={copy.companies.tabs.contacts}>
        <CompanyContacts company={record} />
      </SectionCard>
      <SectionCard title={copy.companies.tabs.deals}>
        <CompanyDeals company={record} />
      </SectionCard>
      <SectionCard title={copy.companies.tabs.activity} padded>
        <ActivityLog companyId={record.id} context="company" pageSize={8} />
      </SectionCard>
    </div>
  );

  return (
    <div>
      <BackLink to="/companies" label={copy.companies.title} />
      <CompanyHeader company={record} />
      {isDesktop ? (
        <div className="mt-5 grid grid-cols-12 items-start gap-5">
          <div className="col-span-8">{main}</div>
          <aside className="col-span-4">
            <CompanyAboutCard company={record} />
          </aside>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          {main}
          <CompanyAboutCard company={record} />
        </div>
      )}
    </div>
  );
};

const SectionCard = ({
  title,
  children,
  padded,
}: {
  title: string;
  children: React.ReactNode;
  padded?: boolean;
}) => (
  <section className="surface">
    <h2 className="px-5 pt-5 font-display text-[0.95rem] font-semibold">{title}</h2>
    <div className={padded ? "px-5 pb-5 pt-4" : "p-2 pt-3"}>{children}</div>
  </section>
);

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="min-w-0 rounded-xl bg-muted/70 px-3 py-2.5">
    <p className="truncate text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
      {label}
    </p>
    <p className="mt-1 truncate font-display text-lg font-semibold">{value}</p>
  </div>
);

const CompanyHeader = ({ company }: { company: Company }) => {
  const translate = useTranslate();
  const { companySectors } = useConfigurationContext();
  const { data: deals = [] } = useCompanyDeals(company);
  const { total: contactCount } = useCompanyContacts(company);
  const open = deals.filter((deal) => !deal.archived_at && isOpenStage(deal.stage));
  const won = deals.filter((deal) => deal.stage === crm.wonStage);
  const sector = companySectors.find((s) => s.value === company.sector)?.label;
  const website = company.website?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="surface p-5 sm:p-6"
    >
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-4 sm:gap-5">
          <CompanyLogo name={company.name} src={company.logo?.src} size="xl" />
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-[1.6rem] font-semibold leading-tight tracking-[-0.025em] sm:text-[1.9rem]">
              {company.name}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
              {sector ? <span>{sector}</span> : null}
              {company.city ? (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" />
                  {company.city}
                  {company.state_abbr ? `, ${company.state_abbr}` : ""}
                </span>
              ) : null}
              {website ? (
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-foreground hover:underline"
                >
                  <Globe className="size-3.5" />
                  {website}
                </a>
              ) : null}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm" className="bg-card">
                <Link to={`/companies/${company.id}`}>
                  <Pencil className="size-4" />
                  {translate("ra.action.edit")}
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="bg-card">
                <Link to="/contacts/create" state={{ record: { company_id: company.id } }}>
                  <UserPlus className="size-4" />
                  {copy.companies.addContact}
                </Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/deals/create" state={{ record: { company_id: company.id } }}>
                  <Plus className="size-4" />
                  {copy.companies.newDeal}
                </Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:w-[460px]">
          <Stat
            label={copy.companies.stats.pipeline}
            value={formatMoneyCompact(open.reduce((sum, deal) => sum + deal.amount, 0))}
          />
          <Stat
            label={copy.companies.stats.won}
            value={formatMoneyCompact(won.reduce((sum, deal) => sum + deal.amount, 0))}
          />
          <Stat label={copy.companies.stats.contacts} value={String(contactCount ?? 0)} />
          <Stat label={copy.companies.stats.deals} value={String(deals.length)} />
        </div>
      </div>
    </motion.section>
  );
};

const ContactRow = ({ contact }: { contact: Contact }) => {
  const lastSeen = formatShortDate(contact.last_seen);
  return (
    <li>
      <Link
        to={`/contacts/${contact.id}/show`}
        className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-muted/70"
      >
        <PersonAvatar
          firstName={contact.first_name}
          lastName={contact.last_name}
          src={contact.avatar?.src}
          size="lg"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">
            {contact.first_name} {contact.last_name}
          </p>
          <p className="truncate text-xs text-muted-foreground">{contact.title}</p>
        </div>
        <StatusPill status={contact.status} className="hidden sm:inline-flex" />
        <span className="hidden w-20 shrink-0 text-right text-xs text-muted-foreground md:block">
          {lastSeen}
        </span>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </li>
  );
};

const CompanyContacts = ({ company }: { company: Company }) => {
  const { data: contacts, isPending } = useCompanyContacts(company);
  if (isPending) return <Skeleton className="h-32 w-full rounded-xl" />;
  return (
    <div>
      {contacts?.length ? (
        <ul className="flex flex-col">
          {contacts.map((contact) => (
            <ContactRow key={contact.id} contact={contact} />
          ))}
        </ul>
      ) : (
        <p className="px-3 pb-3 text-sm text-muted-foreground">{copy.companies.noContacts}</p>
      )}
    </div>
  );
};

const CompanyDeals = ({ company }: { company: Company }) => {
  const { data: deals, isPending } = useCompanyDeals(company);
  if (isPending) return <Skeleton className="h-32 w-full rounded-xl" />;
  return (
    <div>
      {deals?.length ? (
        <ul className="flex flex-col">
          {deals.map((deal) => (
            <li key={deal.id}>
              <Link
                to={`/deals/${deal.id}/show`}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-muted/70"
              >
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: stageColor(deal.stage) }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{deal.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {stageMeta(deal.stage)?.label}
                    {deal.archived_at ? ` · ${copy.companies.archived}` : ""}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-semibold tabular">
                  {formatMoney(deal.amount)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-3 pb-3 text-sm text-muted-foreground">{copy.companies.noDealsYet}</p>
      )}
    </div>
  );
};

const CompanyAboutCard = ({ company }: { company: Company }) => {
  const translate = useTranslate();
  const f = copy.companies.fields;
  const { companySectors } = useConfigurationContext();
  const { data: owners } = useGetManyAggregate<Sale>("sales", {
    ids: company.sales_id != null ? [company.sales_id] : [],
  });
  const owner = owners?.[0];
  const size = sizes.find((s) => s.id === company.size);
  const sector = companySectors.find((s) => s.value === company.sector)?.label;
  const address = [company.address, [company.city, company.state_abbr].filter(Boolean).join(", "), company.zipcode]
    .filter(Boolean)
    .join(" · ");

  return (
    <SideCard title={copy.companies.about}>
      {company.description ? (
        <p className="mb-3 text-sm leading-relaxed text-foreground/85">{company.description}</p>
      ) : null}
      <div className="flex flex-col">
        {company.website ? (
          <InfoRow icon={Globe} label={f.website}>
            <a
              href={company.website}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary hover:underline"
            >
              {company.website.replace(/^https?:\/\//, "")}
            </a>
          </InfoRow>
        ) : null}
        {company.phone_number ? (
          <InfoRow icon={Phone} label={f.phone}>
            <span className="tabular">{company.phone_number}</span>
          </InfoRow>
        ) : null}
        {address ? (
          <InfoRow icon={MapPin} label={f.address}>
            {address}
          </InfoRow>
        ) : null}
        {sector ? (
          <InfoRow icon={Tag} label={f.sector}>
            {sector}
          </InfoRow>
        ) : null}
        {size ? (
          <InfoRow icon={Users} label={f.size}>
            {getTranslatedCompanySizeLabel(size, translate)}
          </InfoRow>
        ) : null}
        {company.revenue ? (
          <InfoRow icon={Banknote} label={f.revenue}>
            {company.revenue}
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
        {company.created_at ? (
          <InfoRow icon={CalendarPlus} label={f.added}>
            {formatLocalizedDate(company.created_at, crm.locale)}
          </InfoRow>
        ) : null}
      </div>
      <div className="mt-4 border-t pt-4">
        <DeleteButton
          size="sm"
          variant="ghost"
          className="h-8 rounded-lg text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
        />
      </div>
    </SideCard>
  );
};
