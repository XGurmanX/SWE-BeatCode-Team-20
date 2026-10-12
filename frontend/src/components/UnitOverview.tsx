import { useUnit } from "../hooks/useUnit";

type LessonStatus = "completed" | "in-progress" | "not-started";
type UnitOverviewProp = {unitId: string}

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

export default function UnitOverview({ unitId }: UnitOverviewProp) {
  const { unit, progress } = useUnit(unitId, "12345678");
  if (!unit) return null;

  const lessons = unit.lessonOverviews.map((lesson) => {
    const p = progress.find((d) => d.lessonid === lesson.id);
    const solved = p?.questionsCompleted ?? 0;

    let status: LessonStatus = "not-started";
    if (p?.lessonWatched && p?.exampleCompleted && solved >= lesson.numQuestions) {
      status = "completed";
    } else if (p?.lessonWatched || p?.exampleCompleted || solved > 0) {
      status = "in-progress";
    }

    return { ...lesson, solved, status };
  });

  const lessonsCompleted = lessons.filter((l) => l.status === "completed").length;
  const totalLessons = lessons.length;
  const problemsSolved = lessons.reduce((sum, l) => sum + l.solved, 0);
  const totalProblems = lessons.reduce((sum, l) => sum + l.numQuestions, 0);
  const difficulty = "Beginner"; // not in UnitOverview yet

  return (
    <section className="flex flex-col h-full bg-surface">
      {/* Title (fixed) */}
      <div className="shrink-0 px-6 pt-6 pb-5 border-b border-border">
        <p className="font-mono text-xs text-muted tracking-wide">Unit Overview</p>
        <h2 className="mt-1 text-3xl font-bold text-text">{unit.title}</h2>
      </div>

      {/* Everything else (scrolls) */}
      <div className="flex-1 min-h-0 overflow-y-auto scrollbar-themed">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 p-6">
          <div className="bg-bg border border-border rounded-lg p-3">
            <p className="font-mono text-xs text-muted">Lessons Completed</p>
            <p className="mt-1 font-mono text-text">{lessonsCompleted}/{totalLessons}</p>
          </div>
          <div className="bg-bg border border-border rounded-lg p-3">
            <p className="font-mono text-xs text-muted">Problems Solved</p>
            <p className="mt-1 font-mono text-text">{problemsSolved}/{totalProblems}</p>
          </div>
          <div className="bg-bg border border-border rounded-lg p-3">
            <p className="font-mono text-xs text-muted">Difficulty</p>
            <p className="mt-1 font-mono text-success">{difficulty}</p>
          </div>
        </div>

        <div className="border-b border-border" />

        {/* Description */}
        <div className="flex flex-col gap-3 p-6 pb-4">
          <h3 className="text-lg font-semibold text-text">Description</h3>
          <div className="bg-bg border border-border rounded-lg p-4">
            <p className="font-mono text-sm leading-relaxed text-muted">{unit.description}</p>
          </div>

          <div className="flex items-baseline justify-between mt-2">
            <h3 className="text-lg font-semibold text-text">Lessons</h3>
            <p className="font-mono text-xs text-muted">
              {lessonsCompleted} of {totalLessons} complete
            </p>
          </div>
        </div>

        {/* Lessons */}
        <div className="flex flex-col gap-3 px-6 pb-6">
          {lessons.map((lesson, i) => {
            const s = statusStyles[lesson.status];
            const pct = Math.round((lesson.solved / lesson.numQuestions) * 100);

            return (
              <button
                key={lesson.id}
                className={`group flex flex-col gap-2 text-left border rounded-lg p-4 transition-colors hover:border-primary ${s.card}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-mono text-xs font-semibold uppercase tracking-wider ${s.label}`}>
                    {s.labelText}
                  </span>
                  <span className="font-mono text-xs text-muted">{lesson.time_estimate}</span>
                </div>

                <h4 className="font-semibold text-text group-hover:text-primary transition-colors">
                  Lesson {i + 1}: {lesson.title}
                </h4>

                <p className="text-sm text-muted line-clamp-2">{lesson.description}</p>

                <div className="flex items-center gap-3 mt-1">
                  <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${s.bar}`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="font-mono text-xs text-muted">
                    {lesson.solved}/{lesson.numQuestions}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}