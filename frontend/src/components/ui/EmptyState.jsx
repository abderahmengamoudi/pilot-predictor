export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center animate-fade-in">
      {Icon && (
        <div className="w-16 h-16 rounded-full bg-[var(--color-surface-hover)] flex items-center justify-center mb-4">
          <Icon size={28} className="text-[var(--color-text-dim)]" />
        </div>
      )}
      <h3 className="text-base font-semibold mb-2">{title}</h3>
      <p className="text-sm text-[var(--color-text-muted)] max-w-sm mb-4">{description}</p>
      {action}
    </div>
  );
}