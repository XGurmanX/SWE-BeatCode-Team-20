export type Difficulty = "Easy" | "Medium" | "Hard";

export interface Example {
  input: string;
  output: string;
  explanation?: string;
}

export interface Problem {
  number: number;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  description: string;
  explanation: string;
  examples: Example[];
  constraints: string[];
}

export interface TestCase {
  id: string;
  input: Record<string, string>;
  expected: string;
}

export interface ExampleExplanation {
  problem: Problem;
  testCases: TestCase[];
  submissions: Record<string, string>;
}