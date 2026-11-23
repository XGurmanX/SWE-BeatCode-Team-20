import StatCard from "./StatCard";

type UnitStatsProps = {
  lessonsCompleted: number;
  totalLessons: number;
  problemsSolved: number;
  totalProblems: number;
  difficulty: string;
};

export default function UnitStats({
  lessonsCompleted,
  totalLessons,
  problemsSolved,
  totalProblems,
  difficulty,
}: UnitStatsProps) {
  return (
    <div className="grid grid-cols-3 gap-3 p-6">
      <StatCard label="Lessons Completed" value={`${lessonsCompleted}/${totalLessons}`} />
      <StatCard label="Problems Solved" value={`${problemsSolved}/${totalProblems}`} />
      <StatCard label="Difficulty" value={difficulty} valueClassName="text-success" />
    </div>
  );
}