// // Shared data shapes for the exercise page. Agree on these with the backend team.

// export type Difficulty = "Easy" | "Medium" | "Hard";

// export interface Example {
//   input: string;
//   output: string;
//   explanation?: string;
// }

// export interface Problem {
//   number?: number;
//   title: string;
//   difficulty?: Difficulty;
//   tags?: string[];
//   /** Blank lines = new paragraph, `backticks` = inline code. */
//   description?: string;
//   examples?: Example[];
//   constraints?: string[];
// }

// export interface TestCase {
//   id: string;
//   /** Parameter name -> value as displayed, e.g. { nums: "[2,7,11,15]", target: "9" } */
//   input: Record<string, string>;
//   expected: string;
// }

// export type ResultStatus = "passed" | "failed" | "error";

// export interface TestResult {
//   testCaseId: string;
//   status: ResultStatus;
//   output?: string;
//   stdout?: string;
//   error?: string;
//   runtimeMs?: number;
// }

// export type Complexity = string | { value: string; explanation?: string };

// export interface AIOverview {
//   status: "idle" | "loading" | "ready" | "error";
//   error?: string;
//   review?: string;
//   hint?: string;
//   timeComplexity?: Complexity;
//   spaceComplexity?: Complexity;
// }

// export type ResultsTab = "testcases" | "output" | "ai";