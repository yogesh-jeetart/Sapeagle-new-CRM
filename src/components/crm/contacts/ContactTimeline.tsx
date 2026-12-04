import { motion } from "motion/react";
import { Briefcase, CheckCircle2, MessageSquareText, UserPlus } from "lucide-react";
import { InfiniteListBase, useGetList, useListContext } from "ra-core";
import { useMemo, type ReactNode } from "react";
import { Link } from "react-router";

import { Skeleton } from "@/components/ui/skeleton";
import { brand, copy } from "@/content";
import { fill, formatMoney, stageColor, stageMeta } from "@/lib/format";
import { cn } from "@/lib/utils";

import { RelativeDate } from "../misc/RelativeDate";
import { InfinitePagination } from "../misc/InfinitePagination";
import { Note } from "../notes/Note";
import { NoteCreate } from "../notes/NoteCreate";
import type { Contact, ContactNote, Deal, Task } from "../types";

type TimelineEvent =
  | { kind: "note"; id: string; date: string; note: ContactNote }
  | { kind: "task"; id: string; date: string; task: Task }
  | { kind: "deal"; id: string; date: string; deal: Deal }
  | { kind: "created"; id: string; date: string };

const icons = {
  note: { icon: MessageSquareText, className: "bg-secondary text-secondary-foreground" },
  task: { icon: CheckCircle2, className: "bg-muted text-foreground/70" },
  deal: { icon: Briefcase, className: "bg-highlight-soft text-highlight-soft-foreground" },
  created: { icon: UserPlus, className: "bg-muted text-foreground/70" },
};

const Item = ({
  kind,
  children,
  index,
}: {
  kind: TimelineEvent["kind"];
  children: ReactNode;
  index: number;
}) => {
  const { icon: Icon, className } = icons[kind];
  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.04 }}
      className="relative flex gap-3.5 pb-6 last:pb-0"
    >
      <span
        className={cn(
          "relative z-10 grid size-8 shrink-0 place-items-center rounded-full ring-4 ring-card",
          className,
        )}
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1 pt-1">{children}</div>
    </motion.li>
  );
};

const EventMeta = ({ label, date }: { label: string; date: string }) => (
  <p className="flex min-h-7 items-center gap-2 text-sm">
    <span className="font-medium">{label}</span>
    <span className="text-xs text-muted-foreground">
      <RelativeDate date={date} />
    </span>
  </p>
);

const TimelineEvents = ({ contact }: { contact: Contact }) => {
  const { data: notes = [], isPending } = useListContext<ContactNote>();
  const { data: tasks = [] } = useGetList<Task>("tasks", {
    filter: { contact_id: contact.id },
    pagination: { page: 1, perPage: 200 },
    sort: { field: "due_date", order: "DESC" },
  });
  const { data: deals = [] } = useGetList<Deal>("deals", {
    filter: { "contact_ids@cs": `{${contact.id}}` },
    pagination: { page: 1, perPage: 100 },
    sort: { field: "created_at", order: "DESC" },
  });

  const events = useMemo<TimelineEvent[]>(() => {
    const list: TimelineEvent[] = [
      ...notes.map((note) => ({ kind: "note" as const, id: `n${note.id}`, date: note.date, note })),
      ...tasks
        .filter((task) => task.done_date)
        .map((task) => ({ kind: "task" as const, id: `t${task.id}`, date: task.done_date!, task })),
      ...deals.map((deal) => ({ kind: "deal" as const, id: `d${deal.id}`, date: deal.created_at, deal })),
      { kind: "created" as const, id: "created", date: contact.first_seen },
    ];
    return list.sort((a, b) => b.date.localeCompare(a.date));
  }, [notes, tasks, deals, contact.first_seen]);

  if (isPending) {
    return (
      <div className="mt-6 space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <>
      <ol className="relative mt-6 before:absolute before:bottom-3 before:left-4 before:top-3 before:w-px before:bg-border">
        {events.map((event, index) => {
          switch (event.kind) {
            case "note":
              return (
                <Item key={event.id} kind="note" index={index}>
                  <Note note={event.note} showStatus isCompact />
                </Item>
              );
            case "task":
              return (
                <Item key={event.id} kind="task" index={index}>
                  <EventMeta label={copy.contacts.timeline.taskDone} date={event.date} />
                  <p className="text-sm text-muted-foreground">{event.task.text}</p>
                </Item>
              );
            case "deal":
              return (
                <Item key={event.id} kind="deal" index={index}>
                  <EventMeta label={copy.contacts.timeline.dealCreated} date={event.date} />
                  <Link
                    to={`/deals/${event.deal.id}/show`}
                    className="mt-1 inline-flex max-w-full items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm shadow-card transition-colors hover:border-input"
                  >
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: stageColor(event.deal.stage) }}
                    />
                    <span className="truncate font-medium">{event.deal.name}</span>
                    <span className="shrink-0 text-muted-foreground">
                      {stageMeta(event.deal.stage)?.label} · {formatMoney(event.deal.amount)}
                    </span>
                  </Link>
                </Item>
              );
            case "created":
              return (
                <Item key={event.id} kind="created" index={index}>
                  <EventMeta
                    label={fill(copy.contacts.timeline.contactCreated, { brand: brand.name })}
                    date={event.date}
                  />
                </Item>
              );
          }
        })}
      </ol>
      <InfinitePagination />
    </>
  );
};

/**
 * The contact's activity: a note composer, then notes, completed tasks and
 * deals merged into one timeline (newest first).
 */
export const ContactTimeline = ({ contact }: { contact: Contact }) => (
  <InfiniteListBase
    resource="contact_notes"
    filter={{ contact_id: contact.id }}
    sort={{ field: "date", order: "DESC" }}
    perPage={50}
    disableSyncWithLocation
    storeKey={false}
  >
    <NoteCreate reference="contacts" showStatus />
    <TimelineEvents contact={contact} />
  </InfiniteListBase>
);
