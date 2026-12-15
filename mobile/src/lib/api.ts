import { Capacitor } from "@capacitor/core";
import type {
  AuditLogItem,
  AuthUser,
  CaseDetail,
  CaseListItem,
  DashboardSummary,
  NetworkGraph,
  SystemStats,
  TransactionDetail,
} from "../types";

const KEY_API_BASE = "nexusguard_mobile_api_base";
const KEY_TOKEN = "nexusguard_mobile_token";
const KEY_USER = "nexusguard_mobile_user";

export function getDefaultApiBase(): string {
  if (Capacitor.isNativePlatform()) {
    return "https://nexusguard.luzayer.xyz";
  }
  if (typeof window !== "undefined") {
    const { hostname, protocol, port } = window.location;
    if (hostname === "localhost" || hostname === "127.0.0.1") {
      return `${protocol}//${hostname}:8000`;
    }
    return `${protocol}//${hostname}${port ? `:${port}` : ""}`;
  }
  return "http://127.0.0.1:8000";
}

export function getApiBase(): string {
  return (localStorage.getItem(KEY_API_BASE) || getDefaultApiBase()).replace(/\/+$/, "");
}

export function setApiBase(url: string): string {
  const normalized = url.trim().replace(/\/+$/, "");
  if (normalized) localStorage.setItem(KEY_API_BASE, normalized);
  else localStorage.removeItem(KEY_API_BASE);
  return getApiBase();
}

export function getStoredToken(): string | null {
  return localStorage.getItem(KEY_TOKEN);
}

export function getStoredUser(): AuthUser | null {
  const raw = localStorage.getItem(KEY_USER);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function saveAuthSession(token: string, user: AuthUser): void {
  localStorage.setItem(KEY_TOKEN, token);
  localStorage.setItem(KEY_USER, JSON.stringify(user));
}

export function clearAuthSession(): void {
  localStorage.removeItem(KEY_TOKEN);
  localStorage.removeItem(KEY_USER);
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const base = getApiBase();
  const token = getStoredToken();
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const resp = await fetch(`${base}${path}`, {
    ...init,
    headers,
  });

  if (resp.status === 401) {
    clearAuthSession();
  }

  if (!resp.ok) {
    let detail = `HTTP ${resp.status}`;
    try {
      const errBody = (await resp.json()) as { detail?: string; message?: string };
      detail = errBody.detail || errBody.message || detail;
    } catch {
      // keep HTTP code
    }
    throw new ApiError(resp.status, detail);
  }

  return (await resp.json()) as T;
}

export async function pingServer(baseUrl: string): Promise<{ ok: boolean; latencyMs: number; status: string }> {
  const clean = baseUrl.trim().replace(/\/+$/, "");
  const t0 = performance.now();
  const resp = await fetch(`${clean}/api/v1/system/health`);
  const latencyMs = Math.round(performance.now() - t0);
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status}`);
  }
  const data = (await resp.json()) as { status?: string };
  return { ok: true, latencyMs, status: data.status || "ok" };
}

export async function login(email: string, password: string): Promise<{ access_token: string; user: AuthUser }> {
  const res = await request<{ access_token: string; user: AuthUser }>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  saveAuthSession(res.access_token, res.user);
  return res;
}

export async function fetchDashboardBundle(): Promise<{ summary: DashboardSummary; stats: SystemStats }> {
  const [summary, stats] = await Promise.all([
    request<DashboardSummary>("/api/v1/dashboard/summary"),
    request<SystemStats>("/api/v1/system/stats"),
  ]);
  return { summary, stats };
}

export async function fetchCases(params: {
  status?: string;
  priority?: string;
  page?: number;
  page_size?: number;
}): Promise<{ items: CaseListItem[]; total: number; page: number; page_size: number }> {
  const q = new URLSearchParams();
  if (params.status) q.set("status", params.status);
  if (params.priority) q.set("priority", params.priority);
  q.set("page", String(params.page || 1));
  q.set("page_size", String(params.page_size || 20));
  return request(`/api/v1/cases?${q.toString()}`);
}

export async function fetchCaseDetail(code: string): Promise<CaseDetail> {
  return request(`/api/v1/cases/${encodeURIComponent(code)}`);
}

export async function updateCaseStatus(
  caseCode: string,
  status: string,
  resolution?: string,
  resolution_note?: string
): Promise<void> {
  await request(`/api/v1/cases/${encodeURIComponent(caseCode)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status, resolution, resolution_note }),
  });
}

export async function addCaseNote(caseCode: string, body: string): Promise<CaseDetail["notes"][number]> {
  return request(`/api/v1/cases/${encodeURIComponent(caseCode)}/notes`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });
}

export async function fetchTransaction(code: string): Promise<TransactionDetail> {
  return request(`/api/v1/transactions/${encodeURIComponent(code)}`);
}

export async function fetchTransactions(params: {
  page?: number;
  page_size?: number;
  risk_level?: string;
  search?: string;
}): Promise<{ items: Array<Record<string, unknown>>; total: number }> {
  const q = new URLSearchParams();
  q.set("page", String(params.page || 1));
  q.set("page_size", String(params.page_size || 15));
  if (params.risk_level) q.set("risk_level", params.risk_level);
  if (params.search) q.set("search", params.search);
  return request(`/api/v1/transactions?${q.toString()}`);
}

export async function synthesizeAiReport(txnCode: string): Promise<Record<string, unknown>> {
  return request(`/api/v1/investigations/${encodeURIComponent(txnCode)}/ai-report`, {
    method: "POST",
  });
}

export async function fetchNetworkEntity(identifier: string): Promise<NetworkGraph> {
  return request(`/api/v1/network/entity/${encodeURIComponent(identifier)}`);
}

export async function fetchAuditLogs(page = 1, limit = 25): Promise<{ items: AuditLogItem[]; total: number }> {
  return request(`/api/v1/audit?page=${page}&limit=${limit}`);
}

export async function fetchDatabaseOverview(): Promise<{
  total_size_mb: number;
  tables: Array<{ name: string; row_count: number; size_pretty: string }>;
}> {
  return request("/api/v1/system/database/overview");
}
