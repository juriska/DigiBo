import { Component, Input, Output, EventEmitter, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../../material.module';
import { FormsModule } from '@angular/forms';
import { FilterManagerService } from '../../../services/filter-manager.service';

export interface PaymentFilterData {
  paymentId: string;
  paymentStatus: string;
  amountFrom: number | null;
  amountTo: number | null;
  paymentMethod: string;
}

export interface PaymentStatus {
  value: string;
  label: string;
}

export interface PaymentMethod {
  value: string;
  label: string;
}

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, MaterialModule, FormsModule],
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.scss']
})
export class PaymentComponent {
  private readonly filterManager = inject(FilterManagerService);

  // Signals for reactive state management
  private readonly _paymentId = signal<string>('');
  private readonly _paymentStatus = signal<string>('');
  private readonly _amountFrom = signal<number | null>(null);
  private readonly _amountTo = signal<number | null>(null);
  private readonly _paymentMethod = signal<string>('');
  private readonly _paymentStatuses = signal<PaymentStatus[]>([
    { value: '', label: 'All Statuses' },
    { value: 'pending', label: 'Pending' },
    { value: 'completed', label: 'Completed' },
    { value: 'failed', label: 'Failed' },
    { value: 'cancelled', label: 'Cancelled' }
  ]);
  private readonly _paymentMethods = signal<PaymentMethod[]>([
    { value: '', label: 'All Methods' },
    { value: 'card', label: 'Credit Card' },
    { value: 'bank', label: 'Bank Transfer' },
    { value: 'cash', label: 'Cash' },
    { value: 'digital', label: 'Digital Wallet' }
  ]);
  private readonly _showLabels = signal<boolean>(true);
  private readonly _compact = signal<boolean>(false);

  // Computed signals
  readonly paymentId = computed(() => this._paymentId());
  readonly paymentStatus = computed(() => this._paymentStatus());
  readonly amountFrom = computed(() => this._amountFrom());
  readonly amountTo = computed(() => this._amountTo());
  readonly paymentMethod = computed(() => this._paymentMethod());
  readonly paymentStatuses = computed(() => this._paymentStatuses());
  readonly paymentMethods = computed(() => this._paymentMethods());
  readonly showLabels = computed(() => this._showLabels());
  readonly compact = computed(() => this._compact());
  readonly hasActiveFilters = computed(() => !!(this._paymentId() || this._paymentStatus() || this._amountFrom() || this._amountTo() || this._paymentMethod()));

  // Input setters for backward compatibility
  @Input() set paymentIdInput(value: string) {
    this._paymentId.set(value);
  }
  @Input() set paymentStatusInput(value: string) {
    this._paymentStatus.set(value);
  }
  @Input() set amountFromInput(value: number | null) {
    this._amountFrom.set(value);
  }
  @Input() set amountToInput(value: number | null) {
    this._amountTo.set(value);
  }
  @Input() set paymentMethodInput(value: string) {
    this._paymentMethod.set(value);
  }
  @Input() set paymentStatusesInput(value: PaymentStatus[]) {
    this._paymentStatuses.set(value);
  }
  @Input() set paymentMethodsInput(value: PaymentMethod[]) {
    this._paymentMethods.set(value);
  }
  @Input() set showLabelsInput(value: boolean) {
    this._showLabels.set(value);
  }
  @Input() set compactInput(value: boolean) {
    this._compact.set(value);
  }

  @Output() paymentIdChange = new EventEmitter<string>();
  @Output() paymentStatusChange = new EventEmitter<string>();
  @Output() amountFromChange = new EventEmitter<number | null>();
  @Output() amountToChange = new EventEmitter<number | null>();
  @Output() paymentMethodChange = new EventEmitter<string>();
  @Output() filterChange = new EventEmitter<PaymentFilterData>();

  onPaymentIdChange(value: string): void {
    this._paymentId.set(value);
    this.paymentIdChange.emit(value);
    this.emitFilterChange();
  }

  onPaymentStatusChange(value: string): void {
    this._paymentStatus.set(value);
    this.paymentStatusChange.emit(value);
    this.emitFilterChange();
  }

  onAmountFromChange(value: number | null): void {
    this._amountFrom.set(value);
    this.amountFromChange.emit(value);
    this.emitFilterChange();
  }

  onAmountToChange(value: number | null): void {
    this._amountTo.set(value);
    this.amountToChange.emit(value);
    this.emitFilterChange();
  }

  onPaymentMethodChange(value: string): void {
    this._paymentMethod.set(value);
    this.paymentMethodChange.emit(value);
    this.emitFilterChange();
  }

  private emitFilterChange(): void {
    const filterData: PaymentFilterData = {
      paymentId: this._paymentId(),
      paymentStatus: this._paymentStatus(),
      amountFrom: this._amountFrom(),
      amountTo: this._amountTo(),
      paymentMethod: this._paymentMethod()
    };

    this.filterChange.emit(filterData);
    this.filterManager.updateFilter('paymentFilter', filterData);
  }
}
