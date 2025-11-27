# FFO API Integration - Quick Start Guide

## Overview

The FFO (Free Form Orders) module is now integrated with the digibo-core API backend. This guide shows you how to use it.

## Quick Setup

### 1. Start the Backend API

```bash
cd projects/digibo-core
npm install
npm run dev:mock    # Start in mock mode (no database needed)
```

The API will be available at `http://localhost:3000/api`

### 2. Configure Frontend

The frontend is already configured! Check `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  api: {
    baseUrl: 'http://localhost:3000/api',
    mockEnabled: true,  // true = mock data, false = real API
    timeout: 10000
  }
};
```

### 3. Start DigiBO

```bash
npm start
```

Navigate to `http://localhost:4200` → Documents → Free Form Orders

## API Methods Reference

### Get All Documents

```typescript
// Simple usage
this.ffoApi.getFFODocuments().subscribe(documents => {
  console.log('Documents:', documents);
});
```

### Get Single Document

```typescript
this.ffoApi.getFFODocumentById(123).subscribe(document => {
  console.log('Document:', document);
});
```

### Get Categories

```typescript
this.ffoApi.getFFOCategories().subscribe(categories => {
  // Parent categories
  const parents = categories.filter(c => c.PARENT_ID === null);

  // Subcategories
  const subs = categories.filter(c => c.PARENT_ID === 201);
});
```

### Categorize Document

```typescript
this.ffoApi.categorizeDocument(123, {
  categoryId: 201,
  subCategoryId: 301,
  assignee: 7001
}).subscribe(response => {
  console.log('Success:', response.success);
});
```

### Update Processing Status

```typescript
this.ffoApi.updateProcessingStatus(123, {
  reason: 'Reviewed and approved',
  newStatus: 3,  // 1=New, 3=In Progress, 4=Completed, 5=Rejected
  messageId: 100
}).subscribe(response => {
  console.log('New status:', response.newStatus);
});
```

## File Locations

| File | Location | Purpose |
|------|----------|---------|
| **Types** | `src/app/shared/models/ffo.types.ts` | TypeScript interfaces |
| **Service** | `src/app/shared/services/free-form-orders-api.service.ts` | API integration |
| **Component** | `src/app/pages/documents/free-form-orders/free-form-orders.component.ts` | UI |
| **Environment** | `src/environments/environment.ts` | Configuration |

## API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/ffo/documents` | Get all user's documents |
| GET | `/api/ffo/documents/:id` | Get specific document |
| GET | `/api/ffo/categories` | Get all categories |
| POST | `/api/ffo/documents/:id/categorize` | Categorize document |
| POST | `/api/ffo/documents/:id/processing` | Update status |

## Switching Between Mock and Real API

### Option 1: Environment File (Recommended)

Edit `src/environments/environment.ts`:

```typescript
export const environment = {
  api: {
    baseUrl: 'http://localhost:3000/api',
    mockEnabled: false  // Change to false for real API
  }
};
```

### Option 2: Runtime (Testing Only)

```typescript
// In your component
this.ffoApi.setMockEnabled(false);
```

## Status Codes

| Status ID | Meaning | CSS Class |
|-----------|---------|-----------|
| 1 | New | `bg-info` |
| 3 | In Progress | `bg-warning` |
| 4 | Completed | `bg-success` |
| 5 | Rejected | `bg-danger` |

Use helper functions:
```typescript
import { getFFOStatusText, getFFOStatusClass } from '@shared/models/ffo.types';

const statusText = getFFOStatusText(3);  // "In Progress"
const cssClass = getFFOStatusClass(3);   // "bg-warning"
```

## Customer Segments

- `RETAIL` - Retail banking customers
- `CORPORATE` - Corporate clients
- `PRIVATE` - Private banking clients

## Common Issues

### 1. CORS Error

**Problem:** Browser blocks API requests

**Solution:** Ensure digibo-core has CORS configured:
```javascript
// In digibo-core/src/index.js
app.use(cors({
  origin: 'http://localhost:4200'
}));
```

### 2. API Not Found

**Problem:** 404 errors when calling API

**Solution:**
- Check if digibo-core is running: `http://localhost:3000`
- Verify the port in `environment.ts` matches digibo-core

### 3. TypeScript Errors

**Problem:** Import errors or type mismatches

**Solution:** Use correct imports:
```typescript
import { FFODocument, FFOStatus } from '@shared/models/ffo.types';
import { FreeFormOrdersApiService } from '@shared/services/free-form-orders-api.service';
```

## Testing the Integration

### 1. Manual Testing

1. Start digibo-core: `npm run dev:mock`
2. Start DigiBO: `npm start`
3. Navigate to Documents → Free Form Orders
4. You should see 3 mock documents displayed

### 2. Verify API Calls

Open browser DevTools → Network tab:
- Filter by "Fetch/XHR"
- You should see calls to `http://localhost:3000/api/ffo/documents`

### 3. Check Console

Open browser Console:
- No errors should appear
- Look for successful API responses

## Example Component Usage

```typescript
import { Component, inject, OnInit, signal } from '@angular/core';
import {
  FreeFormOrdersApiService,
  FFODocument
} from '@shared/services/free-form-orders-api.service';

@Component({
  selector: 'app-my-ffo-page',
  template: `
    <div *ngFor="let doc of documents()">
      <h3>{{ doc.DOCUMENT_NUMBER }}</h3>
      <p>{{ doc.FF_SUBJECT }}</p>
      <span [class]="getStatusClass(doc.STATUS_ID)">
        {{ getStatusText(doc.STATUS_ID) }}
      </span>
    </div>
  `
})
export class MyFFOPageComponent implements OnInit {
  private ffoApi = inject(FreeFormOrdersApiService);
  documents = signal<FFODocument[]>([]);

  ngOnInit() {
    this.loadDocuments();
  }

  loadDocuments() {
    this.ffoApi.getFFODocuments().subscribe({
      next: (docs) => this.documents.set(docs),
      error: (err) => console.error('Error:', err)
    });
  }

  getStatusText(statusId: number): string {
    return getFFOStatusText(statusId);
  }

  getStatusClass(statusId: number): string {
    return getFFOStatusClass(statusId);
  }
}
```

## Next Steps

1. **Read Full Documentation:** `docs/FFO_API_INTEGRATION.md`
2. **Start with Mock Data:** Test UI without database
3. **Switch to Real API:** When backend is ready
4. **Add Features:** Implement categorization, status updates, etc.

## Production Checklist

- [ ] Set `mockEnabled: false` in `environment.prod.ts`
- [ ] Update `baseUrl` to production API URL
- [ ] Ensure HTTPS is enabled
- [ ] Add authentication/authorization
- [ ] Test all API endpoints
- [ ] Configure error monitoring
- [ ] Set up logging

## Support

For detailed information, see:
- **Full Documentation:** `docs/FFO_API_INTEGRATION.md`
- **Backend README:** `projects/digibo-core/README.md`
- **Type Definitions:** `src/app/shared/models/ffo.types.ts`

---

**Version:** 1.0.0
**Last Updated:** 2025-01-25