import { Component, Input, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { DocumentModuleConfig, DocumentFilterConfig, DocumentToolbarConfig } from './interfaces/document-config.interface';
import { DataTableComponent, TableColumn } from "../data-table/data-table.component";
import { DateFilterComponent, DateFilterData } from "../filters/date-filter/date-filter.component";
import { DocumentActionsComponent } from "../document-actions/document-actions.component";
import { LoadingState, initialLoadingState } from '../../models/loading-state';

@Component({
  selector: 'app-base-document',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatExpansionModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    DataTableComponent,
    DateFilterComponent,
    DocumentActionsComponent,
  ],
  template: `
    <div class="document-container">
      <!-- Loading indicator -->
      <div *ngIf="isLoading()" class="loading-overlay">
        <mat-spinner></mat-spinner>
      </div>

      <!-- Error message -->
      <div *ngIf="hasError()" class="error-message">
        {{ errorMessage() }}
      </div>

      <!-- Toolbar -->
      <div class="toolbar" *ngIf="toolbarConfig">
        <div class="toolbar-actions">
          <app-document-actions
            [actions]="toolbarConfig.actions"
            (actionClick)="onToolbarAction($event)"
          ></app-document-actions>
        </div>
      </div>

      <!-- Filter Panels -->
      <div class="filter-panels" *ngIf="filters?.length">
        <mat-accordion>
          <mat-expansion-panel *ngFor="let filter of filters" [expanded]="filter.panelOpen">
            <mat-expansion-panel-header>
              <mat-panel-title>
                {{ filter.label | translate }}
              </mat-panel-title>
            </mat-expansion-panel-header>

            <!-- Dynamic filter components will be rendered here -->
            <ng-container [ngSwitch]="filter.type">
              <!-- Date Filter -->
              <app-date-filter *ngSwitchCase="'date'"
                [dateFromInput]="filterValues[filter.key]?.from"
                [dateTillInput]="filterValues[filter.key]?.to"
                (filterChange)="onDateFilterChange($event, filter.key)">
              </app-date-filter>

              <!-- Text Input -->
              <mat-form-field *ngSwitchCase="'text'" appearance="outline" class="w-100">
                <mat-label>{{ filter.label | translate }}</mat-label>
                <input matInput
                  type="text"
                  [placeholder]="filter.placeholder || ''"
                  [(ngModel)]="filterValues[filter.key]"
                  (ngModelChange)="onFilterChange(filter.key, $event)">
              </mat-form-field>

              <!-- Number Input -->
              <mat-form-field *ngSwitchCase="'number'" appearance="outline" class="w-100">
                <mat-label>{{ filter.label | translate }}</mat-label>
                <input matInput
                  type="number"
                  [placeholder]="filter.placeholder || ''"
                  [(ngModel)]="filterValues[filter.key]"
                  (ngModelChange)="onFilterChange(filter.key, $event)">
              </mat-form-field>

              <!-- Select/Dropdown -->
              <mat-form-field *ngSwitchCase="'select'" appearance="outline" class="w-100">
                <mat-label>{{ filter.label | translate }}</mat-label>
                <mat-select
                  [(ngModel)]="filterValues[filter.key]"
                  (selectionChange)="onFilterChange(filter.key, $event.value)">
                  <mat-option *ngFor="let option of filter.options" [value]="option.value">
                    {{ option.label | translate }}
                  </mat-option>
                </mat-select>
              </mat-form-field>

              <!-- Custom Filter Component -->
              <ng-container *ngSwitchCase="'custom'">
                <ng-container *ngIf="filter.component" [ngComponentOutlet]="filter.component"></ng-container>
              </ng-container>
            </ng-container>
          </mat-expansion-panel>
        </mat-accordion>
      </div>

      <!-- Data Table -->
      <div class="data-table-container">
        <app-data-table
          [data]="data()"
          [columns]="tableColumns"
          [totalCount]="totalCount()"
          [pageIndex]="currentPage() - 1"
          [pageSize]="pageSize()"
          [loading]="isLoading()"
          (pageChange)="onPageChange($event)"
          (sortChange)="onSortChange($event)"
          (rowClick)="onRowClick($event)">
        </app-data-table>
      </div>
    </div>
  `,
  styles: [`
    .document-container {
      position: relative;
      padding: 1rem;
    }

    .loading-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(255, 255, 255, 0.7);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }

    .error-message {
      color: #f44336;
      padding: 1rem;
      margin-bottom: 1rem;
      border: 1px solid #ffcdd2;
      background-color: #ffebee;
      border-radius: 4px;
    }

    .toolbar {
      margin-bottom: 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .filter-panels {
      margin-bottom: 1.5rem;
    }

    .data-table-container {
      margin-top: 1rem;
    }

    .w-100 {
      width: 100%;
    }
  `]
})
export class BaseDocumentComponent<T = any> implements OnInit {
  @Input() config!: DocumentModuleConfig<T>;

