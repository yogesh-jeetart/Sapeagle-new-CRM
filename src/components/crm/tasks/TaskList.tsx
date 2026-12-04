import { motion } from "motion/react";
import { useGetIdentity, useGetList } from "ra-core";
import { useMemo, useState } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { copy, crm } from "@/content";
import { fill } from "@/lib/format";
import { cn } from "@/lib/utils";

import { PageHeader } from "../layout/PageHeader";
import { useConfigurationContext } from "../root/ConfigurationContext";
import type { Task as TaskRecord } from "../types";
import { AddTask } from "./AddTask";
import { Task } from "./Task";
import {
  isDueLater,
  isDueThisWeek,
  isDueToday,
  isDueTomorrow,
  isOverdue,
  isRecentlyDone,
} from "./tasksPredicate";

const DAY = 24 * 60 * 60 * 1000;
const EASE = [0.22, 1, 0.36, 1] as const;

type Group = { key: string; title: string; tasks: TaskRecord[]; tone?: "danger" };

const TaskGroup = ({ group, hideTitle }: { group: Group; hideTitle?: boolean }) =>
  group.tasks.length ? (
    <section>
      {hideTitle ? null : (
        <h3 className="mb-1 flex items-center gap-2 px-2 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          <span className={cn(group.tone === "danger" && "text-destructive")}>{group.title}</span>
          <span className="rounded-full bg-muted px-1.5 py-px text-[11px] tabular">
            {group.tasks.length}
          </span>
        </h3>
      )}
      <div className="flex flex-col">
        {group.tasks.map((task) => (
          <Task key={task.id} task={task} showContact />
        ))}
      </div>
    </section>
  ) : null;

const Column = ({
  title,
  groups,
  index,
  empty,
}: {
  title: string;
  groups: Group[];
  index: number;
  empty: string;
}) => {
  const count = groups.reduce((n, g) => n + g.tasks.length, 0);
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.07, ease: EASE }}
      className="surface flex min-w-0 flex-col p-3 sm:p-4"
    >
      <header className="flex items-center justify-between px-2 pb-3 pt-1">
        <h2 className="font-display text-base font-semibold">{title}</h2>
        <span className="text-xs text-muted-foreground tabular">{count}</span>
      </header>
      {count ? (
        <div className="flex flex-col gap-4">
          {groups.map((group) => (
            <TaskGroup key={group.key} group={group} hideTitle={groups.length === 1} />
          ))}
        </div>
      ) : (
        <p className="px-2 pb-3 text-sm text-muted-foreground">{empty}</p>
      )}
    </motion.section>
  );
};

/** Tasks page: Now (overdue + today), Upcoming, and recently completed. */
export const TaskList = () => {
  const { identity } = useGetIdentity();
  const { taskTypes } = useConfigurationContext();
  const [scope, setScope] = useState<"mine" | "everyone">("mine");
  const [type, setType] = useState<string | null>(null);

  const { data, isPending } = useGetList<TaskRecord>(
    "tasks",
    {
      pagination: { page: 1, perPage: 1000 },
      sort: { field: "due_date", order: "ASC" },
      filter: scope === "mine" ? { sales_id: identity?.id } : {},
    },
    { enabled: scope === "everyone" || identity?.id != null },
  );

  const groups = useMemo(() => {
    const tasks = (data ?? []).filter((task) => !type || task.type === type);
    const active = tasks.filter((task) => !task.done_date || isRecentlyDone(task as never));
    const weekAgo = Date.now() - 7 * DAY;
    const done = tasks
      .filter(
        (task) =>
          task.done_date &&
          !isRecentlyDone(task as never) &&
          new Date(task.done_date).getTime() > weekAgo,
      )
      .sort((a, b) => (b.done_date ?? "").localeCompare(a.done_date ?? ""));
    const g = copy.tasks.groups;
    return {
      now: [
        { key: "overdue", title: g.overdue, tasks: active.filter((t) => isOverdue(t.due_date)), tone: "danger" as const },
        { key: "today", title: g.today, tasks: active.filter((t) => isDueToday(t.due_date)) },
      ],
      upcoming: [
        { key: "tomorrow", title: g.tomorrow, tasks: active.filter((t) => isDueTomorrow(t.due_date)) },
        { key: "week", title: g.thisWeek, tasks: active.filter((t) => isDueThisWeek(t.due_date)) },
        { key: "later", title: g.later, tasks: active.filter((t) => isDueLater(t.due_date)) },
      ],
      done: [{ key: "done", title: g.done, tasks: done }],
      openCount: tasks.filter((t) => !t.done_date).length,
      todayCount: tasks.filter((t) => !t.done_date && isDueToday(t.due_date)).length,
    };
  }, [data, type]);

  return (
    <div>
      <PageHeader
        title={copy.tasks.title}
        subtitle={fill(copy.tasks.subtitle, { open: groups.openCount, today: groups.todayCount })}
        actions={<AddTask selectContact display="button" />}
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div
          role="radiogroup"
          aria-label={copy.tasks.title}
          className="inline-flex w-fit rounded-xl border bg-card p-1 shadow-card"
        >
          {(["mine", "everyone"] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={scope === value}
              onClick={() => setScope(value)}
              className={cn(
                "relative rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors",
                scope === value ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {scope === value ? (
                <motion.span
                  layoutId="task-scope"
                  className="absolute inset-0 rounded-lg bg-primary"
                  transition={{ type: "spring", stiffness: 520, damping: 40 }}
                />
              ) : null}
              <span className="relative">{copy.tasks[value]}</span>
            </button>
          ))}
        </div>
        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 scrollbar-thin sm:mx-0 sm:px-0 sm:pb-0">
          {[{ value: "", label: copy.tasks.allTypes }, ...taskTypes.filter((t) => t.value !== "none")].map(
            (option) => {
              const active = (type ?? "") === option.value;
              const Icon = option.value ? crm.taskTypeIcons[option.value] : null;
              return (
                <button
                  key={option.value || "all"}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setType(option.value || null)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "border-transparent bg-secondary text-secondary-foreground"
                      : "bg-card text-muted-foreground hover:border-input hover:text-foreground",
                  )}
                >
                  {Icon ? <Icon className="size-3.5" /> : null}
                  {option.label}
                </button>
              );
            },
          )}
        </div>
      </div>

      {isPending ? (
        <div className="grid gap-4 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-3 lg:gap-5">
          <Column index={0} title={copy.tasks.groups.today} groups={groups.now} empty={copy.tasks.empty} />
          <Column index={1} title={copy.tasks.upcoming} groups={groups.upcoming} empty={copy.tasks.empty} />
          <Column index={2} title={copy.tasks.groups.done} groups={groups.done} empty={copy.tasks.noneDone} />
        </div>
      )}
    </div>
  );
};
