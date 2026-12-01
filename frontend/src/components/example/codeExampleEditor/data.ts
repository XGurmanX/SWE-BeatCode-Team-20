import { type BeforeMount, type EditorProps } from "@monaco-editor/react";


export const LANGUAGES = [
  { id: "javascript", label: "JavaScript" },
  { id: "python", label: "Python" },
  { id: "c", label: "C" },
] as const;

// Monaco theme. Colours live as CSS variables in index.css (:root, --editor-*).
export const EDITOR_THEME = "beatcode-dark";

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

export const defineTheme: BeforeMount = (monaco) => {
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


export const EDITOR_OPTIONS: EditorProps["options"] = {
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

export const exampleCode: Record<string ,string> = {
  javascript: "console.log(process.argv[2]+process.argv[3])",
  python: "import sys\n\nprint(sys.argv[1] + sys.argv[2])",
  c: `#include <stdio.h>\n\nint main(int argc, char *argv[]) {\n    if (argc < 3) {\n        fprintf(stderr, "usage: %s <a> <b>\\n", argv[0]);\n        return 1;\n    }\n    printf("%s%s\\n", argv[1], argv[2]);\n    return 0;\n}`
}