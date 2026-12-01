import { CommandArgs, LessonId, QuestionId, UnitId } from "./sandboxTypes";

// const TEST_CASE_FLOAT_ACCURACY = 10 ** 5;
const IS_SECRET_DEFAULT = false;
const IS_SUBMISSION_DEFAULT = true;

// const floatTestCaseInterpreter = (stdout: string) => {
//     return Math.round(parseFloat(stdout.trim()) * TEST_CASE_FLOAT_ACCURACY) / TEST_CASE_FLOAT_ACCURACY;;
// };

const jsonInterpreter = (stdout: string) => {
    return JSON.parse(stdout);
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

type QuestionTestCases = Record<QuestionId, {
    interpreter?: (stdout: string) => any,
    cases: TestCase[],
}>;

type IncompleteTestCases = Record<QuestionId, {
    interpreter?: (stdout: string) => any,
    cases: IncompleteTestCase[],
}>;

type LessonQuestionsTestCases = Record<LessonId, QuestionTestCases>;
type UnitLessonsTestCases = Record<UnitId, LessonQuestionsTestCases>;

type LessonQuestionsIncompleteTestCases = Record<LessonId, IncompleteTestCases>;
type UnitLessonsIncompleteTestCases = Record<UnitId, LessonQuestionsIncompleteTestCases>;

const testCaseDefinitions: UnitLessonsIncompleteTestCases = {
    "testingUnitName": {
        "testingLessonName": {
            "testingQuestionName": {
                cases: [],
            },
        },
    },
    "arrays": {
        "array-basics": {
            "1": {
                interpreter: jsonInterpreter,
                cases: [
                    {
                        testName: "Case 1",
                        commandArgs: [JSON.stringify({ prices: [7, 1, 5, 3, 6, 4] })],
                        expected: { stdout: 5 },
                        isSubmissionOnly: false,
                        isSecret: false
                    },
                    {
                        testName: "Case 2",
                        commandArgs: [JSON.stringify({ prices: [7, 6, 4, 3, 1] })],
                        expected: { stdout: 0 },
                        isSubmissionOnly: false,
                        isSecret: false
                    },
                    {
                        testName: "Case 3",
                        commandArgs: [JSON.stringify({ prices: [2, 4, 1] })],
                        expected: { stdout: 2 },
                        isSubmissionOnly: true,
                        isSecret: true
                    },
                    {
                        testName: "Case 4",
                        commandArgs: [JSON.stringify({ prices: [3, 2, 6, 5, 0, 3] })],
                        expected: { stdout: 4 },
                        isSubmissionOnly: true,
                        isSecret: true
                    },
                ],
            },
            "2": {
                interpreter: jsonInterpreter,
                cases: [
                    {
                        testName: "Case 1",
                        commandArgs: [JSON.stringify({ nums: [1, 2, 3, 4] })],
                        expected: { stdout: "[24,12,8,6]" },
                        isSubmissionOnly: false,
                        isSecret: false
                    },
                    {
                        testName: "Case 2",
                        commandArgs: [JSON.stringify({ nums: [-1, 1, 0, -3, 3] })],
                        expected: { stdout: "[0,0,9,0,0]" },
                        isSubmissionOnly: false,
                        isSecret: false
                    },
                    {
                        testName: "Case 3",
                        commandArgs: [JSON.stringify({ nums: [2, 3] })],
                        expected: { stdout: "[3,2]" },
                        isSubmissionOnly: true,
                        isSecret: true
                    },
                    {
                        testName: "Case 4",
                        commandArgs: [JSON.stringify({ nums: [0, 0] })],
                        expected: { stdout: "[0,0]" },
                        isSubmissionOnly: true,
                        isSecret: true
                    },
                ],
            },
            "3": {
                interpreter: jsonInterpreter,
                cases: [
                    {
                        testName: "Case 1",
                        commandArgs: [JSON.stringify({ height: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] })],
                        expected: { stdout: 6 },
                        isSubmissionOnly: false,
                        isSecret: false
                    },
                    {
                        testName: "Case 2",
                        commandArgs: [JSON.stringify({ height: [4, 2, 0, 3, 2, 5] })],
                        expected: { stdout: 9 },
                        isSubmissionOnly: false,
                        isSecret: false
                    },
                    {
                        testName: "Case 3",
                        commandArgs: [JSON.stringify({ height: [1, 2, 3] })],
                        expected: { stdout: 0 },
                        isSubmissionOnly: true,
                        isSecret: true
                    },
                    {
                        testName: "Case 4",
                        commandArgs: [JSON.stringify({ height: [5, 0, 5] })],
                        expected: { stdout: 5 },
                        isSubmissionOnly: true,
                        isSecret: true
                    },
                ],
            },
        },
    },
};

function mapObject<T, U>(object: Record<string, T>, mapFunction: (object: T) => U) {
  return Object.keys(object).reduce((result: Record<string, U>, key: string) => {
    result[key] = mapFunction(object[key])
    return result
  }, {});
}

function mapTestCaseDefinitions(testCases: UnitLessonsIncompleteTestCases, mapFunction: (object: IncompleteTestCase[]) => TestCase[]) {
    return mapObject(testCases,
        unitTestCases => mapObject(unitTestCases,
            lessonTestCases => mapObject(lessonTestCases,
                questionTestCases => ({
                    interpreter: questionTestCases.interpreter, 
                    cases: mapFunction(questionTestCases.cases),
                })
            )
        )
    );
}

function getTestCases(testCases: UnitLessonsTestCases, unitId: UnitId, lessonId: LessonId, questionId: QuestionId) {
    if (!(unitId in testCases)) {
        return undefined;
    }
    const unitTestCases = testCases[unitId];

    if (!(lessonId in unitTestCases)) {
        return undefined;
    }
    const lessonTestCases = unitTestCases[lessonId];

    if (!(questionId in lessonTestCases)) {
        return undefined;
    }
    return lessonTestCases[questionId];
}

// Set default values for isSecret and isSubmissionOnly
const testCases: UnitLessonsTestCases = mapTestCaseDefinitions(testCaseDefinitions,
    (questionTestCaseDefinitions: IncompleteTestCase[]) => {
        const cases = questionTestCaseDefinitions.map(testCase => {
            const isSecret = testCase.isSecret ?? IS_SECRET_DEFAULT;
            const isSubmissionOnly = isSecret ? true : (testCase.isSubmissionOnly ?? IS_SUBMISSION_DEFAULT);
            return {
                ...testCase,
                isSubmissionOnly,
                isSecret,
            };
        });
        return cases;
    }
);

export {
    testCases,
    getTestCases,
}
