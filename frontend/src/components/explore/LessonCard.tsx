// import type { LessonWithProgress } from "./LessonProgress";
// import type { LessonOverview, LessonSta } from "./LessonProgress";
// type LessonStatus = "completed" | "in-progress" | "not-started";

import type { LessonOverview, LessonStatus } from "../../testData/unitOverData";

const statusStyles: Record<
  LessonStatus,
  { card: string; label: string; labelText: string; bar: string }
> = {
  completed: {
    card: "border-success/60",
    label: "text-success",
    labelText: "Completed",
    bar: "bg-success",
  },
  "in-progress": {
    card: "border-primary bg-primary/5",
    label: "text-primary",
    labelText: "In Progress",
    bar: "bg-primary",
  },
  "not-started": {
    card: "border-border-strong",
    label: "text-muted",
    labelText: "Not Started",
    bar: "bg-border-strong",
  },
};

type LessonCardProps = {
  lesson: LessonOverview;
  index: number;
  onSelect?: (lessonId: LessonOverview["id"]) => void;
};

export default function LessonCard({ lesson, index, onSelect }: LessonCardProps) {

  const s = statusStyles[lesson.status];
  const pct = lesson.numQuestions > 0 ? Math.round((lesson.questionsCompleted / lesson.numQuestions) * 100) : 0;

  return (
    <button
      type="button"
      onClick={() => onSelect?.(lesson.id)}
      className={`group flex flex-col gap-2 text-left border rounded-lg p-4 transition-colors hover:border-primary ${s.card}`}
    >
      <div className="flex items-center justify-between">
        <span className={`font-mono text-xs font-semibold uppercase tracking-wider ${s.label}`}>
          {s.labelText}
        </span>
        <span className="font-mono text-xs text-muted">{lesson.time_estimate}</span>
      </div>

      <h4 className="font-semibold text-text group-hover:text-primary transition-colors">
        Lesson {index + 1}: {lesson.title}
      </h4>

      <p className="text-sm text-muted line-clamp-2">{lesson.description}</p>

      <div className="flex items-center gap-3 mt-1">
        <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
          <div className={`h-full rounded-full ${s.bar}`} style={{ width: `${pct}%` }} />
        </div>
        <span className="font-mono text-xs text-muted">
          {lesson.questionsCompleted}/{lesson.numQuestions}
        </span>
      </div>
    </button>
  );
}