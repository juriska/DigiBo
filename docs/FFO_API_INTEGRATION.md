# FFO (Free Form Orders) API Integration Guide

## Overview

This document describes the integration between the DigiBO Angular frontend and the digibo-core FFO API backend.

## Architecture

```
┌─────────────────────────────────────┐
│   DigiBO Angular Frontend           │
│                                     │
│  ┌──────────────────────────────┐  │
│  │ FreeFormOrdersComponent      │  │
│  │ (UI Layer)                   │  │
│  └──────────┬───────────────────┘  │
│             │                       │
│  ┌──────────▼───────────────────┐  │
│  │ FreeFormOrdersApiService     │  │
│  │ (Service Layer)              │  │
│  └──────────┬───────────────────┘  │
│             │                       │
│  ┌──────────▼───────────────────┐  │
│  │ HttpClient (Angular)         │  │
│  └──────────┬───────────────────┘  │
└─────────────┼───────────────────────┘
              │ HTTP/JSON
              ▼
┌─────────────────────────────────────┐
│   digibo-core API (Node.js/Express) │
│                                     │
│  ┌──────────────────────────────┐  │
│  │ FFO Routes                   │  │
│  │ /api/ffo/*                   │  │
│  └──────────┬───────────────────┘  │
│             │                       │
│  ┌──────────▼───────────────────┐  │
│  │ FFOService                   │  │
│  │ (Business Logic)             │  │
│  └──────────┬───────────────────┘  │
│             │                       │
│  ┌──────────▼───────────────────┐  │
│  │ Oracle Database              │  │
│  │ (BO_FFO Package)             │  │
│  └──────────────────────────────┘  │
└─────────────────────────────────────┘
```

## File Structure

### Frontend (DigiBO)

```
src/app/
├── shared/
│   ├── models/
│   │   └── ffo.types.ts                    # FFO type definitions
│   └── services/
│       └── free-form-orders-api.service.ts # API integration service
├── pages/
│   └── documents/
│       └── free-form-orders/
│           └── free-form-orders.component.ts # FFO UI component
└── environments/
    ├── environment.ts                       # Development config
    └── environment.prod.ts                  # Production config
```

### Backend (digibo-core)

```
projects/digibo-core/
├── src/
│   ├── routes/
│   │   └── ffo.routes.js                   # API endpoints
│   ├── services/
│   │   ├── FFOService.js                   # Real DB service
│   │   └── mocks/
│   │       └── MockFFOService.js           # Mock service
│   └── config/
│       └── database.js                     # Oracle config
└── oracle/
    ├── BO_FFO.pks                          # Package specification
    └── BO_FFO.pkb                          # Package body
```

## API Endpoints

### Base URL

- **Development:** `http://localhost:3000/api`
- **Production:** `https://your-domain.com/api`

### Available Endpoints

#### 1. Get User's FFO Documents

```
GET /api/ffo/documents
```

**Response:**
```json
[
  {
    "ID": 1,
    "CLASS_ID": 1001,
    "STATUS_ID": 1,
    "ORDER_DATE": "2024-01-15T08:00:00Z",
    "DOCUMENT_NUMBER": "FFO-2024-001",
    "CREATOR_CHANNEL_ID": 1,
    "LOGIN": "john.doe",
    "FF_SUBJECT": "Currency Exchange Request",
    "WOC_ID": 5001,
    "GLB_CUST_ID": 1001,
    "SECTOR": 100,
    "SEGMENT": "RETAIL",
    "ISDOCUMENTATTACHED": 1,
    "CATEGORY_ID": 201,
    "SUBCATEGORY_ID": 301,
    "CATEGORY_NAME": "Currency Exchange",
    "SUBCATEGORY_NAME": "EUR to USD",
    "ASSIGNEE": 7001,
    "DOCUMENT_ATTACHED": 1
  }
]
```

#### 2. Get Specific FFO Document

```
GET /api/ffo/documents/:id
```

**Parameters:**
- `id` (path) - Document ID (number)

**Response:** Single FFODocument object or 404 if not found

#### 3. Get FFO Categories

```
GET /api/ffo/categories
```

**Response:**
```json
[
  {
    "ID": 201,
    "NAME": "Currency Exchange",
    "PARENT_ID": null
  },
  {
    "ID": 301,
    "NAME": "EUR to USD",
    "PARENT_ID": 201
  }
]
```

#### 4. Categorize FFO Document

```
POST /api/ffo/documents/:id/categorize
```

**Request Body:**
```json
{
  "categoryId": 201,
  "subCategoryId": 301,
  "assignee": 7001
}
```

