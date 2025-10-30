import { Component, Input, Output, EventEmitter, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../../material.module';
import { FormsModule } from '@angular/forms';
import { FilterManagerService } from '../../services/filter-manager.service';

export interface DocumentFilterData {
  documentNumber: string;
  documentType: string;
}

export interface DocumentType {
  value: string;
  label: string;
}

@Component({
  selector: 'app-document-filter',
  standalone: true,
  imports: [CommonModule, MaterialModule, FormsModule],
  templateUrl: './document-filter.component.html',
  styleUrls: ['./document-filter.component.scss']
})
export class DocumentFilterComponent {
  private readonly filterManager = inject(FilterManagerService);

  // Signals for reactive state management
  private readonly _documentNumber = signal<string>('');
  private readonly _documentType = signal<string>('');
  private readonly _documentTypes = signal<DocumentType[]>([
    { value: '', label: 'All Types' },
    { value: 'order', label: 'Order' },
    { value: 'invoice', label: 'Invoice' },
    { value: 'contract', label: 'Contract' },
    { value: 'agreement', label: 'Agreement' },
    { value: 'report', label: 'Report' }
  ]);
  private readonly _showLabels = signal<boolean>(true);
  private readonly _compact = signal<boolean>(false);

  // Computed signals
  readonly documentNumber = computed(() => this._documentNumber());
  readonly documentType = computed(() => this._documentType());
  readonly documentTypes = computed(() => this._documentTypes());
  readonly showLabels = computed(() => this._showLabels());
  readonly compact = computed(() => this._compact());
  readonly hasActiveFilters = computed(() => !!(this._documentNumber() || this._documentType()));

  // Input setters for backward compatibility
  @Input() set documentNumberInput(value: string) {
    this._documentNumber.set(value);
  }
  @Input() set documentTypeInput(value: string) {
    this._documentType.set(value);
  }
  @Input() set documentTypesInput(value: DocumentType[]) {
    this._documentTypes.set(value);
  }
  @Input() set showLabelsInput(value: boolean) {
    this._showLabels.set(value);
  }
  @Input() set compactInput(value: boolean) {
    this._compact.set(value);
  }

  @Output() documentNumberChange = new EventEmitter<string>();
  @Output() documentTypeChange = new EventEmitter<string>();
  @Output() filterChange = new EventEmitter<DocumentFilterData>();

  onDocumentNumberChange(value: string): void {
    this._documentNumber.set(value);
    this.documentNumberChange.emit(value);
    this.emitFilterChange();
  }

  onDocumentTypeChange(value: string): void {
    this._documentType.set(value);
    this.documentTypeChange.emit(value);
    this.emitFilterChange();
  }

  private emitFilterChange(): void {
    const filterData: DocumentFilterData = {
      documentNumber: this._documentNumber(),
      documentType: this._documentType()
    };

    this.filterChange.emit(filterData);
    this.filterManager.updateFilter('documentFilter', filterData);
  }
}
