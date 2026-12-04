import { Pencil, Trash2 } from "lucide-react";
import {
  Form,
  useDelete,
  useGetIdentity,
  useGetManyAggregate,
  useNotify,
  useResourceContext,
  useTranslate,
  useUpdate,
} from "ra-core";
import { useEffect, useRef, useState } from "react";
import type { FieldValues, SubmitHandler } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import { Markdown } from "../misc/Markdown";
import { RelativeDate } from "../misc/RelativeDate";
import { StatusPill } from "../misc/Status";
import type { ContactNote, DealNote, Sale } from "../types";
import { NoteAttachments } from "./NoteAttachments";
import { NoteInputs } from "./NoteInputs";

/**
 * A note in a timeline: author, time, optional status, Markdown body, and
 * edit/delete on hover. Long notes collapse with "Read more".
 */
export const Note = ({
  showStatus,
  note,
  isCompact,
}: {
  showStatus?: boolean;
  note: DealNote | ContactNote;
  isCompact?: boolean;
}) => {
  const [isEditing, setEditing] = useState(false);
  const [isExpanded, setExpanded] = useState(false);
  const [isTruncated, setTruncated] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const resource = useResourceContext();
  const notify = useNotify();
  const translate = useTranslate();
  const { identity } = useGetIdentity();
  const isCurrentUser = note.sales_id === identity?.id;
  const { data: authors } = useGetManyAggregate<Sale>("sales", {
    ids: note.sales_id != null ? [note.sales_id] : [],
  });
  const author = authors?.[0];

  useEffect(() => {
    const el = contentRef.current;
    if (el && !isExpanded) {
      setTruncated(el.scrollHeight > el.clientHeight + 1);
    }
  }, [note.text, isCompact, isExpanded]);

  const [update, { isPending }] = useUpdate();
  const [deleteNote] = useDelete(resource, undefined, {
    mutationMode: "undoable",
    onSuccess: () => {
      notify("resources.notes.deleted", {
        type: "info",
        undoable: true,
        messageArgs: { _: "Note deleted" },
      });
    },
  });

  const handleNoteUpdate: SubmitHandler<FieldValues> = (values) => {
    update(
      resource,
      { id: note.id, data: values, previousData: note },
      { onSuccess: () => setEditing(false) },
    );
  };

  const authorName = isCurrentUser
    ? translate("resources.notes.me")
    : author
      ? `${author.first_name} ${author.last_name}`
      : "";

  return (
    <div className="group min-w-0">
      <div className="flex min-h-7 items-center gap-2 text-sm">
        <span className="font-medium text-foreground">{authorName}</span>
        <span className="text-xs text-muted-foreground">
          <RelativeDate date={note.date} />
        </span>
        {showStatus && note.status ? <StatusPill status={note.status} /> : null}
        <span className="ml-auto flex items-center gap-0.5 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setEditing(!isEditing)}
                className="size-7 text-muted-foreground hover:text-foreground"
                aria-label={translate("resources.notes.action.edit")}
              >
                <Pencil className="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{translate("resources.notes.action.edit")}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => deleteNote(resource, { id: note.id, previousData: note })}
                className="size-7 text-muted-foreground hover:text-destructive"
                aria-label={translate("resources.notes.action.delete")}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{translate("resources.notes.action.delete")}</TooltipContent>
          </Tooltip>
        </span>
      </div>

      {isEditing ? (
        <Form onSubmit={handleNoteUpdate} record={note} className="mt-2">
          <NoteInputs showStatus={showStatus} />
          <div className="mt-3 flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setEditing(false)} type="button">
              {translate("ra.action.cancel")}
            </Button>
            <Button type="submit" size="sm" disabled={isPending}>
              {translate("resources.notes.action.update")}
            </Button>
          </div>
        </Form>
      ) : (
        <div className="mt-1 text-sm leading-relaxed text-foreground/90">
          {note.text ? (
            <div
              ref={contentRef}
              className={cn(
                "overflow-hidden [&_a]:text-primary [&_a]:underline [&_p]:my-0",
                !isExpanded && (isCompact ? "line-clamp-4" : "max-h-[60vh]"),
              )}
            >
              <Markdown>{note.text}</Markdown>
            </div>
          ) : null}
          {isTruncated || isExpanded ? (
            <button
              type="button"
              onClick={() => setExpanded(!isExpanded)}
              className="mt-1 text-xs font-medium text-primary hover:underline"
            >
              {isExpanded ? translate("crm.common.show_less") : translate("crm.common.read_more")}
            </button>
          ) : null}
          {note.attachments ? <NoteAttachments note={note} /> : null}
        </div>
      )}
    </div>
  );
};
