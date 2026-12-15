"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { AppShell } from "@/components/layout/AppShell";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { useAuth } from "@/context/AuthContext";
import { ShieldAlert, Lock, ArrowLeft } from "lucide-react";

const ROUTE_PERMISSIONS: Array<{ prefix: string; permission: string }> = [
  { prefix: "/admin/users", permission: "users:manage" },
  { prefix: "/admin/database", permission: "system:db" },
  { prefix: "/admin/audit", permission: "audit:read" },
  { prefix: "/admin/integrations", permission: "users:manage" },
  { prefix: "/governance/risk-register", permission: "audit:read" },
  { prefix: "/settings", permission: "dashboard:read" },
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
      const nextParam = pathname ? `?next=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${nextParam}`);
    }
  }, [isLoading, user, pathname, router]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col items-center justify-center p-6">
        <div className="border border-[var(--rule)] bg-[var(--card-bg)] p-6 rounded-lg flex flex-col items-center gap-3 text-center max-w-sm w-full">
          <Lock className="h-5 w-5 text-[var(--brass-text)]" />
          <p className="text-sm font-semibold">Verifying Operator Session</p>
          <p className="text-xs text-[var(--foreground-muted)] font-mono">
            Checking JWT Bearer token and RBAC permissions
          </p>
        </div>
      </div>
    );
  }

  const matchedRule = ROUTE_PERMISSIONS.find((r) => pathname.startsWith(r.prefix));
  const isAuthorized = !matchedRule || hasPermission(matchedRule.permission);

  return (
    <div className="relative flex h-screen overflow-hidden bg-[var(--background)] text-[var(--foreground)]">
      <Sidebar
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div className="relative z-10 flex min-w-0 flex-1 flex-col overflow-hidden">
        <AppShell onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 overflow-y-auto">
          <div className="w-full px-5 py-5 sm:px-6 lg:px-8">
            {isAuthorized ? (
              children
            ) : (
              <div className="max-w-lg mx-auto my-16 p-8 rounded-xl border border-[var(--vermilion)]/40 bg-[var(--card-bg)] text-center space-y-4">
                <ShieldAlert className="w-6 h-6 text-[var(--vermilion-text)] mx-auto" />
                <div className="space-y-1">
                  <span className="font-mono text-xs uppercase tracking-wider text-[var(--vermilion-text)]">
                    HTTP 403 · Access Restricted
                  </span>
                  <h2 className="text-xl font-display font-semibold text-[var(--foreground)]">
                    Insufficient Role Clearance
                  </h2>
                  <p className="text-sm text-[var(--foreground-muted)] leading-relaxed">
                    Signed in as <strong className="text-[var(--foreground)]">{user.full_name}</strong> ({user.role}).
                    Route <code className="font-mono text-[var(--vermilion-text)]">{pathname}</code> requires{" "}
                    <code className="font-mono text-[var(--brass-text)]">{matchedRule?.permission}</code>.
                  </p>
                </div>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-fg)] text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  <ArrowLeft className="w-4 h-4" />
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
