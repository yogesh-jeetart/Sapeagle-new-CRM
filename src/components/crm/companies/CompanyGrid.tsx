import { motion } from "motion/react";
import { MapPin } from "lucide-react";
import { useGetList, useListContext, useTranslate } from "ra-core";
import { useMemo } from "react";
import { Link } from "react-router";

import { CompanyLogo } from "@/components/brand/CompanyLogo";
import { PersonAvatar } from "@/components/brand/PersonAvatar";
import { copy } from "@/content";
import { fill, formatMoneyCompact, isOpenStage } from "@/lib/format";

import { useConfigurationContext } from "../root/ConfigurationContext";
import type { Company, Contact, Deal } from "../types";

const MAX_AVATARS = 4;

/**
 * Company cards with logo, sector, location, people and open pipeline. Contacts
 * and deals for the visible page are fetched in one request each.
 */
export const CompanyGrid = () => {
  const translate = useTranslate();
  const { data: companies = [], isPending } = useListContext<Company>();
  const { companySectors } = useConfigurationContext();
  const ids = companies.map((company) => company.id);

  const { data: contacts } = useGetList<Contact>(
    "contacts",
    {
      filter: { "company_id@in": `(${ids.join(",")})` },
      pagination: { page: 1, perPage: 1000 },
      sort: { field: "last_seen", order: "DESC" },
    },
    { enabled: ids.length > 0 },
  );
  const { data: deals } = useGetList<Deal>(
    "deals",
    {
      filter: { "company_id@in": `(${ids.join(",")})`, "archived_at@is": null },
      pagination: { page: 1, perPage: 1000 },
      sort: { field: "id", order: "ASC" },
    },
    { enabled: ids.length > 0 },
  );

  const byCompany = useMemo(() => {
    const map = new Map<Company["id"], { contacts: Contact[]; pipeline: number; openDeals: number }>();
    companies.forEach((company) => map.set(company.id, { contacts: [], pipeline: 0, openDeals: 0 }));
    (contacts ?? []).forEach((contact) => {
      if (contact.company_id != null) map.get(contact.company_id)?.contacts.push(contact);
    });
    (deals ?? []).forEach((deal) => {
      const entry = map.get(deal.company_id);
      if (entry && isOpenStage(deal.stage)) {
        entry.pipeline += deal.amount;
        entry.openDeals += 1;
      }
    });
    return map;
  }, [companies, contacts, deals]);

  if (isPending) return null;
  if (!companies.length) {
    return (
      <p className="surface p-6 text-sm text-muted-foreground">
        {translate("resources.companies.empty.title", { _: "No companies found" })}
      </p>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {companies.map((company, index) => {
        const info = byCompany.get(company.id);
        const sector = companySectors.find((s) => s.value === company.sector)?.label;
        const people = info?.contacts ?? [];
        return (
          <motion.li
            key={company.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: Math.min(index, 12) * 0.03, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link
              to={`/companies/${company.id}/show`}
              className="surface group flex h-full flex-col p-5 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-input hover:shadow-lift focus-visible:outline-2 focus-visible:outline-ring"
            >
              <div className="flex items-start gap-3.5">
                <CompanyLogo name={company.name} src={company.logo?.src} size="lg" />
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-display text-[1.02rem] font-semibold tracking-[-0.01em]">
                    {company.name}
                  </h2>
                  <p className="truncate text-xs text-muted-foreground">{sector}</p>
                </div>
              </div>
              {company.city ? (
                <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="size-3.5" />
                  {company.city}
                  {company.state_abbr ? `, ${company.state_abbr}` : ""}
                </p>
              ) : null}
              <div className="mt-4 flex items-center gap-2">
                <div className="flex -space-x-1">
                  {people.slice(0, MAX_AVATARS).map((contact) => (
                    <PersonAvatar
                      key={contact.id}
                      firstName={contact.first_name}
                      lastName={contact.last_name}
                      src={contact.avatar?.src}
                      size="sm"
                      className="ring-2 ring-card"
                    />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">
                  {fill(copy.companies.people, { n: company.nb_contacts ?? people.length })}
                </span>
              </div>
              <div className="min-h-4 flex-1" />
              <div className="flex items-end justify-between gap-3 border-t pt-3.5">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                    {copy.companies.openPipeline}
                  </p>
                  <p className="mt-0.5 font-display text-lg font-semibold tracking-tight">
                    {info?.openDeals ? formatMoneyCompact(info.pipeline) : "—"}
                  </p>
                </div>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-foreground/75">
                  {info?.openDeals
                    ? fill(copy.companies.deals, { n: info.openDeals })
                    : copy.companies.noDeals}
                </span>
              </div>
            </Link>
          </motion.li>
        );
      })}
    </ul>
  );
};
