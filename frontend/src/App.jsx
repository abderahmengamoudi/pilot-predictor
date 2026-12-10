import { useState, useEffect, useCallback } from "react";
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip, Legend,
  BarChart, Bar,
} from "recharts";

const API_URL = "http://127.0.0.1:8000";

const DEFAULT_FORM = {
  avg_errors: 2.0, max_errors: 5, min_errors: 0, std_errors: 1.2, median_errors: 2.0,
  avg_response_time: 2400, std_response_time: 400, avg_altitude_dev: 70,
  avg_decision_latency: 1.2, avg_heading_dev: 6, max_response_time: 3500,
  max_altitude_dev: 150, max_decision_latency: 2.5, total_errors: 22,
  total_sessions: 11, error_per_difficulty: 2.0, error_times_difficulty: 2.6,
  spike_count: 1, errors_slope: 0.0, spike_ratio: 0.09, error_range: 5,
  prior_flight_hours: 20, icao_english_level: 4, age: 24,
};

const TABS = [
  { id: "single", label: "🔮 Single Student" },
  { id: "cohort", label: "📊 Cohort View" },
  { id: "model", label: "🧠 Model Performance" },
];

export default function App() {
  const [view, setView] = useState("single");
  return (
    <div style={{ maxWidth: 1200, margin: "40px auto", fontFamily: "system-ui, sans-serif", padding: "0 20px" }}>
      <h1 style={{ color: "#1e3a8a", margin: 0 }}>✈️ Pilot Risk Predictor</h1>
      <p style={{ color: "#6b7280", marginTop: 4 }}>
        Early-warning system · 24 features · XGBoost · ROC-AUC 0.981
      </p>

      <div style={{ display: "flex", gap: 4, marginTop: 24, borderBottom: "2px solid #e5e7eb" }}>
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setView(t.id)}
            style={{
              padding: "10px 20px", border: "none",
              background: view === t.id ? "#1e3a8a" : "transparent",
              color: view === t.id ? "white" : "#6b7280",
              fontWeight: view === t.id ? "bold" : "normal",
              cursor: "pointer", borderRadius: "6px 6px 0 0", fontSize: 15,
            }}>
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 24 }}>
        {view === "single" && <SingleStudentView />}
        {view === "cohort" && <CohortView />}
        {view === "model" && <ModelPerformanceView />}
      </div>
    </div>
  );
}

/* ============================================================
   SINGLE STUDENT VIEW (with live what-if simulator)
   ============================================================ */
