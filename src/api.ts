import type { UploadResult, ProgressStep, StreamDoneEvent } from './types';

// Requests are proxied through Vite → localhost:8011 (see vite.config.ts)
export const API_BASE_URL = '';

export interface ApiError {
  message: string;
  detail?: string;
  status?: number;
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      detail = body.detail || body.message || JSON.stringify(body);
    } catch {
      detail = await res.text().catch(() => detail);
    }
    throw { message: detail, status: res.status } as ApiError;
  }
  return res.json();
}

export async function uploadDocument(params: {
  userId: string;
  file: File;
  referenceFile?: File | null;
}): Promise<UploadResult> {
  const form = new FormData();
  form.append('user_id', params.userId);
  form.append('file', params.file);
  if (params.referenceFile) form.append('reference_file', params.referenceFile);

  const res = await fetch(`${API_BASE_URL}/documents/upload`, { method: 'POST', body: form });
  return handleResponse<UploadResult>(res);
}

export interface StreamCallbacks {
  onProgress: (step: ProgressStep) => void;
  onDone: (result: StreamDoneEvent) => void;
  onError: (message: string) => void;
}

export async function ragQueryStream(
  params: {
    userId: string;
    question: string;
    sessionId: string;
    referenceFile?: File | null;
  },
  callbacks: StreamCallbacks,
): Promise<void> {
  const form = new FormData();
  form.append('user_id', params.userId);
  form.append('question', params.question);
  form.append('session_id', params.sessionId);
  if (params.referenceFile) form.append('reference_file', params.referenceFile);

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/rag/query/stream`, { method: 'POST', body: form });
  } catch {
    callbacks.onError('Failed to connect to the server. Is the backend running?');
    return;
  }

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      detail = body.detail || body.message || JSON.stringify(body);
    } catch {
      detail = await res.text().catch(() => detail);
    }
    callbacks.onError(detail);
    return;
  }

  if (!res.body) {
    callbacks.onError('No response body from server.');
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // SSE events are separated by double newlines
      const parts = buffer.split('\n\n');
      buffer = parts.pop() ?? '';

      for (const part of parts) {
        const line = part.trim();
        if (!line.startsWith('data: ')) continue;
        try {
          const event = JSON.parse(line.slice(6));
          if (event.event === 'progress') {
            callbacks.onProgress({ step: event.step, label: event.label, detail: event.detail });
          } else if (event.event === 'done') {
            callbacks.onDone(event as StreamDoneEvent);
          } else if (event.event === 'error') {
            callbacks.onError(event.message ?? 'Unknown stream error');
          }
        } catch {
          // malformed JSON in SSE line — skip
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
