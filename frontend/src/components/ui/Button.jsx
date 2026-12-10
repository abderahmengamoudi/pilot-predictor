import { cn } from "../../lib/utils";

export function Button({ variant = "primary", size = "md", className, children, ...props }) {
  const baseStyles = "inline-flex items-center justify-center gap-2 font-semibold rounded-[var(--radius-md)] transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-[var(--color-primary)] text-[var(--color-bg)] hover:bg-[var(--color-primary-hover)] hover:shadow-[0_0_20px_var(--color-primary-glow)]",
    secondary: "bg-[var(--color-surface-hover)] text-[var(--color-text)] hover:bg-[var(--color-border-hover)] border border-[var(--color-border)]",
    ghost: "bg-transparent text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2.5 text-sm",
    lg: "px-5 py-3 text-base",
  };

  return (
    <button
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </button>
  );
}