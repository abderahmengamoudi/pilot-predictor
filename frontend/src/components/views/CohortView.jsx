import { useState, useEffect } from "react";
import { Search, Users, ArrowUpDown } from "lucide-react";
import { Card, CardHeader, CardBody } from "../ui/Card";
import { StatCard } from "../ui/StatCard";
import { Badge } from "../ui/Badge";
import { SkeletonCard } from "../ui/Skeleton";
import { EmptyState } from "../ui/EmptyState";
import { api } from "../../lib/api";
import { RISK_COLORS } from "../../lib/constants";
import { AlertTriangle, Activity, Plane } from "lucide-react";

export function CohortView() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("risk");

  useEffect(() => {
    api.cohort()
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <Card>
        <CardBody>
          <EmptyState
            icon={AlertTriangle}
            title="Could not load cohort"
            description={error}
          />
        </CardBody>
      </Card>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
        </div>
      </div>
    );
  }

  const filtered = data.students.filter((s) => {
    if (filter !== "ALL" && s.risk_level !== filter) return false;
    if (search && !s.student_id.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "risk") return b.failure_probability - a.failure_probability;
    if (sortBy === "errors") return b.avg_errors - a.avg_errors;
    if (sortBy === "id") return a.student_id.localeCompare(b.student_id);
    return 0;
  });

  return (
    <div className="space-y-6">
      {/* KPI row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard label="Total Students" value={data.total_students} icon={Users} color="#38bdf8" />
        <StatCard label="High Risk" value={data.high_risk_count} icon={AlertTriangle} color="#f43f5e" />
        <StatCard label="Medium Risk" value={data.medium_risk_count} icon={Activity} color="#f59e0b" />
        <StatCard label="Low Risk" value={data.low_risk_count} icon={Plane} color="#10b981" />
      </div>

      {/* Table card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2>Cohort Members</h2>
            <div className="flex gap-2 flex-wrap">
              {/* Search */}
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-dim)]" />
                <input
                  type="text"
                  placeholder="Search student..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 pr-3 py-1.5 text-xs bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-md)] focus:border-[var(--color-primary)] focus:outline-none w-48 text-[var(--color-text)]"
                />
              </div>
              {/* Filter chips */}
              {["ALL", "HIGH", "MEDIUM", "LOW"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[var(--radius-md)] transition-all ${
                    filter === f
                      ? "bg-[var(--color-primary)] text-[var(--color-bg)]"
                      : "bg-[var(--color-surface-hover)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardBody className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-[10px] uppercase tracking-wider text-[var(--color-text-dim)] border-b border-[var(--color-border)]">
                <tr>
                  <th className="text-left px-5 py-3 font-medium">Rank</th>
                  <th className="text-left px-5 py-3 font-medium">Student</th>
                  <th className="text-right px-5 py-3 font-medium">Avg Errors</th>
                  <th className="text-right px-5 py-3 font-medium">Max Errors</th>
                  <th className="text-right px-5 py-3 font-medium">Std Errors</th>
                  <th className="text-right px-5 py-3 font-medium">Prior Hours</th>
                  <th className="text-right px-5 py-3 font-medium">ICAO</th>
                  <th className="text-right px-5 py-3 font-medium">Risk %</th>
                  <th className="text-center px-5 py-3 font-medium">Level</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((s, i) => (
                  <tr
                    key={s.student_id}
                    className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-surface-hover)] transition-colors"
                  >
                    <td className="px-5 py-3 font-mono text-[var(--color-text-dim)]">{i + 1}</td>
                    <td className="px-5 py-3 font-mono text-white">{s.student_id}</td>
                    <td className="px-5 py-3 text-right font-mono">{s.avg_errors}</td>
                    <td className="px-5 py-3 text-right font-mono">{s.max_errors}</td>
                    <td className="px-5 py-3 text-right font-mono">{s.std_errors}</td>
                    <td className="px-5 py-3 text-right font-mono">{s.prior_flight_hours}</td>
                    <td className="px-5 py-3 text-right font-mono">{s.icao_english_level}</td>
                    <td
                      className="px-5 py-3 text-right font-mono font-semibold"
                      style={{ color: RISK_COLORS[s.risk_level]?.text }}
                    >
                      {(s.failure_probability * 100).toFixed(1)}%
                    </td>
                    <td className="px-5 py-3 text-center">
                      <Badge variant={s.risk_level} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {sorted.length === 0 && (
            <div className="p-8 text-center">
              <p className="text-sm text-[var(--color-text-muted)]">
                No students match your filters.
              </p>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}