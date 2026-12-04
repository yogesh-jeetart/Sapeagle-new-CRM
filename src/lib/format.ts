import { copy, crm } from "@/content";

/** "$96,000" */
export const formatMoney = (value: number, currency = crm.currency) =>
  value.toLocaleString(crm.locale, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  });

/** "$96k", "$1.2M" */
export const formatMoneyCompact = (value: number, currency = crm.currency) =>
  value.toLocaleString(crm.locale, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    notation: "compact",
    maximumFractionDigits: value >= 1_000_000 ? 2 : value >= 10_000 ? 0 : 1,
  });

/** "68%" */
export const formatPercent = (ratio: number) =>
  ratio.toLocaleString(crm.locale, { style: "percent", maximumFractionDigits: 0 });

/**
 * Fills "%{name}" placeholders in copy strings from content.ts. Strings with
 * "singular |||| plural" pick a form from the `n` (or `count`) value.
 */
export const fill = (text: string, values: Record<string, string | number>) => {
  let template = text;
  if (text.includes("||||")) {
    const [one, many] = text.split("||||").map((part) => part.trim());
    const n = Number(values.n ?? values.count);
    template = n === 1 ? one : many;
  }
  return template.replace(/%\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));
};

/** "Today", "Yesterday", "Oct 9" (adds the year when it isn't this year). */
export const formatShortDate = (iso: string) => {
  const date = new Date(iso);
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const days = Math.round((startOfToday.getTime() - startOfDate.getTime()) / 86_400_000);
  if (days === 0) return copy.dates.today;
  if (days === 1) return copy.dates.yesterday;
  return date.toLocaleDateString(crm.locale, {
    month: "short",
    day: "numeric",
    ...(date.getFullYear() !== today.getFullYear() ? { year: "numeric" } : {}),
  });
};

/** Stage helpers read from content.ts (`crm.dealStages`). */
export const stageMeta = (value: string) =>
  crm.dealStages.find((stage) => stage.value === value);

export const stageColor = (value: string) => stageMeta(value)?.color ?? "#A8A296";

export const stageProbability = (value: string) => stageMeta(value)?.probability ?? 0;

export const isOpenStage = (value: string) => !crm.dealPipelineStatuses.includes(value);
