import { ChevronRight } from "lucide-react";
import { useGetIdentity, useGetList, useGetManyAggregate } from "ra-core";
import { Link } from "react-router";

import { PersonAvatar } from "@/components/brand/PersonAvatar";
import { Skeleton } from "@/components/ui/skeleton";
import { copy } from "@/content";
import { useRelativeDate } from "../misc/RelativeDate";
import type { Company, Contact } from "../types";

const Row = ({ contact, company }: { contact: Contact; company?: Company }) => {
  const lastSeen = useRelativeDate(contact.last_seen);
  return (
    <li>
      <Link
        to={`/contacts/${contact.id}/show`}
        className="group -mx-2 flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-muted/70"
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
          <p className="truncate text-xs text-muted-foreground">
            {contact.title}
            {company ? ` · ${company.name}` : ""}
          </p>
        </div>
        <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">
          {lastSeen}
        </span>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </li>
  );
};

/** The signed-in user's contacts marked Hot, most recent first. */
export const HotContacts = () => {
  const { identity } = useGetIdentity();
  const { data, isPending } = useGetList<Contact>(
    "contacts",
    {
      pagination: { page: 1, perPage: 5 },
      sort: { field: "last_seen", order: "DESC" },
      filter: { status: "hot", sales_id: identity?.id },
    },
    { enabled: identity?.id != null },
  );
  const { data: companies } = useGetManyAggregate<Company>(
    "companies",
    { ids: [...new Set((data ?? []).map((c) => c.company_id).filter((id) => id != null))] },
    { enabled: !!data?.length },
  );

  if (isPending) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-11 w-full rounded-xl" />
        ))}
      </div>
    );
  }
  if (!data?.length) {
    return <p className="text-sm text-muted-foreground">{copy.dashboard.hotContacts.empty}</p>;
  }
  return (
    <ul className="flex flex-col gap-0.5">
      {data.map((contact) => (
        <Row
          key={contact.id}
          contact={contact}
          company={companies?.find((c) => c?.id === contact.company_id)}
        />
      ))}
    </ul>
  );
};
