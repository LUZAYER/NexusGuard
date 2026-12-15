"use client";

import React, { useState } from "react";
import { Copy, Check } from "lucide-react";
import { clsx } from "clsx";

interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  showLineNumbers?: boolean;
  className?: string;
}

export function CodeBlock({
  code,
  language = "typescript",
  filename,
  showLineNumbers = true,
  className,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = code.split("\n");

  return (
    <div
      className={clsx(
        "group relative overflow-hidden rounded-lg border border-[var(--rule)] bg-[var(--background)]",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-[var(--rule)] bg-[var(--card-bg)] px-4 py-2">
        <div className="flex items-center gap-2.5">
          {filename && (
            <span className="font-mono text-xs font-medium text-[var(--foreground)]">
              {filename}
            </span>
          )}
          {!filename && language && (
            <span className="border border-[var(--rule)] px-1.5 py-0.5 font-mono text-xs uppercase tracking-wider text-[var(--foreground-muted)] rounded-lg">
              {language}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className={clsx(
            "flex items-center gap-1.5 rounded-lg px-2 py-1 font-mono text-xs transition-colors cursor-pointer",
            copied
              ? "text-[var(--verdigris-text)]"
              : "text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
          )}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </>
          )}
        </button>
      </div>

      <div className="overflow-x-auto">
        <pre className="p-4 text-xs leading-relaxed">
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, i) => (
                <tr key={i} className="hover:bg-[var(--surface-hover)]">
                  {showLineNumbers && (
                    <td className="select-none pr-4 text-right font-mono text-xs text-[var(--foreground-muted)] tabular-nums">
                      {i + 1}
                    </td>
                  )}
                  <td className="font-mono text-[var(--foreground)]">
                    <code>{line || " "}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </pre>
      </div>
    </div>
  );
}
