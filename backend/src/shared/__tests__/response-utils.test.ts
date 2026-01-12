import {
  createSuccessResponse,
  createErrorResponse,
  createValidationErrorResponse,
} from '../response-utils';
import { APIGatewayProxyStructuredResultV2 } from 'aws-lambda';

describe('Response Utilities', () => {
  describe('createSuccessResponse', () => {
    it('should create a success response with default status code 200', () => {
      const data = { message: 'Success' };
      const result = createSuccessResponse(data) as APIGatewayProxyStructuredResultV2;

      expect(result.statusCode).toBe(200);
      expect(result.headers).toBeDefined();
      expect(result.headers?.['Content-Type']).toBe('application/json');
      expect(result.headers?.['Access-Control-Allow-Origin']).toBe('*');
      expect(JSON.parse(result.body)).toEqual(data);
    });

    it('should create a success response with custom status code', () => {
      const data = { id: '123' };
      const result = createSuccessResponse(data, 201) as APIGatewayProxyStructuredResultV2;

      expect(result.statusCode).toBe(201);
      expect(JSON.parse(result.body)).toEqual(data);
    });

    it('should include CORS headers', () => {
      const result = createSuccessResponse({ test: true}) as APIGatewayProxyStructuredResultV2;

      expect(result.headers?.['Access-Control-Allow-Origin']).toBe('*');
      expect(result.headers?.['Access-Control-Allow-Methods']).toBeDefined();
      expect(result.headers?.['Access-Control-Allow-Headers']).toBeDefined();
    });
  });

  describe('createErrorResponse', () => {
    it('should create error response from Error object', () => {
      const error = new Error('Test error');
      const result = createErrorResponse(error) as APIGatewayProxyStructuredResultV2;

      expect(result.statusCode).toBe(500);
      expect(result.headers).toBeDefined();
      
      const body = JSON.parse(result.body);
      expect(body.error).toBe('Test error');
      expect(body.timestamp).toBeDefined();
    });

    it('should create error response with custom status code', () => {
      const error = new Error('Not found');
      const result = createErrorResponse(error, 404) as APIGatewayProxyStructuredResultV2;

      expect(result.statusCode).toBe(404);
      
      const body = JSON.parse(result.body);
      expect(body.error).toBe('Not found');
    });

    it('should handle non-Error objects', () => {
      const result = createErrorResponse('String error') as APIGatewayProxyStructuredResultV2;

      expect(result.statusCode).toBe(500);
      
      const body = JSON.parse(result.body);
      expect(body.error).toBe('Internal server error');
    });

    it('should include CORS headers in error response', () => {
      const result = createErrorResponse(new Error('Test')) as APIGatewayProxyStructuredResultV2;

      expect(result.headers?.['Access-Control-Allow-Origin']).toBe('*');
    });
  });

  describe('createValidationErrorResponse', () => {
    it('should create validation error with message only', () => {
      const message = 'Validation failed';
      const result = createValidationErrorResponse(message) as APIGatewayProxyStructuredResultV2;

      expect(result.statusCode).toBe(400);
      
      const body = JSON.parse(result.body);
      expect(body.error).toBe(message);
      expect(body.timestamp).toBeDefined();
    });

    it('should create validation error with field-specific errors', () => {
      const message = 'Validation failed';
      const fields = { email: 'Invalid email format', age: 'Must be positive' };
      const result = createValidationErrorResponse(message, fields) as APIGatewayProxyStructuredResultV2;

      expect(result.statusCode).toBe(400);
      
      const body = JSON.parse(result.body);
      expect(body.error).toBe(message);
      expect(body.fields).toEqual(fields);
      expect(body.timestamp).toBeDefined();
    });

    it('should include CORS headers', () => {
      const result = createValidationErrorResponse('Invalid') as APIGatewayProxyStructuredResultV2;

      expect(result.headers?.['Access-Control-Allow-Origin']).toBe('*');
    });
  });
});

