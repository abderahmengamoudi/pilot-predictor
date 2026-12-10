import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export function AppShell({ active, onChange, children }) {
  return (
    <div className="flex min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      <Sidebar active={active} onChange={onChange} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar active={active} />
        <main className="flex-1 p-8 animate-fade-in">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}