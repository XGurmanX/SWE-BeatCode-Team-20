export type LessonOverview = {
  id: string;
  title: string;
  description: string;
  time_estimate: string;
  numQuestions: number;
  // User progress (for the requesting user)
  lessonWatched?: boolean;
  exampleCompleted?: boolean;
  questionsCompleted: number;
  status: LessonStatus;
};


export type LessonStatus = "completed" | "in-progress" | "not-started";