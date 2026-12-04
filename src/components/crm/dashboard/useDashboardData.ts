import { useGetIdentity, useGetList } from "ra-core";
import { useMemo } from "react";

import { crm } from "@/content";
import { stageProbability } from "@/lib/format";
import { useConfigurationContext } from "../root/ConfigurationContext";
import type { Deal, Task } from "../types";
import { isDueToday, isOverdue, isRecentlyDone } from "../tasks/tasksPredicate";

const DAY = 24 * 60 * 60 * 1000;

const monthStart = (date: Date, offset = 0) =>
  new Date(date.getFullYear(), date.getMonth() + offset, 1);

/** When a won or lost deal closed: the last time it was updated. */
const closedAt = (deal: Deal) => new Date(deal.updated_at);

export type MonthRevenue = { key: string; label: string; total: number; isCurrent: boolean };
export type StageTotal = { value: string; label: string; total: number; count: number };

/**
 * Everything the dashboard shows, computed from deals and tasks. The demo
 * database is small, so this fetches the lot; for a large Supabase
 * workspace, move these aggregates into a database view.
 */
export const useDashboardData = () => {
  const { identity } = useGetIdentity();
  const { dealStages, dealPipelineStatuses } = useConfigurationContext();

  const deals = useGetList<Deal>("deals", {
    pagination: { page: 1, perPage: 1000 },
    sort: { field: "updated_at", order: "DESC" },
  });
  const tasks = useGetList<Task>(
    "tasks",
    {
      pagination: { page: 1, perPage: 1000 },
      sort: { field: "due_date", order: "ASC" },
      filter: { sales_id: identity?.id },
    },
    { enabled: identity?.id != null },
  );

  const metrics = useMemo(() => {
    const now = new Date();
    const all = deals.data ?? [];
    const open = all.filter(
      (deal) => !deal.archived_at && !dealPipelineStatuses.includes(deal.stage),
    );
    const won = all.filter((deal) => deal.stage === crm.wonStage);
    const lost = all.filter((deal) => deal.stage === crm.lostStage);

    const pipelineTotal = open.reduce((sum, deal) => sum + deal.amount, 0);
    const pipelineWeighted = open.reduce(
      (sum, deal) => sum + deal.amount * stageProbability(deal.stage),
      0,
    );

    const thisMonth = monthStart(now);
    const lastMonth = monthStart(now, -1);
    const wonThisMonth = won.filter((deal) => closedAt(deal) >= thisMonth);
    const wonLastMonth = won.filter(
      (deal) => closedAt(deal) >= lastMonth && closedAt(deal) < thisMonth,
    );
    const sum = (list: Deal[]) => list.reduce((total, deal) => total + deal.amount, 0);
    const wonThisMonthTotal = sum(wonThisMonth);
    const wonLastMonthTotal = sum(wonLastMonth);

    const since = new Date(now.getTime() - 90 * DAY);
    const won90 = won.filter((deal) => closedAt(deal) >= since).length;
    const lost90 = lost.filter((deal) => closedAt(deal) >= since).length;
    const winRate = won90 + lost90 > 0 ? won90 / (won90 + lost90) : 0;

    const revenueByMonth: MonthRevenue[] = Array.from({ length: 6 }, (_, i) => {
      const start = monthStart(now, i - 5);
      const end = monthStart(now, i - 4);
      return {
        key: start.toISOString(),
        label: start.toLocaleDateString(crm.locale, { month: "short" }),
        total: sum(won.filter((deal) => closedAt(deal) >= start && closedAt(deal) < end)),
        isCurrent: i === 5,
      };
    });

    const stageTotals: StageTotal[] = dealStages
      .filter((stage) => !dealPipelineStatuses.includes(stage.value))
      .map((stage) => {
        const inStage = open.filter((deal) => deal.stage === stage.value);
        return {
          value: stage.value,
          label: stage.label,
          total: sum(inStage),
          count: inStage.length,
        };
      });

    const in30Days = new Date(now.getTime() + 30 * DAY);
    const closingSoon = open
      .filter((deal) => new Date(deal.expected_closing_date) <= in30Days)
      .sort((a, b) => a.expected_closing_date.localeCompare(b.expected_closing_date))
      .slice(0, 5);

    return {
      open,
      pipelineTotal,
      pipelineWeighted,
      wonThisMonthTotal,
      wonThisMonthCount: wonThisMonth.length,
      wonLastMonthTotal,
      winRate,
      won90,
      lost90,
      revenueByMonth,
      stageTotals,
      closingSoon,
    };
  }, [deals.data, dealStages, dealPipelineStatuses]);

  const taskMetrics = useMemo(() => {
    const all = tasks.data ?? [];
    const open = all.filter((task) => !task.done_date);
    const overdue = open.filter((task) => isOverdue(task.due_date));
    const today = open.filter((task) => isDueToday(task.due_date));
    // Keep just-completed tasks in the list for a few minutes (no jump).
    const due = all.filter(
      (task) =>
        (!task.done_date || isRecentlyDone({ ...task, done_date: task.done_date ?? null })) &&
        (isOverdue(task.due_date) || isDueToday(task.due_date)),
    );
    return { overdue, today, due };
  }, [tasks.data]);

  return {
    isPending: deals.isPending || (identity?.id != null && tasks.isPending),
    hasDeals: (deals.data?.length ?? 0) > 0,
    ...metrics,
    tasks: taskMetrics,
  };
};