  // State management
  protected loadingState = signal<LoadingState>(initialLoadingState);
  protected data = signal<T[]>([]);
  protected totalCount = signal<number>(0);
  protected currentPage = signal<number>(1);
  protected pageSize = signal<number>(10);
  protected sortField = signal<string | null>(null);
  protected sortDirection = signal<'asc' | 'desc'>('asc');
  protected filterValues: { [key: string]: any } = {};

  // Computed properties
  readonly isLoading = computed(() => this.loadingState().loading);
  readonly hasError = computed(() => !!this.loadingState().error);
  readonly errorMessage = computed(() => this.loadingState().error || '');

  // Config properties
  protected filters: Array<DocumentFilterConfig & { panelOpen: boolean }> = [];
  protected tableColumns: TableColumn[] = [];
  protected toolbarConfig: DocumentToolbarConfig | null = null;

  // Services
  protected translate = inject(TranslateService);

  ngOnInit(): void {
    this.initializeComponent();
  }

  /**
   * Initialize the component with configuration
   */
  protected initializeComponent(): void {
    if (!this.config) {
      console.error('DocumentModuleConfig is required for BaseDocumentComponent');
      return;
    }

    // Initialize filters with default values and panel states
    this.filters = this.config.filters.map(filter => ({
      ...filter,
      panelOpen: true
    }));

    // Initialize table configuration
    this.tableColumns = this.config.tableConfig.columns;
    this.pageSize.set(this.config.tableConfig.pageSize || 10);

    // Initialize toolbar configuration
    this.toolbarConfig = this.config.toolbarConfig;

    // Set initial sort if provided
    if (this.config.tableConfig.sortActive) {
      this.sortField.set(this.config.tableConfig.sortActive);
      this.sortDirection.set(this.config.tableConfig.sortDirection || 'asc');
    }

    // Initialize filter values
    this.initializeFilterValues();

    // Load initial data
    this.loadData();
  }

  /**
   * Initialize filter values from configuration
   */
  protected initializeFilterValues(): void {
    this.filters.forEach(filter => {
      if (filter.initialValue !== undefined) {
        this.filterValues[filter.key] = filter.initialValue;
      }
    });
  }

  /**
   * Load data from the API
   */
  protected async loadData(): Promise<void> {
    try {
      this.loadingState.update(state => ({ ...state, loading: true, error: null }));

      // Prepare query parameters
      const params = this.prepareQueryParams();

      // Call the API service
      const response = await firstValueFrom(this.config.apiService.getOrders(params)) as any;

      // Update state with the response
      this.data.set(response.data || []);
      this.totalCount.set(response.total || 0);

      this.loadingState.update(state => ({ ...state, loading: false }));
    } catch (error) {
      console.error('Error loading documents:', error);
      this.loadingState.update(state => ({
        ...state,
        loading: false,
        error: this.translate.instant('ERRORS.LOADING_DOCUMENTS')
      }));
    }
  }

  /**
   * Prepare query parameters for the API call
   */
  protected prepareQueryParams(): any {
    const params: any = {
      page: this.currentPage(),
      pageSize: this.pageSize(),
      ...this.filterValues
    };

    // Add sorting if specified
    if (this.sortField()) {
      params.sortBy = this.sortField();
      params.sortOrder = this.sortDirection();
    }

    return params;
  }

  // Event Handlers
  onPageChange(event: { pageIndex: number; pageSize: number }): void {
    this.currentPage.set(event.pageIndex + 1);
    this.pageSize.set(event.pageSize);
    this.loadData();
  }

  onSortChange(event: { active: string; direction: 'asc' | 'desc' }): void {
    this.sortField.set(event.active);
    this.sortDirection.set(event.direction);
    this.loadData();
  }

  onRowClick(row: T): void {
    if (this.config.onRowClick) {
      this.config.onRowClick(row);
    }
  }

  onToolbarAction(actionId: string): void {
    if (this.config.onAction) {
      this.config.onAction(actionId);
    }
  }

  onDateFilterChange(event: DateFilterData, filterKey: string): void {
    this.filterValues[filterKey] = {
      from: event.dateFrom,
      to: event.dateTill
    };
    this.currentPage.set(1); // Reset to first page when filters change
    this.loadData();
  }

  onFilterChange(key: string, value: any): void {
    this.filterValues[key] = value;
    this.currentPage.set(1); // Reset to first page when filters change
    this.loadData();
  }

  // Public method to refresh data
  refresh(): void {
    this.loadData();
  }

  // Public method to update filters
  updateFilters(filters: { [key: string]: any }): void {
    this.filterValues = { ...this.filterValues, ...filters };
    this.currentPage.set(1);
    this.loadData();
  }
}
