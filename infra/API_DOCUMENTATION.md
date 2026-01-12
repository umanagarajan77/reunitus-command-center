# Reunitus Command Center - API Documentation

## Overview

This document provides comprehensive documentation for the Reunitus Command Center API. The API is built using AWS Lambda functions with API Gateway HTTP API for routing.

**Base URL:** `https://{api-id}.execute-api.{region}.amazonaws.com/`

## Authentication

> **Note:** Authentication is planned for future implementation. Currently, the API endpoints are accessible without authentication.

## API Endpoints

### Health Check

Check the health and status of the API service.

**Endpoint:** `GET /health`

**Description:** Returns the current status of the API service, including version information and timestamp.

**Request:**
```http
GET /health HTTP/1.1
Host: {api-id}.execute-api.{region}.amazonaws.com
```

**Response:**

Status Code: `200 OK`

```json
{
  "status": "ok",
  "timestamp": "2026-01-11T17:00:00.000Z",
  "service": "reunitus-command-center",
  "version": "1.0.0"
}
```

**Response Fields:**
- `status` (string): Health status of the service. Always "ok" if the service is running.
- `timestamp` (string): ISO 8601 timestamp of the health check.
- `service` (string): Name of the service.
- `version` (string): Current version of the API.

**Error Responses:**

If the service is unavailable, you'll receive a 5xx error:

```json
{
  "error": "Internal server error",
  "timestamp": "2026-01-11T17:00:00.000Z"
}
```

---

## CORS Configuration

All API endpoints support Cross-Origin Resource Sharing (CORS) with the following configuration:

**Headers:**
- `Access-Control-Allow-Origin`: `*` (configurable per environment)
- `Access-Control-Allow-Methods`: `GET, POST, PUT, DELETE, OPTIONS`
- `Access-Control-Allow-Headers`: `Content-Type, Authorization`

---

## Error Handling

The API uses standard HTTP status codes to indicate the success or failure of requests.

### HTTP Status Codes

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Request succeeded |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid request parameters or body |
| 401 | Unauthorized | Authentication required or failed |
| 404 | Not Found | Resource not found |
| 500 | Internal Server Error | Server error occurred |

### Error Response Format

All errors follow a consistent format:

```json
{
  "error": "Error message describing what went wrong",
  "timestamp": "2026-01-11T17:00:00.000Z"
}
```

**Validation Errors** (400 Bad Request):

```json
{
  "error": "Validation failed",
  "fields": {
    "fieldName": "Specific error message for this field"
  },
  "timestamp": "2026-01-11T17:00:00.000Z"
}
```

---

## Rate Limiting

> **Note:** Rate limiting is not currently implemented but is planned for future releases.

---

## Versioning

The API version is included in the health check response. Breaking changes will be communicated through:
1. Version number updates
2. Release notes
3. Deprecation notices

Current version: `1.0.0`

---

## Data Formats

### Date/Time Format

All dates and times are in ISO 8601 format (UTC):
```
YYYY-MM-DDTHH:mm:ss.sssZ
```

Example: `2026-01-11T17:00:00.000Z`

### Content Type

All requests and responses use `application/json` content type.

---

## Environment-Specific Endpoints

### Development
```
Base URL: http://localhost:3001
CORS Origin: http://localhost:5173
```

### Staging
```
Base URL: https://{staging-api-id}.execute-api.us-east-1.amazonaws.com/
CORS Origin: https://staging.reunitus.com
```

### Production
```
Base URL: https://{prod-api-id}.execute-api.us-east-1.amazonaws.com/
CORS Origin: https://app.reunitus.com
```

---

## SDK / Client Libraries

### JavaScript/TypeScript

The frontend application includes a pre-configured Axios client:

```typescript
import apiClient from '@/services/api';

// Example: Health check
const response = await apiClient.get('/health');
console.log(response.data);
```

### Configuration

```typescript
// frontend/src/services/api.ts
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});
```

---

## Testing

### Using cURL

```bash
# Health check
curl -X GET https://{api-id}.execute-api.{region}.amazonaws.com/health

# With verbose output
curl -v -X GET https://{api-id}.execute-api.{region}.amazonaws.com/health
```

### Using httpie

```bash
# Health check
http GET https://{api-id}.execute-api.{region}.amazonaws.com/health
```

---

## Deployment Information

The API is deployed using AWS SAM (Serverless Application Model) and consists of:

- **Runtime:** Node.js 20.x
- **Architecture:** ARM64
- **Memory:** 256 MB
- **Timeout:** 30 seconds
- **Deployment:** Automated via `scripts/deploy.sh`

---

## Future Endpoints (Planned)

The following endpoints are planned for future releases:

### Activities

- `GET /activities` - List all activities
- `GET /activities/:id` - Get specific activity details
- `POST /activities` - Create new activity
- `PUT /activities/:id` - Update activity
- `DELETE /activities/:id` - Delete activity

### Queues

- `GET /queues` - List available queues
- `GET /queues/:type` - Get activities in specific queue

### Metrics

- `GET /metrics/dashboard` - Get dashboard metrics
- `GET /metrics/activities` - Get activity-specific metrics

---

## Support

For issues, questions, or feature requests:

- **Repository:** [GitHub Repository]
- **Issues:** [GitHub Issues]
- **Contact:** Preston (Product Owner)

---

## Changelog

### Version 1.0.0 (2026-01-11)

**Initial Release**
- Health check endpoint
- CORS configuration
- Error handling framework
- Base infrastructure setup

---

*Last Updated: 2026-01-11*
*API Version: 1.0.0*

