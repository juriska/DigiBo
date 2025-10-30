import { Component, Input, Output, EventEmitter, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../../material.module';
import { FormsModule } from '@angular/forms';
import { FilterManagerService } from '../../../services/filter-manager.service';

export interface RemitterFilterData {
  globusCustomerId: string;
  loginName: string;
  customerName: string;
  officer: string;
}

export interface Officer {
  value: string;
  label: string;
}

@Component({
  selector: 'app-remitter',
  standalone: true,
  imports: [CommonModule, MaterialModule, FormsModule],
  templateUrl: './remitter.component.html',
  styleUrls: ['./remitter.component.scss']
})
export class RemitterComponent {
  private readonly filterManager = inject(FilterManagerService);

  // Signals for reactive state management
  private readonly _globusCustomerId = signal<string>('');
  private readonly _loginName = signal<string>('');
  private readonly _customerName = signal<string>('');
  private readonly _officer = signal<string>('');
  private readonly _officers = signal<Officer[]>([
    { value: '', label: 'All Officers' },
    { value: '1', label: 'Officer 1' },
    { value: '2', label: 'Officer 2' },
    { value: '3', label: 'Officer 3' }
  ]);
  private readonly _showLabels = signal<boolean>(true);
  private readonly _compact = signal<boolean>(false);

  // Computed signals
  readonly globusCustomerId = computed(() => this._globusCustomerId());
  readonly loginName = computed(() => this._loginName());
  readonly customerName = computed(() => this._customerName());
  readonly officer = computed(() => this._officer());
  readonly officers = computed(() => this._officers());
  readonly showLabels = computed(() => this._showLabels());
  readonly compact = computed(() => this._compact());
  readonly hasActiveFilters = computed(() => !!(this._globusCustomerId() || this._loginName() || this._customerName() || this._officer()));

  // Input setters for backward compatibility
  @Input() set globusCustomerIdInput(value: string) {
    this._globusCustomerId.set(value);
  }
  @Input() set loginNameInput(value: string) {
    this._loginName.set(value);
  }
  @Input() set customerNameInput(value: string) {
    this._customerName.set(value);
  }
  @Input() set officerInput(value: string) {
    this._officer.set(value);
  }
  @Input() set officersInput(value: Officer[]) {
    this._officers.set(value);
  }
  @Input() set showLabelsInput(value: boolean) {
    this._showLabels.set(value);
  }
  @Input() set compactInput(value: boolean) {
    this._compact.set(value);
  }

  @Output() globusCustomerIdChange = new EventEmitter<string>();
  @Output() loginNameChange = new EventEmitter<string>();
  @Output() customerNameChange = new EventEmitter<string>();
  @Output() officerChange = new EventEmitter<string>();
  @Output() filterChange = new EventEmitter<RemitterFilterData>();

  onGlobusCustomerIdChange(value: string): void {
    this._globusCustomerId.set(value);
    this.globusCustomerIdChange.emit(value);
    this.emitFilterChange();
  }

  onLoginNameChange(value: string): void {
    this._loginName.set(value);
    this.loginNameChange.emit(value);
    this.emitFilterChange();
  }

  onCustomerNameChange(value: string): void {
    this._customerName.set(value);
    this.customerNameChange.emit(value);
    this.emitFilterChange();
  }

  onOfficerChange(value: string): void {
    this._officer.set(value);
    this.officerChange.emit(value);
    this.emitFilterChange();
  }

  private emitFilterChange(): void {
    const filterData: RemitterFilterData = {
      globusCustomerId: this._globusCustomerId(),
      loginName: this._loginName(),
      customerName: this._customerName(),
      officer: this._officer()
    };

    this.filterChange.emit(filterData);
    this.filterManager.updateFilter('remitterFilter', filterData);
  }
}
