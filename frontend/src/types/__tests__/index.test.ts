import { describe, it, expect } from 'vitest';
import type { ApiResponse, ApiError } from '../index';

describe('Type Definitions', () => {
  it('should define ApiResponse type correctly', () => {
    const response: ApiResponse<{ message: string }> = {
      success: true,
      data: { message: 'test' },
    };

    expect(response.success).toBe(true);
    expect(response.data.message).toBe('test');
  });

  it('should define ApiError type correctly', () => {
    const error: ApiError = {
      message: 'Error occurred',
      code: 'ERROR_CODE',
      details: { field: 'value' },
    };

    expect(error.message).toBe('Error occurred');
    expect(error.code).toBe('ERROR_CODE');
    expect(error.details).toEqual({ field: 'value' });
  });

  it('should allow ApiError without optional fields', () => {
    const error: ApiError = {
      message: 'Simple error',
    };

    expect(error.message).toBe('Simple error');
    expect(error.code).toBeUndefined();
    expect(error.details).toBeUndefined();
  });
});

