import { useGetIdentity, useGetList } from "ra-core";
import { useMemo } from "react";
import { matchPath, useLocation } from "react-router";

import { nav } from "@/content";
import type { Task } from "../types";
import { isDueToday, isOverdue } from "../tasks/tasksPredicate";

/** Which primary nav item matches the current URL. */
export const useActiveNav = () => {
  const { pathname } = useLocation();
  return (
    nav.primary.find((item) =>
      item.to === "/"
        ? matchPath("/", pathname)
        : matchPath(`${item.to}/*`, pathname),
    )?.to ?? null
  );
};

/** Open tasks of the signed-in user that are due today or overdue. */
export const useDueTaskCount = () => {
  const { identity } = useGetIdentity();
  const { data } = useGetList<Task>(
    "tasks",
    {
      pagination: { page: 1, perPage: 500 },
      sort: { field: "due_date", order: "ASC" },
      filter: { sales_id: identity?.id },
    },
    { enabled: identity?.id != null },
  );
  return useMemo(
    () =>
      (data ?? []).filter(
        (task) =>
          !task.done_date && (isDueToday(task.due_date) || isOverdue(task.due_date)),
      ).length,
    [data],
  );
};
