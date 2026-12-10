import { Plane, LayoutDashboard, User, Users, Brain, ExternalLink } from "lucide-react";
import { cn } from "../../lib/utils";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "single", label: "Single Student", icon: User },
  { id: "cohort", label: "Cohort", icon: Users },
  { id: "model", label: "Model Performance", icon: Brain },
];

export function Sidebar({ active, onChange }) {
  return (
    <aside className="w-60 shrink-0 h-screen sticky top-0 flex flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)]">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-[var(--color-border)]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[var(--color-primary)] to-[#a78bfa] flex items-center justify-center shadow-[0_0_20px_var(--color-primary-glow)]">
            <Plane size={18} className="text-[var(--color-bg)]" />
          </div>
          <div>
            <div className="text-sm font-bold text-white leading-tight">Pilot Risk</div>
            <div className="text-[10px] text-[var(--color-text-dim)] uppercase tracking-wider">
              Predictor v1.0
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <div className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-dim)]">
          Dashboard
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChange(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] text-sm font-medium transition-all",
                isActive
                  ? "bg-[var(--color-primary)]/10 text-[var(--color-primary)]"
                  : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]"
              )}
            >
              <Icon size={16} />
              <span>{item.label}</span>
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[var(--color-primary)]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-[var(--color-border)] p-3 space-y-1">
        <a
  href="https://github.com/abderahmengamoudi/pilot-predictor"
  target="_blank"
  rel="noopener noreferrer"
  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-md)] text-sm font-medium text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)] transition-all"
>
  <ExternalLink size={16} />
  <span>Source</span>
</a>
        <div className="px-3 py-2.5 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#38bdf8] to-[#a78bfa] flex items-center justify-center text-[var(--color-bg)] font-bold text-xs">
            AG
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-white truncate">Abderahmen</div>
            <div className="text-[10px] text-[var(--color-text-dim)] truncate">Engineering Intern</div>
          </div>
        </div>
      </div>
    </aside>
  );
}