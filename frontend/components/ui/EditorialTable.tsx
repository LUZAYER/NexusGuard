"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface EditorialColumn<T> {
  key: string;
  header: string;
  align?: "left" | "right";
  mono?: boolean;
  widthClass?: string;
  render: (row: T, index: number) => React.ReactNode;
}

export interface EditorialTableProps<T> {
  columns: EditorialColumn<T>[];
  rows: T[];
  rowKey: (row: T, index: number) => string;
  density?: "compact" | "comfortable";
  onDensityChange?: (d: "compact" | "comfortable") => void;
  selectedIndex?: number;
  onRowClick?: (row: T, index: number) => void;
  emptyMessage?: string;
  caption?: string;
  footnote?: React.ReactNode;
  headerActions?: React.ReactNode;
  loading?: boolean;
  skeletonCount?: number;
}

export function EditorialTable<T>({
  columns,
  rows,
  rowKey,
  density = "comfortable",
  onDensityChange,
  selectedIndex,
  onRowClick,
  emptyMessage = "No ledger records match the active filter.",
  caption,
  footnote,
  headerActions,
  loading = false,
  skeletonCount = 6,
}: EditorialTableProps<T>) {
  const pad = density === "compact" ? "py-2.5 px-4" : "py-3.5 px-5";

  return (
    <div className="border border-[var(--rule)] bg-[var(--card-bg)] rounded-xl overflow-hidden">
      {(caption || onDensityChange || headerActions) && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-[var(--rule)] bg-[var(--background)]">
          <div className="flex items-center gap-3 min-w-0">
            {caption && (
              <span className="text-xs font-medium text-[var(--foreground-muted)]">
                {caption}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {headerActions}
            {onDensityChange && (
              <div
                className="inline-flex border border-[var(--rule)] rounded-lg overflow-hidden"
                role="group"
                aria-label="Row density"
              >
                <button
                  type="button"
                  onClick={() => onDensityChange("compact")}
                  className={cn(
                    "px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors",
                    density === "compact"
                      ? "bg-[var(--background-tertiary)] text-[var(--foreground)] font-medium"
                      : "bg-[var(--card-bg)] text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                  )}
                >
                  Compact
                </button>
                <button
                  type="button"
                  onClick={() => onDensityChange("comfortable")}
                  className={cn(
                    "px-2.5 py-1 text-xs font-medium border-l border-[var(--rule)] cursor-pointer transition-colors",
                    density === "comfortable"
                      ? "bg-[var(--background-tertiary)] text-[var(--foreground)] font-medium"
                      : "bg-[var(--card-bg)] text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
                  )}
                >
                  Comfortable
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--rule)] bg-[var(--background)]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    "py-3 px-4 text-xs font-medium text-[var(--foreground-muted)] select-none whitespace-nowrap",
                    col.align === "right" ? "text-right" : "text-left",
                    col.widthClass
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--rule)]">
            {loading ? (
              Array.from({ length: skeletonCount }).map((_, idx) => (
                <tr key={`sk-${idx}`}>
                  {columns.map((col) => (
                    <td key={col.key} className={pad}>
                      <div
                        className={cn(
                          "h-3.5 editorial-placeholder rounded-lg",
                          col.align === "right" ? "ml-auto w-16" : "w-24"
                        )}
                      />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-10 px-4 text-center font-mono text-xs text-[var(--foreground-muted)]"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => {
                const isSelected = selectedIndex === idx;
                return (
                  <tr
                    key={rowKey(row, idx)}
                    onClick={onRowClick ? () => onRowClick(row, idx) : undefined}
                    className={cn(
                      "transition-colors duration-150",
                      onRowClick && "cursor-pointer",
                      isSelected
                        ? "bg-[var(--surface-hover)]"
                        : "hover:bg-[var(--surface-hover)]"
                    )}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn(
                          pad,
                          "align-middle text-[var(--foreground)]",
                          col.align === "right" ? "text-right tabular-nums" : "text-left",
                          col.mono && "font-mono tabular-nums",
                          col.widthClass
                        )}
                      >
                        {col.render(row, idx)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {footnote && (
        <div className="px-4 py-2 border-t border-[var(--rule)] bg-[var(--background)] font-mono text-xs text-[var(--foreground-muted)]">
          {footnote}
        </div>
      )}
    </div>
  );
}
