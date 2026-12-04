import { useMutation } from "@tanstack/react-query";
import { isValid } from "date-fns";
import { motion } from "motion/react";
import { Archive, ArchiveRestore, Check, Pencil } from "lucide-react";
import {
  InfiniteListBase,
  ShowBase,
  useDataProvider,
  useGetManyAggregate,
  useListContext,
  useNotify,
  useRecordContext,
  useRedirect,
  useRefresh,
  useTranslate,
  useUpdate,
} from "ra-core";
import { Link } from "react-router";

import { CompanyLogo } from "@/components/brand/CompanyLogo";
import { PersonAvatar } from "@/components/brand/PersonAvatar";
import { DeleteButton } from "@/components/admin/delete-button";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { copy, crm } from "@/content";
import { fill, formatMoney, stageColor, stageProbability } from "@/lib/format";
import { cn } from "@/lib/utils";

import { Note } from "../notes/Note";
import { NoteCreate } from "../notes/NoteCreate";
import { InfinitePagination } from "../misc/InfinitePagination";
import { useConfigurationContext } from "../root/ConfigurationContext";
import type { Company, Contact, Deal, DealNote, Sale } from "../types";
import { formatISODateString } from "./dealUtils";

/** Deal detail: a side panel over the board (full screen on phones). */
export const DealShow = ({ open, id }: { open: boolean; id?: string }) => {
  const redirect = useRedirect();
  return (
    <Sheet open={open} onOpenChange={(next) => !next && redirect("list", "deals")}>
      <SheetContent
        side="right"
        className="w-full gap-0 overflow-y-auto border-l p-0 sm:max-w-[640px]"
        onOpenAutoFocus={(event) => {
          // Focus the panel itself instead of the first button.
          event.preventDefault();
          (event.currentTarget as HTMLElement | null)?.focus();
        }}
        tabIndex={-1}
      >
        {id ? (
          <ShowBase id={id}>
            <DealShowContent />
          </ShowBase>
        ) : null}
      </SheetContent>
    </Sheet>
  );
};

const Fact = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="min-w-0">
    <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
      {label}
    </p>
    <div className="mt-1 text-sm">{children}</div>
  </div>
);

