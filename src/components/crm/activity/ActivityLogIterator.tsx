import { RotateCcw } from "lucide-react";
import {
  useGetIdentity,
  useGetManyAggregate,
  useInfinitePaginationContext,
  useListContext,
  useTranslate,
  type Identifier,
} from "ra-core";
import type { ReactNode } from "react";
import { Link } from "react-router";

import { CompanyLogo } from "@/components/brand/CompanyLogo";
import { PersonAvatar } from "@/components/brand/PersonAvatar";
import { Spinner } from "@/components/admin/spinner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import {
  COMPANY_CREATED,
  CONTACT_CREATED,
  CONTACT_NOTE_CREATED,
  DEAL_CREATED,
  DEAL_NOTE_CREATED,
} from "../consts";
import { RelativeDate } from "../misc/RelativeDate";
import type { Activity, Company, Contact, Deal, Sale } from "../types";
import { useActivityLogContext } from "./ActivityLogContext";

/** Markdown → one line of plain text for previews. */
const plain = (text?: string) =>
  (text ?? "")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`>#~]+/g, "")
    .replace(/\s+/g, " ")
    .trim();

const unique = (ids: (Identifier | null | undefined)[]) =>
  [...new Set(ids.filter((id): id is Identifier => id != null))];

/**
 * Activity feed (dashboard, company page): who added which company, contact,
 * deal or note, newest first, as a compact timeline.
 */
export function ActivityLogIterator() {
  const { data, isPending, error, refetch } = useListContext<Activity>();
  const { hasNextPage, fetchNextPage, isFetchingNextPage } = useInfinitePaginationContext();
  const translate = useTranslate();
  const activities = data ?? [];

  // One batched request per resource for everything the feed shows.
  const { data: contacts } = useGetManyAggregate<Contact>(
    "contacts",
    {
      ids: unique(
        activities.map((a) => (a.type === CONTACT_NOTE_CREATED ? a.contactNote.contact_id : null)),
      ),
    },
  );
  const { data: deals } = useGetManyAggregate<Deal>("deals", {
    ids: unique(activities.map((a) => (a.type === DEAL_NOTE_CREATED ? a.dealNote.deal_id : null))),
  });
  const { data: companies } = useGetManyAggregate<Company>("companies", {
    ids: unique([
      ...activities.map((a) => (a.type === DEAL_CREATED ? a.deal.company_id : null)),
      ...(deals ?? []).map((deal) => deal?.company_id),
    ]),
  });
  const { data: sales } = useGetManyAggregate<Sale>("sales", {
    ids: unique(activities.map((a) => a.sales_id)),
  });

  if (isPending) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div className="flex gap-3" key={index}>
            <Skeleton className="size-7 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error && !activities.length) {
    return (
      <div className="py-4 text-center">
        <p className="mb-3 text-sm text-muted-foreground">
          {translate("crm.dashboard.latest_activity_error", {
            _: "Error loading latest activity",
          })}
        </p>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          <RotateCcw />
          {translate("crm.common.retry")}
        </Button>
      </div>
    );
  }

  const find = <T extends { id: Identifier }>(list: (T | undefined)[] | undefined, id?: Identifier | null) =>
    list?.find((item) => item?.id === id);

  return (
    <div>
      <ol>
        {activities.map((activity, index) => (
          <ActivityItem
            key={String(activity.id ?? index)}
            activity={activity}
            contact={
              activity.type === CONTACT_NOTE_CREATED
                ? find(contacts, activity.contactNote.contact_id)
                : undefined
            }
            deal={activity.type === DEAL_NOTE_CREATED ? find(deals, activity.dealNote.deal_id) : undefined}
            company={
              activity.type === DEAL_CREATED
                ? find(companies, activity.deal.company_id)
                : activity.type === DEAL_NOTE_CREATED
                  ? find(companies, find(deals, activity.dealNote.deal_id)?.company_id)
                  : undefined
            }
            author={find(sales, activity.sales_id)}
          />
        ))}
      </ol>
      {hasNextPage ? (
        <div className="mt-4 flex justify-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => fetchNextPage()}
            className="text-muted-foreground"
          >
            {isFetchingNextPage ? <Spinner /> : translate("crm.activity.load_more")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

const Row = ({
  media,
  children,
  text,
  date,
  link,
}: {
  media: ReactNode;
  children: ReactNode;
  text?: string;
  date: string;
  link?: string;
}) => {
  const preview = plain(text);
  return (
    <li className="relative flex gap-3 pb-5 last:pb-0 [&:not(:last-child)]:before:absolute [&:not(:last-child)]:before:bottom-0 [&:not(:last-child)]:before:left-[13.5px] [&:not(:last-child)]:before:top-9 [&:not(:last-child)]:before:w-px [&:not(:last-child)]:before:bg-border">
      <span className="relative z-10 mt-0.5 shrink-0">{media}</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-snug text-muted-foreground [&_a]:font-medium [&_a]:text-foreground [&_a:hover]:underline">
          {children}
        </p>
        {preview ? (
          link ? (
            <Link
              to={link}
              className="mt-1 line-clamp-2 text-sm leading-relaxed text-foreground/80 hover:text-foreground"
            >
              {preview}
            </Link>
          ) : (
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-foreground/80">{preview}</p>
          )
        ) : null}
        <p className="mt-1 text-xs text-muted-foreground">
          <RelativeDate date={date} />
        </p>
      </div>
    </li>
  );
};

function ActivityItem({
  activity,
  contact,
  deal,
  company,
  author,
}: {
  activity: Activity;
  contact?: Contact;
  deal?: Deal;
  company?: Company;
  author?: Sale;
}) {
  const translate = useTranslate();
  const context = useActivityLogContext();
  const { identity } = useGetIdentity();
  const isMe = activity.sales_id === identity?.id;
  const name = author ? `${author.first_name} ${author.last_name}` : "";
  const t = (mine: string, other: string) => translate(isMe ? mine : other, { name });

  switch (activity.type) {
    case COMPANY_CREATED:
      return (
        <Row
          date={activity.date}
          media={
            <CompanyLogo name={activity.company.name} src={activity.company.logo?.src} size="md" className="size-7" />
          }
        >
          {t("crm.activity.you_added_company", "crm.activity.added_company")}{" "}
          <Link to={`/companies/${activity.company.id}/show`}>{activity.company.name}</Link>
        </Row>
      );
    case CONTACT_CREATED:
      return (
        <Row
          date={activity.date}
          media={
            <PersonAvatar
              firstName={activity.contact.first_name}
              lastName={activity.contact.last_name}
              src={activity.contact.avatar?.src}
              size="md"
              className="size-7"
            />
          }
        >
          {t("crm.activity.you_added_contact", "crm.activity.added_contact")}{" "}
          <Link to={`/contacts/${activity.contact.id}/show`}>
            {activity.contact.first_name} {activity.contact.last_name}
          </Link>
          {context !== "company" && activity.contact.company_name
            ? ` · ${activity.contact.company_name}`
            : ""}
        </Row>
      );
    case CONTACT_NOTE_CREATED:
      return (
        <Row
          date={activity.date}
          text={activity.contactNote.text}
          link={`/contacts/${activity.contactNote.contact_id}/show`}
          media={
            <PersonAvatar
              firstName={contact?.first_name}
              lastName={contact?.last_name}
              src={contact?.avatar?.src}
              size="md"
              className="size-7"
            />
          }
        >
          {t("crm.activity.you_added_note", "crm.activity.added_note")}{" "}
          <Link to={`/contacts/${activity.contactNote.contact_id}/show`}>
            {contact ? `${contact.first_name} ${contact.last_name}` : "…"}
          </Link>
        </Row>
      );
    case DEAL_CREATED:
      return (
        <Row
          date={activity.date}
          media={<CompanyLogo name={company?.name ?? "?"} src={company?.logo?.src} size="md" className="size-7" />}
        >
          {t("crm.activity.you_added_deal", "crm.activity.added_deal")}{" "}
          <Link to={`/deals/${activity.deal.id}/show`}>{activity.deal.name}</Link>
          {context !== "company" && company ? ` · ${company.name}` : ""}
        </Row>
      );
    case DEAL_NOTE_CREATED:
      return (
        <Row
          date={activity.date}
          text={activity.dealNote.text}
          link={`/deals/${activity.dealNote.deal_id}/show`}
          media={<CompanyLogo name={company?.name ?? "?"} src={company?.logo?.src} size="md" className="size-7" />}
        >
          {t("crm.activity.you_added_note_about_deal", "crm.activity.added_note_about_deal")}{" "}
          <Link to={`/deals/${activity.dealNote.deal_id}/show`}>{deal?.name ?? "…"}</Link>
          {context !== "company" && company ? ` · ${company.name}` : ""}
        </Row>
      );
    default:
      return null;
  }
}
