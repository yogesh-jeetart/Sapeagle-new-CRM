import { Draggable, type DraggableProvided, type DraggableStateSnapshot } from "@hello-pangea/dnd";
import { CalendarDays } from "lucide-react";
import { useGetManyAggregate, useRedirect } from "ra-core";

import { CompanyLogo } from "@/components/brand/CompanyLogo";
import { PersonAvatar } from "@/components/brand/PersonAvatar";
import { crm } from "@/content";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

import { DealActions, FollowUpBadge } from "./DealActions";
import { useConfigurationContext } from "../root/ConfigurationContext";
import type { Company, Contact, Deal } from "../types";

export const DealCard = ({ deal, index }: { deal: Deal; index: number }) => {
  if (!deal) return null;
  return (
    <Draggable draggableId={String(deal.id)} index={index}>
      {(provided, snapshot) => (
        <DealCardContent provided={provided} snapshot={snapshot} deal={deal} />
      )}
    </Draggable>
  );
};

const closeInfo = (isoDate: string, stage: string) => {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isClosed = stage === crm.wonStage || stage === crm.lostStage;
  return {
    label: date.toLocaleDateString(crm.locale, { month: "short", day: "numeric" }),
    overdue: !isClosed && date < today,
  };
};

/**
 * A deal on the board: company, name, value, contacts and close date.
 * Company and contacts load in one batched request for all cards.
 */
export const DealCardContent = ({
  provided,
  snapshot,
  deal,
}: {
  provided?: DraggableProvided;
  snapshot?: DraggableStateSnapshot;
  deal: Deal;
}) => {
  const { dealCategories } = useConfigurationContext();
  const redirect = useRedirect();
  const { data: companies } = useGetManyAggregate<Company>("companies", {
    ids: [deal.company_id],
  });
  const { data: contacts } = useGetManyAggregate<Contact>(
    "contacts",
    { ids: deal.contact_ids ?? [] },
    { enabled: (deal.contact_ids?.length ?? 0) > 0 },
  );
  const company = companies?.[0];
  const close = closeInfo(deal.expected_closing_date, deal.stage);
  const category = dealCategories.find((c) => c.value === deal.category)?.label;

  const open = () =>
    redirect(`/deals/${deal.id}/show`, undefined, undefined, undefined, {
      _scrollToTop: false,
    });

  return (
    <div
      {...provided?.draggableProps}
      {...provided?.dragHandleProps}
      ref={provided?.innerRef}
      onClick={open}
      onKeyDown={(event) => {
        if (event.key === "Enter") open();
      }}
      role="button"
      tabIndex={0}
      aria-label={`${deal.name}, ${formatMoney(deal.amount)}`}
      className="outline-none"
    >
      <article
        className={cn(
          "rounded-xl border bg-card p-3 shadow-card transition-[box-shadow,transform,border-color] duration-200 hover:border-input hover:shadow-lift",
          snapshot?.isDragging && "rotate-[1.5deg] border-input shadow-lift ring-2 ring-primary/20",
        )}
      >
        <div className="flex items-center gap-2">
          <CompanyLogo name={company?.name ?? "?"} src={company?.logo?.src} size="sm" />
          <span className="truncate text-xs font-medium text-muted-foreground">
            {company?.name}
          </span>
        </div>
        <h3 className="mt-2 line-clamp-2 text-sm font-medium leading-snug text-foreground">
          {deal.name}
        </h3>
        <div className="mt-3 flex items-end justify-between gap-2">
          <p className="font-display text-[1.05rem] font-semibold tracking-[-0.01em]">
            {formatMoney(deal.amount)}
          </p>
          {contacts?.length ? (
            <div className="flex -space-x-1">
              {contacts.slice(0, 3).map((contact) =>
                contact ? (
                  <PersonAvatar
                    key={contact.id}
                    firstName={contact.first_name}
                    lastName={contact.last_name}
                    src={contact.avatar?.src}
                    size="sm"
                    className="ring-2 ring-card"
                  />
                ) : null,
              )}
            </div>
          ) : null}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 border-t pt-2.5 text-[11px] text-muted-foreground">
          <span
            className={cn(
              "inline-flex items-center gap-1 tabular",
              close.overdue && "font-semibold text-destructive",
            )}
          >
            <CalendarDays className="size-3" />
            {close.label}
          </span>
          {category ? (
            <span className="truncate rounded-md bg-muted px-1.5 py-px font-medium text-foreground/70">
              {category}
            </span>
          ) : null}
          <span className="ml-auto">
            <DealActions deal={deal} />
          </span>
          <FollowUpBadge dealId={String(deal.id)} />
        </div>
      </article>
    </div>
  );
};
