import type { AnalysisResult, AuthResponse } from '../types';

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json();
    if (typeof data?.detail === 'string') {
      return data.detail;
    }
    if (Array.isArray(data?.detail) && data.detail.length > 0) {
      return data.detail
        .map((err: { msg?: string }) => err.msg || 'Validation error')
        .join(', ');
    }
    if (typeof data?.message === 'string') {
      return data.message;
    }
  } catch {
    // Ignore non-JSON error responses
  }
  return `Request failed with status ${response.status}`;
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      `Unable to reach the FastAPI backend at ${API_BASE_URL}. Verify the server is running with CORS enabled.`,
      0
    );
  }

  if (!response.ok) {
    const message = await extractErrorMessage(response);
    throw new ApiError(message, response.status);
  }

  return (await response.json()) as T;
}

export async function signup(
  email: string,
  password: string
): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function login(
  email: string,
  password: string
): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function analyzeTexts(
  texts: string[],
  token: string
): Promise<AnalysisResult> {
  return apiFetch<AnalysisResult>('/api/analyze', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ texts }),
  });
}

export async function fetchHistory(token: string): Promise<AnalysisResult[]> {
  const data = await apiFetch<
    AnalysisResult[] | { items?: AnalysisResult[]; submissions?: AnalysisResult[] }
  >('/api/history', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (Array.isArray(data)) return data;
  if (Array.isArray(data.submissions)) return data.submissions;
  if (Array.isArray(data.items)) return data.items;
  return [];
}
