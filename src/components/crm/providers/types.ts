import type { DataProvider, Identifier } from "ra-core";

import type { ConfigurationContextValue } from "../root/ConfigurationContext";
import type {
  Deal,
  Sale,
  SalesFormData,
  SearchResourceName,
  SearchResult,
  SignUpData,
} from "../types";

/**
 * The data provider contract shared by the demo (FakeRest) and Supabase
 * providers: react-admin's DataProvider plus the CRM's custom methods.
 */
export type CrmDataProvider = DataProvider & {
  signUp(data: SignUpData): Promise<unknown>;
  salesCreate(body: SalesFormData): Promise<Sale>;
  salesUpdate(
    id: Identifier,
    data: Partial<Omit<SalesFormData, "password">>,
  ): Promise<Sale>;
  updatePassword(id: Identifier): Promise<unknown>;
  unarchiveDeal(deal: Deal): Promise<unknown>;
  isInitialized(): Promise<boolean>;
  globalSearch(
    query: string,
    resources: readonly SearchResourceName[],
    maxResults: number,
  ): Promise<SearchResult[]>;
  mergeContacts(sourceId: Identifier, targetId: Identifier): Promise<unknown>;
  getConfiguration(): Promise<ConfigurationContextValue>;
  updateConfiguration(
    config: ConfigurationContextValue,
  ): Promise<ConfigurationContextValue>;
};
