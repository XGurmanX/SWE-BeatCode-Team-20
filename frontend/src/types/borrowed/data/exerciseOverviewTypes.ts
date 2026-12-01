//Exercise, Problem, and Question get used interchangeably, making this file a tad confusing.
//These types are related to getting the problem overview from the backend
export type ExerciseOverview = {
    number: number,
    title: string,
    difficulty: Difficulty,
    tags: string[],
    description: string,
    examples: ExerciseSample[],
    constraints: string[]
}

export type Difficulty = "Easy" | "Medium" | "Hard"

export type ExerciseSample = {
    input: string,
    output: string,
    explanation?: string
}

