'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Clock,
  Cpu,
  Database,
  DollarSign,
  FileSearch,
  GitBranch,
  Radio,
  Server,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { MetricCard } from '@/components/ui/MetricCard';
import { StatusBadge, FrameworkBadge } from '@/components/ui/Badge';
import { DemoScenarioSwitcher } from '@/components/ui/DemoScenarioSwitcher';
import { RiskBadge } from '@/components/ui/RiskBadge';
import { RiskScoreBar } from '@/components/ui/RiskScoreBar';
import { TokenUsageChart } from '@/components/charts/TokenUsageChart';
import { CostTrendLine } from '@/components/charts/CostTrendLine';
import { formatBDT, formatDate } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageContext';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  mockSessions,
  mockTokenUsage,
  mockCostTrend,
  mockTopAgents,
  mockFrameworkDistribution,
} from '@/lib/mock-data';
import {
  getCases,
  getDashboardSummary,
  getSystemHealth,
  getTransactions,
  getWalletGuardOverview,
} from '@/lib/api';
import { useSkeletonDelay, DashboardSkeleton } from '@/components/ui/DataSkeletonLoader';

const PIE_COLORS = ['#38D9A9', '#45BFE8', '#E3B341', '#E5534B', '#8B97A8'];

function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--foreground)]">
          {title}
        </h2>
        {subtitle && (
          <p className="text-[11px] text-[var(--foreground-muted)] mt-0.5">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export default function DashboardPage() {
  const { formatNumber } = useLanguage();
  const [liveTransactions, setLiveTransactions] = useState<any[]>([]);
  const [priorityAlerts, setPriorityAlerts] = useState<any[]>([]);
  const [criticalTotal, setCriticalTotal] = useState<number>(0);
  const [activeCases, setActiveCases] = useState<any[]>([]);
  const [casesTotal, setCasesTotal] = useState<number>(0);
  const [summary, setSummary] = useState<any>(null);
  const [health, setHealth] = useState<any>(null);
  const [atoOverview, setAtoOverview] = useState<any>(null);
  const skeletonLoading = useSkeletonDelay(400);

  useEffect(() => {
    Promise.allSettled([
      getTransactions({ limit: 6 }),
      getTransactions({ risk_level: 'critical', limit: 5 }),
      getWalletGuardOverview(),
      getDashboardSummary(),
      getCases({ page_size: 5 }),
      getSystemHealth(),
    ]).then(([txRes, critRes, atoRes, sumRes, casesRes, healthRes]) => {
      if (txRes.status === 'fulfilled') setLiveTransactions(txRes.value?.items || []);
      if (critRes.status === 'fulfilled') {
        setPriorityAlerts(critRes.value?.items || []);
        setCriticalTotal(critRes.value?.total || critRes.value?.items?.length || 0);
      }
      if (atoRes.status === 'fulfilled') setAtoOverview(atoRes.value);
      if (sumRes.status === 'fulfilled') setSummary(sumRes.value);
      if (casesRes.status === 'fulfilled') {
        const list = Array.isArray(casesRes.value) ? casesRes.value : casesRes.value?.items || [];
        setActiveCases(list);
        setCasesTotal(casesRes.value?.total ?? list.length);
      }
      if (healthRes.status === 'fulfilled') setHealth(healthRes.value);
    });
  }, []);

  if (skeletonLoading) {
    return <DashboardSkeleton />;
  }

  const kpiTx = summary?.kpis?.find((k: any) => k.title?.includes('Transactions Monitored'))?.value;
  const kpiHighRisk = summary?.kpis?.find((k: any) => k.title?.includes('High-Risk'))?.value;
  const kpiWg = summary?.kpis?.find((k: any) => k.title?.includes('WalletGuard'))?.value;
  const kpiCases = summary?.kpis?.find((k: any) => k.title?.includes('Open Investigations'))?.value;

  const totalTxnCount = kpiTx ?? (21501868).toLocaleString();
  const totalCustomersCount = (atoOverview?.protected_wallets_count ?? 2050000).toLocaleString();
  const openCasesCount = kpiCases ?? casesTotal;
  const criticalCount = summary?.risk_distribution?.critical ?? (criticalTotal || kpiHighRisk || 0);
  const atoCount = atoOverview?.ato_alerts_count ?? kpiWg ?? 1089;

  return (
    <div className="space-y-6 pb-10">
      {/* ── Command Header ── */}
      <div className="surface-card rounded-[14px] p-5 md:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-0.5 text-[11px] font-mono font-semibold bg-[#38D9A9]/12 text-[#38D9A9] border border-[#38D9A9]/28">
              <Radio className="w-3 h-3" />
              COMMAND CENTER
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-0.5 text-[11px] font-mono bg-[#45BFE8]/10 text-[#45BFE8] border border-[#45BFE8]/25">
              4 ML Engines Active
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[var(--foreground-muted)]">
              <Clock className="w-3 h-3" />
              {health?.latency_ms ? `${health.latency_ms}ms API` : 'Sub-25ms Scoring SLA'}
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            Financial Crime Intelligence &amp; AML Operations
          </h1>

          <p className="text-xs sm:text-sm text-[var(--foreground-muted)] leading-relaxed">
            Real-time LightGBM &amp; Isolation Forest surveillance, multi-hop graph link analysis, and autonomous AI case forensics across{' '}
            <span className="font-mono font-semibold text-[var(--foreground)] tabular-nums">
              {totalTxnCount.toLocaleString()}
            </span>{' '}
            transactions and{' '}
            <span className="font-mono font-semibold text-[var(--foreground)] tabular-nums">
              {totalCustomersCount.toLocaleString()}
            </span>{' '}
            verified accounts.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap lg:flex-col items-stretch gap-2 shrink-0">
          <Link
            href="/investigations"
            className="flex items-center justify-between gap-3 rounded-[10px] bg-[#38D9A9] px-4 py-2 text-xs font-semibold text-[#07130F] hover:opacity-90 transition-opacity"
          >
            <span className="flex items-center gap-2">
              <FileSearch className="h-3.5 w-3.5" />
              AI Investigation Workspace
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <Link
            href="/monitoring/transactions/TXN-982173"
            className="flex items-center justify-between gap-3 rounded-[10px] bg-[#E5534B]/12 border border-[#E5534B]/30 px-4 py-2 text-xs font-semibold text-[#F47067] hover:bg-[#E5534B]/20 transition-colors"
          >
            <span className="flex items-center gap-2">
              <ShieldAlert className="h-3.5 w-3.5" />
              Inspect TXN-982173
            </span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* ── KPI Overview Grid ── */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <MetricCard
          title="Transactions Indexed"
          value={totalTxnCount.toLocaleString()}
          subtitle="PostgreSQL Ledger"
          trend={{ direction: 'up', value: 'Live', label: 'streaming' }}
          icon={<Activity className="h-4 w-4" />}
          accentColor="emerald"
        />
        <MetricCard
          title="Verified Customers"
          value={totalCustomersCount.toLocaleString()}
          subtitle="Active Wallets Pool"
          trend={{ direction: 'up', value: '20.5L+', label: 'kyc corpus' }}
          icon={<Users className="h-4 w-4" />}
          accentColor="cyan"
        />
        <MetricCard
          title="Critical Risk Alerts"
          value={criticalCount}
          subtitle="Score >= 80.0"
          trend={{ direction: 'neutral', value: 'Priority' }}
          icon={<ShieldAlert className="h-4 w-4" />}
          accentColor="rose"
        />
        <MetricCard
          title="ATO Intercepts"
          value={atoCount}
          subtitle="WalletGuard Biometrics"
          trend={{ direction: 'up', value: 'Active', label: 'SIM + device' }}
          icon={<ShieldCheck className="h-4 w-4" />}
          accentColor="amber"
        />
        <MetricCard
          title="Open Investigations"
          value={openCasesCount}
          subtitle="Case & Maker-Checker"
          trend={{ direction: 'neutral', value: 'Queue' }}
          icon={<Briefcase className="h-4 w-4" />}
          accentColor="cyan"
        />
        <MetricCard
          title="System Health"
          value={health?.status === 'ok' || !health ? 'Nominal' : String(health.status)}
          subtitle="FastAPI + pgvector + ML"
          trend={{ direction: 'up', value: '99.98%', label: 'uptime' }}
          icon={<Server className="h-4 w-4" />}
          accentColor="emerald"
        />
      </div>

      {/* ── Controlled Synthetic Scenario Switcher ── */}
      <DemoScenarioSwitcher />

      {/* ── Priority Alerts + Investigation Queue + System Health ── */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Priority Alerts */}
        <div className="surface-card rounded-[14px] p-5">
          <SectionHeader
            title="Priority Alerts"
            subtitle="Highest-severity real-time detections"
            action={
              <Link
                href="/monitoring/transactions?risk_level=critical"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#38D9A9] hover:underline"
              >
                All critical
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            }
          />
          <div className="space-y-2.5">
            {(priorityAlerts.length > 0 ? priorityAlerts : liveTransactions).slice(0, 5).map((tx) => {
              const code = tx.code || tx.transaction_code || tx.id;
              return (
                <Link
                  key={code}
                  href={`/monitoring/transactions/${code}`}
                  className="block rounded-[10px] border border-[var(--card-border)] bg-[var(--background-secondary)] p-3 hover:border-[var(--card-border-hover)] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#38D9A9]">{code}</span>
                    <RiskBadge level={tx.risk_level || 'critical'} score={tx.risk_score} />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-xs">
                    <span className="text-[var(--foreground)] font-medium truncate">
                      {tx.customer_name || tx.customer_code || 'Entity'}
                    </span>
                    <span className="font-mono font-semibold text-[var(--foreground)] tabular-nums">
                      {formatBDT(tx.amount || tx.amount_bdt || 0)}
                    </span>
                  </div>
                  <div className="mt-1 text-[10px] font-mono text-[var(--foreground-muted)] truncate">
                    {tx.primary_signal || tx.channel || 'AML Anomaly'} · {formatDate(tx.occurred_at)}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Investigation Queue */}
        <div className="surface-card rounded-[14px] p-5">
          <SectionHeader
            title="Investigation Queue"
            subtitle="Active cases & Maker-Checker reviews"
            action={
              <Link
                href="/investigations/cases"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#38D9A9] hover:underline"
              >
                Open cases
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            }
          />
          <div className="space-y-2.5">
            {activeCases.length === 0 ? (
              <div className="rounded-[10px] border border-[var(--card-border)] bg-[var(--background-secondary)] p-6 text-center text-xs text-[var(--foreground-muted)]">
                No active cases loaded in queue.
              </div>
            ) : (
              activeCases.slice(0, 5).map((c: any) => {
                const cid = c.code || c.case_code || c.id;
                return (
                  <Link
                    key={cid}
                    href={`/investigations/cases/${cid}`}
                    className="block rounded-[10px] border border-[var(--card-border)] bg-[var(--background-secondary)] p-3 hover:border-[var(--card-border-hover)] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#45BFE8]">{cid}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--surface-hover)] border border-[var(--card-border)] text-[var(--foreground-muted)] uppercase">
                        {c.status || 'OPEN'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-[var(--foreground)] truncate">
                      {c.title || 'Financial Crime Investigation'}
                    </p>
                    <div className="mt-1 flex items-center justify-between text-[10px] font-mono text-[var(--foreground-muted)]">
                      <span>Priority: {c.priority || 'HIGH'}</span>
                      <span>{c.assigned_to || 'Unassigned'}</span>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>

        {/* System Health & Detection Engines */}
        <div className="surface-card rounded-[14px] p-5 flex flex-col justify-between gap-4">
          <div>
            <SectionHeader
              title="System &amp; Engine Health"
              subtitle="Live telemetry across scoring pipeline"
              action={
                <Link
                  href="/observability"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#38D9A9] hover:underline"
                >
                  Service map
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              }
            />
            <div className="space-y-2.5">
              {[
                { name: 'LightGBM Risk Classifier', metric: 'PR-AUC 0.942', status: 'Healthy', icon: Cpu },
                { name: 'Isolation Forest Anomaly', metric: '32 Behavioral Features', status: 'Healthy', icon: Activity },
                { name: 'WalletGuard ATO Biometrics', metric: 'SIM-Swap + Keystroke', status: 'Healthy', icon: ShieldCheck },
                { name: 'ScamShield Graph Engine', metric: 'Multi-hop Topology', status: 'Healthy', icon: GitBranch },
                { name: 'PostgreSQL 21.5M Ledger', metric: 'Port 5433 Connected', status: 'Online', icon: Database },
              ].map((svc) => {
                const Icon = svc.icon;
                return (
                  <div
                    key={svc.name}
                    className="flex items-center justify-between gap-3 rounded-[10px] border border-[var(--card-border)] bg-[var(--background-secondary)] px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-3.5 h-3.5 text-[#45BFE8] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[var(--foreground)] truncate">
                          {svc.name}
                        </div>
                        <div className="text-[10px] font-mono text-[var(--foreground-muted)] truncate">
                          {svc.metric}
                        </div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-[#38D9A9] shrink-0">
                      <CheckCircle2 className="w-3 h-3" />
                      {svc.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <Link
            href="/analytics/models"
            className="flex items-center justify-between rounded-[10px] border border-[var(--card-border)] bg-[var(--background-secondary)] px-3.5 py-2.5 text-xs font-medium text-[var(--foreground-muted)] hover:text-[var(--foreground)] hover:border-[var(--card-border-hover)] transition-colors"
          >
            <span>Inspect Model Drift &amp; TreeSHAP</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#38D9A9]" />
          </Link>
        </div>
      </div>

      {/* ── Live Risk Activity & Agent Replays ── */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="surface-card rounded-[14px] p-5">
          <SectionHeader
            title="Real-Time Risk Activity"
            subtitle="Recent scored MFS & banking ledger events"
            action={
              <Link
                href="/monitoring/transactions"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#38D9A9] hover:underline"
              >
                Full ledger
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            }
          />
          <div className="space-y-2.5">
            {liveTransactions.slice(0, 5).map((tx) => {
              const code = tx.code || tx.transaction_code || tx.id;
              return (
                <div
                  key={code}
                  className="rounded-[10px] border border-[var(--card-border)] bg-[var(--background-secondary)] p-3 flex items-center justify-between gap-3 hover:border-[var(--card-border-hover)] transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/monitoring/transactions/${code}`}
                        className="text-xs font-semibold font-mono text-[#38D9A9] hover:underline"
                      >
                        {code}
                      </Link>
                      <RiskBadge level={tx.risk_level || 'low'} score={tx.risk_score} />
                    </div>
                    <p className="text-xs text-[var(--foreground)] mt-1 truncate">
                      {tx.customer_name || 'Customer'} ·{' '}
                      <span className="font-mono font-semibold tabular-nums">
                        {formatBDT(tx.amount || tx.amount_bdt || 0)}
                      </span>
                    </p>
                    <p className="text-[10px] font-mono text-[var(--foreground-muted)] mt-0.5 truncate">
                      {tx.wallet_code || tx.sender_wallet || '-'} → {tx.recipient_wallet_code || tx.receiver_wallet || '-'}
                    </p>
                  </div>
                  <div className="text-right shrink-0 w-24">
                    <span className="text-xs font-mono font-semibold text-[var(--foreground)] tabular-nums">
                      {typeof tx.risk_score === 'number' ? tx.risk_score.toFixed(1) : '15.0'}
                      <span className="text-[10px] text-[var(--foreground-muted)]">/100</span>
                    </span>
                    <div className="mt-1">
                      <RiskScoreBar score={tx.risk_score || 15} showLabels={false} size="sm" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="surface-card rounded-[14px] p-5">
          <SectionHeader
            title="AgentOps Execution Stream"
            subtitle="Recent AI forensic traces & token telemetry (sample corpus)"
            action={
              <Link
                href="/sessions"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#38D9A9] hover:underline"
              >
                AgentOps
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            }
          />
          <div className="space-y-2.5">
            {mockSessions.slice(0, 5).map((s) => (
              <Link
                key={s.id}
                href={`/sessions/${s.id}`}
                className="rounded-[10px] border border-[var(--card-border)] bg-[var(--background-secondary)] p-3 flex items-center justify-between gap-3 hover:border-[var(--card-border-hover)] transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold font-mono text-[#45BFE8]">
                      {s.id.slice(0, 10)}…
                    </span>
                    <FrameworkBadge framework={s.framework} />
                    <StatusBadge status={s.status} />
                  </div>
                  <p className="text-xs font-medium text-[var(--foreground)] mt-1 truncate">
                    {s.agentName}
                  </p>
                  <p className="text-[10px] font-mono text-[var(--foreground-muted)] mt-0.5 tabular-nums">
                    {s.events} events · ${s.cost.toFixed(4)} · {s.duration}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-[var(--foreground-muted)] shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ── Observability Charts Row ── */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 surface-card rounded-[14px] p-5">
          <SectionHeader
            title="Token &amp; Inference Telemetry (24h)"
            subtitle="Prompt vs completion throughput across AI forensic agents"
            action={<span className="text-xs font-mono text-[#38D9A9] tabular-nums">Cached: 68.4%</span>}
          />
          <TokenUsageChart data={mockTokenUsage} height={220} />
        </div>

        <div className="surface-card rounded-[14px] p-5">
          <SectionHeader
            title="Orchestrator Mix"
            subtitle="Agent execution framework split"
          />
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={mockFrameworkDistribution}
                cx="50%"
                cy="45%"
                innerRadius={52}
                outerRadius={76}
                paddingAngle={3}
                dataKey="value"
              >
                {mockFrameworkDistribution.map((entry, i) => (
                  <Cell
                    key={entry.name}
                    fill={PIE_COLORS[i % PIE_COLORS.length]}
                    stroke="#0D1118"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0D1118',
                  borderColor: 'rgba(255,255,255,0.1)',
                  borderRadius: 10,
                  fontSize: 12,
                  color: '#F1F5F9',
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11, color: '#8B97A8', paddingTop: 4 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Agent Activity & Inference Cost ── */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="surface-card rounded-[14px] p-5">
          <SectionHeader
            title="Top Autonomous Agents"
            subtitle="Sessions dispatched per investigative workflow"
          />
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={mockTopAgents}
              layout="vertical"
              margin={{ left: 0, right: 12, top: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: '#8B97A8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                dataKey="name"
                type="category"
                width={125}
                tick={{ fill: '#F1F5F9', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0D1118',
                  borderColor: 'rgba(255,255,255,0.1)',
                  borderRadius: 10,
                  fontSize: 12,
                  color: '#F1F5F9',
                }}
              />
              <Bar dataKey="sessions" fill="#38D9A9" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="surface-card rounded-[14px] p-5">
          <SectionHeader
            title="Inference Cost Trend"
            subtitle="Hourly LLM forensic synthesis spend"
            action={<span className="text-xs font-mono text-[var(--foreground-muted)] tabular-nums">Avg $3.51/hr</span>}
          />
          <CostTrendLine data={mockCostTrend} height={200} />
        </div>
      </div>
    </div>
  );
}
