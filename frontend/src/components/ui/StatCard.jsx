import { Card } from "./Card";
import { cn } from "../../lib/utils";

export function StatCard({ label, value, icon: Icon, color, trend, className }) {
  return (
    <Card className={cn("p-5 flex flex-col gap-2 hover:border-[var(--color-border-hover)]", className)}>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-[var(--color-text-dim)] uppercase tracking-wider">
          {label}
        </span>
        {Icon && (
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: color ? `${color}20` : "var(--color-surface-hover)" }}
          >
            <Icon size={16} style={{ color: color || "var(--color-text-muted)" }} />
          </div>
        )}
      </div>
      <div
        className="text-3xl font-bold font-mono tracking-tight"
        style={{ color: color || "white" }}
      >
        {value}
      </div>
      {trend && (
        <div className="text-xs text-[var(--color-text-dim)]">{trend}</div>
      )}
    </Card>
  );
}