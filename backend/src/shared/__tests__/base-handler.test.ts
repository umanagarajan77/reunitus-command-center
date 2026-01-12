import { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2, Context } from 'aws-lambda';
import { createHandler } from '../base-handler';

// Mock response utilities
jest.mock('../response-utils', () => ({
  createSuccessResponse: jest.fn((data) => ({
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })),
  createErrorResponse: jest.fn((error, statusCode = 500) => ({
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ error: error instanceof Error ? error.message : 'Error' }),
  })),
}));

describe('Base Handler', () => {
  let mockEvent: APIGatewayProxyEventV2;
  let mockContext: Context;

  beforeEach(() => {
    mockEvent = {
      version: '2.0',
      routeKey: 'GET /test',
      rawPath: '/test',
      rawQueryString: '',
      headers: {},
      requestContext: {
        accountId: '123456789012',
        apiId: 'api-id',
        domainName: 'id.execute-api.us-east-1.amazonaws.com',
        domainPrefix: 'id',
        http: {
          method: 'GET',
          path: '/test',
          protocol: 'HTTP/1.1',
          sourceIp: '192.168.0.1',
          userAgent: 'agent',
        },
        requestId: 'request-id',
        routeKey: 'GET /test',
        stage: '$default',
        time: '12/Mar/2020:19:03:58 +0000',
        timeEpoch: 1583348638390,
      },
      isBase64Encoded: false,
    };

    mockContext = {
      callbackWaitsForEmptyEventLoop: false,
      functionName: 'test-function',
      functionVersion: '1',
      invokedFunctionArn: 'arn:aws:lambda:us-east-1:123456789012:function:test',
      memoryLimitInMB: '128',
      awsRequestId: 'request-id',
      logGroupName: '/aws/lambda/test',
      logStreamName: '2020/01/01/[$LATEST]test',
      getRemainingTimeInMillis: () => 30000,
      done: jest.fn(),
      fail: jest.fn(),
      succeed: jest.fn(),
    };

    // Clear console logs
    jest.spyOn(console, 'log').mockImplementation();
    jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('createHandler', () => {
    it('should execute handler and return success response', async () => {
      const handlerFn = jest.fn().mockResolvedValue({ message: 'Success' });
      const handler = createHandler(handlerFn);

      const result = await handler(mockEvent, mockContext) as APIGatewayProxyStructuredResultV2;

      expect(handlerFn).toHaveBeenCalledWith(mockEvent, {}, mockContext);
      expect(result.statusCode).toBe(200);
      expect(JSON.parse(result.body)).toEqual({ message: 'Success' });
    });

    it('should parse request body when parseBody option is true', async () => {
      const requestBody = { name: 'Test' };
      mockEvent.body = JSON.stringify(requestBody);

      const handlerFn = jest.fn().mockResolvedValue({ success: true });
      const handler = createHandler(handlerFn, { parseBody: true });

      await handler(mockEvent, mockContext);

      expect(handlerFn).toHaveBeenCalledWith(mockEvent, requestBody, mockContext);
    });

    it('should return error when body parsing fails', async () => {
      mockEvent.body = 'invalid json{';

      const handlerFn = jest.fn();
      const handler = createHandler(handlerFn, { parseBody: true });

      const result = await handler(mockEvent, mockContext) as APIGatewayProxyStructuredResultV2;

      expect(handlerFn).not.toHaveBeenCalled();
      expect(result.statusCode).toBe(400);
    });

    it('should catch and format handler errors', async () => {
      const handlerFn = jest.fn().mockRejectedValue(new Error('Handler error'));
      const handler = createHandler(handlerFn);

      const result = await handler(mockEvent, mockContext) as APIGatewayProxyStructuredResultV2;

      expect(result.statusCode).toBe(500);
      expect(JSON.parse(result.body).error).toBe('Handler error');
    });

    it('should handle ValidationError with 400 status', async () => {
      const validationError = new Error('Validation failed');
      validationError.name = 'ValidationError';
      
      const handlerFn = jest.fn().mockRejectedValue(validationError);
      const handler = createHandler(handlerFn);

      const result = await handler(mockEvent, mockContext) as APIGatewayProxyStructuredResultV2;

      expect(result.statusCode).toBe(400);
    });

    it('should handle UnauthorizedError with 401 status', async () => {
      const authError = new Error('Unauthorized');
      authError.name = 'UnauthorizedError';
      
      const handlerFn = jest.fn().mockRejectedValue(authError);
      const handler = createHandler(handlerFn);

      const result = await handler(mockEvent, mockContext) as APIGatewayProxyStructuredResultV2;

      expect(result.statusCode).toBe(401);
    });

    it('should handle NotFoundError with 404 status', async () => {
      const notFoundError = new Error('Not found');
      notFoundError.name = 'NotFoundError';
      
      const handlerFn = jest.fn().mockRejectedValue(notFoundError);
      const handler = createHandler(handlerFn);

      const result = await handler(mockEvent, mockContext) as APIGatewayProxyStructuredResultV2;

      expect(result.statusCode).toBe(404);
    });

    it('should log request ID and event', async () => {
      const handlerFn = jest.fn().mockResolvedValue({});
      const handler = createHandler(handlerFn);

      await handler(mockEvent, mockContext);

      expect(console.log).toHaveBeenCalledWith('Request ID:', mockContext.awsRequestId);
      expect(console.log).toHaveBeenCalledWith('Event:', expect.any(String));
    });

    it('should log errors', async () => {
      const error = new Error('Test error');
      const handlerFn = jest.fn().mockRejectedValue(error);
      const handler = createHandler(handlerFn);

      await handler(mockEvent, mockContext);

      expect(console.error).toHaveBeenCalledWith('Handler error:', error);
    });
  });
});

