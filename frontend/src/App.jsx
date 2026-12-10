import { useState } from "react";
import { AppShell } from "./components/layout/AppShell";
import { OverviewView } from "./components/views/OverviewView";
import { SingleStudentView } from "./components/views/SingleStudentView";
import { CohortView } from "./components/views/CohortView";
import { ModelPerformanceView } from "./components/views/ModelPerformanceView";
import { ToastContainer } from "./components/ui/Toast";

export default function App() {
  const [view, setView] = useState("overview");
  return (
    <>
      <AppShell active={view} onChange={setView}>
        {view === "overview" && <OverviewView onNavigate={setView} />}
        {view === "single" && <SingleStudentView />}
        {view === "cohort" && <CohortView />}
        {view === "model" && <ModelPerformanceView />}
      </AppShell>
      <ToastContainer />
    </>
  );
}