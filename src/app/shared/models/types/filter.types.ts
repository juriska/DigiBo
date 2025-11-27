/**
 * Filter-related type definitions
 */

import { SelectOption } from './common.types';

export type FilterType = 'date' | 'text' | 'select' | 'number' | 'custom' | 'checkbox' | 'radio';

export interface BaseFilterConfig {
  type: FilterType;
  key: string;
  label: string;
  placeholder?: string;
  initialValue?: unknown;
  required?: boolean;
  disabled?: boolean;
}

export interface TextFilterConfig extends BaseFilterConfig {
  type: 'text';
  minLength?: number;
  maxLength?: number;
  pattern?: string;
}

export interface NumberFilterConfig extends BaseFilterConfig {
  type: 'number';
  min?: number;
  max?: number;
  step?: number;
}

export interface SelectFilterConfig<T = string> extends BaseFilterConfig {
  type: 'select';
  options: SelectOption<T>[];
  multiple?: boolean;
}

export interface DateFilterConfig extends BaseFilterConfig {
  type: 'date';
  minDate?: Date;
  maxDate?: Date;
  format?: string;
}

export interface CustomFilterConfig extends BaseFilterConfig {
  type: 'custom';
  component: unknown; // Component type will be specific to the framework
}

export type FilterConfig =
  | TextFilterConfig
  | NumberFilterConfig
  | SelectFilterConfig
  | DateFilterConfig
  | CustomFilterConfig;

export interface FilterState {
  [key: string]: unknown;
}

export interface FilterChangeEvent {
  filterKey: string;
  value: unknown;
  filters: FilterState;
}