import type { CaseStudy } from '@/types/caseStudy';
import type { CardProps } from '@/types/card';
import type { Testimonial } from '@/types/testimonial';
import type { AdminMessage } from '@/data/admin';
import { toEnglishDigits } from '@/lib/i18n/numerals';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api';
const TOKEN_KEY = 'admin_token';
const ADMIN_COOKIE_AGE = 60 * 60 * 24 * 7;

function writeAdminCookie(token: string | null) {
  if (typeof document === 'undefined') return;
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  const age = token ? ADMIN_COOKIE_AGE : 0;
  document.cookie = `admin_token=${token ? encodeURIComponent(token) : ''}; Path=/; Max-Age=${age}; SameSite=Lax${secure}`;
}

type ServerFields = { _id: string; order?: number; createdAt?: string; updatedAt?: string };
export type CaseStudyDoc = CaseStudy & ServerFields;
export type MediaDoc = Omit<CardProps, 'id'> & ServerFields & { slug: string };
type MessageDoc = Omit<AdminMessage, 'id' | 'date'> & { _id: string; createdAt: string };

export function mapCaseStudy(doc: CaseStudyDoc): CaseStudy {
  const { _id, order, createdAt, updatedAt, ...rest } = doc;
  void [_id, order, createdAt, updatedAt];
  return rest;
}

export function mapMedia(doc: MediaDoc): CardProps {
  const { _id, order, createdAt, updatedAt, slug, ...rest } = doc;
  void [_id, order, createdAt, updatedAt];
  const href =
    rest.href ??
    (rest.type === 'podcast'
      ? `/podcasts/${slug}`
      : rest.type === 'article'
        ? `/articles/${slug}`
        : undefined);
  return { id: slug, ...rest, href };
}

function mapMessage(doc: MessageDoc): AdminMessage {
  const { _id, createdAt, ...rest } = doc;
  return { id: _id, date: createdAt.slice(0, 10), ...rest };
}

const PUBLIC_REVALIDATE_SECONDS = 300;
/** Tags every public content fetch so an admin save can refresh the site immediately. */
export const CONTENT_TAG = 'content';
const publicCache: RequestInit = {
  next: { revalidate: PUBLIC_REVALIDATE_SECONDS, tags: [CONTENT_TAG] },
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  // the browser sets the multipart boundary itself for FormData bodies
  const json: Record<string, string> =
    options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' };
  const res = await fetch(`${API_URL}${path}`, {
    cache: options.next ? undefined : 'no-store',
    ...options,
    headers: { ...json, ...options.headers },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(body?.error ?? `Request failed with status ${res.status}`, res.status);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token);
  writeAdminCookie(token);
}

export function clearToken() {
  window.localStorage.removeItem(TOKEN_KEY);
  writeAdminCookie(null);
}

export async function login(email: string, password: string) {
  return request<{ token: string; email: string }>('/auth/login', {
    method: 'POST',
    // An email typed on a Persian keyboard may hold Persian digits; the backend only knows English ones
    body: JSON.stringify({ email: toEnglishDigits(email), password }),
  });
}

export async function getCaseStudies(): Promise<CaseStudy[]> {
  const docs = await request<CaseStudyDoc[]>('/case-studies', publicCache);
  return docs.map(mapCaseStudy);
}

export type CaseContent = Pick<
  CaseStudy,
  'htmlFile' | 'htmlFileFa' | 'caseImages' | 'caseImageTitles'
>;

export async function unlockCaseStudy(slug: string, password: string) {
  return request<{ token?: string; content: CaseContent }>(
    `/case-studies/${encodeURIComponent(slug)}/unlock`,
    { method: 'POST', body: JSON.stringify({ password }) },
  );
}

export async function getCaseStudyContent(slug: string, token: string) {
  const { content } = await request<{ content: CaseContent }>(
    `/case-studies/${encodeURIComponent(slug)}/content`,
    { headers: authHeaders(token) },
  );
  return content;
}

export async function getCaseStudyBySlug(slug: string): Promise<CaseStudy | null> {
  try {
    const doc = await request<CaseStudyDoc>(`/case-studies/${slug}`, publicCache);
    return mapCaseStudy(doc);
  } catch {
    return null;
  }
}

export async function getMedia(type?: 'podcast' | 'article'): Promise<CardProps[]> {
  const query = type ? `?type=${type}` : '';
  const docs = await request<MediaDoc[]>(`/media${query}`, publicCache);
  return docs.map(mapMedia);
}

export async function getMediaBySlug(slug: string): Promise<CardProps | null> {
  try {
    const doc = await request<MediaDoc>(`/media/${slug}`, publicCache);
    return mapMedia(doc);
  } catch {
    return null;
  }
}

export async function getTestimonials(): Promise<Testimonial[]> {
  return request<Testimonial[]>('/testimonials', publicCache);
}

export async function getPublicSettings() {
  return request<{ resumes: { en: string; fa: string } }>('/settings', publicCache);
}

export async function submitContactMessage(values: {
  name: string;
  email: string;
  message: string;
}): Promise<void> {
  await request('/messages', {
    method: 'POST',
    body: JSON.stringify({ ...values, email: toEnglishDigits(values.email) }),
  });
}

export async function getAdminMessages(token: string): Promise<AdminMessage[]> {
  const docs = await request<MessageDoc[]>('/messages', { headers: authHeaders(token) });
  return docs.map(mapMessage);
}

export async function updateAdminMessage(
  id: string,
  change: Partial<Pick<AdminMessage, 'read' | 'archived'>>,
  token: string,
): Promise<AdminMessage> {
  const doc = await request<MessageDoc>(`/messages/${id}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(change),
  });
  return mapMessage(doc);
}

export async function deleteAdminMessage(id: string, token: string): Promise<void> {
  await request(`/messages/${id}`, { method: 'DELETE', headers: authHeaders(token) });
}

export type AdminVisits = {
  /** YYYY-MM-DD of the newest day in `daily`. */
  end: string;
  /** Visits per day, oldest first, one entry for every day (0 when nobody came). */
  daily: number[];
};

/** Counts one visit. Failures are ignored: analytics must never get in a visitor's way. */
export async function recordVisit(): Promise<void> {
  await request('/visits', { method: 'POST', keepalive: true }).catch(() => undefined);
}

export async function getAdminVisits(token: string): Promise<AdminVisits> {
  return request<AdminVisits>('/visits', { headers: authHeaders(token) });
}
