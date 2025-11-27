/**
 * FFO (Free Form Orders) Type Definitions
 * Matches the digibo-core API response structure
 */

/**
 * FFO Document from the backend API
 * 19 fields as defined in the Oracle database
 */
export interface FFODocument {
  ID: number;                           // Document ID
  CLASS_ID: number;                     // Document class ID
  STATUS_ID: number;                    // Status ID (1=New, 3=In Progress, etc.)
  ORDER_DATE: string;                   // Document creation date (ISO string)
  DOCUMENT_NUMBER: string;              // Document number (e.g., "FFO-2024-001")
  CREATOR_CHANNEL_ID: number;           // Channel through which document was created
  LOGIN: string;                        // User login/username
  FF_SUBJECT: string;                   // Document subject/title
  WOC_ID: number;                       // Ways of Connection ID
  GLB_CUST_ID: number;                  // Global Customer ID
  SECTOR: number;                       // Customer sector
  SEGMENT: string;                      // Customer segment (RETAIL, CORPORATE, PRIVATE)
  ISDOCUMENTATTACHED: number;           // Boolean: document attachment present (0/1)
  CATEGORY_ID: number | null;           // FFO category ID
  SUBCATEGORY_ID: number | null;        // FFO subcategory ID
  CATEGORY_NAME: string | null;         // Category name (multilingual)
  SUBCATEGORY_NAME: string | null;      // Subcategory name (multilingual)
  ASSIGNEE: number | null;              // Officer ID assigned to document
  DOCUMENT_ATTACHED: number;            // Boolean: document attachment type visible (0/1)
}

/**
 * FFO Category structure
 */
export interface FFOCategory {
  ID: number;
  NAME: string;
  PARENT_ID: number | null;  // null for parent categories
}

/**
 * Categorize document request payload
 */
export interface CategorizeDocumentRequest {
  categoryId: number;
  subCategoryId: number;
  assignee: number;
}

/**
 * Categorize document response
 */
export interface CategorizeDocumentResponse {
  success: boolean;
  documentId: number;
  categoryId: number;
  subCategoryId: number;
  assignee: number;
  result: number;
  message: string;
}

/**
 * Processing status update request
 */
export interface UpdateProcessingStatusRequest {
  reason: string;
  newStatus: number;
  messageId: number;
}

/**
 * Processing status update response
 */
export interface UpdateProcessingStatusResponse {
  success: boolean;
  documentId: string;
  newStatus: number;
  result: number;
  message: string;
}

/**
 * API Response wrapper for document list
 */
export interface FFODocumentsResponse {
  data: FFODocument[];
  total: number;
}

/**
 * API Response wrapper for categories
 */
export interface FFOCategoriesResponse {
  data: FFOCategory[];
}

/**
 * FFO Status enum
 */
export enum FFOStatus {
  New = 1,
  InProgress = 3,
  Completed = 4,
  Rejected = 5
}

/**
 * Customer Segment enum
 */
export enum CustomerSegment {
  RETAIL = 'RETAIL',
  CORPORATE = 'CORPORATE',
  PRIVATE = 'PRIVATE'
}

/**
 * Filter parameters for FFO documents
 */
export interface FFOFilterParams {
  custId?: number;
  custName?: string;
  userLogin?: string;
  officerId?: number;
  docClass?: number;
  subject?: string;
  text?: string;
  docId?: number;
  channels?: string;
  statuses?: string;
  createdFrom?: string;
  createdTill?: string;
  assignee?: number;
  categoryId?: number;
  subCategoryId?: number;
  page?: number;
  pageSize?: number;
}

/**
 * Helper function to map FFO status ID to readable text
 */
export function getFFOStatusText(statusId: number): string {
  switch (statusId) {
    case FFOStatus.New:
      return 'New';
    case FFOStatus.InProgress:
      return 'In Progress';
    case FFOStatus.Completed:
      return 'Completed';
    case FFOStatus.Rejected:
      return 'Rejected';
    default:
      return 'Unknown';
  }
}

/**
 * Helper function to map FFO status ID to CSS class
 */
export function getFFOStatusClass(statusId: number): string {
  switch (statusId) {
    case FFOStatus.New:
      return 'bg-info';
    case FFOStatus.InProgress:
      return 'bg-warning';
    case FFOStatus.Completed:
      return 'bg-success';
    case FFOStatus.Rejected:
      return 'bg-danger';
    default:
      return 'bg-secondary';
  }
}