const DealShowContent = () => {
  const translate = useTranslate();
  const { dealCategories } = useConfigurationContext();
  const record = useRecordContext<Deal>();
  const { data: companies } = useGetManyAggregate<Company>(
    "companies",
    { ids: record ? [record.company_id] : [] },
    { enabled: !!record },
  );
  const { data: contacts } = useGetManyAggregate<Contact>(
    "contacts",
    { ids: record?.contact_ids ?? [] },
    { enabled: (record?.contact_ids?.length ?? 0) > 0 },
  );
  const { data: owners } = useGetManyAggregate<Sale>(
    "sales",
    { ids: record?.sales_id != null ? [record.sales_id] : [] },
    { enabled: record?.sales_id != null },
  );

  if (!record) {
    return (
      <div className="space-y-4 p-6" aria-hidden>
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const company = companies?.[0];
  const owner = owners?.[0];
  const category = dealCategories.find((c) => c.value === record.category)?.label;
  const closeDate = new Date(record.expected_closing_date);
  const isClosed = record.stage === crm.wonStage || record.stage === crm.lostStage;
  const isOverdue = !isClosed && isValid(closeDate) && closeDate < new Date();

  return (
    <div className="flex min-h-full flex-col">
      {record.archived_at ? (
        <div className="bg-highlight-soft px-6 py-2.5 text-sm font-medium text-highlight-soft-foreground">
          {translate("resources.deals.archived.title")}
        </div>
      ) : null}

      <header className="border-b px-5 pb-5 pt-6 sm:px-7">
        <div className="flex items-start gap-4 pr-8">
          <CompanyLogo name={company?.name ?? "?"} src={company?.logo?.src} size="xl" />
          <div className="min-w-0 flex-1">
            <SheetTitle className="font-display text-[1.45rem] font-semibold leading-tight tracking-[-0.02em]">
              {record.name}
            </SheetTitle>
            <SheetDescription asChild>
              <p className="mt-1 text-sm text-muted-foreground">
                {company ? (
                  <Link to={`/companies/${company.id}/show`} className="font-medium text-foreground hover:underline">
                    {company.name}
                  </Link>
                ) : null}
                {category ? ` · ${category}` : ""}
              </p>
            </SheetDescription>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
              {copy.deal.amount}
            </p>
            <p className="mt-0.5 font-display text-[2rem] font-semibold leading-none tracking-[-0.03em]">
              {formatMoney(record.amount)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {record.archived_at ? (
              <>
                <UnarchiveButton record={record} />
                <DeleteButton size="sm" />
              </>
            ) : (
              <>
                <ArchiveButton record={record} />
                <Button asChild size="sm" variant="outline" className="bg-card">
                  <Link to={`/deals/${record.id}`}>
                    <Pencil className="size-4" />
                    {translate("ra.action.edit")}
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>

        <StageStepper deal={record} />
      </header>

      <div className="grid grid-cols-2 gap-x-6 gap-y-5 border-b px-5 py-5 sm:grid-cols-3 sm:px-7">
        <Fact label={copy.deal.closeDate}>
          <span className={cn("tabular", isOverdue && "font-semibold text-destructive")}>
            {isValid(closeDate)
              ? formatISODateString(record.expected_closing_date)
              : translate("resources.deals.invalid_date")}
          </span>
          {isOverdue ? (
            <span className="ml-2 rounded-full bg-destructive/10 px-1.5 py-px text-[11px] font-semibold text-destructive">
              {copy.deal.overdue}
            </span>
          ) : null}
        </Fact>
        <Fact label={copy.deal.weighted}>
          <span className="tabular">
            {formatMoney(record.amount * stageProbability(record.stage))}
          </span>
        </Fact>
        <Fact label={copy.deal.owner}>
          {owner ? (
            <span className="inline-flex items-center gap-2">
              <PersonAvatar firstName={owner.first_name} lastName={owner.last_name} size="xs" />
              <span className="truncate">
                {owner.first_name} {owner.last_name}
              </span>
            </span>
          ) : (
            "—"
          )}
        </Fact>
        <Fact label={copy.deal.created}>
          {new Date(record.created_at).toLocaleDateString(crm.locale, {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </Fact>
        {contacts?.length ? (
          <div className="col-span-2 sm:col-span-3">
            <Fact label={copy.deal.contacts}>
              <div className="mt-1 flex flex-wrap gap-2">
                {contacts.map((contact) =>
                  contact ? (
                    <Link
                      key={contact.id}
                      to={`/contacts/${contact.id}/show`}
                      className="inline-flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-3 text-sm shadow-card transition-colors hover:border-input"
                    >
                      <PersonAvatar
                        firstName={contact.first_name}
                        lastName={contact.last_name}
                        src={contact.avatar?.src}
                        size="sm"
                      />
                      <span className="font-medium">
                        {contact.first_name} {contact.last_name}
                      </span>
                      <span className="hidden text-xs text-muted-foreground sm:inline">
                        {contact.title}
                      </span>
                    </Link>
                  ) : null,
                )}
              </div>
            </Fact>
          </div>
        ) : null}
      </div>

      {record.description ? (
        <div className="border-b px-5 py-5 sm:px-7">
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
            {copy.deal.about}
          </p>
          <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed">{record.description}</p>
        </div>
      ) : null}

      <div className="flex-1 px-5 py-5 sm:px-7">
        <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
          {copy.deal.notes}
        </p>
        <InfiniteListBase
          resource="deal_notes"
          filter={{ deal_id: record.id }}
          sort={{ field: "date", order: "DESC" }}
          perPage={25}
          disableSyncWithLocation
          storeKey={false}
        >
          <NoteCreate reference="deals" />
          <DealNotes />
        </InfiniteListBase>
      </div>
    </div>
  );
};

const DealNotes = () => {
  const { data = [] } = useListContext<DealNote>();
  if (!data.length) return null;
  return (
    <>
      <ol className="mt-5 flex flex-col gap-4">
        {data.map((note, index) => (
          <li key={note.id} className="rounded-xl bg-muted/50 px-4 py-3">
            <Note note={note} isCompact={index > 0} />
          </li>
        ))}
      </ol>
      <InfinitePagination />
    </>
  );
};

/** Stage chips; click one to move the deal. */
const StageStepper = ({ deal }: { deal: Deal }) => {
  const { dealStages } = useConfigurationContext();
  const [update, { isPending }] = useUpdate();
  const currentIndex = dealStages.findIndex((stage) => stage.value === deal.stage);

  return (
    <div className="mt-5">
      <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
        {copy.deal.stage}
      </p>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={copy.deal.stage}>
        {dealStages.map((stage, index) => {
          const active = stage.value === deal.stage;
          const passed = index < currentIndex && !crm.dealPipelineStatuses.includes(stage.value);
          return (
            <button
              key={stage.value}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={isPending}
              title={fill(copy.deal.moveTo, { stage: stage.label })}
              onClick={() =>
                !active &&
                update("deals", {
                  id: deal.id,
                  data: { stage: stage.value },
                  previousData: deal,
                })
              }
              className={cn(
                "relative inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "border-transparent text-foreground"
                  : "bg-card text-muted-foreground hover:border-input hover:text-foreground",
              )}
            >
              {active ? (
                <motion.span
                  layoutId={`stage-pill-${deal.id}`}
                  className="absolute inset-0 rounded-full bg-secondary ring-1 ring-primary/25"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              ) : null}
              <span
                className="relative size-2 rounded-full"
                style={{ backgroundColor: stageColor(stage.value) }}
              />
              <span className="relative">{stage.label}</span>
              {passed ? <Check className="relative size-3 text-primary" /> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const ArchiveButton = ({ record }: { record: Deal }) => {
  const translate = useTranslate();
  const [update] = useUpdate();
  const redirect = useRedirect();
  const notify = useNotify();
  const refresh = useRefresh();
  const handleClick = () => {
    update(
      "deals",
      {
        id: record.id,
        data: { archived_at: new Date().toISOString() },
        previousData: record,
      },
      {
        onSuccess: () => {
          redirect("list", "deals");
          notify("resources.deals.archived.success", { type: "info", undoable: false });
          refresh();
        },
        onError: () => {
          notify("resources.deals.archived.error", { type: "error" });
        },
      },
    );
  };

  return (
    <Button onClick={handleClick} size="sm" variant="outline" className="bg-card">
      <Archive className="size-4" />
      {translate("resources.deals.archived.action")}
    </Button>
  );
};

const UnarchiveButton = ({ record }: { record: Deal }) => {
  const translate = useTranslate();
  const dataProvider = useDataProvider();
  const redirect = useRedirect();
  const notify = useNotify();
  const refresh = useRefresh();

  const { mutate } = useMutation({
    mutationFn: () => dataProvider.unarchiveDeal(record),
    onSuccess: () => {
      redirect("list", "deals");
      notify("resources.deals.unarchived.success", { type: "info", undoable: false });
      refresh();
    },
    onError: () => {
      notify("resources.deals.unarchived.error", { type: "error" });
    },
  });

  return (
    <Button onClick={() => mutate()} size="sm" variant="outline" className="bg-card">
      <ArchiveRestore className="size-4" />
      {translate("resources.deals.unarchived.action")}
    </Button>
  );
};
