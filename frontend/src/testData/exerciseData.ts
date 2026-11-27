// // Sample data for previewing the components. Shapes are defined in types.ts.
// import type { AIOverview, Problem, TestCase, TestResult } from "./exerciseTypes";
// export const mockProblem: Problem = {
//   number: 1,
//   title: "Two Sum",
//   difficulty: "Easy",
//   tags: ["Array", "Hash Table"],
//   description:
//     "Given an array of integers `nums` and an integer `target`, return the indices of the two numbers that add up to `target`.\n\nEach input has exactly one solution, and you can't use the same element twice.\n\nThe answer can be returned in any order.",
//   examples: [
//     {
//       input: "nums = [2,7,11,15], target = 9",
//       output: "[0,1]",
//       explanation: "nums[0] + nums[1] = 2 + 7 = 9, so we return [0, 1].",
//     },
//     { input: "nums = [3,2,4], target = 6", output: "[1,2]" },
//   ],
//   constraints: [
//     "`2 <= nums.length <= 10^4`",
//     "`-10^9 <= nums[i] <= 10^9`",
//     "`-10^9 <= target <= 10^9`",
//     "Only one valid answer exists.",
//   ],
// };

// export const mockTestCases: TestCase[] = [
//   { id: "tc1", input: { nums: "[2,7,11,15]", target: "9" }, expected: "[0,1]" },
//   { id: "tc2", input: { nums: "[3,2,4]", target: "6" }, expected: "[1,2]" },
//   { id: "tc3", input: { nums: "[3,3]", target: "6" }, expected: "[0,1]" },
// ];

// export const mockResults: TestResult[] = [
//   { testCaseId: "tc1", status: "passed", output: "[0,1]", runtimeMs: 3 },
//   { testCaseId: "tc2", status: "passed", output: "[1,2]", runtimeMs: 2, stdout: "checking 3, 2" },
//   { testCaseId: "tc3", status: "failed", output: "[]", runtimeMs: 2 },
// ];

// export const mockAIOverview: AIOverview = {
//   status: "ready",
//   review:
//     "Your nested loop is correct for most inputs, but the inner loop starts at `j = i + 1` only after you've already skipped equal values, which is why `[3,3]` returns an empty array.\n\nThe brute-force approach also checks every pair, which will be slow near the upper limit of `nums.length`.",
//   hint:
//     "As you walk the array, what if you remembered every number you've already seen and where it was? For each `num`, you only need to know whether `target - num` has appeared before.",
//   timeComplexity: { value: "O(n²)", explanation: "Every pair of elements is compared." },
//   spaceComplexity: { value: "O(1)", explanation: "Only loop indices are stored." },
// };