**Response:**
```json
{
  "success": true,
  "documentId": 1,
  "categoryId": 201,
  "subCategoryId": 301,
  "assignee": 7001,
  "result": 0,
  "message": "Document categorized successfully"
}
```

#### 5. Update Processing Status

```
POST /api/ffo/documents/:id/processing
```

**Request Body:**
```json
{
  "reason": "Reviewed and approved",
  "newStatus": 3,
  "messageId": 100
}
```

**Response:**
```json
{
  "success": true,
  "documentId": "1",
  "newStatus": 3,
  "result": 0,
  "message": "Processing status updated successfully"
}
```

## Configuration

### Environment Configuration

#### Development (`environment.ts`)

```typescript
export const environment = {
  production: false,
  api: {
    baseUrl: 'http://localhost:3000/api',
    mockEnabled: true,  // Set to false to use real API
    timeout: 10000
  }
};
```

#### Production (`environment.prod.ts`)

```typescript
export const environment = {
  production: true,
  api: {
    baseUrl: 'https://your-production-domain.com/api',
    mockEnabled: false,  // Always false in production
    timeout: 10000
  }
};
```

## Type Definitions

### FFODocument

```typescript
interface FFODocument {
  ID: number;                      // Document ID
  CLASS_ID: number;                // Document class ID
  STATUS_ID: number;               // Status: 1=New, 3=In Progress, 4=Completed, 5=Rejected
  ORDER_DATE: string;              // ISO date string
  DOCUMENT_NUMBER: string;         // e.g., "FFO-2024-001"
  CREATOR_CHANNEL_ID: number;      // Creation channel
  LOGIN: string;                   // User login
  FF_SUBJECT: string;              // Document subject/title
  WOC_ID: number;                  // Ways of Connection ID
  GLB_CUST_ID: number;             // Global Customer ID
  SECTOR: number;                  // Customer sector
  SEGMENT: string;                 // RETAIL | CORPORATE | PRIVATE
  ISDOCUMENTATTACHED: number;      // 0 or 1
  CATEGORY_ID: number | null;      // Category ID
  SUBCATEGORY_ID: number | null;   // Subcategory ID
  CATEGORY_NAME: string | null;    // Category name
  SUBCATEGORY_NAME: string | null; // Subcategory name
  ASSIGNEE: number | null;         // Assigned officer ID
  DOCUMENT_ATTACHED: number;       // 0 or 1
}
```

### FFOStatus Enum

```typescript
enum FFOStatus {
  New = 1,
  InProgress = 3,
  Completed = 4,
  Rejected = 5
}
```

## Service Usage

### Basic Usage

```typescript
import { FreeFormOrdersApiService } from '@shared/services/free-form-orders-api.service';

@Component({...})
export class MyComponent {
  private ffoApi = inject(FreeFormOrdersApiService);

  ngOnInit() {
    // Get all documents
    this.ffoApi.getFFODocuments().subscribe({
      next: (documents) => console.log('Documents:', documents),
      error: (error) => console.error('Error:', error)
    });
  }
}
```

### Get Documents with Filtering

```typescript
// Get all FFO documents
this.ffoApi.getFFODocuments().subscribe(documents => {
  console.log('All documents:', documents);
});

// Get specific document
this.ffoApi.getFFODocumentById(123).subscribe(document => {
  console.log('Document:', document);
});
```

### Get Categories

```typescript
this.ffoApi.getFFOCategories().subscribe(categories => {
  // Filter parent categories
  const parentCategories = categories.filter(c => c.PARENT_ID === null);

  // Filter subcategories for a specific parent
  const subcategories = categories.filter(c => c.PARENT_ID === 201);
});
```

### Categorize Document

```typescript
const request: CategorizeDocumentRequest = {
  categoryId: 201,
  subCategoryId: 301,
  assignee: 7001
};

this.ffoApi.categorizeDocument(123, request).subscribe({
  next: (response) => {
    if (response.success) {
      console.log('Document categorized successfully');
    }
  },
  error: (error) => console.error('Categorization failed:', error)
});
```

### Update Processing Status

```typescript
const request: UpdateProcessingStatusRequest = {
  reason: 'Document reviewed and approved by supervisor',
  newStatus: FFOStatus.InProgress,
  messageId: 100
};

this.ffoApi.updateProcessingStatus(123, request).subscribe({
  next: (response) => {
    if (response.success) {
      console.log('Status updated to:', response.newStatus);
    }
  },
  error: (error) => console.error('Update failed:', error)
});
```

## Mock vs Real API

The service automatically switches between mock and real API based on the `environment.api.mockEnabled` setting:

### Mock Mode (Development)
- No backend required
- Returns predefined mock data
- 500ms simulated delay
- Good for UI development and testing

### Real API Mode (Production)
- Requires digibo-core API running
- Connects to Oracle database
- Real data operations
- Production-ready

