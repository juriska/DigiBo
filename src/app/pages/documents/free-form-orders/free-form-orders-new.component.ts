import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { TranslateModule } from '@ngx-translate/core';
import { BaseDocumentComponent } from '../../../shared/components/document-base/base-document.component';
import { DocumentModuleConfig } from '../../../shared/components/document-base/interfaces/document-config.interface';
import { FreeFormOrder } from '../../../shared/services/free-form-orders-api.service';
import { FreeFormOrdersApiService } from '../../../shared/services/free-form-orders-api.service';

@Component({
  selector: 'app-free-form-orders-new',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    TranslateModule,
    BaseDocumentComponent
  ],
  template: `
    <app-base-document
      [config]="documentConfig"
      (action)="onAction($event)"
      (rowClick)="onRowClick($event)">
    </app-base-document>
  `,
  styles: [`
    :host {
      display: block;
      padding: 1rem;
    }
  `]
})
export class FreeFormOrdersNewComponent {
  private readonly ordersApi = inject(FreeFormOrdersApiService);

  // Document configuration
  documentConfig: DocumentModuleConfig<FreeFormOrder> = {
    moduleName: 'freeFormOrders',
    apiService: this.ordersApi,
    i18nPrefix: 'DOCUMENTS.FREE_FORM_ORDERS',

    // Filter configuration
    filters: [
      {
        type: 'date',
        key: 'dateRange',
        label: 'FILTERS.DATE_RANGE',
        panelOpen: true
      },
      {
        type: 'select',
        key: 'status',
        label: 'FILTERS.STATUS',
        options: [
          { value: '', label: 'ALL' },
          { value: 'pending', label: 'STATUS.PENDING' },
          { value: 'approved', label: 'STATUS.APPROVED' },
          { value: 'rejected', label: 'STATUS.REJECTED' },
          { value: 'processing', label: 'STATUS.PROCESSING' }
        ],
        initialValue: '',
        panelOpen: true
      },
      {
        type: 'text',
        key: 'search',
        label: 'FILTERS.SEARCH',
        placeholder: 'FILTERS.SEARCH_PLACEHOLDER',
        panelOpen: true
      }
    ],

    // Table configuration
    tableConfig: {
      columns: [
        {
          key: 'id',
          title: 'ID',
          width: '80px',
          sortable: true
        },
        {
          key: 'documentNumber',
          title: 'DOCUMENT_NUMBER',
          sortable: true
        },
        {
          key: 'status',
          title: 'STATUS',
          sortable: true,
          formatter: (value: string) => {
            const statusMap: {[key: string]: string} = {
              'pending': 'PENDING',
              'approved': 'APPROVED',
              'rejected': 'REJECTED',
              'processing': 'PROCESSING'
            };
            return statusMap[value] || value;
          }
        },
        {
          key: 'createdDate',
          title: 'CREATED_AT',
          sortable: true,
          type: 'date'
        },
        {
          key: 'actions',
          title: 'ACTIONS',
          type: 'actions',
          actions: [
            {
              id: 'view',
              icon: 'visibility',
              tooltip: 'VIEW_DETAILS'
            },
            {
              id: 'edit',
              icon: 'edit',
              tooltip: 'EDIT',
              disabled: (item: FreeFormOrder) => item.status === 'approved' || item.status === 'rejected'
            },
            {
              id: 'delete',
              icon: 'delete',
              tooltip: 'DELETE',
              color: 'warn',
              confirm: true,
              confirmMessage: 'CONFIRM_DELETE'
            }
          ]
        }
      ],
      pageSize: 10,
      pageSizeOptions: [5, 10, 25, 50],
      showFirstLastButtons: true,
      sortActive: 'createdDate',
      sortDirection: 'desc'
    },

    // Toolbar configuration
    toolbarConfig: {
      actions: [
        {
          id: 'create',
          label: 'ACTIONS.CREATE',
          icon: 'add',
          color: 'primary',
          variant: 'raised'
        },
        {
          id: 'export',
          label: 'ACTIONS.EXPORT',
          icon: 'file_download',
          variant: 'stroked'
        },
        {
          id: 'refresh',
          label: 'ACTIONS.REFRESH',
          icon: 'refresh',
          variant: 'icon'
        }
      ],
      showSearch: true,
      showFilterToggle: true
    },

    // Event handlers
    onAction: (actionId: string, item?: FreeFormOrder) => this.handleAction(actionId, item),
    onRowClick: (item: FreeFormOrder) => this.viewOrderDetails(item)
  };

  /**
   * Handle toolbar and row actions
   */
  handleAction(actionId: string, item?: FreeFormOrder): void {
    switch (actionId) {
      case 'create':
        this.createNewOrder();
        break;
      case 'view':
        this.viewOrderDetails(item!);
        break;
      case 'edit':
        this.editOrder(item!);
        break;
      case 'delete':
        this.deleteOrder(item!);
        break;
      case 'export':
        this.exportOrders();
        break;
      case 'refresh':
        this.refreshData();
        break;
      default:
        console.warn(`Action '${actionId}' not implemented`);
    }
  }

  /**
   * View order details
   */
  viewOrderDetails(order: FreeFormOrder): void {
    console.log('View order:', order);
    // Implement view logic here
  }

  /**
   * Create a new order
   */
  createNewOrder(): void {
    console.log('Create new order');
    // Implement create logic here
  }

  /**
   * Edit an existing order
   */
  editOrder(order: FreeFormOrder): void {
    console.log('Edit order:', order);
    // Implement edit logic here
  }

  /**
   * Delete an order
   */
  deleteOrder(order: FreeFormOrder): void {
    console.log('Delete order:', order);
    // Implement delete logic here
  }

  /**
   * Export orders
   */
  exportOrders(): void {
    console.log('Export orders');
    // Implement export logic here
  }

  /**
   * Refresh data
   */
  refreshData(): void {
    console.log('Refresh data');
    // Implement refresh logic here
  }
}
