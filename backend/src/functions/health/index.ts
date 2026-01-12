import { createHandler } from '~/shared/base-handler';

interface HealthResponse {
  status: 'ok' | 'error';
  timestamp: string;
  service: string;
  version: string;
}

export const handler = createHandler<never, HealthResponse>(async () => {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'reunitus-command-center',
    version: process.env.VERSION || '1.0.0',
  };
});