### Switching Modes

**Option 1: Environment File**
```typescript
// environment.ts
export const environment = {
  api: {
    mockEnabled: false  // Switch to real API
  }
};
```

**Option 2: Runtime (for testing)**
```typescript
// Not recommended for production
this.ffoApi.setMockEnabled(false);
```

## Error Handling

The service includes comprehensive error handling:

```typescript
this.ffoApi.getFFODocuments().subscribe({
  next: (documents) => {
    // Success handling
  },
  error: (error: Error) => {
    // Error is already formatted by the service
    console.error('Error message:', error.message);

    // Show error to user
    this.showErrorNotification(error.message);
  }
});
```

### Common Error Scenarios

1. **Network Error**
   - Message: "Error: [Network error details]"
   - Cause: Backend not reachable

2. **HTTP Error**
   - Message: "Server returned code 500: Internal Server Error"
   - Cause: Backend error

3. **Not Found (404)**
   - Message: "FFO Document with ID X not found"
   - Cause: Invalid document ID

## Testing

### Unit Testing

```typescript
describe('FreeFormOrdersApiService', () => {
  let service: FreeFormOrdersApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [FreeFormOrdersApiService]
    });

    service = TestBed.inject(FreeFormOrdersApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should fetch FFO documents', () => {
    const mockDocuments: FFODocument[] = [...];

    service.getFFODocuments().subscribe(documents => {
      expect(documents).toEqual(mockDocuments);
    });

    const req = httpMock.expectOne(`${environment.api.baseUrl}/ffo/documents`);
    expect(req.request.method).toBe('GET');
    req.flush(mockDocuments);
  });
});
```

## Migration from Legacy API

If you're migrating from the old mock-only service:

1. **Update imports:**
```typescript
// Old
import { FreeFormOrder } from '@shared/services/...';

// New - also import FFO types
import { FreeFormOrder, FFODocument } from '@shared/services/...';
import { FFOStatus } from '@shared/models/ffo.types';
```

2. **Use new methods:**
```typescript
// Legacy method (still works)
this.ffoApi.getOrders(filters).subscribe(...);

// New FFO-specific method (recommended)
this.ffoApi.getFFODocuments().subscribe(...);
```

3. **Update type references:**
```typescript
// Old
documents: FreeFormOrder[] = [];

// New (for full FFO data)
documents: FFODocument[] = [];
```

## Backend Setup

### Starting digibo-core API

**Development (Mock Mode):**
```bash
cd projects/digibo-core
npm run dev:mock
```

**Development (with Database):**
```bash
cd projects/digibo-core
npm run docker:oracle      # Start Oracle DB
npm run dev:local-db       # Start API with DB
```

**Docker Deployment:**
```bash
npm run docker:mock        # Mock mode
npm run docker:db          # With database
```

## Troubleshooting

### Issue: CORS Errors

**Solution:** Ensure digibo-core CORS is configured:
```javascript
// digibo-core/src/index.js
app.use(cors({
  origin: ['http://localhost:4200', 'http://localhost:5173']
}));
```

### Issue: API Not Responding

**Checklist:**
1. Is digibo-core running? Check `http://localhost:3000`
2. Is the correct port configured in environment.ts?
3. Check browser console for network errors
4. Verify `mockEnabled` setting

### Issue: TypeScript Errors

**Solution:** Ensure all imports are correct:
```typescript
import { FFODocument } from '@shared/models/ffo.types';
import { FreeFormOrdersApiService } from '@shared/services/free-form-orders-api.service';
```

## Performance Considerations

1. **Caching:** Consider implementing caching for categories (they rarely change)
2. **Pagination:** Always use pagination for large datasets
3. **Lazy Loading:** Load documents on-demand rather than all at once
4. **Debouncing:** Debounce search/filter operations

## Security

1. **Authentication:** Add JWT tokens when available
2. **HTTPS:** Always use HTTPS in production
3. **Input Validation:** Service validates all inputs
4. **CORS:** Configure CORS properly in production

## Future Enhancements

- [ ] Add authentication/authorization
- [ ] Implement real-time updates via WebSocket
- [ ] Add document attachment upload/download
- [ ] Implement advanced filtering and search
- [ ] Add export functionality (PDF, Excel)
- [ ] Implement audit logging
- [ ] Add batch operations support

## Support

For issues or questions:
- Check the digibo-core README: `/projects/digibo-core/README.md`
- Review the API documentation
- Contact the backend team

## Version History

- **v1.0.0** (2025-01-25) - Initial FFO API integration
  - Added FFO type definitions
  - Implemented all 5 API endpoints
  - Mock and real API support
  - Comprehensive error handling