# FFO API Authentication Issue & Solution

## Problem Identified

The FFO API at `http://localhost:3001/api/ffo/documents` is returning **HTTP 302 redirect** to an authentication server:

```
HTTP/1.1 302 Found
Location: http://www.cfauth.com/?cfru=aHR0cDovL2xvY2FsaG9zdDozMDAxL2FwaS9mZm8vZG9jdW1lbnRz
```

This means:
- The API requires authentication before it can return data
- Requests are being redirected to `cfauth.com` (CloudFlare Auth or similar)
- The Angular app cannot access the API without proper authentication

## Current Status

✅ **FFO Module Table** - Fully updated to work with API data
✅ **Mock Data** - Enabled as temporary solution
⚠️ **Real API** - Requires authentication setup

## Immediate Solution: Use Mock Data

I've enabled mock mode in the environment configuration:

**File:** `src/environments/environment.ts`
```typescript
export const environment = {
  production: false,
  api: {
    baseUrl: 'http://localhost:3001/api',
    mockEnabled: true,  // ← ENABLED for development
    timeout: 10000
  }
};
```

With mock mode enabled:
- ✅ Table displays 3 sample FFO documents
- ✅ All columns show correctly formatted data
- ✅ Filters and pagination work
- ✅ No authentication required

## Permanent Solutions

### Option 1: Run API Without Authentication (Development Only)

If the digibo-core API can be configured to skip authentication in development:

1. **Check digibo-core configuration:**
   ```bash
   cd projects/digibo-core
   cat src/index.js | grep -i auth
   ```

2. **Look for middleware that might be adding auth:**
   - Authentication middleware
   - Proxy configuration
   - Environment-based auth toggle

3. **Disable auth for localhost:**
   ```javascript
   // In digibo-core/src/index.js or middleware
   if (process.env.NODE_ENV === 'development') {
     // Skip authentication for local development
   }
   ```

### Option 2: Add Authentication to DigiBO

Add authentication headers to API requests:

**1. Create an auth interceptor:**

```typescript
// src/app/shared/interceptors/auth.interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Add authentication token
  const token = localStorage.getItem('auth_token');

  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(req);
};
```

**2. Register interceptor in app.config.ts:**

```typescript
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './shared/interceptors/auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(
      withInterceptors([authInterceptor])
    )
  ]
};
```

**3. Implement login flow:**
- Create login component
- Call authentication endpoint
- Store token in localStorage
- Redirect to FFO page

### Option 3: Use Proxy Configuration

Configure Angular to proxy API requests through the dev server:

**1. Create `proxy.conf.json`:**

```json
{
  "/api": {
    "target": "http://localhost:3001",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "debug"
  }
}
```

**2. Update `angular.json`:**

```json
"serve": {
  "options": {
    "proxyConfig": "proxy.conf.json"
  }
}
```

**3. Update environment.ts:**

```typescript
export const environment = {
  api: {
    baseUrl: '/api',  // Use relative URL, proxy will handle it
    mockEnabled: false
  }
};
```

**4. Restart dev server:**
```bash
npm start
```

### Option 4: Run digibo-core in Mock Mode

Instead of trying to bypass auth, run the backend API in mock mode:

```bash
cd projects/digibo-core
npm run dev:mock  # This should return mock data without auth
```

Then in DigiBO:
```typescript
// environment.ts
export const environment = {
  api: {
    baseUrl: 'http://localhost:3001/api',
    mockEnabled: false  // Backend handles mock data
  }
};
```

## Testing Current Implementation

With mock mode enabled, you can test the full functionality:

### 1. Start DigiBO
```bash
npm start
```

### 2. Navigate to FFO Module
- Open `http://localhost:4200`
- Go to Documents → Free Form Orders

### 3. Verify Display

You should see a table with 3 FFO documents:

| Document Number | Type | Date | Status | Description | Created By |
|----------------|------|------|--------|-------------|------------|
| FFO-2024-001 | Currency Exchange | Jan 15, 2024 | 🟡 Pending | Currency Exchange Request - EUR to USD | john.doe |
| FFO-2024-002 | Currency Exchange | Jan 16, 2024 | 🟡 Pending | Currency Purchase - USD Request | jane.smith |
| FFO-2024-003 | General Inquiry | Jan 17, 2024 | 🔵 In Progress | International Payment Inquiry | bob.wilson |

### 4. Test Features
- ✅ Sorting by clicking column headers
- ✅ Filtering by document number
- ✅ Date range filtering
- ✅ Pagination (if you add more mock data)
- ✅ All columns display correctly

## Mock Data Location

The mock data is defined in:
- `src/app/shared/services/free-form-orders-api.service.ts` (lines 347-414)

You can add more mock documents for testing:

```typescript
private getMockFFODocuments(): Observable<FFODocument[]> {
  const mockFFOData: FFODocument[] = [
    {
      ID: 4,
      CLASS_ID: 1001,
      STATUS_ID: 4,  // Completed
      ORDER_DATE: '2024-01-20T14:00:00Z',
      DOCUMENT_NUMBER: 'FFO-2024-004',
      CREATOR_CHANNEL_ID: 1,
      LOGIN: 'alice.brown',
      FF_SUBJECT: 'Loan Application Request',
      WOC_ID: 5004,
      GLB_CUST_ID: 1004,
      SECTOR: 100,
      SEGMENT: 'RETAIL',
      ISDOCUMENTATTACHED: 1,
      CATEGORY_ID: 203,
      SUBCATEGORY_ID: 304,
      CATEGORY_NAME: 'Loan Services',
      SUBCATEGORY_NAME: 'Personal Loan',
      ASSIGNEE: 7003,
      DOCUMENT_ATTACHED: 1
    }
    // ... add more documents
  ];

  return of(mockFFOData).pipe(delay(500));
}
```

## Switching Back to Real API

When authentication is configured, switch back to real API:

```typescript
// src/environments/environment.ts
export const environment = {
  api: {
    baseUrl: 'http://localhost:3001/api',
    mockEnabled: false,  // ← Change to false
    timeout: 10000
  }
};
```

## Checking Authentication Status

To see what's happening with the API:

**1. Open Browser DevTools**
- Press F12
- Go to Network tab

**2. Load FFO Page**
- Navigate to Free Form Orders
- Look for request to `/api/ffo/documents`

**3. Check Response**
- Click on the request
- Look at Response tab
- If you see HTML with "redirect" → authentication required
- If you see JSON with documents → API working

**4. Check Console**
- Look for error messages
- CORS errors indicate proxy needed
- 401/403 errors indicate auth needed
- 302 redirect indicates auth gateway

## Summary

### What Works Now ✅
- FFO table displays data correctly
- All columns match API structure
- Formatters working (dates, badges, types)
- Mock data provides realistic testing environment

### What's Needed for Production 🔧
- Authentication implementation (one of the 4 options above)
- Configure digibo-core to work with DigiBO
- Set up proper CORS headers
- Implement token management

### Recommended Next Steps

1. **Short Term:** Use mock data for UI development and testing
2. **Medium Term:** Implement Option 3 (Proxy) for seamless development
3. **Long Term:** Implement proper authentication (Option 2) for production

---

**Last Updated:** 2025-01-26
**Status:** Mock mode enabled, table fully functional
**Blocking Issue:** API authentication redirect