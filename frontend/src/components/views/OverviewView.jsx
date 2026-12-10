import { useState, useEffect } from "react";
import { Users, AlertTriangle, Activity, Plane, ArrowRight, Brain, Target, TrendingUp } from "lucide-react";
import { Card, CardHeader, CardBody } from "../ui/Card";
import { StatCard } from "../ui/StatCard";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { SkeletonCard } from "../ui/Skeleton";
import { EmptyState } from "../ui/EmptyState";
import { api } from "../../lib/api";

export function OverviewView({ onNavigate }) {
  const [cohort, setCohort] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.cohort(), api.modelInfo()])
      .then(([c, m]) => {
        if (!cancelled) {
          setCohort(c);
          setModelInfo(m);
        }
      })
      .catch((err) => !cancelled && setError(err.message));
    return () => { cancelled = true; };
  }, []);

  if (error) {
    return (
      <Card>
        <CardBody>
          <EmptyState
            icon={AlertTriangle}
            title="Could not reach the API"
            description={`Make sure the backend is running: python scripts/run_api.py. Error: ${error}`}
            action={<Button onClick={() => window.location.reload()}>Retry</Button>}
          />
        </CardBody>
      </Card>
    );
  }

  if (!cohort || !modelInfo) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
      </div>
    );
  }

  const total = cohort.total_students;
  const high = cohort.high_risk_count;
  const medium = cohort.medium_risk_count;
  const low = cohort.low_risk_count;

  const highPct = ((high / total) * 100).toFixed(1);
  const mediumPct = ((medium / total) * 100).toFixed(1);
  const lowPct = ((low / total) * 100).toFixed(1);

  const xgbResult = modelInfo.model_comparison.find((m) => m.model === "XGBoost");

  return (
    <div className="space-y-6">
      {/* Hero greeting */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-1">
            Welcome back, <span className="gradient-text">Abderahmen</span>
          </h1>
          <p className="text-sm">Here's how your trainee cohort is doing today.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => onNavigate("cohort")}>
            View Full Cohort <ArrowRight size={14} />
          </Button>
          <Button onClick={() => onNavigate("single")}>
            Score a Student
          </Button>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          label="Total Students"
          value={total.toLocaleString()}
          icon={Users}
          color="#38bdf8"
          trend="Held-out cohort"
        />
        <StatCard
          label="High Risk"
          value={high}
          icon={AlertTriangle}
          color="#f43f5e"
          trend={`${highPct}% of cohort`}
        />
        <StatCard
          label="Medium Risk"
          value={medium}
          icon={Activity}
          color="#f59e0b"
          trend={`${mediumPct}% of cohort`}
        />
        <StatCard
          label="Low Risk"
          value={low}
          icon={Plane}
          color="#10b981"
          trend={`${lowPct}% of cohort`}
        />
      </div>

      {/* Risk distribution + Model highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Distribution card */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex items-center justify-between">
            <h2>Risk Distribution</h2>
            <span className="text-xs text-[var(--color-text-dim)]">{total} students</span>
          </CardHeader>
          <CardBody className="space-y-4">
            <StackedBar label="High" count={high} pct={parseFloat(highPct)} color="#f43f5e" />
            <StackedBar label="Medium" count={medium} pct={parseFloat(mediumPct)} color="#f59e0b" />
            <StackedBar label="Low" count={low} pct={parseFloat(lowPct)} color="#10b981" />
          </CardBody>
        </Card>

        {/* Model summary card */}
        <Card>
          <CardHeader>
            <h2>Model Health</h2>
          </CardHeader>
          <CardBody className="space-y-4">
            <MiniMetric
              icon={Target}
              label="ROC-AUC"
              value={xgbResult.roc_auc.toFixed(3)}
              color="#10b981"
            />
            <MiniMetric
              icon={TrendingUp}
              label="F1 (failure)"
              value={xgbResult.f1.toFixed(3)}
              color="#38bdf8"
            />
            <MiniMetric
              icon={Brain}
              label="Recall (failure)"
              value={xgbResult.recall.toFixed(3)}
              color="#a78bfa"
            />
            <div className="pt-3 mt-3 border-t border-[var(--color-border)]">
              <p className="text-[11px] text-[var(--color-text-dim)] leading-relaxed">
                Trained on {modelInfo.metadata.training_size} students, evaluated on {modelInfo.metadata.holdout_size} held-out.
              </p>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Top 5 highest-risk students */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <h2>Top 5 Highest-Risk Students</h2>
          <Button variant="ghost" size="sm" onClick={() => onNavigate("cohort")}>
            View all <ArrowRight size={12} />
          </Button>
        </CardHeader>
        <CardBody className="p-0">
          <table className="w-full text-sm">
            <thead className="text-[10px] uppercase tracking-wider text-[var(--color-text-dim)] border-b border-[var(--color-border)]">
              <tr>
                <th className="text-left px-5 py-3 font-medium">Rank</th>
                <th className="text-left px-5 py-3 font-medium">Student</th>
                <th className="text-right px-5 py-3 font-medium">Avg Errors</th>
                <th className="text-right px-5 py-3 font-medium">Risk</th>
                <th className="text-center px-5 py-3 font-medium">Level</th>
              </tr>
            </thead>
            <tbody>
              {cohort.students.slice(0, 5).map((s, i) => (
                <tr key={s.student_id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-surface-hover)] transition-colors">
                  <td className="px-5 py-3 font-mono text-[var(--color-text-dim)]">{i + 1}</td>
                  <td className="px-5 py-3 font-mono text-white">{s.student_id}</td>
                  <td className="px-5 py-3 text-right font-mono">{s.avg_errors}</td>
                  <td className="px-5 py-3 text-right font-mono font-semibold" style={{ color: "#f43f5e" }}>
                    {(s.failure_probability * 100).toFixed(1)}%
                  </td>
                  <td className="px-5 py-3 text-center">
                    <Badge variant={s.risk_level} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardBody>
      </Card>
    </div>
  );
}

function StackedBar({ label, count, pct, color }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: color }} />
          <span className="text-sm font-medium text-[var(--color-text)]">{label}</span>
        </div>
        <div className="text-sm">
          <span className="font-mono font-semibold" style={{ color }}>{count}</span>
          <span className="text-[var(--color-text-dim)] ml-2">({pct}%)</span>
        </div>
      </div>
      <div className="h-2 bg-[var(--color-bg)] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}

function MiniMetric({ icon: Icon, label, value, color }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: `${color}20` }}
      >
        <Icon size={16} style={{ color }} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[11px] uppercase tracking-wider text-[var(--color-text-dim)]">
          {label}
        </div>
        <div className="text-lg font-bold font-mono" style={{ color }}>
          {value}
        </div>
      </div>
    </div>
  );
}