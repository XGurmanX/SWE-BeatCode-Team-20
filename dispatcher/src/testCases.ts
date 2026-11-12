import { CommandArgs, QuestionId } from "./sandboxTypes";

const TEST_CASE_FLOAT_ACCURACY = 10 ** 5;
const IS_SECRET_DEFAULT = false;
const IS_SUBMISSION_DEFAULT = true;

const floatTestCaseInterpreter = (stdout: string) => {
    return Math.round(parseFloat(stdout.trim()) * TEST_CASE_FLOAT_ACCURACY) / TEST_CASE_FLOAT_ACCURACY;;
};

interface TestCase {
    testName: string;
    commandArgs: CommandArgs;
    expected: {
        exitCode?: number;
        stderr?: string;
        stdout?: any;
    };
    isSecret: boolean;
    isSubmissionOnly: boolean;
}

type IncompleteTestCase = Omit<Omit<TestCase, "isSecret">, "isSubmissionOnly">
    & Partial<Pick<TestCase, "isSecret"> & Pick<TestCase, "isSubmissionOnly">>;

type TestCases = Record<QuestionId, {
    interpreter?: (stdout: string) => any,
    cases: TestCase[],
}>;

type IncompleteTestCases = Record<QuestionId, {
    interpreter?: (stdout: string) => any,
    cases: IncompleteTestCase[],
}>;

const testCaseDefinitions: IncompleteTestCases = {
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

const testCases: TestCases = {};

// Set default values for isSecret and isSubmissionOnly
for (const key in testCaseDefinitions) {
    const cases = testCaseDefinitions[key].cases.map(testCase => {
        const isSecret = testCase.isSecret ?? IS_SECRET_DEFAULT;
        const isSubmissionOnly = isSecret ? true : (testCase.isSubmissionOnly ?? IS_SUBMISSION_DEFAULT);
        return {
            ...testCase,
            isSubmissionOnly,
            isSecret,
        };
    });
    testCases[key] = { cases };
    if (testCases[key] !== undefined) {
        testCases[key].interpreter = testCaseDefinitions[key].interpreter;
    }
}

export {
    testCases,
}
