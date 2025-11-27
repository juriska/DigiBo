
import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { MaterialModule } from '../../../material.module';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DocumentViewerComponent } from '../../../shared/components/document-viewer/document-viewer.component';
import { DateFilterComponent, DateFilterData } from '../../../shared/components/filters/date-filter/date-filter.component';
import { DocumentFilterComponent, DocumentFilterData } from '../../../shared/components/document-filter/document-filter.component';
import { DocumentActionsComponent, DocumentAction } from '../../../shared/components/document-actions/document-actions.component';
import { FilterManagerService, FilterState } from '../../../shared/services/filter-manager.service';
import { FreeFormOrdersApiService, FreeFormOrder, OrdersResponse, OrdersFilterParams } from '../../../shared/services/free-form-orders-api.service';
import { LoadingState, initialLoadingState } from '../../../shared/models/loading-state';
import { TranslatePipe } from "@ngx-translate/core";
import {RemitterComponent} from "../../../shared/components/filters/remitter/remitter.component";
import {TablerIconComponent} from "angular-tabler-icons";
import {DataTableComponent, TableColumn} from "../../../shared/components/data-table/data-table.component";

@Component({
  selector: 'app-free-form-orders',
  standalone: true,
  imports: [MaterialModule, CommonModule, FormsModule, DocumentViewerComponent, DateFilterComponent, DocumentFilterComponent, DocumentActionsComponent, TranslatePipe, RemitterComponent, TablerIconComponent, DataTableComponent],
  templateUrl: './free-form-orders.component.html',
})
export class FreeFormOrdersComponent implements OnInit {
  private readonly filterManager = inject(FilterManagerService);
  private readonly ordersApi = inject(FreeFormOrdersApiService);

  // Signals for reactive state management
  private readonly _loadingState = signal<LoadingState>(initialLoadingState);
  private readonly _orders = signal<FreeFormOrder[]>([]);
  private readonly _totalCount = signal<number>(0);
  private readonly _currentPage = signal<number>(1);
  private readonly _pageSize = signal<number>(10);

  // Computed signals
  readonly loadingState = computed(() => this._loadingState());
  readonly orders = computed(() => this._orders());
  readonly totalCount = computed(() => this._totalCount());
  readonly isLoading = computed(() => this._loadingState().loading);
  readonly hasError = computed(() => !!this._loadingState().error);
  readonly errorMessage = computed(() => this._loadingState().error);

  // Filter data
  dateFrom: Date | null = null;
  dateTill: Date | null = null;
  documentNumber: string = '';
  documentType: string = '';

  // Document types for filter
  documentTypes = [
    { value: '', label: 'All Types' },
    { value: 'order', label: 'Order' },
    { value: 'invoice', label: 'Invoice' },
    { value: 'contract', label: 'Contract' },
    { value: 'agreement', label: 'Agreement' },
    { value: 'report', label: 'Report' }
  ];

  // Backward compatibility - computed from signals
  get documents(): FreeFormOrder[] {
    return this.orders();
  }

  get filteredDocuments(): FreeFormOrder[] {
    return this.orders(); // API уже возвращает отфильтрованные данные
  }

  // Document Viewer properties
  isDocumentViewerOpen: boolean = false;
  selectedDocumentId: string = '';
  selectedDocumentTitle: string = '';

  // Independent panel states
  isDatePanelOpen = true;
  isDocumentPanelOpen = true;
  // panelOpenState = false;

  // Document actions configuration
  documentActions: DocumentAction[] = [
    {
      id: 'search',
      label: 'Search',
      icon: 'solar:magnifer-linear',
      color: 'primary',
      variant: 'flat',
      visible: true
    },
    {
      id: 'clear',
      label: 'Clear All Filters',
      icon: 'solar:close-circle-linear',
      color: '',
      variant: 'stroked',
      visible: true
    }
  ];

  // FFO Table columns matching API response
  tableColumns: TableColumn[] = [
    {
      key: 'documentNumber',
      title: 'Document Number',
      width: '150px',
      sortable: true,
      type: 'text'
    },
    {
      key: 'documentType',
      title: 'Type',
      width: '120px',
      sortable: true,
      type: 'text',
      formatter: (value: string) => this.getDocumentTypeText(value)
    },
    {
      key: 'date',
      title: 'Date',
      width: '130px',
      sortable: true,
      type: 'date',
      formatter: (value: string) => this.formatDate(value)
    },
    {
      key: 'status',
      title: 'Status',
      width: '110px',
      sortable: true,
      type: 'text',
      formatter: (value: string) => this.getStatusBadge(value)
    },
    {
      key: 'description',
      title: 'Description',
      sortable: true,
      type: 'text'
    },
    {
      key: 'createdBy',
      title: 'Created By',
      width: '140px',
      sortable: true,
      type: 'text'
    }
  ];

  // Computed property for table data from API
  get tableData() {
    return this.orders();
  }

  panelOpenState = false;

  constructor() {}

  ngOnInit(): void {
    this.loadOrders();
  }

