import type { LessonOverview } from "./lessonOverviewTypes";


export type UnitOverview = {
  id: string;
  title: string;
  description: string;
  totalLessons: number;
  lessonsComplete: number;
  totalExercises: number;
  exercisesComplete: number;
  lessonOverviews: LessonOverview[];
};