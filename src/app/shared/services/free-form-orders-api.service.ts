
import { Injectable } from '@angular/core';
import { Observable, of, delay, throwError } from 'rxjs';
import { map } from 'rxjs/operators';

export interface FreeFormOrder {
  id: string;
  documentNumber: string;
  documentType: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected' | 'processing';
  amount?: number;
  description: string;
  createdBy: string;
  createdDate?: string;
  lastModified?: string;
  approvedBy?: string;
}

export interface OrdersFilterParams {
  dateFrom?: string;
  dateTill?: string;
  documentNumber?: string;
  documentType?: string;
  page?: number;
  pageSize?: number;
}

export interface OrdersResponse {
  data: FreeFormOrder[];
  total: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class FreeFormOrdersApiService {
  private readonly baseUrl = 'http://localhost:3000/api'; // Ваш будущий API
  private readonly mockEnabled = true; // Переключатель между mock и реальным API

  constructor() {}

  /**
   * Получение списка заказов с фильтрацией
   */
  getOrders(filters: OrdersFilterParams = {}): Observable<OrdersResponse> {
    if (this.mockEnabled) {
      return this.getMockOrders(filters);
    }

    // Здесь будет реальный HTTP запрос когда API будет готов
    // return this.http.get<OrdersResponse>(`${this.baseUrl}/free-form-orders`, { params: filters });
    return throwError(() => new Error('Real API not implemented yet'));
  }

  /**
   * Получение конкретного заказа по ID
   */
  getOrderById(id: string): Observable<FreeFormOrder> {
    if (this.mockEnabled) {
      return this.getMockOrderById(id);
    }

    // return this.http.get<FreeFormOrder>(`${this.baseUrl}/free-form-orders/${id}`);
    return throwError(() => new Error('Real API not implemented yet'));
  }

  /**
   * Mock данные для разработки
   */
  private getMockOrders(filters: OrdersFilterParams): Observable<OrdersResponse> {
    const mockData: FreeFormOrder[] = [
      {
        id: '1',
        documentNumber: 'ORD-2024-001',
        documentType: 'order',
        date: '2024-01-15',
        status: 'approved',
        amount: 15000,
        description: 'Office supplies order for Q1 2024',
        createdBy: 'John Doe',
        createdDate: '2024-01-15T08:00:00Z',
        approvedBy: 'Jane Smith',
        lastModified: '2024-01-16T10:30:00Z'
      },
      {
        id: '2',
        documentNumber: 'INV-2024-002',
        documentType: 'invoice',
        date: '2024-01-16',
        status: 'pending',
        amount: 25000,
        description: 'Software license invoice for development team',
        createdBy: 'Jane Smith',
        createdDate: '2024-01-16T09:15:00Z',
        lastModified: '2024-01-16T09:15:00Z'
      },
      {
        id: '3',
        documentNumber: 'CON-2024-003',
        documentType: 'contract',
        date: '2024-01-17',
        status: 'processing',
        amount: 100000,
        description: 'Annual service agreement contract with main vendor',
        createdBy: 'Mike Johnson',
        createdDate: '2024-01-17T11:00:00Z',
        lastModified: '2024-01-18T14:20:00Z'
      },
      {
        id: '4',
        documentNumber: 'REP-2024-004',
        documentType: 'report',
        date: '2024-01-18',
        status: 'rejected',
        description: 'Monthly financial report for December 2023',
        createdBy: 'Sarah Wilson',
        createdDate: '2024-01-18T13:45:00Z',
        lastModified: '2024-01-19T09:00:00Z'
      },
      {
        id: '5',
        documentNumber: 'ORD-2024-005',
        documentType: 'order',
        date: '2024-01-19',
        status: 'approved',
        amount: 5000,
        description: 'Equipment maintenance order for production line',
        createdBy: 'David Brown',
        createdDate: '2024-01-19T07:30:00Z',
        approvedBy: 'Mike Johnson',
        lastModified: '2024-01-20T08:45:00Z'
      },
      {
        id: '6',
        documentNumber: 'AGR-2024-006',
        documentType: 'agreement',
        date: '2024-01-20',
        status: 'pending',
        amount: 75000,
        description: 'Partnership agreement with logistics provider',
        createdBy: 'Lisa Anderson',
        createdDate: '2024-01-20T10:00:00Z',
        lastModified: '2024-01-20T10:00:00Z'
      },
      {
        id: '7',
        documentNumber: 'ORD-2024-007',
        documentType: 'order',
        date: '2024-01-21',
        status: 'processing',
        amount: 12500,
        description: 'Marketing materials order for Q1 campaign',
        createdBy: 'Tom White',
        createdDate: '2024-01-21T14:15:00Z',
        lastModified: '2024-01-22T09:30:00Z'
      }
    ];

    // Применяем фильтры к mock данным
    let filteredData = [...mockData];

    if (filters.dateFrom) {
      const fromDate = new Date(filters.dateFrom);
      filteredData = filteredData.filter(item => new Date(item.date) >= fromDate);
    }

    if (filters.dateTill) {
      const tillDate = new Date(filters.dateTill);
      filteredData = filteredData.filter(item => new Date(item.date) <= tillDate);
    }

    if (filters.documentNumber) {
      filteredData = filteredData.filter(item =>
        item.documentNumber.toLowerCase().includes(filters.documentNumber!.toLowerCase())
      );
    }

    if (filters.documentType && filters.documentType !== '') {
      filteredData = filteredData.filter(item => item.documentType === filters.documentType);
    }

    // Пагинация
    const page = filters.page || 1;
    const pageSize = filters.pageSize || 10;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedData = filteredData.slice(startIndex, endIndex);

    const response: OrdersResponse = {
      data: paginatedData,
      total: filteredData.length,
      page,
      pageSize,
      hasNextPage: endIndex < filteredData.length,
      hasPreviousPage: page > 1
    };

    // Имитируем сетевую задержку
    return of(response).pipe(delay(500));
  }

  private getMockOrderById(id: string): Observable<FreeFormOrder> {
    return this.getMockOrders({}).pipe(
      map(response => {
        const order = response.data.find(item => item.id === id);
        if (!order) {
          throw new Error(`Order with id ${id} not found`);
        }
        return order;
      }),
      delay(300)
    );
  }

  /**
   * Переключение между mock и реальным API
   */
  setMockEnabled(enabled: boolean): void {
    // Можно сделать это configurable через environment
    console.log(`Mock API ${enabled ? 'enabled' : 'disabled'}`);
  }
}
