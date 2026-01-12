import { APIGatewayProxyResultV2 } from 'aws-lambda';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Content-Type': 'application/json',
};

/**
 * Create a successful API Gateway response
 * @param data - Response data
 * @param statusCode - HTTP status code (default: 200)
 * @returns API Gateway response object
 */
export function createSuccessResponse<T>(
  data: T,
  statusCode: number = 200
): APIGatewayProxyResultV2 {
  return {
    statusCode,
    headers: CORS_HEADERS,
    body: JSON.stringify(data),
  };
}

/**
 * Create an error API Gateway response
 * @param error - Error object or message
 * @param statusCode - HTTP status code (default: 500)
 * @returns API Gateway response object
 */
export function createErrorResponse(
  error: unknown,
  statusCode: number = 500
): APIGatewayProxyResultV2 {
  const message = error instanceof Error ? error.message : 'Internal server error';
  
  return {
    statusCode,
    headers: CORS_HEADERS,
    body: JSON.stringify({
      error: message,
      timestamp: new Date().toISOString(),
    }),
  };
}

/**
 * Create a validation error response
 * @param message - Error message
 * @param fields - Field-specific error messages
 * @returns API Gateway response object
 */
export function createValidationErrorResponse(
  message: string,
  fields?: Record<string, string>
): APIGatewayProxyResultV2 {
  return {
    statusCode: 400,
    headers: CORS_HEADERS,
    body: JSON.stringify({
      error: message,
      fields,
      timestamp: new Date().toISOString(),
    }),
  };
}

