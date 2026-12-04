import { Droppable } from "@hello-pangea/dnd";
import {
  ArrowLeft,
  ArrowRight,
  ChevronsLeftRight,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { copy } from "@/content";
import { formatMoney, formatMoneyCompact, stageColor } from "@/lib/format";
import { cn } from "@/lib/utils";

import { useConfigurationContext } from "../root/ConfigurationContext";
import type { Deal } from "../types";
import { findDealLabel } from "./dealUtils";
import { DealCard } from "./DealCard";

/**
 * One pipeline stage: header (dot, name, count, total) and a drop zone of
 * deal cards. `collapsible` columns (Lost) start as a slim strip.
 */
export const DealColumn = ({
  stage,
  deals,
  collapsible,
  custom,
}: {
  stage: string;
  deals: Deal[];
  collapsible?: boolean;
  /** Custom stages carry their own label, colour and a menu of actions. */
  custom?: {
    label: string;
    color: string;
    description: string;
    canMoveLeft: boolean;
    canMoveRight: boolean;
    onEdit: () => void;
    onDelete: () => void;
    onMove: (dir: -1 | 1) => void;
    onAddDeal: () => void;
  };
}) => {
  const { dealStages } = useConfigurationContext();
  const [collapsed, setCollapsed] = useState(!!collapsible);
  const totalAmount = deals.reduce((sum, deal) => sum + deal.amount, 0);
  const label = custom?.label ?? findDealLabel(dealStages, stage) ?? stage;
  const color = custom?.color ?? stageColor(stage);

  if (collapsed) {
    return (
      <Droppable droppableId={stage}>
        {(provided, snapshot) => (
          <button
            type="button"
            ref={provided.innerRef}
            {...provided.droppableProps}
            onClick={() => setCollapsed(false)}
            aria-label={`${copy.pipeline.expandLost} (${deals.length})`}
            title={copy.pipeline.expandLost}
            className={cn(
              "flex w-12 shrink-0 snap-start flex-col items-center gap-3 rounded-2xl border border-dashed bg-muted/40 py-4 text-muted-foreground transition-colors hover:border-input hover:text-foreground",
              snapshot.isDraggingOver && "border-destructive/50 bg-destructive/5",
            )}
          >
            <span className="size-2.5 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-xs font-semibold tabular">{deals.length}</span>
            <span className="text-sm font-medium [writing-mode:vertical-rl]">{label}</span>
            <ChevronsLeftRight className="mt-auto size-4" />
            <span className="hidden">{provided.placeholder}</span>
          </button>
        )}
      </Droppable>
    );
  }

  return (
    <section
      aria-label={label}
      className="flex w-[78vw] max-w-[300px] shrink-0 snap-start flex-col rounded-2xl bg-muted/55 sm:w-[272px] xl:w-auto xl:min-w-[196px] xl:max-w-none xl:flex-1"
    >
      <header className="flex items-center gap-2 px-3 pb-2 pt-3">
        <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
        <h2 className="truncate text-sm font-semibold tracking-tight">{label}</h2>
        <span className="rounded-full bg-card px-1.5 py-px text-[11px] font-semibold text-muted-foreground shadow-card tabular">
          {deals.length}
        </span>
        <span
          className="ml-auto text-xs font-semibold text-muted-foreground tabular"
          title={formatMoney(totalAmount)}
        >
          {formatMoneyCompact(totalAmount)}
        </span>
        {collapsible ? (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label={copy.pipeline.collapseLost}
            title={copy.pipeline.collapseLost}
            className="rounded-md p-1 text-muted-foreground hover:bg-card hover:text-foreground"
          >
            <ChevronsLeftRight className="size-3.5" />
          </button>
        ) : null}
        {custom ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={`${label} stage options`}
                className="rounded-md p-1 text-muted-foreground hover:bg-card hover:text-foreground"
              >
                <MoreHorizontal className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={custom.onEdit}>
                <Pencil /> Edit stage
              </DropdownMenuItem>
              <DropdownMenuItem disabled={!custom.canMoveLeft} onSelect={() => custom.onMove(-1)}>
                <ArrowLeft /> Move left
              </DropdownMenuItem>
              <DropdownMenuItem disabled={!custom.canMoveRight} onSelect={() => custom.onMove(1)}>
                <ArrowRight /> Move right
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={custom.onDelete}>
                <Trash2 /> Delete stage
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </header>
      {custom?.description ? (
        <p className="px-3 pb-1 text-xs text-muted-foreground">{custom.description}</p>
      ) : null}
      <Droppable droppableId={stage}>
        {(droppableProvided, snapshot) => (
          <div
            ref={droppableProvided.innerRef}
            {...droppableProvided.droppableProps}
            className={cn(
              "mx-1.5 mb-1.5 flex min-h-24 flex-1 flex-col gap-2 rounded-xl p-1 transition-colors",
              snapshot.isDraggingOver && "bg-secondary/80",
            )}
          >
            {deals.map((deal, index) => (
              <DealCard key={deal.id} deal={deal} index={index} />
            ))}
            {droppableProvided.placeholder}
            {deals.length === 0 && !snapshot.isDraggingOver ? (
              <p className="m-1 rounded-xl border border-dashed px-3 py-6 text-center text-xs text-muted-foreground">
                {copy.pipeline.emptyColumn}
              </p>
            ) : null}
          </div>
        )}
      </Droppable>
      {custom ? (
        <button
          type="button"
          onClick={custom.onAddDeal}
          className="mx-1.5 mb-2 flex items-center justify-center gap-1.5 rounded-xl border border-dashed py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-input hover:bg-card hover:text-foreground"
        >
          <Plus className="size-3.5" /> Add deal
        </button>
      ) : null}
    </section>
  );
};
