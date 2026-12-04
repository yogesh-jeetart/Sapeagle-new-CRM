import { difference, union } from "lodash";
import { ChevronRight } from "lucide-react";
import {
  type Identifier,
  RecordContextProvider,
  useGetManyAggregate,
  useListContext,
  useTranslate,
} from "ra-core";
import { type MouseEvent, useCallback, useMemo, useRef } from "react";
import { Link } from "react-router";

import { CompanyLogo } from "@/components/brand/CompanyLogo";
import { PersonAvatar } from "@/components/brand/PersonAvatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { copy } from "@/content";
import { cn } from "@/lib/utils";

import { Status, StatusPill } from "../misc/Status";
import { useRelativeDate } from "../misc/RelativeDate";
import type { Company, Contact } from "../types";
import { TagsList } from "./TagsList";

const GRID =
  "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 lg:grid-cols-[auto_minmax(0,2.3fr)_minmax(0,1.7fr)_minmax(0,0.9fr)_minmax(0,1.3fr)_minmax(0,0.9fr)] lg:gap-4";

/**
 * Contacts as a table on desktop (name, company, status, tags, last
 * activity) and compact rows on phones. Shift-click selects a range.
 */
export const ContactListContent = () => {
  const translate = useTranslate();
  const {
    data: contacts,
    error,
    isPending,
    onToggleItem,
    onSelect,
    selectedIds,
  } = useListContext<Contact>();
  const lastSelected = useRef<Identifier | null>(null);

  const companyIds = useMemo(
    () => [
      ...new Set(
        (contacts ?? []).map((contact) => contact.company_id).filter((id) => id != null),
      ),
    ],
    [contacts],
  );
  const { data: companies } = useGetManyAggregate<Company>(
    "companies",
    { ids: companyIds },
    { enabled: companyIds.length > 0 },
  );

  // Handle shift+click to select a range of rows
  const handleToggleItem = useCallback(
    (id: Identifier, event: MouseEvent) => {
      if (!contacts) return;
      const ids = contacts.map((contact) => contact.id);
      const lastSelectedIndex = lastSelected.current ? ids.indexOf(lastSelected.current) : -1;
      if (event.shiftKey && lastSelectedIndex !== -1) {
        const index = ids.indexOf(id);
        const idsBetweenSelections = ids.slice(
          Math.min(lastSelectedIndex, index),
          Math.max(lastSelectedIndex, index) + 1,
        );
        const isClickedItemSelected = selectedIds?.includes(id);
        onSelect?.(
          isClickedItemSelected
            ? difference(selectedIds, idsBetweenSelections)
            : union(selectedIds, idsBetweenSelections),
        );
      } else {
        onToggleItem(id);
      }
      lastSelected.current = id;
    },
    [contacts, selectedIds, onSelect, onToggleItem],
  );

  if (isPending) {
    return (
      <div className="space-y-2 p-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }
  if (error) return null;

  const allSelected = contacts.length > 0 && contacts.every((c) => selectedIds.includes(c.id));
  const c = copy.contacts.columns;

  return (
    <div role="table" aria-label={copy.contacts.title}>
      <div
        role="row"
        className={cn(
          GRID,
          "hidden border-b bg-muted/40 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground lg:grid",
        )}
      >
        <span role="columnheader" className="flex w-5 items-center">
          <Checkbox
            checked={allSelected}
            onCheckedChange={() =>
              onSelect?.(allSelected ? [] : contacts.map((contact) => contact.id))
            }
            aria-label={translate("ra.action.select_all", { _: "Select all" })}
          />
        </span>
        <span role="columnheader">{c.name}</span>
        <span role="columnheader">{c.company}</span>
        <span role="columnheader">{c.status}</span>
        <span role="columnheader">{copy.contacts.tags}</span>
        <span role="columnheader" className="text-right">
          {c.lastActivity}
        </span>
      </div>
      {contacts.map((contact) => (
        <RecordContextProvider key={contact.id} value={contact}>
          <ContactRow
            contact={contact}
            company={companies?.find((company) => company?.id === contact.company_id)}
            selected={selectedIds.includes(contact.id)}
            onToggle={handleToggleItem}
          />
        </RecordContextProvider>
      ))}
      {contacts.length === 0 ? (
        <p className="p-6 text-sm text-muted-foreground">
          {translate("resources.contacts.empty.title")}
        </p>
      ) : null}
    </div>
  );
};

const ContactRow = ({
  contact,
  company,
  selected,
  onToggle,
}: {
  contact: Contact;
  company?: Company;
  selected: boolean;
  onToggle: (id: Identifier, event: MouseEvent) => void;
}) => {
  const lastActivity = useRelativeDate(contact.last_seen);
  const name = `${contact.first_name} ${contact.last_name ?? ""}`.trim();
  return (
    <div
      role="row"
      className={cn(
        GRID,
        "group relative border-b px-3 py-3 transition-colors last:border-b-0 hover:bg-muted/50 sm:px-4",
        selected && "bg-secondary/60 hover:bg-secondary/70",
      )}
    >
      <span
        role="cell"
        className="relative z-10 flex w-5 items-center"
        onClick={(event) => onToggle(contact.id, event)}
      >
        <Checkbox checked={selected} aria-label={name} />
      </span>
      <div role="cell" className="flex min-w-0 items-center gap-3">
        <PersonAvatar
          firstName={contact.first_name}
          lastName={contact.last_name}
          src={contact.avatar?.src}
          size="lg"
        />
        <div className="min-w-0">
          <Link
            to={`/contacts/${contact.id}/show`}
            className="block truncate text-sm font-medium text-foreground after:absolute after:inset-0 focus-visible:outline-none group-focus-within:underline"
          >
            {name}
          </Link>
          <p className="truncate text-xs text-muted-foreground">
            {contact.title}
            <span className="lg:hidden">{company ? ` · ${company.name}` : ""}</span>
          </p>
        </div>
      </div>
      <div role="cell" className="hidden min-w-0 items-center gap-2 lg:flex">
        {company ? (
          <>
            <CompanyLogo name={company.name} src={company.logo?.src} size="sm" />
            <span className="truncate text-sm">{company.name}</span>
          </>
        ) : null}
      </div>
      <div role="cell" className="hidden lg:block">
        <StatusPill status={contact.status} />
      </div>
      <div
        role="cell"
        className="hidden min-w-0 overflow-hidden lg:block [&_.flex]:flex-nowrap [mask-image:linear-gradient(to_right,black_85%,transparent)]"
      >
        <TagsList />
      </div>
      <div role="cell" className="flex items-center justify-end gap-2 text-xs text-muted-foreground">
        <span className="hidden whitespace-nowrap lg:inline">{lastActivity}</span>
        <span className="lg:hidden">
          <Status status={contact.status} />
        </span>
        <ChevronRight className="size-4 text-muted-foreground/50 lg:hidden" />
      </div>
    </div>
  );
};
