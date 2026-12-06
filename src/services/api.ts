import { API_BASE_URL, API_TIMEOUT_MS } from '../config';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const readServerMessage = async (response: Response): Promise<string | null> => {
  try {
    const data: unknown = await response.json();
    if (data !== null && typeof data === 'object') {
      const record = data as Record<string, unknown>;
      const nested = record.error;
      if (nested !== null && typeof nested === 'object') {
        const nestedMessage = (nested as Record<string, unknown>).message;
        if (typeof nestedMessage === 'string' && nestedMessage.length > 0) {
          return nestedMessage;
        }
      }
      const candidate = record.message ?? record.error;
      if (typeof candidate === 'string' && candidate.length > 0) {
        return candidate;
      }
    }
  } catch {
    return null;
  }
  return null;
};

export function describeError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 404) {
      return 'The server could not find this endpoint (404). The route name may be different on the backend.';
    }
    if (error.status === 429) {
      return 'Too many attempts. Wait a minute and try again.';
    }
    if (error.status >= 500) {
      return `The server had a problem (${error.status}). ${error.message}`;
    }
    return error.message;
  }
  if (error instanceof Error && error.name === 'AbortError') {
    return 'The server took too long to respond. It may be waking up, so try again in a few seconds.';
  }
  if (error instanceof TypeError) {
    return 'Could not reach the server. Check your internet connection.';
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Something went wrong. Please try again.';
}

export async function apiPost<TResponse>(
  path: string,
  body: Record<string, unknown>,
): Promise<TResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      const serverMessage = await readServerMessage(response);
      throw new ApiError(serverMessage ?? `Request failed with status ${response.status}`, response.status);
    }
    const text = await response.text();
    return (text.length > 0 ? JSON.parse(text) : {}) as TResponse;
  } finally {
    clearTimeout(timeout);
  }
}