function SingleStudentView() {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [result, setResult] = useState(null);
  const [whatIfError, setWhatIfError] = useState(DEFAULT_FORM.avg_errors);
  const [whatIfResult, setWhatIfResult] = useState(null);

  // Real-time prediction for the "what-if" slider (debounced)
  useEffect(() => {
    const timeout = setTimeout(async () => {
      const payload = { ...form, avg_errors: whatIfError };
      try {
        const res = await fetch(`${API_URL}/predict`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) setWhatIfResult(await res.json());
      } catch { /* ignore */ }
    }, 250);
    return () => clearTimeout(timeout);
  }, [whatIfError, form]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: parseFloat(e.target.value) });

  const handlePredict = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(await res.text());
      setResult(await res.json());
    } catch (err) { alert("API error: " + err.message); }
  };

  const colorOf = (r) => r === "HIGH" ? "#ef4444" : r === "MEDIUM" ? "#f59e0b" : "#10b981";

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 30 }}>
      {/* LEFT: form */}
      <form onSubmit={handlePredict}>
        <Section title="Errors">
          {["avg_errors", "max_errors", "min_errors", "std_errors", "median_errors"].map((k) => (
            <Field key={k} name={k} value={form[k]} onChange={handleChange} />
          ))}
        </Section>
        <Section title="Telemetry">
          {["avg_response_time", "std_response_time", "avg_altitude_dev",
            "avg_decision_latency", "avg_heading_dev", "max_response_time",
            "max_altitude_dev", "max_decision_latency"].map((k) => (
            <Field key={k} name={k} value={form[k]} onChange={handleChange} />
          ))}
        </Section>
        <Section title="Aggregates">
          {["total_errors", "total_sessions", "error_per_difficulty",
            "error_times_difficulty", "spike_count", "errors_slope",
            "spike_ratio", "error_range"].map((k) => (
            <Field key={k} name={k} value={form[k]} onChange={handleChange} />
          ))}
        </Section>
        <Section title="Background">
          {["prior_flight_hours", "icao_english_level", "age"].map((k) => (
            <Field key={k} name={k} value={form[k]} onChange={handleChange} />
          ))}
        </Section>
        <button type="submit" style={{
          marginTop: 16, padding: 12, width: "100%",
          background: "#1e3a8a", color: "white", border: "none",
          borderRadius: 6, fontSize: 16, cursor: "pointer",
        }}>🔮 Predict Risk</button>
      </form>

      {/* RIGHT: result + what-if */}
      <div>
        <div style={{ padding: 20, border: "1px solid #e5e7eb", borderRadius: 8,
          background: "#f9fafb", textAlign: "center" }}>
          <h3 style={{ marginTop: 0 }}>Prediction Result</h3>
          {!result && <p style={{ color: "#9ca3af" }}>Click "Predict Risk" to see result.</p>}
          {result && (
            <>
              <div style={{ height: 180 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={[
                      { name: "Failure", value: result.failure_probability * 100 },
                      { name: "Success", value: 100 - result.failure_probability * 100 },
                    ]} innerRadius={55} outerRadius={75} startAngle={90} endAngle={-270} dataKey="value">
                      <Cell fill={colorOf(result.risk_level)} />
                      <Cell fill="#e5e7eb" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <h2 style={{ color: colorOf(result.risk_level), margin: "8px 0" }}>{result.risk_level} RISK</h2>
              <p style={{ fontSize: 14, color: "#374151", margin: 0 }}>{result.message}</p>
            </>
          )}
        </div>

        {/* What-If Simulator */}
        <div style={{ marginTop: 16, padding: 20, border: "2px solid #1e3a8a",
          borderRadius: 8, background: "#eff6ff" }}>
          <h3 style={{ marginTop: 0, color: "#1e3a8a" }}>🎛️ What-If Simulator</h3>
          <p style={{ fontSize: 13, color: "#4b5563", marginBottom: 12 }}>
            Drag to simulate: what if this student's avg errors changed?
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <span style={{ fontSize: 13, color: "#374151" }}>0</span>
            <input type="range" min="0" max="10" step="0.1"
              value={whatIfError}
              onChange={(e) => setWhatIfError(parseFloat(e.target.value))}
              style={{ flex: 1 }} />
            <span style={{ fontSize: 13, color: "#374151" }}>10</span>
          </div>
          <div style={{ fontSize: 15, fontWeight: "bold", color: "#1e3a8a", textAlign: "center" }}>
            avg_errors = {whatIfError.toFixed(1)}
          </div>
          {whatIfResult && (
            <div style={{ marginTop: 12, padding: 10, background: "white",
              borderRadius: 6, textAlign: "center" }}>
              <div style={{ fontSize: 12, color: "#6b7280" }}>Predicted risk:</div>
              <div style={{ fontSize: 24, fontWeight: "bold", color: colorOf(whatIfResult.risk_level) }}>
                {(whatIfResult.failure_probability * 100).toFixed(1)}%
              </div>
              <div style={{ fontSize: 12, color: colorOf(whatIfResult.risk_level), fontWeight: "bold" }}>
                {whatIfResult.risk_level}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: 16, padding: 12, background: "#f9fafb", borderRadius: 6 }}>
      <h3 style={{ marginTop: 0, marginBottom: 10, fontSize: 13,
        color: "#1e3a8a", textTransform: "uppercase", letterSpacing: 0.5 }}>{title}</h3>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {children}
      </div>
    </div>
  );
}

function Field({ name, value, onChange }) {
  return (
    <label style={{ display: "flex", justifyContent: "space-between",
      fontSize: 12, gap: 8 }}>
      <span style={{ color: "#374151" }}>{name.replace(/_/g, " ")}</span>
      <input type="number" step="0.01" name={name} value={value} onChange={onChange}
        style={{ width: 100, padding: 4, borderRadius: 4, border: "1px solid #d1d5db" }} />
    </label>
  );
}

/* ============================================================
   COHORT VIEW (unchanged from before)
   ============================================================ */
