/**
 * Common type definitions used across the application
 */

export interface FilterableItem {
  displayName: string;
  [key: string]: unknown;
}

export interface SelectOption<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface DateRange {
  dateFrom?: string;
  dateTill?: string;
}

export interface SearchParams {
  searchTerm?: string;
  filters?: Record<string, unknown>;
}

export type SortDirection = 'asc' | 'desc';

export interface SortParams {
  sortBy?: string;
  sortDirection?: SortDirection;
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: Record<string, unknown>;
}