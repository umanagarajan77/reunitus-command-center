import { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2, Context } from 'aws-lambda';
import { handler } from '../index';

describe('Health Check Lambda', () => {
  let mockEvent: APIGatewayProxyEventV2;
  let mockContext: Context;

  beforeEach(() => {
    mockEvent = {
      version: '2.0',
      routeKey: 'GET /health',
      rawPath: '/health',
      rawQueryString: '',
      headers: {},
      requestContext: {
        accountId: '123456789012',
        apiId: 'api-id',
        domainName: 'id.execute-api.us-east-1.amazonaws.com',
        domainPrefix: 'id',
        http: {
          method: 'GET',
          path: '/health',
          protocol: 'HTTP/1.1',
          sourceIp: '192.168.0.1',
          userAgent: 'agent',
        },
        requestId: 'request-id',
        routeKey: 'GET /health',
        stage: '$default',
        time: '12/Mar/2020:19:03:58 +0000',
        timeEpoch: 1583348638390,
      },
      isBase64Encoded: false,
    };

    mockContext = {
      callbackWaitsForEmptyEventLoop: false,
      functionName: 'health-function',
      functionVersion: '1',
      invokedFunctionArn: 'arn:aws:lambda:us-east-1:123456789012:function:health',
      memoryLimitInMB: '128',
      awsRequestId: 'request-id',
      logGroupName: '/aws/lambda/health',
      logStreamName: '2020/01/01/[$LATEST]health',
      getRemainingTimeInMillis: () => 30000,
      done: jest.fn(),
      fail: jest.fn(),
      succeed: jest.fn(),
    };

    // Mock console to reduce test output
    jest.spyOn(console, 'log').mockImplementation();
    jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    delete process.env.VERSION;
  });

  it('should return 200 status code', async () => {
    const result = await handler(mockEvent, mockContext) as APIGatewayProxyStructuredResultV2;

    expect(result.statusCode).toBe(200);
  });

  it('should return health status ok', async () => {
    const result = await handler(mockEvent, mockContext) as APIGatewayProxyStructuredResultV2;
    const body = JSON.parse(result.body);

    expect(body.status).toBe('ok');
  });

  it('should return service name', async () => {
    const result = await handler(mockEvent, mockContext) as APIGatewayProxyStructuredResultV2;
    const body = JSON.parse(result.body);

    expect(body.service).toBe('reunitus-command-center');
  });

  it('should return timestamp in ISO format', async () => {
    const result = await handler(mockEvent, mockContext) as APIGatewayProxyStructuredResultV2;
    const body = JSON.parse(result.body);

    expect(body.timestamp).toBeDefined();
    expect(new Date(body.timestamp).toISOString()).toBe(body.timestamp);
  });

  it('should return version from environment variable', async () => {
    process.env.VERSION = '2.0.0';

    const result = await handler(mockEvent, mockContext) as APIGatewayProxyStructuredResultV2;
    const body = JSON.parse(result.body);

    expect(body.version).toBe('2.0.0');
  });

  it('should return default version when VERSION not set', async () => {
    delete process.env.VERSION;

    const result = await handler(mockEvent, mockContext) as APIGatewayProxyStructuredResultV2;
    const body = JSON.parse(result.body);

    expect(body.version).toBe('1.0.0');
  });

  it('should return valid JSON in response body', async () => {
    const result = await handler(mockEvent, mockContext) as APIGatewayProxyStructuredResultV2;

    expect(() => JSON.parse(result.body)).not.toThrow();
  });

  it('should include CORS headers', async () => {
    const result = await handler(mockEvent, mockContext) as APIGatewayProxyStructuredResultV2;

    expect(result.headers).toBeDefined();
    expect(result.headers?.['Access-Control-Allow-Origin']).toBeDefined();
  });
});

