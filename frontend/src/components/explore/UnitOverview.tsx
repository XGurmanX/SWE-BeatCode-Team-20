import { useUnitTest } from "../../hooks/useUnitTest"; // adjust path
import UnitHeader from "./UnitHeader";
import UnitStats from "./UnitStats";
import UnitDescription from "./UnitDescription";
import LessonList from "./LessonList";
import { buildLessons, summarizeLessons } from "./LessonProgress";
import { useNavigate } from "react-router";

type UnitOverviewProp = {
  unitId: string;
};


export default function UnitOverview({ unitId }: UnitOverviewProp) {

  const { unit, progress } = useUnitTest(unitId, "12345678");
  
  const navigate = useNavigate();

  const handleSelectLesson = (lessonId: string) => {
    navigate(`/unit/${unitId}/lesson/${lessonId}/video`);
  };

  
  if (!unit) return null;

  const lessons = buildLessons(unit.lessonOverviews, progress);
  const { lessonsCompleted, totalLessons, problemsSolved, totalProblems } = summarizeLessons(lessons);
  const difficulty = "Beginner"; // not in UnitOverview yet

  return (
    <section className="flex flex-col h-full bg-surface">
      <UnitHeader title={unit.title} />

      <div className="flex-1 min-h-0 overflow-y-auto scrollbar-themed">
        <UnitStats
          lessonsCompleted={lessonsCompleted}
          totalLessons={totalLessons}
          problemsSolved={problemsSolved}
          totalProblems={totalProblems}
          difficulty={difficulty}
        />

        <div className="border-b border-border" />

        <UnitDescription description={unit.description} />

        <LessonList
          lessons={lessons}
          lessonsCompleted={lessonsCompleted}
          totalLessons={totalLessons}
          onSelectLesson={handleSelectLesson}
        />
      </div>
    </section>
  );
}