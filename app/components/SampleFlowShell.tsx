import type { ReactNode } from "react";
import { Link } from "react-router";
import { SIDEBAR_ITEMS } from "../data/mockSampleRequests";
import type { SidebarSectionId } from "./types";
import "../styles/dashboard.css";

interface SampleFlowShellProps {
  activeSection: SidebarSectionId;
  children: ReactNode;
}

export function SampleFlowShell({
  activeSection,
  children,
}: SampleFlowShellProps) {
  return (
    <div className="sf-shell">
      <aside className="sf-sidebar" aria-label="SampleFlow navigation">
        <div className="sf-brand">
          <span className="sf-brand-mark">SF</span>
          <span className="sf-brand-name">SampleFlow</span>
        </div>

        <nav className="sf-nav">
          {SIDEBAR_ITEMS.map((item) => {
            const isActive = item.id === activeSection;
            return (
              <Link
                key={item.id}
                to={item.href}
                className={`sf-nav-item${isActive ? " is-active" : ""}`}
                aria-current={isActive ? "page" : undefined}
                style={{ textDecoration: "none", display: "block" }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <main className="sf-main">{children}</main>
    </div>
  );
}
