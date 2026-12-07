'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Sidebar } from '@/components/layout/Sidebar';
import { AppShell } from '@/components/layout/AppShell';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { useAuth } from '@/context/AuthContext';
import { ShieldAlert, Lock, ArrowLeft } from 'lucide-react';

const ROUTE_PERMISSIONS: Array<{ prefix: string; permission: string }> = [
  { prefix: '/admin/users', permission: 'users:manage' },
  { prefix: '/admin/database', permission: 'system:db' },
  { prefix: '/admin/audit', permission: 'audit:read' },
  { prefix: '/admin/integrations', permission: 'users:manage' },
  { prefix: '/governance/risk-register', permission: 'audit:read' },
  { prefix: '/settings', permission: 'dashboard:read' },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isLoading, hasPermission } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      const nextParam = pathname ? `?next=${encodeURIComponent(pathname)}` : '';
      router.replace(`/login${nextParam}`);
    }
  }, [isLoading, user, pathname, router]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="h-10 w-10 rounded-[10px] bg-[#38D9A9]/12 border border-[#38D9A9]/30 flex items-center justify-center animate-pulse">
            <Lock className="h-5 w-5 text-[#38D9A9]" />
          </div>
          <p className="text-sm font-semibold tracking-tight">Verifying Security Clearance...</p>
          <p className="text-xs text-[var(--foreground-muted)] font-mono">
            Validating JWT Bearer Session &amp; RBAC Policy
          </p>
        </div>
      </div>
    );
  }

  const matchedRule = ROUTE_PERMISSIONS.find((r) => pathname.startsWith(r.prefix));
  const isAuthorized = !matchedRule || hasPermission(matchedRule.permission);

  return (
    <div className="relative flex h-screen overflow-hidden bg-[var(--background)] text-[var(--foreground)] transition-colors duration-200">
      <Sidebar
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div className="relative z-10 flex min-w-0 flex-1 flex-col overflow-hidden">
        <AppShell onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 overflow-y-auto scroll-smooth">
          <div className="w-full max-w-[1600px] mx-auto px-4 py-6 sm:px-6 md:px-8">
            {isAuthorized ? (
              children
            ) : (
              <div className="max-w-lg mx-auto my-16 p-8 rounded-[14px] border border-[#E5534B]/30 bg-[#121923] text-center space-y-4">
                <div className="w-12 h-12 rounded-[12px] bg-[#E5534B]/12 border border-[#E5534B]/30 flex items-center justify-center mx-auto">
                  <ShieldAlert className="w-6 h-6 text-[#E5534B]" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#F47067]">
                    HTTP 403 &bull; Access Denied
                  </span>
                  <h2 className="text-lg font-semibold text-[var(--foreground)]">
                    Insufficient Role Clearance
                  </h2>
                  <p className="text-xs text-[var(--foreground-muted)] leading-relaxed">
                    Signed in as <strong className="text-[var(--foreground)]">{user.full_name}</strong> ({user.role}).
                    Accessing <code className="font-mono text-[#F47067]">{pathname}</code> requires{' '}
                    <code className="font-mono text-[#45BFE8]">{matchedRule?.permission}</code> permission.
                  </p>
                </div>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#38D9A9] text-[#07130F] text-xs font-semibold hover:opacity-90 transition-opacity"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Return to Command Center
                </Link>
              </div>
            )}
          </div>
        </main>
      </div>
      <CommandPalette />
    </div>
  );
}
