// export type Unit = { id: string; title: string; lessonsDone: number; lessonsTotal: number }
// export type Prerequisite = { from: string; to: string }


// export const topics: Unit[] = [
//   { id: 'arrays', title: 'Arrays & Hashing', lessonsDone: 3, lessonsTotal: 3 },
//   { id: 'two-pointer', title: 'Two Pointer', lessonsDone: 2, lessonsTotal: 3 },
//   { id: 'stack', title: 'Stack', lessonsDone: 1, lessonsTotal: 3 },
//   { id: 'sliding-window', title: 'Sliding Window', lessonsDone: 0, lessonsTotal: 3 },
//   { id: 'binary-search', title: 'Binary Search', lessonsDone: 0, lessonsTotal: 4 },
//   { id: 'linked-list', title: 'Linked List', lessonsDone: 0, lessonsTotal: 4 },
//   { id: 'trees', title: 'Trees', lessonsDone: 0, lessonsTotal: 5 },
//   { id: 'tries', title: 'Tries', lessonsDone: 0, lessonsTotal: 2 },
//   { id: 'heap', title: 'Heap / Priority Queue', lessonsDone: 0, lessonsTotal: 3 },
//   { id: 'backtracking', title: 'Backtracking', lessonsDone: 0, lessonsTotal: 4 },
//   { id: 'graphs', title: 'Graphs', lessonsDone: 0, lessonsTotal: 5 },
//   { id: '1d-dp', title: '1-D Dynamic Programming', lessonsDone: 0, lessonsTotal: 4 },
//   { id: 'intervals', title: 'Intervals', lessonsDone: 0, lessonsTotal: 2 },
//   { id: 'greedy', title: 'Greedy', lessonsDone: 0, lessonsTotal: 3 },
//   { id: 'advanced-graphs', title: 'Advanced Graphs', lessonsDone: 0, lessonsTotal: 4 },
//   { id: '2d-dp', title: '2-D Dynamic Programming', lessonsDone: 0, lessonsTotal: 4 },
//   { id: 'bit-manipulation', title: 'Bit Manipulation', lessonsDone: 0, lessonsTotal: 2 },
//   { id: 'math', title: 'Math & Geometry', lessonsDone: 0, lessonsTotal: 3 },
// ]

// export const prerequisites: Prerequisite[] = [
//   { from: 'arrays', to: 'two-pointer' },
//   { from: 'arrays', to: 'stack' },
//   { from: 'two-pointer', to: 'binary-search' },
//   { from: 'two-pointer', to: 'sliding-window' },
//   { from: 'two-pointer', to: 'linked-list' },
//   { from: 'binary-search', to: 'trees' },
//   { from: 'linked-list', to: 'trees' },
//   { from: 'trees', to: 'tries' },
//   { from: 'trees', to: 'heap' },
//   { from: 'trees', to: 'backtracking' },
//   { from: 'backtracking', to: 'graphs' },
//   { from: 'backtracking', to: '1d-dp' },
//   { from: 'heap', to: 'intervals' },
//   { from: 'heap', to: 'greedy' },
//   { from: 'heap', to: 'advanced-graphs' },
//   { from: 'graphs', to: 'advanced-graphs' },
//   { from: 'graphs', to: '2d-dp' },
//   { from: '1d-dp', to: '2d-dp' },
//   { from: '1d-dp', to: 'bit-manipulation' },
//   { from: 'bit-manipulation', to: 'math' },
// ]