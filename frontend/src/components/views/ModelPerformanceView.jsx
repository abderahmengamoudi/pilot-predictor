import { useState, useEffect } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
  ResponsiveContainer, BarChart, Bar,
} from "recharts";
import { Brain, Target, TrendingUp, Award } from "lucide-react";
import { Card, CardHeader, CardBody } from "../ui/Card";
import { StatCard } from "../ui/StatCard";
import { SkeletonCard } from "../ui/Skeleton";
import { EmptyState } from "../ui/EmptyState";
import { api } from "../../lib/api";
import { AlertTriangle } from "lucide-react";

export function ModelPerformanceView() {
  const [info, setInfo] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.modelInfo()
      .then(setInfo)
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <Card>
        <CardBody>
          <EmptyState icon={AlertTriangle} title="Could not load model info" description={error} />
        </CardBody>
      </Card>
    );
  }

  if (!info) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
      </div>
    );
  }

  const rocData = info.roc_curve.fpr.map((f, i) => ({
    fpr: f,
    tpr: info.roc_curve.tpr[i],
  }));

  const featureData = info.feature_importance.slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Metadata */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard label="Algorithm" value={info.metadata.algorithm} icon={Brain} color="#38bdf8" />
        <StatCard label="Features" value={info.metadata.num_features} icon={Target} color="#a78bfa" />
        <StatCard label="ROC-AUC" value={info.roc_curve.auc} icon={Award} color="#10b981" />
        <StatCard label="Train / Holdout" value={`${info.metadata.training_size}/${info.metadata.holdout_size}`} icon={TrendingUp} color="#f59e0b" />
      </div>

      {/* ROC + Feature Importance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h2>ROC Curve</h2>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">
              AUC = {info.roc_curve.auc} — higher is better, 0.5 is random.
            </p>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={rocData} margin={{ top: 5, right: 15, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="fpr" type="number" domain={[0, 1]} stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 1]} stroke="#64748b" tick={{ fontSize: 11 }} />
                <ReTooltip
                  contentStyle={{
                    background: "var(--color-surface)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: "var(--color-text)" }}
                />
                <Line
                  type="monotone"
                  dataKey="tpr"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2>Top 10 Features</h2>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">
              Feature importance from the XGBoost model.
            </p>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={featureData} layout="vertical" margin={{ left: 20, right: 15 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis type="number" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#64748b"
                  tick={{ fontSize: 10 }}
                  width={100}
                />
                <ReTooltip
                  contentStyle={{
                    background: "var(--color-surface)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: "var(--color-text)" }}
                />
                <Bar dataKey="importance" fill="#38bdf8" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      </div>

      {/* Confusion Matrix */}
      <Card>
        <CardHeader>
          <h2>Confusion Matrix</h2>
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            Holdout set, threshold = {info.metadata.threshold}
          </p>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-3 gap-3 max-w-md">
            <div />
            <div className="text-center text-[10px] uppercase tracking-wider text-[var(--color-text-dim)] font-semibold">
              Predicted Pass
            </div>
            <div className="text-center text-[10px] uppercase tracking-wider text-[var(--color-text-dim)] font-semibold">
              Predicted Fail
            </div>

            <div className="text-right text-[10px] uppercase tracking-wider text-[var(--color-text-dim)] font-semibold flex items-center justify-end">
              Actual Pass
            </div>
            <div className="p-4 rounded-lg bg-[var(--color-risk-low-bg)] border border-[var(--color-risk-low)]/30 text-center">
              <div className="text-2xl font-bold font-mono text-[var(--color-risk-low)]">
                {info.confusion_matrix[0][0]}
              </div>
            </div>
            <div className="p-4 rounded-lg bg-[var(--color-risk-high-bg)] border border-[var(--color-risk-high)]/30 text-center">
              <div className="text-2xl font-bold font-mono text-[var(--color-risk-high)]">
                {info.confusion_matrix[0][1]}
              </div>
            </div>

            <div className="text-right text-[10px] uppercase tracking-wider text-[var(--color-text-dim)] font-semibold flex items-center justify-end">
              Actual Fail
            </div>
            <div className="p-4 rounded-lg bg-[var(--color-risk-high-bg)] border border-[var(--color-risk-high)]/30 text-center">
              <div className="text-2xl font-bold font-mono text-[var(--color-risk-high)]">
                {info.confusion_matrix[1][0]}
              </div>
            </div>
            <div className="p-4 rounded-lg bg-[var(--color-risk-low-bg)] border border-[var(--color-risk-low)]/30 text-center">
              <div className="text-2xl font-bold font-mono text-[var(--color-risk-low)]">
                {info.confusion_matrix[1][1]}
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Model comparison */}
      <Card>
        <CardHeader>
          <h2>Model Comparison</h2>
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            4 algorithms benchmarked on the same holdout set
          </p>
        </CardHeader>
        <CardBody className="p-0">
          <table className="w-full text-sm">
            <thead className="text-[10px] uppercase tracking-wider text-[var(--color-text-dim)] border-b border-[var(--color-border)]">
              <tr>
                <th className="text-left px-5 py-3 font-medium">Model</th>
                <th className="text-right px-5 py-3 font-medium">ROC-AUC</th>
                <th className="text-right px-5 py-3 font-medium">F1</th>
                <th className="text-right px-5 py-3 font-medium">Recall</th>
                <th className="text-right px-5 py-3 font-medium">Precision</th>
              </tr>
            </thead>
            <tbody>
              {info.model_comparison.map((m) => (
                <tr
                  key={m.model}
                  className={`border-b border-[var(--color-border)] last:border-0 ${
                    m.model === "XGBoost" ? "bg-[var(--color-primary)]/5" : ""
                  }`}
                >
                  <td className="px-5 py-3 font-semibold flex items-center gap-2">
                    {m.model}
                    {m.model === "XGBoost" && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-primary)]/20 text-[var(--color-primary)]">
                        🏆 Winner
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-right font-mono">{m.roc_auc.toFixed(3)}</td>
                  <td className="px-5 py-3 text-right font-mono">{m.f1.toFixed(3)}</td>
                  <td className="px-5 py-3 text-right font-mono">{m.recall.toFixed(3)}</td>
                  <td className="px-5 py-3 text-right font-mono">{m.precision.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardBody>
      </Card>
    </div>
  );
}