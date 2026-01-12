import { describe, it, expect } from 'vitest';
import type { HealthResponse } from '../health';

describe('Health Service', () => {
  it('should define HealthResponse interface correctly', () => {
    const mockHealthData: HealthResponse = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'reunitus-command-center',
      version: '1.0.0',
    };

    expect(mockHealthData.status).toBe('ok');
    expect(mockHealthData.service).toBe('reunitus-command-center');
    expect(mockHealthData.version).toBe('1.0.0');
    expect(mockHealthData.timestamp).toBeDefined();
  });

  it('should allow valid status values', () => {
    const okStatus: HealthResponse['status'] = 'ok';
    expect(okStatus).toBe('ok');
  });
});

