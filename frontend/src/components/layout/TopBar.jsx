import { Activity, Circle } from "lucide-react";

const TITLES = {
  overview: { title: "Overview", subtitle: "Cohort health at a glance" },
  single: { title: "Single Student", subtitle: "Score an individual student" },
  cohort: { title: "Cohort", subtitle: "All students ranked by risk" },
  model: { title: "Model Performance", subtitle: "Evaluation metrics & benchmarks" },
};

export function TopBar({ active, apiStatus = "online" }) {
  const meta = TITLES[active] || TITLES.overview;
  return (
    <header className="h-16 sticky top-0 z-10 flex items-center justify-between px-8 border-b border-[var(--color-border)] bg-[var(--color-bg)]/80 backdrop-blur-md">
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight">{meta.title}</h1>
        <p className="text-xs text-[var(--color-text-muted)]">{meta.subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        {/* API status pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-risk-low-bg)] border border-[var(--color-risk-low)]/30">
          <Circle
            size={8}
            className={apiStatus === "online" ? "text-[var(--color-risk-low)] fill-[var(--color-risk-low)]" : "text-[var(--color-risk-high)] fill-[var(--color-risk-high)]"}
          />
          <span className="text-xs font-semibold text-[var(--color-risk-low)]">
            API {apiStatus}
          </span>
        </div>

        {/* Model badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-surface-hover)] border border-[var(--color-border)]">
          <Activity size={12} className="text-[var(--color-primary)]" />
          <span className="text-xs font-semibold text-[var(--color-text)]">
            XGBoost · AUC 0.981
          </span>
        </div>
      </div>
    </header>
  );
}