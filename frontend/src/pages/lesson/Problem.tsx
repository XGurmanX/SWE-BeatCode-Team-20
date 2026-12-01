import { useState } from "react";
import ConsolePanel from "../../components/exercise/ConsolePanel";
import ProblemExplanation from "../../components/exercise/ProblemExplanation";
import type { ResultsTab } from "../../types/components/exercise/consolePanelTypes";
import { useVerticalSplit } from "../../components/exercise/useVerticalSplit";
import type { SandboxRunnerExecResult } from "../../types/borrowed/sandboxTypes";
import useExerciseOverview from "../../hooks/useExerciseOverview";
import { useParams } from "react-router"
import { Spinner } from "../../components/exercise/PanelParts";
import { useRunButton } from "../../hooks/useRunButton";
import type { AIOverview } from "../../types/borrowed/data/aiOverviewTypes";
import useAIOverviewButton from "../../hooks/useAIOverviewButton";
import { useSubmitButton } from "../../hooks/useSubmitButton";
import type { ProblemPageExecuteState, ProblemPageReviewState } from "../../types/pages/problemPageTypes";
import CodeEditor from "../../components/exercise/codeEditor/CodeEditor";


export default function Problem() {
  const starterCode = "";
  const [code, setCode] = useState(starterCode);
  const { unitId = "", lessonId = "", problemId = "" } = useParams();
  const { exerciseOverview, status: exerciseStatus } = useExerciseOverview(unitId, lessonId, problemId);
  const [dispatcherData, setDispatcherData] = useState<SandboxRunnerExecResult | null>(null);
  const [executeState, setExecuteState] = useState<ProblemPageExecuteState>("idle");
  const [reviewState, setReviewState] = useState<ProblemPageReviewState>("noCode");
  const [aiOverview, setAIOverview] = useState<AIOverview|null>(null);
  const [activeTab, setActiveTab] = useState<ResultsTab>("testcases");
  const [language, setLanguage] = useState<string>("javascript")
  const { setContainer, topStyle, bottomStyle, handleProps } = useVerticalSplit({ initial: 2 / 3, min: 0.25, max: 0.85 });
  const { handleRun } = useRunButton({
    unitId: unitId,
    lessonId: lessonId,
    problemId: problemId,
    setRunState: setExecuteState,
    onResult: setDispatcherData,
    setActiveTab,
    runTab: "output",
  });
  const { handleSubmit } = useSubmitButton({
    unitId: unitId,
    lessonId: lessonId,
    problemId: problemId,
    setRunState: setExecuteState,
    onResult: setDispatcherData,
    setActiveTab,
    runTab: "output",
  });
  const {handleAIOverview} = useAIOverviewButton({unitId, lessonId, problemId, setRunState: setReviewState, onResult: setAIOverview, setActiveTab, runTab: "ai"})

  return (
    <div className="flex h-full gap-2 p-2">
      <aside className="h-full w-1/3 min-w-80">
        {/* <ProblemExplanation exerciseOverview={exerciseOverview} status={exerciseStatus} /> */}
        {exerciseStatus === "Running" ? (
            <Spinner />
        ) : exerciseStatus === "Error" || !exerciseOverview ? (
            <p>Couldn't load this problem.</p>
        ) : (
            <ProblemExplanation exerciseOverview={exerciseOverview} />
        )}
      </aside>

      <div ref={setContainer} className="flex w-2/3 min-w-0 flex-col">
        {/* Editor: top pane (starts at 2/3, draggable) */}
        <CodeEditor 
        topStyle={topStyle}
        code={code}
        setCode={setCode}
        language={language}
        setLanguage={setLanguage}
        executeState={executeState}
        reviewState={reviewState}
        handleRun={handleRun}
        handleSubmit={handleSubmit}
        handleAIOverview={handleAIOverview}
        />

        {/* Drag handle. Double-click to reset. */}
        <div
          {...handleProps}
          className="group flex h-2 shrink-0 cursor-row-resize touch-none items-center justify-center"
        >
          <div className="h-0.5 w-10 rounded-full bg-border-strong transition-colors group-hover:w-16 group-hover:bg-primary group-active:bg-primary" />
        </div>

        {/* Console: bottom pane */}
        <section style={bottomStyle} className="min-h-0">
          <ConsolePanel
            dispatcherData={dispatcherData}
            executeState={executeState}
            reviewState={reviewState}
            aiOverview={aiOverview}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
        </section>
      </div>
    </div>
  );
}