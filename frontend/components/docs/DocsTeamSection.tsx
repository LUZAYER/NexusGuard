'use client';

import React from 'react';
import { Mail, Shield, User, Award, CheckCircle2 } from 'lucide-react';
import { TEAM_MEMBERS, TeamMember } from './DocsTypes';

export function DocsTeamSection() {
  return (
    <div className="space-y-6">
      <div className="text-left">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[var(--card-bg)] border border-[var(--brass)] text-[var(--brass-text)] text-xs font-mono uppercase mb-2">
          <Shield className="w-3.5 h-3.5" />
          <span>Core Engineering & Leadership</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--foreground)]">
          NexusGuard Core Architecture & Forensics Group
        </h2>
        <p className="text-xs sm:text-sm text-[var(--foreground-muted)] max-w-2xl mt-1 leading-relaxed">
          The interdisciplinary team of fraud forensic architects, distributed graph engineers, and AI safety researchers designing high-throughput trust infrastructure for mobile financial services.
        </p>
      </div>

      {/* Grid of Team Cards with Uniform Image Styling */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TEAM_MEMBERS.map((member) => (
          <div
            key={member.id}
            className="obsidian-card rounded-lg border border-[var(--card-border)] p-5 flex flex-col justify-between hover:border-[var(--card-border-hover)] transition-colors group relative overflow-hidden"
          >
            {/* Top Header & Avatar */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--card-bg)] text-[var(--foreground-muted)] border border-[var(--card-border)]">
                  {member.department.split('&')[0]}
                </span>
                <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                  ACTIVE
                </span>
              </div>

              {/* Uniform Avatar Frame */}
              <div className="flex items-center gap-3.5 mb-4">
                <div className="relative w-12 h-12 rounded-lg bg-[var(--background)] border border-[var(--rule)] flex items-center justify-center shrink-0 overflow-hidden">
                  <div className={`w-full h-full flex items-center justify-center bg-[var(--card-bg)] border ${member.accentColor} font-mono font-medium text-sm select-none`}>
                    {member.avatarText}
                  </div>
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[var(--foreground)] truncate">
                    {member.name}
                  </h3>
                  <p className="text-xs font-medium text-[var(--accent-primary)] line-clamp-1 mt-0.5">
                    {member.role.split('&')[0]}
                  </p>
                  <span className="text-xs font-mono text-[var(--foreground-muted)] block mt-0.5 truncate">
                    {member.clearance}
                  </span>
                </div>
              </div>

              {/* Bio summary */}
              <p className="text-xs text-[var(--foreground-muted)] leading-relaxed mb-4 line-clamp-3">
                {member.bio}
              </p>

              {/* Skill Tags */}
              <div className="flex flex-wrap gap-1 mb-4">
                {member.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2 py-0.5 rounded-lg bg-[var(--surface-hover)] border border-[var(--card-border)] text-xs font-mono text-[var(--foreground-muted)]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Email contact footer */}
            <div className="pt-3 border-t border-[var(--card-border)] flex items-center justify-between text-xs">
              <a
                href={`mailto:${member.email}`}
                className="inline-flex items-center gap-1.5 text-xs text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors truncate font-mono"
              >
                <Mail className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                <span className="truncate">{member.email}</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
