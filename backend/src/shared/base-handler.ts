import { APIGatewayProxyEventV2, APIGatewayProxyResultV2, Context } from 'aws-lambda';
import { createSuccessResponse, createErrorResponse } from './response-utils';

export interface HandlerOptions {
  parseBody?: boolean;
  requireAuth?: boolean; // Future implementation
}

export type HandlerFunction<TBody, TResponse> = (
  event: APIGatewayProxyEventV2,
  body: TBody,
  context: Context
) => Promise<TResponse>;

/**
 * Create a Lambda handler with standardized error handling and response formatting
 * @param handlerFn - The handler function to wrap
 * @param options - Handler options
 * @returns Lambda handler function
 */
export function createHandler<TBody = unknown, TResponse = unknown>(
  handlerFn: HandlerFunction<TBody, TResponse>,
  options: HandlerOptions = {}
) {
  return async (
    event: APIGatewayProxyEventV2,
    context: Context
  ): Promise<APIGatewayProxyResultV2> => {
    const { parseBody = false } = options;
    
    console.log('Request ID:', context.awsRequestId);
    console.log('Event:', JSON.stringify(event, null, 2));
    
    try {
      // Parse request body if needed
      let body: TBody = {} as TBody;
      if (parseBody && event.body) {
        try {
          body = JSON.parse(event.body) as TBody;
        } catch (err) {
          return createErrorResponse('Invalid JSON in request body', 400);
        }
      }
      
      // Execute handler function
      const result = await handlerFn(event, body, context);
      
      // Return successful response
      return createSuccessResponse(result);
    } catch (error) {
      // Log error for debugging
      console.error('Handler error:', error);
      
      // Return error response
      if (error instanceof Error) {
        // Handle known error types
        if (error.name === 'ValidationError') {
          return createErrorResponse(error.message, 400);
        }
        if (error.name === 'UnauthorizedError') {
          return createErrorResponse(error.message, 401);
        }
        if (error.name === 'NotFoundError') {
          return createErrorResponse(error.message, 404);
        }
      }
      
      // Default to 500 for unknown errors
      return createErrorResponse(error, 500);
    }
  };
}

