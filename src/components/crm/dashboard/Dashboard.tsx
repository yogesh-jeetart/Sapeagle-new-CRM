import { ArrowRight, BadgeDollarSign, CalendarCheck2, Target, TrendingUp } from "lucide-react";
import { useGetIdentity, useGetList } from "ra-core";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { copy, crm, nav } from "@/content";
import { formatMoney, formatMoneyCompact, formatPercent } from "@/lib/format";

import { ActivityLog } from "../activity/ActivityLog";
import { PageHeader } from "../layout/PageHeader";
import { AddTask } from "../tasks/AddTask";
import type { Contact } from "../types";
import { ClosingSoon } from "./ClosingSoon";
import { CardLink, DashCard } from "./DashCard";
import { DueTasks } from "./DueTasks";
import { HotContacts } from "./HotContacts";
import { KpiTile } from "./KpiTile";
import { RevenueChart, RevenueLegend } from "./RevenueChart";
import { StageBreakdown } from "./StageBreakdown";
import { useDashboardData } from "./useDashboardData";

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return copy.dashboard.greeting.morning;
  if (hour < 18) return copy.dashboard.greeting.afternoon;
  return copy.dashboard.greeting.evening;
};

const today = () =>
  new Date().toLocaleDateString(crm.locale, { weekday: "long", month: "long", day: "numeric" });

const DashboardSkeleton = () => (
  <div className="space-y-6" aria-hidden>
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-[136px] rounded-2xl" />
      ))}
    </div>
    <div className="grid gap-4 lg:grid-cols-12">
      <Skeleton className="h-80 rounded-2xl lg:col-span-7" />
      <Skeleton className="h-80 rounded-2xl lg:col-span-5" />
    </div>
  </div>
);

const EmptyDashboard = () => (
  <div className="surface mx-auto mt-6 flex max-w-lg flex-col items-center gap-3 px-6 py-12 text-center">
    <h2 className="font-display text-xl font-semibold">{copy.dashboard.empty.title}</h2>
    <p className="text-sm text-muted-foreground">{copy.dashboard.empty.body}</p>
    <Button asChild className="mt-2">
      <Link to="/contacts/create">{copy.dashboard.empty.addContact}</Link>
    </Button>
  </div>
);

/**
 * Home: KPIs, revenue and pipeline charts, today's tasks, deals closing soon,
 * hot contacts and recent activity. All copy is in content.ts → copy.dashboard.
 */
export const Dashboard = () => {
  const { identity } = useGetIdentity();
  const data = useDashboardData();
  const { total: contactCount, isPending: contactsPending } = useGetList<Contact>("contacts", {
    pagination: { page: 1, perPage: 1 },
  });

  const firstName = identity?.fullName?.split(" ")[0];
  const k = copy.dashboard.kpis;
  const wonDelta =
    data.wonLastMonthTotal > 0
      ? (data.wonThisMonthTotal - data.wonLastMonthTotal) / data.wonLastMonthTotal
      : undefined;

  return (
    <div>
      <PageHeader
        title={
          <>
            {greeting()}
            {firstName ? `, ${firstName}` : ""}
          </>
        }
        subtitle={`${today()} · ${copy.dashboard.subtitle}`}
        actions={
          <>
            <AddTask selectContact display="button" />
            <Button asChild className="shadow-sm">
              <Link to="/deals/create">{nav.newDeal}</Link>
            </Button>
          </>
        }
      />

      {data.isPending || contactsPending ? (
        <DashboardSkeleton />
      ) : !contactCount ? (
        <EmptyDashboard />
      ) : (
        <div className="flex flex-col gap-4 lg:gap-5">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <KpiTile
              index={0}
              label={k.pipeline.label}
              icon={TrendingUp}
              value={data.pipelineTotal}
              format={formatMoneyCompact}
              hint={`${formatMoneyCompact(data.pipelineWeighted)} ${k.pipeline.hint}`}
            />
            <KpiTile
              index={1}
              tone="highlight"
              label={k.won.label}
              icon={BadgeDollarSign}
              value={data.wonThisMonthTotal}
              format={formatMoneyCompact}
              delta={
                wonDelta != null
                  ? { value: wonDelta, label: copy.dashboard.vsLastMonth }
                  : undefined
              }
              hint={
                wonDelta == null
                  ? `${data.wonThisMonthCount} ${k.won.hint}`
                  : undefined
              }
            />
            <KpiTile
              index={2}
              label={k.winRate.label}
              icon={Target}
              value={data.winRate}
              format={formatPercent}
              meter={data.winRate}
              hint={k.winRate.hint}
            />
            <KpiTile
              index={3}
              label={k.tasks.label}
              icon={CalendarCheck2}
              value={data.tasks.today.length}
              format={(v) => String(Math.round(v))}
              hint={
                data.tasks.overdue.length
                  ? `${data.tasks.overdue.length} ${k.tasks.hint}`
                  : undefined
              }
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
            <DashCard
              index={1}
              className="lg:col-span-7"
              title={copy.dashboard.revenue.title}
              subtitle={copy.dashboard.revenue.subtitle}
              action={<RevenueLegend />}
            >
              <RevenueChart data={data.revenueByMonth} />
            </DashCard>
            <DashCard
              index={2}
              className="lg:col-span-5"
              title={copy.dashboard.stages.title}
              subtitle={`${copy.dashboard.stages.subtitle} · ${formatMoney(data.pipelineTotal)}`}
            >
              <StageBreakdown stages={data.stageTotals} weighted={data.pipelineWeighted} />
            </DashCard>
          </div>

          <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
            <DashCard
              index={3}
              className="lg:col-span-5"
              title={copy.dashboard.tasks.title}
              subtitle={
                data.tasks.overdue.length
                  ? `${data.tasks.overdue.length} ${copy.dashboard.tasks.overdue.toLowerCase()} · ${data.tasks.today.length} ${copy.dashboard.tasks.today.toLowerCase()}`
                  : undefined
              }
              action={
                <Link to="/tasks">
                  <CardLink>
                    {copy.dashboard.tasks.cta}
                    <ArrowRight className="size-3.5" />
                  </CardLink>
                </Link>
              }
              bodyClassName="pt-2"
            >
              <DueTasks tasks={data.tasks.due} />
            </DashCard>
            <DashCard
              index={4}
              className="lg:col-span-7"
              title={copy.dashboard.closing.title}
              subtitle={copy.dashboard.closing.subtitle}
              bodyClassName="pt-2"
            >
              <ClosingSoon deals={data.closingSoon} />
            </DashCard>
          </div>

          <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
            <DashCard
              index={5}
              className="lg:col-span-7"
              title={copy.dashboard.activity.title}
            >
              <ActivityLog pageSize={6} />
            </DashCard>
            <DashCard
              index={6}
              className="lg:col-span-5"
              title={copy.dashboard.hotContacts.title}
              subtitle={copy.dashboard.hotContacts.subtitle}
              bodyClassName="pt-2"
            >
              <HotContacts />
            </DashCard>
          </div>
        </div>
      )}
    </div>
  );
};

