// import { useUnitTest } from "../../hooks/useUnitTest"; // adjust path
import UnitHeader from "./UnitHeader";
import UnitStats from "./UnitStats";
import UnitDescription from "./UnitDescription";
import LessonList from "./LessonList";
// import { buildLessons, summarizeLessons } from "./LessonProgress";
import { useNavigate } from "react-router";
import useUnitOverview from "../../hooks/useUnitOverview";
import { Spinner } from "../exercise/PanelParts";

type UnitOverviewProp = {
  unitId: string;
};


export default function UnitOverview({ unitId }: UnitOverviewProp) {

  const { unitOverview, status: unitOverviewStatus } = useUnitOverview(unitId, "test-user");
  
  const navigate = useNavigate();

  const handleSelectLesson = (lessonId: string) => {
    navigate(`/unit/${unitId}/lesson/${lessonId}/video`);
  };

  
  if (unitOverviewStatus == "Running") return <Spinner />;
  if (unitOverviewStatus == "Error" || !unitOverview) return <h3>Cannot display unit overview</h3>

  // const lessons = buildLessons(unit.lessonOverviews, progress);
  // const { lessonsCompleted, totalLessons, problemsSolved, totalProblems } = summarizeLessons(lessons);
  console.log()

  const lessons = unitOverview.lessonOverviews
  const difficulty = "Beginner"; // not in UnitOverview yet
  const totalLessons = unitOverview.totalLessons
  const lessonsCompleted = unitOverview.lessonsComplete
  const exercisesCompleted = unitOverview.exercisesComplete
  const exercisesTotal = unitOverview.totalExercises

  return (
    <section className="flex flex-col h-full bg-surface">
      <UnitHeader title={unitOverview.title} />

      <div className="flex-1 min-h-0 overflow-y-auto scrollbar-themed">
        <UnitStats
          lessonsCompleted={lessonsCompleted}
          totalLessons={totalLessons}
          problemsSolved={exercisesCompleted} // Yeah I definitely won't pay for inconsistent naming
          totalProblems={exercisesTotal} // This is fine
          difficulty={difficulty}
        />

        <div className="border-b border-border" />

        <UnitDescription description={unitOverview.description} />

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