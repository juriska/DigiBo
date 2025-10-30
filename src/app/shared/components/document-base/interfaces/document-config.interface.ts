import {TableColumn} from "../../data-table/data-table.component";
import {DocumentAction} from "../../document-actions/document-actions.component";

export interface DocumentFilterConfig {
  type: 'date' | 'text' | 'select' | 'number' | 'custom';
  key: string;
  label: string;
  placeholder?: string;
  options?: Array<{ value: any; label: string }>;
  component?: any; // For custom filter components
  initialValue?: any;
}

export interface DocumentTableConfig<T = any> {
  columns: TableColumn[];
  pageSize?: number;
  pageSizeOptions?: number[];
  showFirstLastButtons?: boolean;
  sortActive?: string;
  sortDirection?: 'asc' | 'desc';
}

export interface DocumentToolbarConfig {
  actions: DocumentAction[];
  showSearch?: boolean;
  showFilterToggle?: boolean;
}

export interface DocumentModuleConfig<T = any> {
  // Module identification
  moduleName: string;

  // API configuration
  apiService: any; // Should be typed with a base API service interface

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
