import { useCallback, useState, type PointerEvent as ReactPointerEvent } from "react";

interface Options {
  /** Starting share of the top pane, 0–1. */
  initial?: number;
  /** Smallest / largest share the top pane can be dragged to. */
  min?: number;
  max?: number;
}

/**
 * Draggable top/bottom split.
 * Pass `setContainer` as the `ref` of the flex-col wrapper, `topStyle` / `bottomStyle` on the two panes,
 * and `handleProps` on the divider element between them.
 */
export function useVerticalSplit({ initial = 2 / 3, min = 0.2, max = 0.85 }: Options = {}) {
  // The container element is kept in state (via a callback ref) instead of useRef.
  // Nothing returned is a ref or named like one ("...Ref"), so the React Compiler
  // lint rule lets the page read these values during render.
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [ratio, setRatio] = useState(initial);

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!container) return;
      e.preventDefault();

      const handle = e.currentTarget;
      handle.setPointerCapture(e.pointerId); // keep receiving moves even over Monaco

      const onMove = (ev: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        const next = (ev.clientY - rect.top) / rect.height;
        setRatio(Math.min(max, Math.max(min, next)));
      };
      const onUp = () => {
        handle.removeEventListener("pointermove", onMove);
        handle.removeEventListener("pointerup", onUp);
        handle.removeEventListener("pointercancel", onUp);
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      };

      handle.addEventListener("pointermove", onMove);
      handle.addEventListener("pointerup", onUp);
      handle.addEventListener("pointercancel", onUp);
      document.body.style.cursor = "row-resize";
      document.body.style.userSelect = "none";
    },
    [container, min, max]
  );

  return {
    setContainer,
    ratio,
    topStyle: { flex: `${ratio} 1 0` },
    bottomStyle: { flex: `${1 - ratio} 1 0` },
    handleProps: {
      onPointerDown,
      onDoubleClick: () => setRatio(initial), // double-click resets
      role: "separator",
      "aria-orientation": "horizontal" as const,
      "aria-valuenow": Math.round(ratio * 100),
    },
  };
}