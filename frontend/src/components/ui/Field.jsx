import { cn } from "../../lib/utils";

export function Field({ name, label, value, onChange, className }) {
  return (
    <label className={cn("flex flex-col gap-1.5", className)}>
      <span className="text-[11px] font-medium text-[var(--color-text-dim)] uppercase tracking-wider">
        {label || name.replace(/_/g, " ")}
      </span>
      <input
        type="text"
        inputMode="decimal"
        name={name}
        value={value}
        onChange={onChange}
        className={cn(
          "w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-md)]",
          "px-3 py-2 text-sm text-[var(--color-text)] font-mono",
          "transition-colors hover:border-[var(--color-border-hover)]",
          "focus:border-[var(--color-primary)] focus:outline-none",
          "focus:shadow-[0_0_0_3px_var(--color-primary-glow)]"
        )}
      />
    </label>
  );
}