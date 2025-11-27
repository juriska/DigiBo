# FFO API Integration Testing Guide

## Overview

The Free Form Orders module in DigiBO is now configured to use the real FFO API from digibo-core. This document explains how to test the integration.

## Current Configuration

### API Endpoint
```
http://localhost:3001/api/ffo/documents
```

### Environment Settings
Location: `src/environments/environment.ts`

```typescript
export const environment = {
  production: false,
  api: {
    baseUrl: 'http://localhost:3001/api',
    mockEnabled: false,  // false = use real API
    timeout: 10000
  }
};
```

## Prerequisites

### 1. Start digibo-core API

Navigate to the digibo-core project and start the API server:

```bash
cd projects/digibo-core

# Option 1: Run with mock data (no database needed)
npm run dev:mock

# Option 2: Run with Oracle database
npm run docker:oracle      # Start Oracle container
npm run dev:local-db       # Start API with database
```

The API should be available at `http://localhost:3001`

### 2. Verify API is Running

Test the API endpoint:

```bash
curl http://localhost:3001/api/ffo/documents
```

You should see JSON response with FFO documents.

### 3. Start DigiBO Frontend

```bash
cd /Users/juriska1/projects/DigiBo
npm start
```

Navigate to `http://localhost:4200`

## Testing the Integration

### Step 1: Access Free Form Orders

1. Open DigiBO in your browser: `http://localhost:4200`
2. Navigate to: **Documents** → **Free Form Orders**
3. The table should load data from the API

### Step 2: Verify Data Display

Check that the table displays:
- **Document Number** (e.g., FFO-2024-001)
- **Type** (Category name from API)
- **Date** (Order date)
- **Status** (New, In Progress, Completed, Rejected)
- **Description** (FF_SUBJECT from API)
- **Created By** (LOGIN from API)

### Step 3: Test Filters

Try filtering the data:
- Filter by **Document Number**
- Filter by **Date Range**
- Check pagination

### Step 4: Check Browser Console

Open Developer Tools (F12) → Console tab

Look for:
- **Success:** API calls to `http://localhost:3001/api/ffo/documents`
- **Success:** HTTP 200 responses
- **No errors:** No CORS or network errors

## Expected Data Format

### API Response Example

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
    "FF_SUBJECT": "Currency Exchange Request - EUR to USD",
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

### Converted Format (In UI)

The API data is automatically converted to the UI format:

```typescript
{
  id: "1",
  documentNumber: "FFO-2024-001",
  documentType: "Currency Exchange",
  date: "2024-01-15T08:00:00Z",
  status: "pending",
  description: "Currency Exchange Request - EUR to USD",
  createdBy: "john.doe",
  createdDate: "2024-01-15T08:00:00Z",
  lastModified: "2024-01-15T08:00:00Z"
}
```

## Status Mapping

The service automatically maps FFO status IDs to UI status values:

| Status ID | Status Name | UI Status | Badge Color |
|-----------|-------------|-----------|-------------|
| 1 | New | pending | Blue (info) |
| 3 | In Progress | processing | Orange (warning) |
| 4 | Completed | approved | Green (success) |
| 5 | Rejected | rejected | Red (danger) |

## Troubleshooting

### Issue: Table is Empty

**Possible Causes:**
1. digibo-core API is not running
2. API returns no data
3. Network/CORS error

**Solutions:**
1. Check if API is running: `curl http://localhost:3001/api/ffo/documents`
2. Check browser console for errors
3. Verify API URL in environment.ts

### Issue: CORS Error

**Error Message:**
```
Access to XMLHttpRequest at 'http://localhost:3001/api/ffo/documents'
from origin 'http://localhost:4200' has been blocked by CORS policy
```

**Solution:**
Configure CORS in digibo-core:

```javascript
// digibo-core/src/index.js
app.use(cors({
  origin: ['http://localhost:4200', 'http://localhost:5173']
}));
```

### Issue: 404 Not Found

**Possible Causes:**
1. Wrong API URL
2. API endpoint doesn't exist
3. Wrong port number

**Solutions:**
1. Verify baseUrl in `environment.ts`
2. Check digibo-core is running on port 3001
3. Test API directly with curl

### Issue: Authentication Required

If the API requires authentication:

1. Check if API is behind authentication gateway
2. Add authentication headers in service
3. Use proxy configuration in development

**Proxy Configuration:**
Create `proxy.conf.json`:

```json
{
  "/api": {
    "target": "http://localhost:3001",
    "secure": false,
    "changeOrigin": true
  }
}
```

Update `angular.json`:
```json
"serve": {
  "options": {
    "proxyConfig": "proxy.conf.json"
  }
}
```

Then use `/api/ffo/documents` instead of `http://localhost:3001/api/ffo/documents`

## Switching Between Mock and Real API

### Use Mock Data

Edit `src/environments/environment.ts`:
```typescript
mockEnabled: true  // Use mock data
```

### Use Real API

Edit `src/environments/environment.ts`:
```typescript
mockEnabled: false  // Use real API from digibo-core
```

## API Integration Status

| Feature | Status | Notes |
|---------|--------|-------|
| Get Documents | ✅ Integrated | `GET /api/ffo/documents` |
| Get Document by ID | ✅ Integrated | `GET /api/ffo/documents/:id` |
| Get Categories | ✅ Integrated | `GET /api/ffo/categories` |
| Categorize Document | ✅ Integrated | `POST /api/ffo/documents/:id/categorize` |
| Update Status | ✅ Integrated | `POST /api/ffo/documents/:id/processing` |
| Filters | ✅ Client-side | Applied after data fetch |
| Pagination | ✅ Client-side | Applied after data fetch |

## Performance Considerations

- **Data Volume:** All documents are loaded at once
- **Filtering:** Client-side filtering
- **Pagination:** Client-side pagination

For large datasets, consider:
1. Server-side filtering
2. Server-side pagination
3. Lazy loading

## Next Steps

1. **Test with Real Data:** Start digibo-core with database
2. **Add Authentication:** Implement JWT/OAuth if needed
3. **Error Handling:** Add user-friendly error messages
4. **Loading States:** Show loading spinners
5. **Refresh Button:** Add manual refresh capability

## Support

For issues:
- Check digibo-core logs
- Review browser console
- Verify API responses with curl
- Check network tab in DevTools

---

**Last Updated:** 2025-01-26
**Version:** 1.0.0