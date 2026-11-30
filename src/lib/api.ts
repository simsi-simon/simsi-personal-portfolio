import type {
  AuthStatusResponse,
  ContactMessageItem,
  PortfolioBootstrap,
  PortfolioContent,
  ProjectItem,
  ResumeStatus,
} from '../types/portfolio';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  let data: unknown = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Unexpected response from server (${res.status})`);
    }
  }
  if (!res.ok) {
    const errMsg =
      typeof data === 'object' && data !== null && 'error' in data
        ? String((data as { error?: unknown }).error)
        : `Request failed with status ${res.status}`;
    throw new Error(errMsg);
  }
  return data as T;
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function fetchPortfolioBootstrap(): Promise<PortfolioBootstrap> {
  const res = await fetch(apiUrl('/api/portfolio'));
  return parseJson<PortfolioBootstrap>(res);
}

export async function fetchProjects(category?: string): Promise<ProjectItem[]> {
  const qs = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
  const res = await fetch(apiUrl(`/api/projects${qs}`));
  const data = await parseJson<{ projects: ProjectItem[] }>(res);
  return data.projects;
}

export async function submitContactMessage(payload: {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ message: string; id: string }> {
  const res = await fetch(apiUrl('/api/contact'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson<{ message: string; id: string }>(res);
}

export async function fetchResumeStatus(): Promise<ResumeStatus> {
  const res = await fetch(apiUrl('/api/resume/status'));
  return parseJson<ResumeStatus>(res);
}

export function getResumeDownloadUrl(): string {
  return apiUrl('/api/resume/download');
}

// --- Admin Auth & Protected Endpoints ---
export async function fetchAdminAuthStatus(token: string | null): Promise<AuthStatusResponse> {
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(apiUrl('/api/admin/auth-status'), { headers });
  return parseJson<AuthStatusResponse>(res);
}

export async function claimAdminPassword(
  password: string
): Promise<{ token: string; expiresAt: number }> {
  const res = await fetch(apiUrl('/api/admin/claim'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return parseJson<{ token: string; expiresAt: number }>(res);
}

export async function loginAdmin(
  password: string
): Promise<{ token: string; expiresAt: number }> {
  const res = await fetch(apiUrl('/api/admin/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return parseJson<{ token: string; expiresAt: number }>(res);
}

export async function createProject(
  token: string,
  payload: Omit<ProjectItem, 'id' | 'createdAt' | 'updatedAt'>
): Promise<ProjectItem> {
  const res = await fetch(apiUrl('/api/projects'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ project: ProjectItem }>(res);
  return data.project;
}

export async function updateProject(
  token: string,
  id: string,
  payload: Omit<ProjectItem, 'id' | 'createdAt' | 'updatedAt'>
): Promise<ProjectItem> {
  const res = await fetch(apiUrl(`/api/projects/${encodeURIComponent(id)}`), {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ project: ProjectItem }>(res);
  return data.project;
}

export async function deleteProject(token: string, id: string): Promise<void> {
  const res = await fetch(apiUrl(`/api/projects/${encodeURIComponent(id)}`), {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await parseJson<{ success: boolean }>(res);
}

export async function fetchContactMessages(token: string): Promise<ContactMessageItem[]> {
  const res = await fetch(apiUrl('/api/contact'), {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await parseJson<{ messages: ContactMessageItem[] }>(res);
  return data.messages;
}

export async function toggleMessageStatus(
  token: string,
  id: string,
  status: 'read' | 'unread'
): Promise<ContactMessageItem> {
  const res = await fetch(apiUrl(`/api/contact/${encodeURIComponent(id)}/read`), {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  const data = await parseJson<{ message: ContactMessageItem }>(res);
  return data.message;
}

export async function deleteContactMessage(token: string, id: string): Promise<void> {
  const res = await fetch(apiUrl(`/api/contact/${encodeURIComponent(id)}`), {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await parseJson<{ success: boolean }>(res);
}

export async function updatePortfolioContent(
  token: string,
  content: PortfolioContent
): Promise<PortfolioContent> {
  const res = await fetch(apiUrl('/api/portfolio'), {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(content),
  });
  const data = await parseJson<{ content: PortfolioContent }>(res);
  return data.content;
}

export async function uploadResumePdf(token: string, file: File): Promise<ResumeStatus> {
  const formData = new FormData();
  formData.append('resume', file);
  const res = await fetch(apiUrl('/api/resume/upload'), {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return parseJson<ResumeStatus>(res);
}

export async function deleteResumePdf(token: string): Promise<void> {
  const res = await fetch(apiUrl('/api/resume'), {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await parseJson<{ available: boolean }>(res);
}
