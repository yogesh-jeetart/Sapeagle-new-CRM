import { useGetManyAggregate } from "ra-core";
import { Link } from "react-router";

import { CompanyLogo } from "@/components/brand/CompanyLogo";
import { copy, crm } from "@/content";
import { cn } from "@/lib/utils";
import { formatMoneyCompact, stageColor, stageMeta } from "@/lib/format";
import type { Company, Deal } from "../types";

const DAY = 24 * 60 * 60 * 1000;

const closeLabel = (isoDate: string) => {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((date.getTime() - today.getTime()) / DAY);
  return {
    overdue: days < 0,
    text: date.toLocaleDateString(crm.locale, { month: "short", day: "numeric" }),
    days,
  };
};

/** Open deals expected to close within 30 days (or already past due). */
export const ClosingSoon = ({ deals }: { deals: Deal[] }) => {
  const { data: companies } = useGetManyAggregate<Company>(
    "companies",
    { ids: [...new Set(deals.map((deal) => deal.company_id))] },
    { enabled: deals.length > 0 },
  );
  if (!deals.length) {
    return <p className="text-sm text-muted-foreground">{copy.dashboard.closing.empty}</p>;
  }
  return (
    <ul className="flex flex-col gap-0.5">
      {deals.map((deal) => {
        const company = companies?.find((c) => c?.id === deal.company_id);
        const close = closeLabel(deal.expected_closing_date);
        return (
          <li key={deal.id}>
            <Link
              to={`/deals/${deal.id}/show`}
              className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-muted/70"
            >
              <CompanyLogo name={company?.name ?? deal.name} src={company?.logo?.src} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{deal.name}</p>
                <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: stageColor(deal.stage) }}
                  />
                  {stageMeta(deal.stage)?.label}
                  {company ? ` · ${company.name}` : ""}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-semibold tabular">{formatMoneyCompact(deal.amount)}</p>
                <p
                  className={cn(
                    "text-xs tabular",
                    close.overdue ? "font-medium text-destructive" : "text-muted-foreground",
                  )}
                >
                  {close.text}
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};
