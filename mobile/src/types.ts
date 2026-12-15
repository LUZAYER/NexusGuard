export interface AppMeta {
  appId: string;
  repo: string;
  releaseTag: string;
  commitSha: string;
  shortSha: string;
  commitMessage: string;
  updatedAt: string;
  nativeVersion: number;
}

export interface RemoteReleaseManifest {
  commitSha: string;
  shortSha?: string;
  commitMessage?: string;
  updatedAt?: string;
  nativeVersion?: number;
  otaUrl?: string;
  apkUrl?: string;
  repo?: string;
}

export interface UpdateCheckResult {
  status: "up_to_date" | "ota_applied" | "ota_available" | "apk_available" | "error";
  activeSha: string;
  activeShortSha: string;
  source: "embedded" | "ota_bundle" | "pwa";
  remote?: RemoteReleaseManifest;
  message: string;
  checkedAt: string;
}

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  role: string;
  permissions: string[];
}

export interface DashboardSummary {
  kpis: Array<{
    title: string;
    value: string;
    change_pct: number;
    trend: string;
    status: string;
  }>;
  risk_distribution: {
    low: number;
    moderate: number;
    high: number;
    critical: number;
  };
  recent_events: Array<{
    time: string;
    transaction_code: string;
    customer_code: string;
    customer_name: string;
    amount: number;
    risk_score: number;
    risk_level: string;
    primary_signal: string;
    status: string;
  }>;
  walletguard_metrics: Record<string, number>;
  investigation_queue_summary: Record<string, number>;
}

export interface SystemStats {
  total_transactions: number;
  total_wallets: number;
  total_customers: number;
  total_devices: number;
  total_alerts: number;
  total_cases: number;
  graph_nodes: number;
  graph_edges: number;
  db_size_mb: number;
}

export interface CaseListItem {
  id: string;
  code: string;
  title: string;
  priority: string;
  risk_score: number;
  status: string;
  customer_code: string;
  customer_name: string;
  wallet_code: string;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

export interface CaseDetail {
  id: string;
  code: string;
  title: string;
  priority: string;
  risk_score: number;
  status: string;
  customer_code: string;
  customer_name: string;
  wallet_code: string;
  transaction_code: string | null;
  alert_code: string | null;
  assigned_to: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  resolution: string | null;
  resolution_note: string | null;
  notes: Array<{
    id: string;
    author_name: string;
    author_email: string;
    body: string;
    created_at: string;
  }>;
  evidence: Array<{
    code: string;
    signal: string;
    category: string;
    severity: string;
    value: string | null;
    baseline: string | null;
    explanation: string;
    confidence: number;
    rank: number;
  }>;
  ai_report: {
    status: string;
    model_name: string | null;
    content: Record<string, unknown>;
    created_at: string;
  } | null;
}

export interface TransactionDetail {
  id: string;
  code: string;
  occurred_at: string;
  amount: number;
  currency: string;
  txn_type: string;
  status: string;
  customer_code: string;
  customer_name: string;
  customer_persona?: string | null;
  wallet_code: string;
  recipient_wallet_code: string | null;
  device_code: string | null;
  device_platform?: string | null;
  device_model?: string | null;
  device_is_new?: boolean;
  location_name: string | null;
  location_division?: string | null;
  location_is_new?: boolean;
  overall_risk: number | null;
  risk_level: string | null;
  confidence?: number | null;
  primary_signal: string | null;
  transaction_risk: number | null;
  behavior_risk: number | null;
  ato_risk: number | null;
  network_risk: number | null;
  breakdown?: Array<{
    name: string;
    key: string;
    score: number;
    weight: number;
    risk_level: string;
    signals: string[];
  }>;
  behavior_comparisons?: Array<{
    label: string;
    historical_baseline: string;
    current_value: string;
    deviation: string;
    is_anomalous: boolean;
  }>;
  evidence: Array<{
    code: string;
    signal: string;
    category: string;
    severity: string;
    source?: string;
    value: string | null;
    baseline: string | null;
    explanation: string;
    confidence: number;
    rank: number;
  }>;
}

export interface NetworkGraph {
  center_id: string;
  center_type: string;
  nodes: Array<{
    id: string;
    code: string;
    label: string;
    type: string;
    risk_score: number;
    x: number;
    y: number;
    metrics: Record<string, unknown>;
  }>;
  edges: Array<{
    source: string;
    target: string;
    type: string;
    weight: number;
    amount_total: number;
  }>;
}

export interface AuditLogItem {
  id: string;
  occurred_at: string;
  actor_email: string;
  action: string;
  resource_type: string;
  resource_id: string;
  metadata: Record<string, unknown>;
  ip_address: string | null;
}

export type NavTab = "command" | "cases" | "inspect" | "network" | "system";
