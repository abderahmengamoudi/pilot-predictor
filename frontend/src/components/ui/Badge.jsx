import { RISK_COLORS } from "../../lib/constants";
import { cn } from "../../lib/utils";

export function Badge({ variant = "LOW", children, className }) {
  const colors = RISK_COLORS[variant] || RISK_COLORS.LOW;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold",
        "border",
        className
      )}
      style={{
        color: colors.text,
        background: colors.bg,
        borderColor: colors.border,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ background: colors.text }}
      />
      {children || variant}
    </span>
  );
}