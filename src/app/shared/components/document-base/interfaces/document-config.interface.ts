import { Type } from '@angular/core';
import { TableColumn } from '../../data-table/data-table.component';
import { DocumentAction } from '../../document-actions/document-actions.component';
import { SelectOption, SortDirection } from '../../../models/types';

export interface DocumentFilterConfig {
  type: 'date' | 'text' | 'select' | 'number' | 'custom';
  key: string;
  label: string;
  placeholder?: string;
  options?: SelectOption[];
  component?: Type<unknown>; // Angular component type
  initialValue?: unknown;
}

export interface DocumentTableConfig<T = Record<string, unknown>> {
  columns: TableColumn[];
  pageSize?: number;
  pageSizeOptions?: number[];
  showFirstLastButtons?: boolean;
  sortActive?: string;
  sortDirection?: SortDirection;
}

export interface DocumentToolbarConfig {
  actions: DocumentAction[];
  showSearch?: boolean;
  showFilterToggle?: boolean;
}

export interface BaseApiService {
  // Define common API service methods
  get?(id: string): unknown;
  getAll?(params?: unknown): unknown;
  create?(data: unknown): unknown;
  update?(id: string, data: unknown): unknown;
  delete?(id: string): unknown;
}

export interface DocumentModuleConfig<T = Record<string, unknown>> {
  // Module identification
  moduleName: string;

  // API configuration
  apiService: BaseApiService;

  // UI Configuration
  filters: DocumentFilterConfig[];
  tableConfig: DocumentTableConfig<T>;
  toolbarConfig: DocumentToolbarConfig;

  // Translation keys
  i18nPrefix: string;

  // Callbacks
  onRowClick?: (item: T) => void;
  onAction?: (actionId: string, item?: T) => void;
}
