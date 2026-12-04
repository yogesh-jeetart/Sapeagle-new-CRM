import { useSyncExternalStore } from "react";

export type FollowUpType = "call" | "email" | "whatsapp" | "meeting";

export type FollowUp = {
  dealId: string;
  at: string; // local ISO "YYYY-MM-DDTHH:mm"
  type: FollowUpType;
  notes: string;
};

export const FOLLOW_UP_TYPES: { value: FollowUpType; label: string }[] = [
  { value: "call", label: "Call" },
  { value: "email", label: "Email" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "meeting", label: "Meeting" },
];

const KEY = "dealFollowUps";
const listeners = new Set<() => void>();
let cache: Record<string, FollowUp> | null = null;

const read = (): Record<string, FollowUp> => {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    cache = {};
  }
  return cache!;
};

const write = (next: Record<string, FollowUp>) => {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
};

export const saveFollowUp = (f: FollowUp) => write({ ...read(), [f.dealId]: f });
export const clearFollowUp = (dealId: string) => {
  const next = { ...read() };
  delete next[dealId];
  write(next);
};

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export const useFollowUp = (dealId: string): FollowUp | undefined =>
  useSyncExternalStore(subscribe, () => read()[dealId]);

export const isOverdue = (f?: FollowUp) => !!f && new Date(f.at).getTime() < Date.now();
