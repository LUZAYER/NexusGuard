"use client";

import React from "react";
import { usePathname } from "next/navigation";

export default function LandingTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div key={pathname} className="page-transition-enter min-h-full">
      {children}
    </div>
  );
}
