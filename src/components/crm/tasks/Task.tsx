import { useQueryClient } from "@tanstack/react-query";
import { isToday, isTomorrow } from "date-fns";
import { AnimatePresence, motion } from "motion/react";
import { Check, MoreHorizontal } from "lucide-react";
import {
  useDeleteWithUndoController,
  useGetManyAggregate,
  useNotify,
  useTranslate,
  useUpdate,
} from "ra-core";
import { useEffect, useState } from "react";
import { Link } from "react-router";

import { PersonAvatar } from "@/components/brand/PersonAvatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { copy, crm } from "@/content";
import { cn } from "@/lib/utils";

import { useConfigurationContext } from "../root/ConfigurationContext";
import type { Contact, Task as TData } from "../types";
import { TaskEdit } from "./TaskEdit";
import { isOverdue } from "./tasksPredicate";

const formatDue = (dateString: string) => {
  const date = new Date(dateString);
  const time = date.toLocaleTimeString(crm.locale, { hour: "numeric", minute: "2-digit" });
  if (isToday(date)) return `${copy.tasks.due.today}, ${time}`;
  if (isTomorrow(date)) return `${copy.tasks.due.tomorrow}, ${time}`;
  return date.toLocaleDateString(crm.locale, { weekday: "short", month: "short", day: "numeric" });
};

/** Round check button with a springy tick. */
const TaskCheck = ({
  checked,
  disabled,
  onToggle,
  label,
}: {
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
  label: string;
}) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={onToggle}
    className={cn(
      "relative mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full border-[1.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      checked
        ? "border-primary bg-primary text-primary-foreground"
        : "border-input bg-card hover:border-primary",
    )}
  >
    <AnimatePresence initial={false}>
      {checked ? (
        <motion.span
          key="tick"
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.4, opacity: 0 }}
          transition={{ type: "spring", stiffness: 600, damping: 28 }}
        >
          <Check className="size-3" strokeWidth={3} />
        </motion.span>
      ) : null}
    </AnimatePresence>
  </button>
);

/**
 * One task row: check, type, text, due date, contact, and a menu to
 * postpone, edit or delete. Used on the dashboard, the Tasks page and
 * contact pages.
 */
export const Task = ({
  task,
  showContact,
  className,
}: {
  task: TData;
  showContact?: boolean;
  className?: string;
}) => {
  const { taskTypes } = useConfigurationContext();
  const notify = useNotify();
  const translate = useTranslate();
  const queryClient = useQueryClient();
  const [openEdit, setOpenEdit] = useState(false);

  // Batched with the other rows into one request.
  const { data: contacts } = useGetManyAggregate<Contact>(
    "contacts",
    { ids: task.contact_id != null ? [task.contact_id] : [] },
    { enabled: !!showContact && task.contact_id != null },
  );
  const contact = contacts?.[0];

  const [update, { isPending: isUpdatePending, isSuccess, variables }] = useUpdate();
  const { handleDelete } = useDeleteWithUndoController({
    record: task,
    redirect: false,
    mutationOptions: {
      onSuccess() {
        notify("resources.tasks.deleted", { undoable: true });
      },
    },
  });

  const handleCheck = () => {
    update("tasks", {
      id: task.id,
      data: { done_date: task.done_date ? null : new Date().toISOString() },
      previousData: task,
    });
  };

  const postpone = (days: number) => {
    const date = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    const due = new Date(task.due_date);
    date.setHours(due.getHours(), due.getMinutes(), 0, 0);
    update("tasks", {
      id: task.id,
      data: { due_date: date.toISOString() },
      previousData: task,
    });
  };

  useEffect(() => {
    // Refresh lists after a date change (not after a check, to avoid a jump).
    if (isUpdatePending || !isSuccess || variables?.data?.done_date !== undefined) {
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["tasks", "getList"] });
  }, [queryClient, isUpdatePending, isSuccess, variables]);

  const done = !!task.done_date;
  const overdue = !done && isOverdue(task.due_date);
  const type = taskTypes.find((t) => t.value === task.type);
  const TypeIcon = crm.taskTypeIcons[task.type] ?? crm.taskTypeIcons.none;

  return (
    <>
      <div
        className={cn(
          "group flex items-start gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-muted/70",
          className,
        )}
      >
        <TaskCheck
          checked={done}
          disabled={isUpdatePending}
          onToggle={handleCheck}
          label={done ? copy.tasks.actions.reopen : copy.tasks.actions.complete}
        />
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "text-sm leading-snug text-foreground transition-colors",
              done && "text-muted-foreground line-through decoration-muted-foreground/60",
            )}
          >
            {task.text}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
            {task.type && task.type !== "none" ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 font-medium text-foreground/75">
                <TypeIcon className="size-3" strokeWidth={2.2} />
                {type?.label ?? task.type}
              </span>
            ) : null}
            <span className={cn("tabular", overdue && "font-semibold text-destructive")}>
              {overdue ? `${copy.tasks.due.overdue} · ` : ""}
              {formatDue(task.due_date)}
            </span>
            {showContact && contact ? (
              <Link
                to={`/contacts/${contact.id}/show`}
                className="inline-flex min-w-0 items-center gap-1.5 rounded-md hover:text-foreground"
              >
                <PersonAvatar
                  firstName={contact.first_name}
                  lastName={contact.last_name}
                  src={contact.avatar?.src}
                  size="xs"
                />
                <span className="truncate">
                  {contact.first_name} {contact.last_name}
                </span>
              </Link>
            ) : null}
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 shrink-0 text-muted-foreground opacity-100 transition-opacity hover:text-foreground md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 md:data-[state=open]:opacity-100"
              aria-label={translate("resources.tasks.actions.title")}
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => postpone(1)}>
              {translate("resources.tasks.actions.postpone_tomorrow")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => postpone(7)}>
              {translate("resources.tasks.actions.postpone_next_week")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setOpenEdit(true)}>
              {translate("ra.action.edit")}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={handleDelete}
              className="text-destructive focus:text-destructive"
            >
              {translate("ra.action.delete")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <TaskEdit taskId={task.id} open={openEdit} close={() => setOpenEdit(false)} />
    </>
  );
};