function CohortView() {
  const [data, setData] = useState(null);
  useEffect(() => {
    fetch(`${API_URL}/cohort`).then((r) => r.json()).then(setData)
      .catch(() => alert("API not reachable."));
  }, []);
  if (!data) return <p>Loading cohort...</p>;

  const badge = (r) => ({
    padding: "3px 10px", borderRadius: 999, fontSize: 12, fontWeight: "bold",
    color: "white", background: r === "HIGH" ? "#ef4444" : r === "MEDIUM" ? "#f59e0b" : "#10b981",
  });

  return (
    <div>
      <div style={{ display: "flex", gap: 16, marginBottom: 20 }}>
        <StatCard label="Total Students" value={data.total_students} color="#1e3a8a" />
        <StatCard label="🔴 High Risk" value={data.high_risk_count} color="#ef4444" />
        <StatCard label="🟠 Medium" value={data.medium_risk_count} color="#f59e0b" />
        <StatCard label="🟢 Low" value={data.low_risk_count} color="#10b981" />
      </div>
      <div style={{ maxHeight: 500, overflowY: "auto", border: "1px solid #e5e7eb", borderRadius: 6 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead style={{ position: "sticky", top: 0, background: "#1e3a8a", color: "white" }}>
            <tr>
              {["Rank", "Student", "Avg Err", "Max Err", "Std Err", "Prior Hrs", "ICAO", "Risk %", "Level"].map((h) => (
                <th key={h} style={{ padding: 10, textAlign: h === "Rank" || h === "Student" ? "left" : "right" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.students.map((s, i) => (
              <tr key={s.student_id} style={{ background: i % 2 === 0 ? "white" : "#f9fafb" }}>
                <td style={{ padding: "8px 10px" }}>{i + 1}</td>
                <td style={{ padding: "8px 10px", fontFamily: "monospace" }}>{s.student_id}</td>
                <td style={{ padding: "8px 10px", textAlign: "right" }}>{s.avg_errors}</td>
                <td style={{ padding: "8px 10px", textAlign: "right" }}>{s.max_errors}</td>
                <td style={{ padding: "8px 10px", textAlign: "right" }}>{s.std_errors}</td>
                <td style={{ padding: "8px 10px", textAlign: "right" }}>{s.prior_flight_hours}</td>
                <td style={{ padding: "8px 10px", textAlign: "right" }}>{s.icao_english_level}</td>
                <td style={{ padding: "8px 10px", textAlign: "right", fontWeight: "bold" }}>
                  {(s.failure_probability * 100).toFixed(1)}%
                </td>
                <td style={{ padding: "8px 10px", textAlign: "center" }}>
                  <span style={badge(s.risk_level)}>{s.risk_level}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div style={{ flex: 1, padding: 16, border: "1px solid #e5e7eb",
      borderRadius: 8, background: "#f9fafb", textAlign: "center" }}>
      <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: "bold", color }}>{value}</div>
    </div>
  );
}

/* ============================================================
   MODEL PERFORMANCE VIEW (NEW)
   ============================================================ */
function ModelPerformanceView() {
  const [info, setInfo] = useState(null);
  useEffect(() => {
    fetch(`${API_URL}/model-info`).then((r) => r.json()).then(setInfo)
      .catch(() => alert("API not reachable."));
  }, []);
  if (!info) return <p>Loading model info...</p>;

  const rocData = info.roc_curve.fpr.map((f, i) => ({
    fpr: f, tpr: info.roc_curve.tpr[i],
  }));

  return (
    <div>
      {/* Metadata cards */}
      <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
        <StatCard label="Algorithm" value={info.metadata.algorithm} color="#1e3a8a" />
        <StatCard label="Features" value={info.metadata.num_features} color="#1e3a8a" />
        <StatCard label="ROC-AUC" value={info.roc_curve.auc} color="#10b981" />
        <StatCard label="Train / Holdout" value={`${info.metadata.training_size} / ${info.metadata.holdout_size}`} color="#6b7280" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* ROC Curve */}
        <div style={{ padding: 20, border: "1px solid #e5e7eb", borderRadius: 8, background: "white" }}>
          <h3 style={{ marginTop: 0 }}>ROC Curve</h3>
          <p style={{ fontSize: 13, color: "#6b7280", marginTop: -4 }}>
            AUC = {info.roc_curve.auc}. Higher is better; 0.5 is random.
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={rocData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="fpr" label={{ value: "False Positive Rate", position: "insideBottom", offset: -10 }} type="number" domain={[0, 1]} />
              <YAxis label={{ value: "True Positive Rate", angle: -90, position: "insideLeft" }} domain={[0, 1]} />
              <ReTooltip />
              <Line type="monotone" dataKey="tpr" stroke="#1e3a8a" dot={false} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Feature Importance */}
        <div style={{ padding: 20, border: "1px solid #e5e7eb", borderRadius: 8, background: "white" }}>
          <h3 style={{ marginTop: 0 }}>Top 10 Features</h3>
          <p style={{ fontSize: 13, color: "#6b7280", marginTop: -4 }}>
            How much each feature contributes to the prediction.
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={info.feature_importance.slice(0, 10)}
              layout="vertical"
              margin={{ left: 40, right: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11 }} />
              <ReTooltip />
              <Bar dataKey="importance" fill="#1e3a8a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Confusion Matrix */}
      <div style={{ marginTop: 24, padding: 20, border: "1px solid #e5e7eb", borderRadius: 8, background: "white" }}>
        <h3 style={{ marginTop: 0 }}>Confusion Matrix (Holdout, threshold {info.metadata.threshold})</h3>
        <p style={{ fontSize: 13, color: "#6b7280" }}>
          Rows = actual, columns = predicted. Diagonal = correct predictions.
        </p>
        <div style={{ display: "inline-block", marginTop: 12 }}>
          <table style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th></th>
                <th style={{ padding: 12, background: "#1e3a8a", color: "white" }}>Predicted Pass</th>
                <th style={{ padding: 12, background: "#1e3a8a", color: "white" }}>Predicted Fail</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th style={{ padding: 12, background: "#1e3a8a", color: "white" }}>Actual Pass</th>
                <td style={{ padding: 20, textAlign: "center", background: "#d1fae5",
                  fontSize: 24, fontWeight: "bold" }}>{info.confusion_matrix[0][0]}</td>
                <td style={{ padding: 20, textAlign: "center", background: "#fee2e2",
                  fontSize: 24, fontWeight: "bold" }}>{info.confusion_matrix[0][1]}</td>
              </tr>
              <tr>
                <th style={{ padding: 12, background: "#1e3a8a", color: "white" }}>Actual Fail</th>
                <td style={{ padding: 20, textAlign: "center", background: "#fee2e2",
                  fontSize: 24, fontWeight: "bold" }}>{info.confusion_matrix[1][0]}</td>
                <td style={{ padding: 20, textAlign: "center", background: "#d1fae5",
                  fontSize: 24, fontWeight: "bold" }}>{info.confusion_matrix[1][1]}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Model comparison table */}
      <div style={{ marginTop: 24, padding: 20, border: "1px solid #e5e7eb", borderRadius: 8, background: "white" }}>
        <h3 style={{ marginTop: 0 }}>Model Comparison (from model.py)</h3>
        <p style={{ fontSize: 13, color: "#6b7280" }}>
          4 algorithms benchmarked on the same held-out data.
        </p>
        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 12, fontSize: 14 }}>
          <thead>
            <tr style={{ background: "#1e3a8a", color: "white" }}>
              <th style={{ padding: 10, textAlign: "left" }}>Model</th>
              <th style={{ padding: 10, textAlign: "right" }}>ROC-AUC</th>
              <th style={{ padding: 10, textAlign: "right" }}>F1</th>
              <th style={{ padding: 10, textAlign: "right" }}>Recall</th>
              <th style={{ padding: 10, textAlign: "right" }}>Precision</th>
            </tr>
          </thead>
          <tbody>
            {info.model_comparison.map((m) => (
              <tr key={m.model} style={{ background: m.model === "XGBoost" ? "#eff6ff" : "white", fontWeight: m.model === "XGBoost" ? "bold" : "normal" }}>
                <td style={{ padding: 10 }}>{m.model} {m.model === "XGBoost" && "🏆"}</td>
                <td style={{ padding: 10, textAlign: "right" }}>{m.roc_auc.toFixed(3)}</td>
                <td style={{ padding: 10, textAlign: "right" }}>{m.f1.toFixed(3)}</td>
                <td style={{ padding: 10, textAlign: "right" }}>{m.recall.toFixed(3)}</td>
                <td style={{ padding: 10, textAlign: "right" }}>{m.precision.toFixed(3)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}