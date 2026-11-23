export type UnitOverview = {id: string; title: string; description: string; totalLessons: number, lessonsCompleted: number, totalExercises: number, exercisesCompleted: number, lessonOverviews: LessonOverview[]}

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

const MOCK_USER_ID = "12345678";

export const mockUnitOverviews: UnitOverview[] = [
  {
    id: "arrays",
    title: "Arrays",
    description:
      "Master the most fundamental data structure in programming. Learn how arrays are stored in memory, how to traverse and manipulate them efficiently, and the core patterns that unlock hundreds of interview problems.",
    totalLessons: 10,
    lessonsCompleted: 3,
    totalExercises: 30,
    exercisesCompleted: 9,
      lessonOverviews: [
      {
        id: "array-basics",
        title: "Array Fundamentals",
        description:
          "Understand how arrays work under the hood: contiguous memory, indexing, and the time complexity of common operations like access, insertion, and deletion.",
        time_estimate: "20 min",
        numQuestions: 3,
      },
      {
        id: "array-traversal",
        title: "Traversal & Iteration",
        description:
          "Practice iterating forwards, backwards, and in steps. Learn to track running values like sums, maximums, and counts in a single pass.",
        time_estimate: "25 min",
        numQuestions: 3,
      },
      {
        id: "array-two-pointers",
        title: "Two Pointers",
        description:
          "Use two indices moving toward each other or in the same direction to solve problems like pair sums, reversing, and removing duplicates in O(n) time.",
        time_estimate: "40 min",
        numQuestions: 3,
      },
      {
        id: "array-sliding-window",
        title: "Sliding Window",
        description:
          "Efficiently process contiguous subarrays with fixed and variable-size windows. Tackle problems like maximum subarray sum and longest substring constraints.",
        time_estimate: "45 min",
        numQuestions: 3,
      },
      {
        id: "array-prefix-sums",
        title: "Prefix Sums",
        description:
          "Precompute cumulative sums to answer range queries in constant time, and combine prefix sums with hash maps to count subarrays matching a target.",
        time_estimate: "35 min",
        numQuestions: 3,
      },
      {
        id: "array-hashing",
        title: "Arrays & Hash Maps",
        description:
          "Pair arrays with hash maps and sets to detect duplicates, count frequencies, and solve classics like Two Sum and Group Anagrams.",
        time_estimate: "40 min",
        numQuestions: 3,
      },
      {
        id: "array-sorting",
        title: "Sorting-Based Techniques",
        description:
          "Learn when sorting first simplifies a problem. Cover built-in sorts, custom comparators, merging intervals, and the trade-offs of O(n log n) preprocessing.",
        time_estimate: "35 min",
        numQuestions: 3,
      },
      {
        id: "array-in-place",
        title: "In-Place Manipulation",
        description:
          "Modify arrays without extra space: rotating, partitioning, moving zeroes, and the Dutch National Flag algorithm.",
        time_estimate: "30 min",
        numQuestions: 3,
      },
      {
        id: "array-2d",
        title: "2D Arrays & Matrices",
        description:
          "Navigate grids row by row and column by column. Solve spiral traversal, matrix rotation, and set-matrix-zeroes problems.",
        time_estimate: "45 min",
        numQuestions: 3,
      },
      {
        id: "array-review",
        title: "Unit Review: Mixed Practice",
        description:
          "Put it all together with a mixed set of problems that require choosing the right array technique on your own.",
        time_estimate: "60 min",
        numQuestions: 3,
      },
    ],
  },
];

export const mockUserLessonData: UserLessonData[] = [
  {
    lessonid: "array-basics",
    userid: MOCK_USER_ID,
    lessonWatched: true,
    exampleCompleted: true,
    questionsCompleted: 3, // of 4
  },
  {
    lessonid: "array-traversal",
    userid: MOCK_USER_ID,
    lessonWatched: true,
    exampleCompleted: true,
    questionsCompleted: 3, // of 5
  },
 
  {
    lessonid: "array-two-pointers",
    userid: MOCK_USER_ID,
    lessonWatched: true,
    exampleCompleted: true,
    questionsCompleted: 3, // of 6
  },
  {
    lessonid: "array-sliding-window",
    userid: MOCK_USER_ID,
    lessonWatched: true,
    exampleCompleted: true,
    questionsCompleted: 3, // of 6
  },
 
  {
    lessonid: "array-hashing",
    userid: MOCK_USER_ID,
    lessonWatched: true,
    questionsCompleted: 2,
  },
 
  // Not started (optional fields omitted)
  { lessonid: "array-prefix-sums", userid: MOCK_USER_ID, questionsCompleted: 0 },
  { lessonid: "array-sorting", userid: MOCK_USER_ID, questionsCompleted: 0 },
  { lessonid: "array-in-place", userid: MOCK_USER_ID, questionsCompleted: 0 },
  { lessonid: "array-2d", userid: MOCK_USER_ID, questionsCompleted: 0 },
  { lessonid: "array-review", userid: MOCK_USER_ID, questionsCompleted: 0 },
];