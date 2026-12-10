import { useState, useEffect } from "react";
import { Sliders, Calculator, Zap } from "lucide-react";
import { Card, CardHeader, CardBody } from "../ui/Card";
import { Button } from "../ui/Button";
import { Field } from "../ui/Field";
import { Badge } from "../ui/Badge";
import { DEFAULT_FORM, FORM_SECTIONS, RISK_COLORS } from "../../lib/constants";
import { api } from "../../lib/api";

// Convert numbers to strings for controlled input display
const toInputStrings = (obj) =>
  Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, String(v)]));

// Parse back to numbers when sending to API (handles "1,3" and "1.3")
const parseNumeric = (obj) =>
  Object.fromEntries(
    Object.entries(obj).map(([k, v]) => {
      const n = parseFloat(String(v).replace(",", "."));
      return [k, isNaN(n) ? 0 : n];
    })
  );

export function SingleStudentView() {
  const [form, setForm] = useState(toInputStrings(DEFAULT_FORM));
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // What-if slider (this one is a real number, not a string)
  const [whatIfError, setWhatIfError] = useState(DEFAULT_FORM.avg_errors);
  const [whatIfResult, setWhatIfResult] = useState(null);

  const handleChange = (e) => {
    // Just store the raw string — no parsing, no truncation
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload = parseNumeric(form);
      setResult(await api.predict(payload));
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  // Debounced what-if prediction
  useEffect(() => {
    const timeout = setTimeout(async () => {
      try {
        const payload = { ...parseNumeric(form), avg_errors: whatIfError };
        setWhatIfResult(await api.predict(payload));
      } catch { /* ignore */ }
    }, 300);
    return () => clearTimeout(timeout);
  }, [whatIfError, form]);

  const riskColor = (r) => RISK_COLORS[r]?.text || "#10b981";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* LEFT — FORM */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sliders size={16} className="text-[var(--color-primary)]" />
            <h2>Student Metrics</h2>
          </div>
        </CardHeader>
        <CardBody>
          <form onSubmit={handlePredict} className="space-y-5">
            {FORM_SECTIONS.map((section) => (
              <div key={section.title}>
                <div className="text-[10px] uppercase tracking-wider text-[var(--color-text-dim)] font-semibold mb-2">
                  {section.title}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {section.fields.map((name) => (
                    <Field
                      key={name}
                      name={name}
                      value={form[name]}
                      onChange={handleChange}
                    />
                  ))}
                </div>
              </div>
            ))}

            <div className="pt-2">
              <Button
                type="submit"
                disabled={loading}
                className="w-full"
                size="lg"
              >
                <Calculator size={16} />
                {loading ? "Predicting..." : "Predict Risk"}
              </Button>
            </div>

            {error && (
              <div className="p-3 rounded-[var(--radius-md)] bg-[var(--color-risk-high-bg)] border border-[var(--color-risk-high)]/30 text-xs text-[var(--color-risk-high)]">
                {error}
              </div>
            )}
          </form>
        </CardBody>
      </Card>

      {/* RIGHT — RESULT + WHAT-IF */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <h2>Prediction Result</h2>
          </CardHeader>
          <CardBody>
            {!result ? (
              <div className="text-center py-8">
                <Calculator
                  size={32}
                  className="mx-auto mb-3 text-[var(--color-text-dim)]"
                />
                <p className="text-sm text-[var(--color-text-muted)]">
                  Fill in the metrics and click Predict.
                </p>
              </div>
            ) : (
              <div className="space-y-3 animate-fade-in">
                <div className="text-center">
                  <div
                    className="text-4xl font-bold font-mono mb-1"
                    style={{ color: riskColor(result.risk_level) }}
                  >
                    {(result.failure_probability * 100).toFixed(1)}%
                  </div>
                  <Badge variant={result.risk_level} className="text-xs">
                    {result.risk_level} RISK
                  </Badge>
                </div>
                <p className="text-xs text-center text-[var(--color-text-muted)]">
                  {result.message}
                </p>
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Zap size={16} className="text-[var(--color-primary)]" />
              <h2>What-If Simulator</h2>
            </div>
          </CardHeader>
          <CardBody>
            <p className="text-xs text-[var(--color-text-muted)] mb-4">
              Adjust the average errors and see how risk changes in real-time.
            </p>
            <div className="flex items-center justify-between mb-2 text-xs text-[var(--color-text-dim)] font-mono">
              <span>0</span>
              <span
                className="font-bold text-lg"
                style={{ color: "var(--color-primary)" }}
              >
                {whatIfError.toFixed(1)}
              </span>
              <span>10</span>
            </div>
            <input
              type="range"
              min="0"
              max="10"
              step="0.1"
              value={whatIfError}
              onChange={(e) => setWhatIfError(parseFloat(e.target.value))}
              className="w-full accent-[var(--color-primary)] cursor-pointer mb-4"
            />
            {whatIfResult && (
              <div className="text-center pt-3 border-t border-[var(--color-border)]">
                <div className="text-[10px] uppercase tracking-wider text-[var(--color-text-dim)] mb-1">
                  Simulated risk
                </div>
                <div
                  className="text-2xl font-bold font-mono"
                  style={{ color: riskColor(whatIfResult.risk_level) }}
                >
                  {(whatIfResult.failure_probability * 100).toFixed(1)}%
                </div>
                <Badge variant={whatIfResult.risk_level} className="mt-2">
                  {whatIfResult.risk_level}
                </Badge>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}