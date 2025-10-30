import { Component, Input, Output, EventEmitter, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../../material.module';
import { FormsModule } from '@angular/forms';
import { FilterManagerService } from '../../../services/filter-manager.service';

export interface DateFilterData {
  dateFrom: Date | null;
  dateTill: Date | null;
}

@Component({
  selector: 'app-date-filter',
  standalone: true,
  imports: [CommonModule, MaterialModule, FormsModule],
  templateUrl: './date-filter.component.html',
  styleUrls: ['./date-filter.component.scss']
})
export class DateFilterComponent {
  private readonly filterManager = inject(FilterManagerService);

  // Signals for reactive state management
  private readonly _dateFrom = signal<Date | null>(null);
  private readonly _dateTill = signal<Date | null>(null);
  private readonly _showLabels = signal<boolean>(true);
  private readonly _compact = signal<boolean>(false);

  // Computed signals
  readonly dateFrom = computed(() => this._dateFrom());
  readonly dateTill = computed(() => this._dateTill());
  readonly showLabels = computed(() => this._showLabels());
  readonly compact = computed(() => this._compact());
  readonly hasActiveFilters = computed(() => !!(this._dateFrom() || this._dateTill()));

  // Input setters for backward compatibility
  @Input() set dateFromInput(value: Date | null) {
    this._dateFrom.set(value);
  }
  @Input() set dateTillInput(value: Date | null) {
    this._dateTill.set(value);
  }
  @Input() set showLabelsInput(value: boolean) {
    this._showLabels.set(value);
  }
  @Input() set compactInput(value: boolean) {
    this._compact.set(value);
  }

  @Output() dateFromChange = new EventEmitter<Date | null>();
  @Output() dateTillChange = new EventEmitter<Date | null>();
  @Output() filterChange = new EventEmitter<DateFilterData>();

  onDateFromChange(value: Date | null): void {
    this._dateFrom.set(value);
    this.dateFromChange.emit(value);
    this.emitFilterChange();
  }

  onDateTillChange(value: Date | null): void {
    this._dateTill.set(value);
    this.dateTillChange.emit(value);
    this.emitFilterChange();
  }

  private emitFilterChange(): void {
    const filterData: DateFilterData = {
      dateFrom: this._dateFrom(),
      dateTill: this._dateTill()
    };

    this.filterChange.emit(filterData);
    this.filterManager.updateFilter('dateFilter', filterData);
  }
}
