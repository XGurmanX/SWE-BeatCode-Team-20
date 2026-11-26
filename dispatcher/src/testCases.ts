import { CommandArgs, LessonId, QuestionId, UnitId } from "./sandboxTypes";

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
    "exampleUnitName": {
        "exampleLessonName": {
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

function filterTestCases(testCases: UnitLessonsTestCases, filterFunction: (object: TestCase) => boolean) {
    return mapObject(testCases,
        unitTestCases => mapObject(unitTestCases,
            lessonTestCases => mapObject(lessonTestCases,
                questionTestCases => ({
                    interpreter: questionTestCases.interpreter, 
                    cases: questionTestCases.cases.filter(filterFunction),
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
    filterTestCases,
    getTestCases,
}
