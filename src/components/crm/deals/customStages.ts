import { useCallback, useSyncExternalStore } from "react";

import { useConfigurationContext } from "../root/ConfigurationContext";

/**
 * Custom pipeline stages are a UI-only layer, kept in this browser's
 * localStorage. Default stages come from the workspace configuration and are
 * never changed; custom stages are woven in between them.
 */
export type CustomStage = {
  value: string;
  label: string;
  description: string;
  color: string;
  probability: number;
  custom: true;
};

type StageState = { custom: CustomStage[]; order: string[] };

const KEY = "sapeagle.pipeline.customStages";
const empty: StageState = { custom: [], order: [] };

let state: StageState = load();
const listeners = new Set<() => void>();

function load(): StageState {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch {
    return empty;
  }
}

function commit(next: StageState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: keep in memory */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export type StageInput = { label: string; description: string; color: string };

export const useCustomStages = () => {
  const { dealStages } = useConfigurationContext();
  const snapshot = useSyncExternalStore(subscribe, () => state);

  const defaults = dealStages.map((s) => s.value);
  const known = new Set([...defaults, ...snapshot.custom.map((s) => s.value)]);
  const order = snapshot.order.filter((v) => known.has(v));
  [...defaults, ...snapshot.custom.map((s) => s.value)].forEach((v) => {
    if (!order.includes(v)) order.push(v);
  });

  const byValue = new Map<string, (typeof dealStages)[number] | CustomStage>();
  dealStages.forEach((s) => byValue.set(s.value, s));
  snapshot.custom.forEach((s) => byValue.set(s.value, s));
  const stages = order.map((v) => byValue.get(v)!).filter(Boolean);

  /** Insert a new stage so it sits at `index` in the board. */
  const addStage = useCallback(
    (input: StageInput, index: number) => {
      const value = `custom-${Date.now().toString(36)}`;
      const stage: CustomStage = { ...input, value, probability: 0.5, custom: true };
      const next = [...order];
      next.splice(index, 0, value);
      commit({ custom: [...state.custom, stage], order: next });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [order.join("|")],
  );

  const updateStage = useCallback((value: string, input: StageInput) => {
    commit({
      ...state,
      custom: state.custom.map((s) => (s.value === value ? { ...s, ...input } : s)),
    });
  }, []);

  const removeStage = useCallback(
    (value: string) => {
      commit({
        custom: state.custom.filter((s) => s.value !== value),
        order: order.filter((v) => v !== value),
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [order.join("|")],
  );

  /** Move a custom stage one slot left (-1) or right (+1). */
  const moveStage = useCallback(
    (value: string, dir: -1 | 1) => {
      const i = order.indexOf(value);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= order.length) return;
      const next = [...order];
      [next[i], next[j]] = [next[j], next[i]];
      commit({ ...state, order: next });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [order.join("|")],
  );

  return { stages, addStage, updateStage, removeStage, moveStage };
};
