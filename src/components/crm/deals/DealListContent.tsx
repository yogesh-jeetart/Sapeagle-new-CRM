import { DragDropContext, type OnDragEndResponder } from "@hello-pangea/dnd";
import isEqual from "lodash/isEqual";
import { useDataProvider, useListContext, useRedirect, type DataProvider } from "ra-core";
import { Plus } from "lucide-react";
import { Fragment, useEffect, useState } from "react";

import { crm } from "@/content";

import type { Deal } from "../types";
import { useCustomStages } from "./customStages";
import { DealColumn } from "./DealColumn";
import { StageDialog } from "./StageDialog";
import type { DealsByStage } from "./stages";
import { getDealsByStage } from "./stages";

export const DealListContent = () => {
  const { stages, addStage, updateStage, removeStage, moveStage } = useCustomStages();
  const dealStages = stages;
  const { data: unorderedDeals, isPending, refetch } = useListContext<Deal>();
  const dataProvider = useDataProvider();
  const redirect = useRedirect();
  const [dialog, setDialog] = useState<
    { mode: "add"; index: number } | { mode: "edit"; value: string } | null
  >(null);
  const editing = dialog?.mode === "edit"
    ? (stages.find((s) => s.value === dialog.value) as
        | { label: string; description: string; color: string }
        | undefined)
    : undefined;

  const [dealsByStage, setDealsByStage] = useState<DealsByStage>(
    getDealsByStage([], dealStages),
  );

  const stageKey = stages.map((s) => s.value).join("|");
  useEffect(() => {
    if (unorderedDeals) {
      const newDealsByStage = getDealsByStage(unorderedDeals, dealStages);
      if (!isEqual(newDealsByStage, dealsByStage)) {
        setDealsByStage(newDealsByStage);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unorderedDeals, stageKey]);

  /** Deleting a custom stage hands its deals to the stage before it. */
  const deleteStage = async (value: string, index: number) => {
    const target = stages[index - 1] ?? stages[index + 1];
    const moving = dealsByStage[value] ?? [];
    if (
      !window.confirm(
        moving.length
          ? `Delete this stage? Its ${moving.length} deal(s) move to ${target?.label}.`
          : "Delete this stage?",
      )
    )
      return;
    if (target && moving.length) {
      const base = (dealsByStage[target.value] ?? []).length;
      await Promise.all(
        moving.map((deal, n) =>
          dataProvider.update("deals", {
            id: deal.id,
            data: { stage: target.value, index: base + n },
            previousData: deal,
          }),
        ),
      );
    }
    removeStage(value);
    refetch();
  };

  if (isPending) return null;

  const onDragEnd: OnDragEndResponder = (result) => {
    const { destination, source } = result;

    if (!destination) {
      return;
    }

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const sourceStage = source.droppableId;
    const destinationStage = destination.droppableId;
    const sourceDeal = dealsByStage[sourceStage][source.index]!;
    const destinationDeal = dealsByStage[destinationStage][
      destination.index
    ] ?? {
      stage: destinationStage,
      index: undefined, // undefined if dropped after the last item
    };

    // compute local state change synchronously
    setDealsByStage(
      updateDealStageLocal(
        sourceDeal,
        { stage: sourceStage, index: source.index },
        { stage: destinationStage, index: destination.index },
        dealsByStage,
      ),
    );

    // persist the changes
    updateDealStage(sourceDeal, destinationDeal, dataProvider).then(() => {
      refetch();
    });
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      {/* Full-bleed horizontal scroll on small screens, columns share the width on desktop. */}
      <div className="-mx-4 overflow-x-auto px-4 pb-4 scrollbar-thin sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex min-h-[60vh] w-max min-w-full snap-x snap-mandatory sm:snap-none xl:w-full">
          {stages.map((stage, i) => {
            const isCustom = "custom" in stage;
            return (
              <Fragment key={stage.value}>
                <DealColumn
                  stage={stage.value}
                  deals={dealsByStage[stage.value] ?? []}
                  collapsible={stage.value === crm.lostStage}
                  custom={
                    isCustom
                      ? {
                          label: stage.label,
                          color: stage.color,
                          description: (stage as { description: string }).description,
                          canMoveLeft: i > 0,
                          canMoveRight: i < stages.length - 1,
                          onEdit: () => setDialog({ mode: "edit", value: stage.value }),
                          onDelete: () => deleteStage(stage.value, i),
                          onMove: (dir) => moveStage(stage.value, dir),
                          onAddDeal: () =>
                            redirect(
                              `/deals/create?source=${encodeURIComponent(JSON.stringify({ stage: stage.value }))}`,
                            ),
                        }
                      : undefined
                  }
                />
                {i < stages.length - 1 ? (
                  <div className="relative w-3 shrink-0 self-stretch">
                    <button
                      type="button"
                      onClick={() => setDialog({ mode: "add", index: i + 1 })}
                      aria-label={`Add stage after ${stage.label}`}
                      title="Add stage"
                      className="absolute left-1/2 top-3 z-10 flex size-5 -translate-x-1/2 items-center justify-center rounded-full border bg-card text-muted-foreground opacity-70 shadow-card transition hover:scale-110 hover:border-primary hover:text-primary hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <Plus className="size-3" />
                    </button>
                  </div>
                ) : null}
              </Fragment>
            );
          })}
        </div>
      </div>
      <StageDialog
        open={dialog !== null}
        onOpenChange={(o) => !o && setDialog(null)}
        title={dialog?.mode === "edit" ? "Edit stage" : "Add stage"}
        submitLabel={dialog?.mode === "edit" ? "Save changes" : "+ Add stage"}
        initial={
          editing
            ? { label: editing.label, description: editing.description, color: editing.color }
            : undefined
        }
        onSubmit={(input) => {
          if (dialog?.mode === "edit") updateStage(dialog.value, input);
          else if (dialog?.mode === "add") addStage(input, dialog.index);
        }}
      />
    </DragDropContext>
  );
};

const updateDealStageLocal = (
  sourceDeal: Deal,
  source: { stage: string; index: number },
  destination: {
    stage: string;
    index?: number; // undefined if dropped after the last item
  },
  dealsByStage: DealsByStage,
) => {
  if (source.stage === destination.stage) {
    // moving deal inside the same column
    const column = dealsByStage[source.stage];
    column.splice(source.index, 1);
    column.splice(destination.index ?? column.length + 1, 0, sourceDeal);
    return {
      ...dealsByStage,
      [destination.stage]: column,
    };
  } else {
    // moving deal across columns
    const sourceColumn = dealsByStage[source.stage];
    const destinationColumn = dealsByStage[destination.stage];
    sourceColumn.splice(source.index, 1);
    destinationColumn.splice(
      destination.index ?? destinationColumn.length + 1,
      0,
      sourceDeal,
    );
    return {
      ...dealsByStage,
      [source.stage]: sourceColumn,
      [destination.stage]: destinationColumn,
    };
  }
};

const updateDealStage = async (
  source: Deal,
  destination: {
    stage: string;
    index?: number; // undefined if dropped after the last item
  },
  dataProvider: DataProvider,
) => {
  if (source.stage === destination.stage) {
    // moving deal inside the same column
    // Fetch all the deals in this stage (because the list may be filtered, but we need to update even non-filtered deals)
    const { data: columnDeals } = await dataProvider.getList("deals", {
      sort: { field: "index", order: "ASC" },
      pagination: { page: 1, perPage: 100 },
      filter: { stage: source.stage },
    });
    const destinationIndex = destination.index ?? columnDeals.length + 1;

    if (source.index > destinationIndex) {
      // deal moved up, eg
      // dest   src
      //  <------
      // [4, 7, 23, 5]
      await Promise.all([
        // for all deals between destinationIndex and source.index, increase the index
        ...columnDeals
          .filter(
            (deal) =>
              deal.index >= destinationIndex && deal.index < source.index,
          )
          .map((deal) =>
            dataProvider.update("deals", {
              id: deal.id,
              data: { index: deal.index + 1 },
              previousData: deal,
            }),
          ),
        // for the deal that was moved, update its index
        dataProvider.update("deals", {
          id: source.id,
          data: { index: destinationIndex },
          previousData: source,
        }),
      ]);
    } else {
      // deal moved down, e.g
      // src   dest
      //  ------>
      // [4, 7, 23, 5]
      await Promise.all([
        // for all deals between source.index and destinationIndex, decrease the index
        ...columnDeals
          .filter(
            (deal) =>
              deal.index <= destinationIndex && deal.index > source.index,
          )
          .map((deal) =>
            dataProvider.update("deals", {
              id: deal.id,
              data: { index: deal.index - 1 },
              previousData: deal,
            }),
          ),
        // for the deal that was moved, update its index
        dataProvider.update("deals", {
          id: source.id,
          data: { index: destinationIndex },
          previousData: source,
        }),
      ]);
    }
  } else {
    // moving deal across columns
    // Fetch all the deals in both stages (because the list may be filtered, but we need to update even non-filtered deals)
    const [{ data: sourceDeals }, { data: destinationDeals }] =
      await Promise.all([
        dataProvider.getList("deals", {
          sort: { field: "index", order: "ASC" },
          pagination: { page: 1, perPage: 100 },
          filter: { stage: source.stage },
        }),
        dataProvider.getList("deals", {
          sort: { field: "index", order: "ASC" },
          pagination: { page: 1, perPage: 100 },
          filter: { stage: destination.stage },
        }),
      ]);
    const destinationIndex = destination.index ?? destinationDeals.length + 1;

    await Promise.all([
      // decrease index on the deals after the source index in the source columns
      ...sourceDeals
        .filter((deal) => deal.index > source.index)
        .map((deal) =>
          dataProvider.update("deals", {
            id: deal.id,
            data: { index: deal.index - 1 },
            previousData: deal,
          }),
        ),
      // increase index on the deals after the destination index in the destination columns
      ...destinationDeals
        .filter((deal) => deal.index >= destinationIndex)
        .map((deal) =>
          dataProvider.update("deals", {
            id: deal.id,
            data: { index: deal.index + 1 },
            previousData: deal,
          }),
        ),
      // change the dragged deal to take the destination index and column
      dataProvider.update("deals", {
        id: source.id,
        data: {
          index: destinationIndex,
          stage: destination.stage,
        },
        previousData: source,
      }),
    ]);
  }
};
