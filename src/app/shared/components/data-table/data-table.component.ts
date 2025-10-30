import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { NgClass, NgForOf } from "@angular/common";

export interface TableColumn {
  key: string;
  title: string;
  width?: string;
  sortable?: boolean;
  type?: 'text' | 'date' | 'actions' | 'number';
  formatter?: (value: any) => string;
  actions?: Array<{
    id: string;
    icon: string;
    tooltip: string;
    color?: string;
    disabled?: (item: any) => boolean;
    confirm?: boolean;
    confirmMessage?: string;
  }>;
}

@Component({
  selector: 'app-data-table',
  templateUrl: './data-table.component.html',
  imports: [
    NgClass,
    NgForOf
  ],
  styleUrls: ['./data-table.component.scss']
})
export class DataTableComponent implements OnInit {
  @Input() columns: TableColumn[] = [];
  @Input() data: any[] = [];
  @Input() noDataMessage: string = 'No data available';
  @Input() striped: boolean = true;
  @Input() hover: boolean = true;
  @Input() bordered: boolean = false;
  @Input() small: boolean = false;
  @Input() responsive: boolean = true;
  @Input() totalCount: number = 0;
  @Input() pageIndex: number = 0;
  @Input() pageSize: number = 10;
  @Input() pageSizeOptions: number[] = [5, 10, 25, 50];
  @Input() showFirstLastButtons: boolean = true;
  @Input() loading: boolean = false;

  @Output() pageChange = new EventEmitter<{ pageIndex: number; pageSize: number }>();
  @Output() sortChange = new EventEmitter<{ active: string; direction: 'asc' | 'desc' }>();
  @Output() rowClick = new EventEmitter<any>();

  sortedColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  ngOnInit(): void {
    // Validate inputs
    if (!this.columns || this.columns.length === 0) {
      console.warn('DataTable: No columns defined');
    }
  }

  sort(column: TableColumn): void {
    if (!column.sortable) return;

    if (this.sortedColumn === column.key) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortedColumn = column.key;
      this.sortDirection = 'asc';
    }

    this.data = [...this.data].sort((a, b) => {
      const aValue = a[column.key];
      const bValue = b[column.key];

      if (aValue === bValue) return 0;

      const comparison = aValue > bValue ? 1 : -1;
      return this.sortDirection === 'asc' ? comparison : -comparison;
    });
  }

  getSortIcon(column: TableColumn): string {
    if (this.sortedColumn !== column.key) return 'bi-arrow-down-up';
    return this.sortDirection === 'asc' ? 'bi-sort-down' : 'bi-sort-up';
  }

  onPageChange(event: { pageIndex: number; pageSize: number }): void {
    this.pageChange.emit(event);
  }

  onSort(column: TableColumn): void {
    if (!column.sortable) return;

    if (this.sortedColumn === column.key) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortedColumn = column.key;
      this.sortDirection = 'asc';
    }

    this.sortChange.emit({
      active: column.key,
      direction: this.sortDirection
    });
  }

  onRowClickHandler(row: any): void {
    this.rowClick.emit(row);
  }

  formatCellValue(column: TableColumn, value: any): string {
    if (column.formatter) {
      return column.formatter(value);
    }
    return value?.toString() || '';
  }
}
