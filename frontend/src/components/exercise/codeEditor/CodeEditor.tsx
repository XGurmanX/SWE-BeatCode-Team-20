import { LANGUAGES, EDITOR_THEME, EDITOR_OPTIONS, defineTheme,  } from "./data"
import { Editor } from "@monaco-editor/react"
import type { Dispatch, SetStateAction } from "react"
import type { ProblemPageExecuteState, ProblemPageReviewState } from "../../../types/pages/problemPageTypes"


interface CodeEditorProps {
    topStyle: {
        flex: string,
    },
    code: string,
    setCode: Dispatch<SetStateAction<string>>,
    language: string,
    setLanguage: Dispatch<SetStateAction<string>>,
    executeState: ProblemPageExecuteState,
    reviewState: ProblemPageReviewState,
    handleRun: (code: string, language: string) => Promise<void>,
    handleSubmit: (code: string, language: string) => Promise<void>,
    handleAIOverview: (code: string, language: string) => Promise<void>,
}


export default function CodeEditor({topStyle, code, setCode, language, setLanguage, executeState, reviewState, handleRun, handleSubmit, handleAIOverview}: CodeEditorProps) {

    return(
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
    )
}