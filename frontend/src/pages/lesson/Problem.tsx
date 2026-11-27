import Editor, { type BeforeMount, type EditorProps } from "@monaco-editor/react";
import { useState } from "react";
import ConsolePanel from "../../components/exercise/ConsolePanel";
import ProblemExplanation from "../../components/exercise/ProblemExplanation";
import { mockTestCases } from "../../testData/exerciseData";
import type { ResultsTab } from "../../testData/exerciseTypes";
import { useVerticalSplit } from "../../components/exercise/useVerticalSplit";
import type { SandboxRunnerExecResult } from "../../testData/dispatcherAPITypes";
import useExerciseOverview from "../../hooks/useExerciseOverview";
import { useParams } from "react-router"
import { Spinner } from "../../components/exercise/PanelParts";
import { useRunButton } from "../../hooks/useRunButton";
import type{ AIOverview } from "../../hooks/useAIOverview";
import useAIOverviewButton from "../../hooks/useAIOverviewButton";
import { useSubmitButton } from "../../hooks/useSubmitButton";


const LANGUAGES = [
  { id: "javascript", label: "JavaScript" },
  { id: "python", label: "Python" },
  { id: "c", label: "C" },
] as const;

// Monaco theme. Colours live as CSS variables in index.css (:root, --editor-*).
const EDITOR_THEME = "beatcode-dark";

// Monaco colour key -> CSS variable that holds its hex value.
const EDITOR_COLOR_VARS: Record<string, string> = {
  "editor.background": "--editor-bg",
  "editor.foreground": "--editor-fg",
  "editor.lineHighlightBackground": "--editor-line-highlight",
  "editor.lineHighlightBorder": "--editor-line-highlight-border",
  "editorLineNumber.foreground": "--editor-line-number",
  "editorLineNumber.activeForeground": "--editor-line-number-active",
  "editorCursor.foreground": "--editor-cursor",
  "editor.selectionBackground": "--editor-selection",
  "editor.inactiveSelectionBackground": "--editor-selection-inactive",
  "editorIndentGuide.background1": "--editor-indent-guide",
  "editorIndentGuide.activeBackground1": "--editor-indent-guide-active",
  "editorWidget.background": "--editor-widget-bg",
  "editorWidget.border": "--editor-widget-border",
  "editorSuggestWidget.selectedBackground": "--editor-suggest-selected",
  "scrollbarSlider.background": "--editor-scrollbar",
  "scrollbarSlider.hoverBackground": "--editor-scrollbar-hover",
  "scrollbarSlider.activeBackground": "--editor-scrollbar-active",
};

const defineTheme: BeforeMount = (monaco) => {
  const styles = getComputedStyle(document.documentElement);
  const colors: Record<string, string> = {};
  for (const [key, cssVar] of Object.entries(EDITOR_COLOR_VARS)) {
    const value = styles.getPropertyValue(cssVar).trim();
    if (value) colors[key] = value; // missing vars fall back to vs-dark
  }

  monaco.editor.defineTheme(EDITOR_THEME, {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors,
  });
};

const EDITOR_OPTIONS: EditorProps["options"] = {
  fontSize: 14,
  fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
  fontLigatures: true,
  lineHeight: 22,
  tabSize: 2,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  padding: { top: 12, bottom: 12 },
  lineNumbersMinChars: 3,
  renderLineHighlight: "line",
  smoothScrolling: true,
  cursorBlinking: "smooth",
  cursorSmoothCaretAnimation: "on",
  bracketPairColorization: { enabled: true },
  guides: { indentation: true, bracketPairs: false },
  overviewRulerLanes: 0,
  overviewRulerBorder: false,
  hideCursorInOverviewRuler: true,
  scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8, useShadows: false },
  fixedOverflowWidgets: true,
  automaticLayout: true, // re-measure when the flex layout resizes
};


export type ProblemPageExecuteState = "idle" | "running" | "done" | "requestError" | "submitting"
export type ProblemPageReviewState = "idle" | "reviewing" | "done" | "requestError" | "noCode"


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
        <section style={topStyle} className="flex min-h-0 flex-col overflow-hidden rounded-lg border border-border bg-surface">
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-border px-4">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-muted">Code</span>
              <div className="relative">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  disabled={executeState == "submitting" || executeState == "running" || reviewState == "reviewing"}
                  aria-label="Language"
                  className="cursor-pointer appearance-none rounded border border-border bg-bg py-0.5 pl-2 pr-6 font-mono text-xs text-muted [color-scheme:dark] transition-colors hover:border-border-strong hover:text-text focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.label}
                    </option>
                  ))}
                </select>
                <svg
                  className="pointer-events-none absolute right-1.5 top-1/2 size-3 -translate-y-1/2 text-muted"
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <path d="M3 4.5 6 7.5 9 4.5" />
                </svg>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => { handleAIOverview(code, language) }}
                className="rounded-md px-3 py-1.5 text-sm text-muted transition-colors hover:bg-border/50 hover:text-text"
                disabled={executeState == "submitting" || executeState == "running" || reviewState == "reviewing"}
              >
                {reviewState == "reviewing" ? "Reviewing..." : "Review"}
              </button>
              <button
                type="button"
                onClick={() => { handleRun(code, language) }}
                className="rounded-md px-3 py-1.5 text-sm text-muted transition-colors hover:bg-border/50 hover:text-text"
                disabled={executeState == "submitting" || executeState == "running" || reviewState == "reviewing"}
              >
                {executeState == "running" ? "Running..." : "Run"}
              </button>
              <button
                type="button"
                onClick={() => handleSubmit(code, language)}
                disabled={executeState == "submitting" || executeState == "running" || reviewState == "reviewing"}
                className="rounded-md bg-primary px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {executeState == "submitting" ? "Submitting…" : "Submit"}
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1">
            <Editor
              height="100%"
              defaultLanguage="javascript"
              value={code}
              onChange={(value) => setCode(value ?? "")}
              theme={EDITOR_THEME}
              beforeMount={defineTheme}
              options={EDITOR_OPTIONS}
              loading={<div className="text-sm text-muted">Loading editor…</div>}
              language={language}
            />
          </div>
        </section>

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
            testCases={mockTestCases}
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