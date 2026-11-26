import LessonCard from "./LessonCard";
// import type { LessonWithProgress } from "./LessonProgress";
import type { LessonOverview } from "../../testData/unitOverData";
type LessonListProps = {
  lessons: LessonOverview[];
  lessonsCompleted: number;
  totalLessons: number;
  onSelectLesson?: (lessonId: LessonOverview["id"]) => void;
};

export default function LessonList({
  lessons,
  lessonsCompleted,
  totalLessons,
  onSelectLesson,
}: LessonListProps) {
  return (
    <>
      <div className="flex items-baseline justify-between px-6 pb-4">
        <h3 className="text-lg font-semibold text-text">Lessons</h3>
        <p className="font-mono text-xs text-muted">
          {lessonsCompleted} of {totalLessons} complete
        </p>
      </div>

      <div className="flex flex-col gap-3 px-6 pb-6">
        {lessons.map((lesson, i) => (
          <LessonCard key={lesson.id} lesson={lesson} index={i} onSelect={onSelectLesson} />
        ))}
      </div>
    </>
  );
}