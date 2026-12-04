import { brand, crm } from "@/content";

import type { ConfigurationContextValue } from "./ConfigurationContext";

/**
 * Workspace configuration (pipeline stages, sectors, task types…). The
 * defaults come from `crm` in src/content.ts; admins can change them at
 * runtime on the Settings page (kept in memory in demo mode).
 */
export const defaultConfiguration: ConfigurationContextValue = {
  companySectors: crm.companySectors,
  currency: crm.currency,
  dealCategories: crm.dealCategories,
  dealPipelineStatuses: crm.dealPipelineStatuses,
  dealStages: crm.dealStages,
  noteStatuses: crm.noteStatuses,
  taskTypes: crm.taskTypes,
  title: brand.name,
};
