const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'jobscrafter_jwt_token';

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  health: () =>
    request<{ status: string; database: string; service: string }>('/health'),

  // Auth
  login: (email: string, password: string) =>
    request<{ token: string; user: Record<string, unknown> }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (payload: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    role: 'CANDIDATE' | 'EMPLOYER';
    companyName?: string;
  }) =>
    request<{ token: string; user: Record<string, unknown> }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  me: () => request<Record<string, unknown>>('/auth/me'),

  sendEmailOtp: (email: string, purpose: 'login' | 'signup') =>
    request<{ sent: boolean; message: string }>('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email, purpose }),
    }),

  verifyEmailOtp: (payload: {
    email: string;
    otp: string;
    purpose: 'login' | 'signup';
    name?: string;
    phone?: string;
    password?: string;
    role?: 'CANDIDATE' | 'EMPLOYER';
    companyName?: string;
  }) =>
    request<{ token: string; user: Record<string, unknown> }>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Jobs
  getJobs: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<Array<Record<string, unknown>>>(`/jobs${qs}`);
  },

  getJob: (id: string) => request<Record<string, unknown>>(`/jobs/${id}`),

  createJob: (payload: Record<string, unknown>) =>
    request<Record<string, unknown>>('/jobs', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateJob: (id: string, payload: Record<string, unknown>) =>
    request<Record<string, unknown>>(`/jobs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteJob: (id: string) =>
    request<{ deleted: boolean }>(`/jobs/${id}`, { method: 'DELETE' }),

  // Apply & Save
  applyJob: (id: string) =>
    request<Record<string, unknown>>(`/jobs/${id}/apply`, { method: 'POST' }),

  toggleSaveJob: (id: string) =>
    request<{ saved: boolean; jobId: string }>(`/jobs/${id}/save`, { method: 'POST' }),

  getSavedJobs: () => request<Array<Record<string, unknown>>>('/saved-jobs'),

  // Applications
  getApplications: () => request<Array<Record<string, unknown>>>('/applications'),

  updateApplicationStatus: (id: string, status: string) =>
    request<Record<string, unknown>>(`/applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Candidates
  getCandidates: () => request<Array<Record<string, unknown>>>('/candidates'),
  getCandidate: (id: string) => request<Record<string, unknown>>(`/candidates/${id}`),

  // Profile, Resume & Plans
  updateProfile: (payload: Record<string, unknown>) =>
    request<Record<string, unknown>>('/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  subscribePlan: (plan: string) =>
    request<{ subscribed: boolean; plan: string }>('/plans/subscribe', {
      method: 'POST',
      body: JSON.stringify({ plan }),
    }),

  // Dashboard Stats
  candidateStats: () =>
    request<{ applied: number; shortlisted: number; interview: number; saved: number }>(
      '/dashboard/candidate',
    ),

  employerStats: () =>
    request<{ totalJobs: number; applications: number; shortlisted: number; hired: number }>(
      '/dashboard/employer',
    ),

  // Interview Scheduling
  scheduleInterview: (
    applicationId: string,
    payload: { interviewDate: string; interviewMode: string; interviewNote: string },
  ) =>
    request<Record<string, unknown>>(`/applications/${applicationId}/interview`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // Messages & Notifications
  getMessages: () => request<Array<Record<string, unknown>>>('/messages'),
  sendMessage: (receiverId: string, content: string) =>
    request<Record<string, unknown>>('/messages', {
      method: 'POST',
      body: JSON.stringify({ receiverId, content }),
    }),
  getNotifications: () => request<Array<Record<string, unknown>>>('/notifications'),
  markNotificationsRead: () =>
    request<{ updated: boolean }>('/notifications/read-all', { method: 'PATCH' }),

  // Support Tickets
  createTicket: (payload: {
    subject: string;
    message: string;
    userEmail: string;
    category: string;
  }) =>
    request<Record<string, unknown>>('/tickets', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin Panel APIs
  adminStats: () => request<Record<string, number>>('/admin/stats'),
  adminUsers: () => request<Array<Record<string, unknown>>>('/admin/users'),
  adminUpdateUser: (id: string, payload: Record<string, unknown>) =>
    request<Record<string, unknown>>(`/admin/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  adminDeleteUser: (id: string) =>
    request<{ deleted: boolean }>(`/admin/users/${id}`, { method: 'DELETE' }),
  adminModerateJob: (id: string, payload: Record<string, unknown>) =>
    request<Record<string, unknown>>(`/admin/jobs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  adminTickets: () => request<Array<Record<string, unknown>>>('/admin/tickets'),
  adminUpdateTicket: (id: string, status: string) =>
    request<Record<string, unknown>>(`/admin/tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  adminGetSettings: () => request<Record<string, unknown>>('/admin/settings'),
  adminUpdateSettings: (payload: Record<string, unknown>) =>
    request<Record<string, unknown>>('/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  // ATS Resume Scoring & Auto-Shortlisting
  atsRankJob: (jobId: string) =>
    request<{ jobId: string; jobTitle: string; total: number; ranked: Array<Record<string, unknown>> }>(
      `/jobs/${jobId}/ats-rank`,
    ),
  autoShortlistJob: (jobId: string, minScore: number) =>
    request<{ minScore: number; shortlistedCount: number; shortlistedIds: string[] }>(
      `/jobs/${jobId}/auto-shortlist`,
      {
        method: 'POST',
        body: JSON.stringify({ minScore }),
      },
    ),
  myJobMatch: (jobId: string) =>
    request<{
      score: number;
      recommendation: string;
      matchedSkills: string[];
      missingSkills: string[];
    }>(`/jobs/${jobId}/my-match`),

  // Public Shareable Portfolio (No Auth Required)
  getPublicPortfolio: (username: string) =>
    request<Record<string, unknown>>(`/portfolio/${encodeURIComponent(username)}`),
};
