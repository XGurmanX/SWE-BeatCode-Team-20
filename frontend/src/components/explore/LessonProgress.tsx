
// // import { useUnitTest } from "../../hooks/useUnitTest"; // adjust path

// type LessonStatus = "completed" | "in-progress" | "not-started";


// // Derive types from the hook so this file doesn't depend on type names it can't see.
// type UnitData = NonNullable<ReturnType<typeof useUnitTest>["unit"]>;
// export type LessonOverview = UnitData["lessonOverviews"][number];
// export type LessonProgress = ReturnType<typeof useUnitTest>["progress"][number];

// export type LessonWithProgress = LessonOverview & {
//   solved: number;
//   status: LessonStatus;
// };

// export function getLessonStatus(
//   p: LessonProgress | undefined,
//   solved: number,
//   numQuestions: number
// ): LessonStatus {
//   if (p?.lessonWatched && p?.exampleCompleted && solved >= numQuestions) {
//     return "completed";
//   }
//   if (p?.lessonWatched || p?.exampleCompleted || solved > 0) {
//     return "in-progress";
//   }
//   return "not-started";
// }

// export function buildLessons(
//   lessonOverviews: LessonOverview[],
//   progress: LessonProgress[]
// ): LessonWithProgress[] {
//   return lessonOverviews.map((lesson) => {
//     const p = progress.find((d) => d.lessonid === lesson.id);
//     const solved = p?.questionsCompleted ?? 0;
//     return { ...lesson, solved, status: getLessonStatus(p, solved, lesson.numQuestions) };
//   });
// }

// export function summarizeLessons(lessons: LessonWithProgress[]) {
//   return {
//     lessonsCompleted: lessons.filter((l) => l.status === "completed").length,
//     totalLessons: lessons.length,
//     problemsSolved: lessons.reduce((sum, l) => sum + l.solved, 0),
//     totalProblems: lessons.reduce((sum, l) => sum + l.numQuestions, 0),
//   };
// }