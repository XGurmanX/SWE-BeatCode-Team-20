import { TestCase, QuestionId } from "./sandbox";

const TEST_CASE_FLOAT_ACCURACY = 10 ** 5;

const floatTestCaseInterpreter = (stdout: string) => {
    return Math.round(parseFloat(stdout.trim()) * TEST_CASE_FLOAT_ACCURACY) / TEST_CASE_FLOAT_ACCURACY;;
};

const testCases: Record<QuestionId, {
    interpreter?: (stdout: string) => any,
    cases: TestCase[],
}> = {
    "stringConcatenation": {
        cases: [
            {
                testName: "Case 1",
                commandArgs: ["Hello ", "world!"],
                expected: {
                    stdout: "Hello world!",
                },
                isSubmissionOnly: false,
            },
            {
                testName: "Case 2",
                commandArgs: ["aasfv\\", "!newn"],
                expected: {
                    stdout: "aasfv\\!newn",
                },
                isSecret: true,
            },
        ],
    },
    "pythagoreanTheorem": {
        interpreter: floatTestCaseInterpreter,
        cases: [
            {
                testName: "Case 1",
                commandArgs: ["-12", "0"],
                expected: {
                    stdout: 12,
                },
                isSubmissionOnly: false,
            },
            {
                testName: "Case 2",
                commandArgs: ["15", "123"],
                expected: {
                    stdout: 123.91126,
                },
            },
            {
                testName: "Case 3",
                commandArgs: ["-2", "23"],
                expected: {
                    stdout: 23.08679,
                },
                isSecret: true,
            },
        ],
    },
};

export {
    testCases,
}
