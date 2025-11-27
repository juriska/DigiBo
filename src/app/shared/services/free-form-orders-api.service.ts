
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, of, delay, throwError, catchError, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  FFODocument,
  FFOCategory,
  CategorizeDocumentRequest,
  CategorizeDocumentResponse,
  UpdateProcessingStatusRequest,
  UpdateProcessingStatusResponse,
  FFOFilterParams,
  getFFOStatusText,
  getFFOStatusClass
} from '../models/ffo.types';

// Legacy interface for backward compatibility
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
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.api.baseUrl;
  private readonly mockEnabled = environment.api.mockEnabled;

  constructor() {}

  /**
   * Получение списка заказов с фильтрацией
   * Uses the new FFO API and converts to legacy format
   */
  getOrders(filters: OrdersFilterParams = {}): Observable<OrdersResponse> {
    if (this.mockEnabled) {
      return this.getMockOrders(filters);
    }

    // Use the real FFO API
    return this.getFFODocuments().pipe(
      map(documents => this.convertFFODocumentsToOrders(documents, filters)),
      catchError(this.handleError)
    );
  }

  /**
   * Получение конкретного заказа по ID
   */
  getOrderById(id: string): Observable<FreeFormOrder> {
    if (this.mockEnabled) {
      return this.getMockOrderById(id);
    }

    // Use the real FFO API
    return this.getFFODocumentById(Number(id)).pipe(
      map(doc => this.convertFFODocumentToOrder(doc)),
      catchError(this.handleError)
    );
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

  // ========================================
  // NEW METHODS: Integration with digibo-core API
  // ========================================

  /**
   * Get all FFO documents for the current user
   * Endpoint: GET /api/ffo/documents
   */
  getFFODocuments(): Observable<FFODocument[]> {
    if (this.mockEnabled) {
      return this.getMockFFODocuments();
    }

    return this.http.get<FFODocument[]>(`${this.baseUrl}/ffo/documents`).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Get a specific FFO document by ID
   * Endpoint: GET /api/ffo/documents/:id
   */
  getFFODocumentById(id: number): Observable<FFODocument> {
    if (this.mockEnabled) {
      return this.getMockFFODocumentById(id);
    }

    return this.http.get<FFODocument>(`${this.baseUrl}/ffo/documents/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Get all available FFO categories
   * Endpoint: GET /api/ffo/categories
   */
  getFFOCategories(): Observable<FFOCategory[]> {
    if (this.mockEnabled) {
      return this.getMockFFOCategories();
    }

    return this.http.get<FFOCategory[]>(`${this.baseUrl}/ffo/categories`).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Categorize an FFO document
   * Endpoint: POST /api/ffo/documents/:id/categorize
   */
  categorizeDocument(
    documentId: number,
    request: CategorizeDocumentRequest
  ): Observable<CategorizeDocumentResponse> {
    if (this.mockEnabled) {
      return this.getMockCategorizeResponse(documentId, request);
    }

    return this.http
      .post<CategorizeDocumentResponse>(
        `${this.baseUrl}/ffo/documents/${documentId}/categorize`,
        request
      )
      .pipe(catchError(this.handleError));
  }

  /**
   * Update processing status of an FFO document
   * Endpoint: POST /api/ffo/documents/:id/processing
   */
  updateProcessingStatus(
    documentId: number,
    request: UpdateProcessingStatusRequest
  ): Observable<UpdateProcessingStatusResponse> {
    if (this.mockEnabled) {
      return this.getMockProcessingStatusResponse(documentId, request);
    }

    return this.http
      .post<UpdateProcessingStatusResponse>(
        `${this.baseUrl}/ffo/documents/${documentId}/processing`,
        request
      )
      .pipe(catchError(this.handleError));
  }

  /**
   * Get filtered FFO documents with pagination (wrapper that converts to legacy format)
   */
  getOrdersFromFFO(filters: OrdersFilterParams = {}): Observable<OrdersResponse> {
    return this.getFFODocuments().pipe(
      map(documents => this.convertFFODocumentsToOrders(documents, filters))
    );
  }

  // ========================================
  // MOCK IMPLEMENTATIONS FOR NEW API METHODS
  // ========================================

  private getMockFFODocuments(): Observable<FFODocument[]> {
    const mockFFOData: FFODocument[] = [
      {
        ID: 1,
        CLASS_ID: 1001,
        STATUS_ID: 1,
        ORDER_DATE: '2024-01-15T08:00:00Z',
        DOCUMENT_NUMBER: 'FFO-2024-001',
        CREATOR_CHANNEL_ID: 1,
        LOGIN: 'john.doe',
        FF_SUBJECT: 'Currency Exchange Request - EUR to USD',
        WOC_ID: 5001,
        GLB_CUST_ID: 1001,
        SECTOR: 100,
        SEGMENT: 'RETAIL',
        ISDOCUMENTATTACHED: 1,
        CATEGORY_ID: 201,
        SUBCATEGORY_ID: 301,
        CATEGORY_NAME: 'Currency Exchange',
        SUBCATEGORY_NAME: 'EUR to USD',
        ASSIGNEE: 7001,
        DOCUMENT_ATTACHED: 1
      },
      {
        ID: 2,
        CLASS_ID: 1001,
        STATUS_ID: 1,
        ORDER_DATE: '2024-01-16T09:15:00Z',
        DOCUMENT_NUMBER: 'FFO-2024-002',
        CREATOR_CHANNEL_ID: 2,
        LOGIN: 'jane.smith',
        FF_SUBJECT: 'Currency Purchase - USD Request',
        WOC_ID: 5002,
        GLB_CUST_ID: 1002,
        SECTOR: 100,
        SEGMENT: 'RETAIL',
        ISDOCUMENTATTACHED: 1,
        CATEGORY_ID: 201,
        SUBCATEGORY_ID: 302,
        CATEGORY_NAME: 'Currency Exchange',
        SUBCATEGORY_NAME: 'EUR to GBP',
        ASSIGNEE: null,
        DOCUMENT_ATTACHED: 1
      },
      {
        ID: 3,
        CLASS_ID: 1001,
        STATUS_ID: 3,
        ORDER_DATE: '2024-01-17T11:00:00Z',
        DOCUMENT_NUMBER: 'FFO-2024-003',
        CREATOR_CHANNEL_ID: 1,
        LOGIN: 'bob.wilson',
        FF_SUBJECT: 'International Payment Inquiry',
        WOC_ID: 5003,
        GLB_CUST_ID: 1003,
        SECTOR: 200,
        SEGMENT: 'CORPORATE',
        ISDOCUMENTATTACHED: 0,
        CATEGORY_ID: 202,
        SUBCATEGORY_ID: 303,
        CATEGORY_NAME: 'General Inquiry',
        SUBCATEGORY_NAME: 'Payment Information',
        ASSIGNEE: 7002,
        DOCUMENT_ATTACHED: 0
      }
    ];

    return of(mockFFOData).pipe(delay(500));
  }

  private getMockFFODocumentById(id: number): Observable<FFODocument> {
    return this.getMockFFODocuments().pipe(
      map(documents => {
        const doc = documents.find(d => d.ID === id);
        if (!doc) {
          throw new Error(`FFO Document with ID ${id} not found`);
        }
        return doc;
      })
    );
  }

  private getMockFFOCategories(): Observable<FFOCategory[]> {
    const mockCategories: FFOCategory[] = [
      { ID: 201, NAME: 'Currency Exchange', PARENT_ID: null },
      { ID: 301, NAME: 'EUR to USD', PARENT_ID: 201 },
      { ID: 302, NAME: 'EUR to GBP', PARENT_ID: 201 },
      { ID: 202, NAME: 'General Inquiry', PARENT_ID: null },
      { ID: 303, NAME: 'Payment Information', PARENT_ID: 202 }
    ];

    return of(mockCategories).pipe(delay(300));
  }

  private getMockCategorizeResponse(
    documentId: number,
    request: CategorizeDocumentRequest
  ): Observable<CategorizeDocumentResponse> {
    const response: CategorizeDocumentResponse = {
      success: true,
      documentId,
      categoryId: request.categoryId,
      subCategoryId: request.subCategoryId,
      assignee: request.assignee,
      result: 0,
      message: 'Document categorized successfully'
    };

    return of(response).pipe(delay(300));
  }

  private getMockProcessingStatusResponse(
    documentId: number,
    request: UpdateProcessingStatusRequest
  ): Observable<UpdateProcessingStatusResponse> {
    const response: UpdateProcessingStatusResponse = {
      success: true,
      documentId: documentId.toString(),
      newStatus: request.newStatus,
      result: 0,
      message: 'Processing status updated successfully'
    };

    return of(response).pipe(delay(300));
  }

  // ========================================
  // HELPER METHODS
  // ========================================

  /**
   * Convert FFO documents to legacy FreeFormOrder format
   */
  private convertFFODocumentsToOrders(
    documents: FFODocument[],
    filters: OrdersFilterParams
  ): OrdersResponse {
    // Convert FFO documents to legacy format
    let orders: FreeFormOrder[] = documents.map(doc => ({
      id: doc.ID.toString(),
      documentNumber: doc.DOCUMENT_NUMBER,
      documentType: doc.CATEGORY_NAME || 'order',
      date: doc.ORDER_DATE,
      status: this.mapFFOStatusToLegacy(doc.STATUS_ID),
      description: doc.FF_SUBJECT,
      createdBy: doc.LOGIN,
      createdDate: doc.ORDER_DATE,
      lastModified: doc.ORDER_DATE
    }));

    // Apply filters
    if (filters.dateFrom) {
      const fromDate = new Date(filters.dateFrom);
      orders = orders.filter(item => new Date(item.date) >= fromDate);
    }

    if (filters.dateTill) {
      const tillDate = new Date(filters.dateTill);
      orders = orders.filter(item => new Date(item.date) <= tillDate);
    }

    if (filters.documentNumber) {
      orders = orders.filter(item =>
        item.documentNumber.toLowerCase().includes(filters.documentNumber!.toLowerCase())
      );
    }

    // Pagination
    const page = filters.page || 1;
    const pageSize = filters.pageSize || 10;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedData = orders.slice(startIndex, endIndex);

    return {
      data: paginatedData,
      total: orders.length,
      page,
      pageSize,
      hasNextPage: endIndex < orders.length,
      hasPreviousPage: page > 1
    };
  }

  /**
   * Convert a single FFO document to legacy FreeFormOrder format
   */
  private convertFFODocumentToOrder(doc: FFODocument): FreeFormOrder {
    return {
      id: doc.ID.toString(),
      documentNumber: doc.DOCUMENT_NUMBER,
      documentType: doc.CATEGORY_NAME || 'order',
      date: doc.ORDER_DATE,
      status: this.mapFFOStatusToLegacy(doc.STATUS_ID),
      description: doc.FF_SUBJECT,
      createdBy: doc.LOGIN,
      createdDate: doc.ORDER_DATE,
      lastModified: doc.ORDER_DATE
    };
  }

  /**
   * Map FFO status ID to legacy status string
   */
  private mapFFOStatusToLegacy(statusId: number): 'pending' | 'approved' | 'rejected' | 'processing' {
    switch (statusId) {
      case 1:
        return 'pending';
      case 3:
        return 'processing';
      case 4:
        return 'approved';
      case 5:
        return 'rejected';
      default:
        return 'pending';
    }
  }

  /**
   * Error handling
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An unknown error occurred';

    if (error.error instanceof ErrorEvent) {
      // Client-side or network error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Backend error
      errorMessage = `Server returned code ${error.status}: ${error.message}`;
    }

    console.error('FFO API Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
