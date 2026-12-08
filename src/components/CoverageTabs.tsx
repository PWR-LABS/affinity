import Link from "next/link";

import type { CoverageReadiness } from "@/lib/coverage-readiness";

interface CoverageTabsProps {
  active: "mine" | "employer" | "partd";
  readiness?: CoverageReadiness;
}

export function CoverageTabs({ active, readiness }: CoverageTabsProps) {
  const tabs = [
    { key: "mine" as const, href: "/verify/my-coverage", label: "My insurance", status: undefined },
    { key: "employer" as const, href: "/verify", label: "Employer doctor", status: readiness?.employer },
    { key: "partd" as const, href: "/verify/medicare-drug", label: "Medicare drug", status: readiness?.partD },
  ];
  const statusLabels = {
    employer: { ready: "Recent listings", missing: "Recent sources unavailable", unavailable: "Temporarily unavailable" },
    partd: { ready: "Loaded", missing: "Index pending", unavailable: "Temporarily unavailable" },
  };

  return (
    <nav className="coverage-tabs" aria-label="Coverage verification tools">
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          className="coverage-tab"
          aria-current={active === tab.key ? "page" : undefined}
        >
          <span>{tab.label}</span>
          {tab.status && (
            <span className="coverage-tab-status" data-ready={tab.status === "ready" ? "true" : "false"}>
              {statusLabels[tab.key][tab.status]}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}

export function CoverageUnavailable({ children, title = "Source index not loaded here yet." }: { children: React.ReactNode; title?: string }) {
  return (
    <div className="page-panel coverage-unavailable" role="status">
      <strong>{title}</strong>
      <p>{children}</p>
    </div>
  );
}
