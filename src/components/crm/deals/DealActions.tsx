import {
  BellRing,
  CalendarClock,
  CalendarPlus,
  FileText,
  Lightbulb,
  Mail,
  MessageCircle,
  Phone,
  Sparkles,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import type { Deal } from "../types";
import {
  FOLLOW_UP_TYPES,
  clearFollowUp,
  isOverdue,
  saveFollowUp,
  useFollowUp,
  type FollowUp,
  type FollowUpType,
} from "./followUps";

const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();

const fmt = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const defaultAt = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(10, 0, 0, 0);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

const Tip = ({ label, children }: { label: string; children: ReactNode }) => (
  <Tooltip>
    <TooltipTrigger asChild>{children}</TooltipTrigger>
    <TooltipContent side="top">{label}</TooltipContent>
  </Tooltip>
);

type AiKind = "email" | "followup" | "reschedule" | "call" | "whatsapp" | "summary" | "suggest";

const AI_ITEMS: { kind: AiKind; label: string; icon: typeof Mail }[] = [
  { kind: "email", label: "AI Email", icon: Mail },
  { kind: "followup", label: "AI Follow-up", icon: BellRing },
  { kind: "reschedule", label: "AI Reschedule", icon: CalendarClock },
  { kind: "call", label: "AI Call", icon: Phone },
  { kind: "whatsapp", label: "AI WhatsApp", icon: MessageCircle },
  { kind: "summary", label: "AI Summary", icon: FileText },
  { kind: "suggest", label: "AI Suggestions", icon: Lightbulb },
];

const draftFor = (kind: AiKind, deal: Deal, f?: FollowUp): string => {
  const name = deal.name;
  switch (kind) {
    case "email":
      return `Subject: Next steps on ${name}\n\nHi,\n\nThanks for your time so far. I wanted to share a quick recap on ${name} and suggest a short call this week to align on next steps.\n\nBest regards`;
    case "followup":
      return `Hi! Just checking in on ${name}. Is there anything you need from us to move forward? Happy to jump on a quick call.`;
    case "reschedule":
      return f
        ? `Your follow-up is set for ${fmt(f.at)}. Suggested new slot: ${fmt(defaultAt())} (best response times are mid-morning).`
        : `No follow-up scheduled. Suggested slot: ${fmt(defaultAt())} (best response times are mid-morning).`;
    case "call":
      return `The AI caller will introduce itself, confirm interest in ${name}, answer basic questions and book a meeting with your team.`;
    case "whatsapp":
      return `Hi 👋 quick note about ${name}. Do you have 10 minutes this week to talk through next steps?`;
    case "summary":
      return `${name} is currently in the "${deal.stage}" stage with an expected value of $${deal.amount?.toLocaleString?.() ?? deal.amount}. ${f ? `Next follow-up: ${f.type} on ${fmt(f.at)}.` : "No follow-up is scheduled yet."}`;
    case "suggest":
      return f && isOverdue(f)
        ? "1. Follow-up is overdue — reach out today.\n2. Share a short case study.\n3. Propose a decision date."
        : "1. Schedule a follow-up within 3 days.\n2. Confirm the decision maker.\n3. Send a tailored recap email.";
  }
};

const sendable: AiKind[] = ["email", "followup", "whatsapp", "call"];

export const DealActions = ({ deal }: { deal: Deal }) => {
  const id = String(deal.id);
  const followUp = useFollowUp(id);
  const [fuOpen, setFuOpen] = useState(false);
  const [ai, setAi] = useState<AiKind | null>(null);
  const overdue = isOverdue(followUp);

  return (
    <TooltipProvider delayDuration={200}>
      <div
        className="flex items-center gap-0.5"
        onClick={stop}
        onKeyDown={stop}
        onPointerDown={stop}
        onMouseDown={stop}
      >
        <Tip label={followUp ? `Follow-up: ${fmt(followUp.at)}` : "Schedule follow-up"}>
          <button
            type="button"
            aria-label="Schedule follow-up"
            onClick={() => setFuOpen(true)}
            className="relative inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <CalendarPlus className="size-3.5" />
            {followUp ? (
              <span
                className={cn(
                  "absolute right-0.5 top-0.5 size-1.5 rounded-full",
                  overdue ? "bg-destructive" : "bg-primary",
                )}
              />
            ) : null}
          </button>
        </Tip>
        <DropdownMenu>
          <Tip label="AI actions">
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="AI actions"
                className="inline-flex size-6 items-center justify-center rounded-md text-primary transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
              >
                <Sparkles className="size-3.5" />
              </button>
            </DropdownMenuTrigger>
          </Tip>
          <DropdownMenuContent align="end" onClick={stop}>
            <DropdownMenuLabel>AI actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {AI_ITEMS.map(({ kind, label, icon: Icon }) => (
              <DropdownMenuItem key={kind} onSelect={() => setAi(kind)}>
                <Icon className="size-4" /> {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div onClick={stop} onKeyDown={stop} onPointerDown={stop}>
        <FollowUpDialog open={fuOpen} onOpenChange={setFuOpen} dealId={id} dealName={deal.name} initial={followUp} />
        <AiDialog kind={ai} onClose={() => setAi(null)} deal={deal} followUp={followUp} />
      </div>
    </TooltipProvider>
  );
};

/** Compact line on the card showing the next follow-up. */
export const FollowUpBadge = ({ dealId }: { dealId: string }) => {
  const f = useFollowUp(dealId);
  if (!f) return null;
  const overdue = isOverdue(f);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-1.5 py-px font-medium tabular",
        overdue ? "bg-destructive/10 text-destructive" : "bg-accent text-primary",
      )}
    >
      <BellRing className="size-3" />
      {overdue ? "Overdue · " : ""}
      {fmt(f.at)}
    </span>
  );
};

const FollowUpDialog = ({
  open,
  onOpenChange,
  dealId,
  dealName,
  initial,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  dealId: string;
  dealName: string;
  initial?: FollowUp;
}) => {
  const [at, setAt] = useState(initial?.at ?? defaultAt());
  const [type, setType] = useState<FollowUpType>(initial?.type ?? "call");
  const [notes, setNotes] = useState(initial?.notes ?? "");

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (o) {
          setAt(initial?.at ?? defaultAt());
          setType(initial?.type ?? "call");
          setNotes(initial?.notes ?? "");
        }
        onOpenChange(o);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!at) return;
            saveFollowUp({ dealId, at, type, notes: notes.trim() });
            toast.success("Follow-up scheduled");
            onOpenChange(false);
          }}
        >
          <DialogHeader>
            <DialogTitle>Schedule follow-up</DialogTitle>
            <DialogDescription>{dealName}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`fu-at-${dealId}`}>Date & time</Label>
            <Input id={`fu-at-${dealId}`} type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Type</Label>
            <div className="grid grid-cols-4 gap-1.5">
              {FOLLOW_UP_TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setType(t.value)}
                  aria-pressed={type === t.value}
                  className={cn(
                    "rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors",
                    type === t.value ? "border-primary bg-accent text-primary" : "text-muted-foreground hover:bg-muted",
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`fu-n-${dealId}`}>Notes</Label>
            <Textarea id={`fu-n-${dealId}`} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What should you cover?" />
          </div>
          <DialogFooter>
            {initial ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  clearFollowUp(dealId);
                  onOpenChange(false);
                }}
              >
                Remove
              </Button>
            ) : null}
            <Button type="submit">Save follow-up</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const AiDialog = ({
  kind,
  onClose,
  deal,
  followUp,
}: {
  kind: AiKind | null;
  onClose: () => void;
  deal: Deal;
  followUp?: FollowUp;
}) => {
  const item = AI_ITEMS.find((i) => i.kind === kind);
  const [text, setText] = useState("");
  const [lastKind, setLastKind] = useState<AiKind | null>(null);
  if (kind !== lastKind) {
    setLastKind(kind);
    if (kind) setText(draftFor(kind, deal, followUp));
  }
  const canSend = kind ? sendable.includes(kind) : false;
  const rescheduling = kind === "reschedule";

  return (
    <Dialog open={!!kind} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="size-4 text-primary" /> {item?.label}
          </DialogTitle>
          <DialogDescription>{deal.name}</DialogDescription>
        </DialogHeader>
        <Textarea rows={7} value={text} onChange={(e) => setText(e.target.value)} />
        <DialogFooter>
          <Button variant="outline" onClick={() => kind && setText(draftFor(kind, deal, followUp))}>
            Regenerate
          </Button>
          {rescheduling ? (
            <Button
              onClick={() => {
                saveFollowUp({
                  dealId: String(deal.id),
                  at: defaultAt(),
                  type: followUp?.type ?? "call",
                  notes: followUp?.notes ?? "",
                });
                toast.success("Follow-up rescheduled");
                onClose();
              }}
            >
              Apply suggestion
            </Button>
          ) : canSend ? (
            <Button
              onClick={() => {
                toast.success(kind === "call" ? "AI call queued" : "Message queued to send");
                onClose();
              }}
            >
              {kind === "call" ? "Start call" : "Send"}
            </Button>
          ) : (
            <Button onClick={onClose}>Done</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
