import { Injectable, signal, computed } from '@angular/core';
import { DateFilterData } from '../components/filters/date-filter/date-filter.component';
import { DocumentFilterData } from '../components/document-filter/document-filter.component';
import {RemitterFilterData} from "../components/filters/remitter/remitter.component";

export interface FilterState {
  dateFilter?: DateFilterData;
  documentFilter?: DocumentFilterData;
  remitterFilter?: RemitterFilterData;
  // Можно добавить другие типы фильтров в будущем
  // customFilter?: CustomFilterData;
  // statusFilter?: StatusFilterData;
}

@Injectable({
  providedIn: 'root'
})
export class FilterManagerService {
  private readonly filterState = signal<FilterState>({});

  // Computed для получения текущего состояния
  readonly currentFilters = computed(() => this.filterState());

  // Computed для проверки наличия активных фильтров
  readonly hasActiveFilters = computed(() => {
    const state = this.filterState();
    return !!(state.dateFilter || state.documentFilter);
  });

  /**
   * Обновляет конкретный тип фильтра
   */
  updateFilter<T extends keyof FilterState>(
    filterType: T,
    filterData: FilterState[T]
  ): void {
    this.filterState.update(currentState => ({
      ...currentState,
      [filterType]: filterData
    }));
  }

  /**
   * Получает текущее состояние всех фильтров
   */
  getFilterState(): FilterState {
    return this.filterState();
  }

  /**
   * Очищает все фильтры
   */
  clearAllFilters(): void {
    this.filterState.set({});
  }

  /**
   * Очищает конкретный тип фильтра
   */
  clearFilter(filterType: keyof FilterState): void {
    this.filterState.update(currentState => {
      const newState = { ...currentState };
      delete newState[filterType];
      return newState;
    });
  }

  /**
   * Получает количество активных фильтров
   */
  getActiveFiltersCount(): number {
    const state = this.filterState();
    let count = 0;

    if (state.dateFilter && (state.dateFilter.dateFrom || state.dateFilter.dateTill)) {
      count++;
    }

    if (state.documentFilter && (state.documentFilter.documentNumber || state.documentFilter.documentType)) {
      count++;
    }

    return count;
  }
}
