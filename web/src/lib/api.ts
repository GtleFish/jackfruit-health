/**
 * API client — kết nối tới FastAPI backend (localhost:8000)
 */

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type StatsResponse = {
  total_scans: number;
  healthy_count: number;
  disease_count: number;
  today_count: number;
  healthy_rate: number;
  weekly: { day: string; healthy: number; diseased: number }[];
  disease_breakdown: { label: string; count: number }[];
};

export type HistoryItem = {
  id: number;
  scanned_at: string;
  label: string;
  confidence: number;
  is_healthy: number; // 0 | 1
};

export type HistoryResponse = {
  total: number;
  limit: number;
  offset: number;
  items: HistoryItem[];
};

export type HandbookEntry = {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  cause?: string;
  symptoms?: string;
  treatment?: string;
};

// ---------------------------------------------------------------------------
// Fetch helpers
// ---------------------------------------------------------------------------

async function get<T>(path: string, params?: Record<string, string | number>): Promise<T> {
  const url = new URL(BASE_URL + path);
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)));
  }
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`API ${path} lỗi: ${res.status}`);
  return res.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------

export const api = {
  stats: () => get<StatsResponse>("/stats"),

  history: (params?: {
    limit?: number;
    offset?: number;
    from_date?: string;
    to_date?: string;
  }) => get<HistoryResponse>("/history", params as Record<string, string | number>),

  handbook: () => get<HandbookEntry[]>("/handbook"),

  handbookDetail: (slug: string) => get<HandbookEntry>(`/handbook/${slug}`),
};
