import { CheckCircle2 } from "lucide-react";

import { copy } from "@/content";
import { Task } from "../tasks/Task";
import type { Task as TaskRecord } from "../types";

/** Today's and overdue tasks of the signed-in user. */
export const DueTasks = ({ tasks }: { tasks: TaskRecord[] }) => {
  if (!tasks.length) {
    return (
      <div className="flex flex-col items-center gap-2 py-6 text-center">
        <CheckCircle2 className="size-8 text-primary" strokeWidth={1.75} />
        <p className="text-sm text-muted-foreground">{copy.dashboard.tasks.empty}</p>
      </div>
    );
  }
  return (
    <div className="-mx-2 flex flex-col">
      {tasks.slice(0, 7).map((task) => (
        <Task key={task.id} task={task} showContact />
      ))}
    </div>
  );
};