  /**
   * Загрузка заказов с API
   */
  private loadOrders(filters?: OrdersFilterParams): void {
    this._loadingState.set({ loading: true, error: null });

    const filterParams: OrdersFilterParams = {
      ...filters,
      page: this._currentPage(),
      pageSize: this._pageSize(),
      dateFrom: this.dateFrom?.toISOString().split('T')[0],
      dateTill: this.dateTill?.toISOString().split('T')[0],
      documentNumber: this.documentNumber || undefined,
      documentType: this.documentType || undefined
    };

    this.ordersApi.getOrders(filterParams).subscribe({
      next: (response: OrdersResponse) => {
        this._orders.set(response.data);
        this._totalCount.set(response.total);
        this._loadingState.set({ loading: false, error: null });
      },
      error: (error) => {
        console.error('Error loading orders:', error);
        this._loadingState.set({
          loading: false,
          error: 'Failed to load orders. Please try again.'
        });
        this._orders.set([]);
        this._totalCount.set(0);
      }
    });
  }

  /**
   * Повторная попытка загрузки при ошибке
   */
  retryLoading(): void {
    this.loadOrders();
  }

// ... existing code ...

  onFilterChange(): void {
    this._currentPage.set(1); // Сбрасываем на первую страницу при изменении фильтров
    this.loadOrders();
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'approved':
        return 'bg-success';
      case 'pending':
        return 'bg-warning';
      case 'processing':
        return 'bg-info';
      case 'rejected':
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'approved':
        return 'Approved';
      case 'pending':
        return 'Pending';
      case 'processing':
        return 'Processing';
      case 'rejected':
        return 'Rejected';
      default:
        return 'Unknown';
    }
  }

  getDocumentTypeText(type: string): string {
    const docType = this.documentTypes.find(t => t.value === type);
    return docType ? docType.label : type;
  }

  formatAmount(amount?: number): string {
    if (!amount) return '-';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  }

  formatDate(dateString: string): string {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit'
    }).format(date);
  }

  getStatusBadge(status: string): string {
    const statusClass = this.getStatusClass(status);
    const statusText = this.getStatusText(status);
    return `<span class="badge ${statusClass}">${statusText}</span>`;
  }

  clearFilters(): void {
    this.dateFrom = null;
    this.dateTill = null;
    this.documentNumber = '';
    this.documentType = '';
    this._currentPage.set(1);
    this.loadOrders();
  }

  // Document Viewer methods
  openDocumentViewer(document: FreeFormOrder): void {
    this.selectedDocumentId = document.id;
    this.selectedDocumentTitle = `${document.documentNumber} - ${document.description}`;
    this.isDocumentViewerOpen = true;
  }

  closeDocumentViewer(): void {
    this.isDocumentViewerOpen = false;
    this.selectedDocumentId = '';
    this.selectedDocumentTitle = '';
  }

  onDocumentLoaded(documentId: string): void {
    console.log(`Document ${documentId} loaded successfully`);
  }

  // Date filter events
  onDateFilterChange(filterData: DateFilterData): void {
    this.dateFrom = filterData.dateFrom;
    this.dateTill = filterData.dateTill;
    this.onFilterChange();
  }

  // Document filter events
  onDocumentFilterChange(filterData: DocumentFilterData): void {
    this.documentNumber = filterData.documentNumber;
    this.documentType = filterData.documentType;
    this.onFilterChange();
  }

  // Search functionality
  onSearch(): void {
    const allFilters = this.filterManager.getFilterState();
    console.log('🔍 All filters:', allFilters);
    console.log('📊 Active filters count:', this.filterManager.getActiveFiltersCount());
    console.log('📋 Panel states:', {
      datePanelOpen: this.isDatePanelOpen,
      documentPanelOpen: this.isDocumentPanelOpen
    });

    this.performSearch(allFilters);
  }

  private performSearch(filters: FilterState): void {
    console.log('🚀 Performing search with filters:', {
      dateFilter: filters.dateFilter,
      documentFilter: filters.documentFilter
    });

    this._currentPage.set(1);
    this.loadOrders();
  }

  // Clear all filters
  onClearAllFilters(): void {
    this.filterManager.clearAllFilters();
    this.clearFilters();
  }

  // Independent panel management
  onDatePanelOpened(): void {
    this.isDatePanelOpen = true;
    this.panelOpenState = true;
  }

  step = 0;
  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }

  onDatePanelClosed(): void {
    this.isDatePanelOpen = false;
    this.panelOpenState = false;
  }

  onDocumentPanelOpened(): void {
    this.isDocumentPanelOpen = true;
    this.panelOpenState = true;
  }

  onDocumentPanelClosed(): void {
    this.isDocumentPanelOpen = false;
    this.panelOpenState = false;
  }

  // Document actions handlers
  onActionClick(action: DocumentAction): void {
    console.log('Action clicked:', action);

    switch (action.id) {
      case 'search':
        this.onSearch();
        break;
      case 'clear':
        this.onClearAllFilters();
        break;
      case 'export':
        this.onExportResults();
        break;
    }
  }

  onExportResults(): void {
    console.log('Export results clicked');
    // Здесь будет логика экспорта результатов
  }

  // Pagination handlers
  onPageChange(event: any): void {
    this._currentPage.set(event.pageIndex + 1);
    this._pageSize.set(event.pageSize);
    this.loadOrders();
  }
}
