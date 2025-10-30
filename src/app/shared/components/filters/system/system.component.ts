import { Component, Input, Output, EventEmitter, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../../material.module';
import { FormsModule } from '@angular/forms';
import { FilterManagerService } from '../../../services/filter-manager.service';

export interface SystemFilterData {
  systemName: string;
  systemVersion: string;
  systemStatus: string;
  environment: string;
  lastUpdated: Date | null;
}

export interface SystemStatus {
  value: string;
  label: string;
}

export interface Environment {
  value: string;
  label: string;
}

@Component({
  selector: 'app-system',
  standalone: true,
  imports: [CommonModule, MaterialModule, FormsModule],
  templateUrl: './system.component.html',
  styleUrls: ['./system.component.scss']
})
export class SystemComponent {
  private readonly filterManager = inject(FilterManagerService);

  // Signals for reactive state management
  private readonly _systemName = signal<string>('');
  private readonly _systemVersion = signal<string>('');
  private readonly _systemStatus = signal<string>('');
  private readonly _environment = signal<string>('');
  private readonly _lastUpdated = signal<Date | null>(null);
  private readonly _systemStatuses = signal<SystemStatus[]>([
    { value: '', label: 'All Statuses' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'error', label: 'Error' }
  ]);
  private readonly _environments = signal<Environment[]>([
    { value: '', label: 'All Environments' },
    { value: 'development', label: 'Development' },
    { value: 'staging', label: 'Staging' },
    { value: 'production', label: 'Production' },
    { value: 'testing', label: 'Testing' }
  ]);
  private readonly _showLabels = signal<boolean>(true);
  private readonly _compact = signal<boolean>(false);

  // Computed signals
  readonly systemName = computed(() => this._systemName());
  readonly systemVersion = computed(() => this._systemVersion());
  readonly systemStatus = computed(() => this._systemStatus());
  readonly environment = computed(() => this._environment());
  readonly lastUpdated = computed(() => this._lastUpdated());
  readonly systemStatuses = computed(() => this._systemStatuses());
  readonly environments = computed(() => this._environments());
  readonly showLabels = computed(() => this._showLabels());
  readonly compact = computed(() => this._compact());
  readonly hasActiveFilters = computed(() => !!(this._systemName() || this._systemVersion() || this._systemStatus() || this._environment() || this._lastUpdated()));

  // Input setters for backward compatibility
  @Input() set systemNameInput(value: string) {
    this._systemName.set(value);
  }
  @Input() set systemVersionInput(value: string) {
    this._systemVersion.set(value);
  }
  @Input() set systemStatusInput(value: string) {
    this._systemStatus.set(value);
  }
  @Input() set environmentInput(value: string) {
    this._environment.set(value);
  }
  @Input() set lastUpdatedInput(value: Date | null) {
    this._lastUpdated.set(value);
  }
  @Input() set systemStatusesInput(value: SystemStatus[]) {
    this._systemStatuses.set(value);
  }
  @Input() set environmentsInput(value: Environment[]) {
    this._environments.set(value);
  }
  @Input() set showLabelsInput(value: boolean) {
    this._showLabels.set(value);
  }
  @Input() set compactInput(value: boolean) {
    this._compact.set(value);
  }

  @Output() systemNameChange = new EventEmitter<string>();
  @Output() systemVersionChange = new EventEmitter<string>();
  @Output() systemStatusChange = new EventEmitter<string>();
  @Output() environmentChange = new EventEmitter<string>();
  @Output() lastUpdatedChange = new EventEmitter<Date | null>();
  @Output() filterChange = new EventEmitter<SystemFilterData>();

  onSystemNameChange(value: string): void {
    this._systemName.set(value);
    this.systemNameChange.emit(value);
    this.emitFilterChange();
  }

  onSystemVersionChange(value: string): void {
    this._systemVersion.set(value);
    this.systemVersionChange.emit(value);
    this.emitFilterChange();
  }

  onSystemStatusChange(value: string): void {
    this._systemStatus.set(value);
    this.systemStatusChange.emit(value);
    this.emitFilterChange();
  }

  onEnvironmentChange(value: string): void {
    this._environment.set(value);
    this.environmentChange.emit(value);
    this.emitFilterChange();
  }

  onLastUpdatedChange(value: Date | null): void {
    this._lastUpdated.set(value);
    this.lastUpdatedChange.emit(value);
    this.emitFilterChange();
  }

  private emitFilterChange(): void {
    const filterData: SystemFilterData = {
      systemName: this._systemName(),
      systemVersion: this._systemVersion(),
      systemStatus: this._systemStatus(),
      environment: this._environment(),
      lastUpdated: this._lastUpdated()
    };

    this.filterChange.emit(filterData);
    this.filterManager.updateFilter('systemFilter', filterData);
  }
}
