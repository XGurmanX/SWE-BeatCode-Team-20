import {
    describe,
    test,
    expect,
    inject,
    beforeAll,
    afterAll,
} from 'vitest';

import { createRequire } from 'node:module';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import http from 'node:http';

import { ApiServer } from '../../dispatcher/src/apiServer';
import { SandboxRunner } from '../../dispatcher/src/sandbox';

// ============================================================
// Configuration
// ============================================================

const apiUrl = inject('apiUrl');

const unitId = 'arrays';
const lessonId = 'array-basics';

const lessonPath = `/units/${unitId}/lessons/${lessonId}`;

const runGemini = process.env.RUN_GEMINI_TESTS === 'true';
const runSandbox = process.env.RUN_SANDBOX_TESTS === 'true';

const headers = {
    'Content-Type': 'application/json',
    'X-User-Id': 'feature-test-user',
};

// ============================================================
// Dispatcher setup
// ============================================================

const dispatcherRequire = createRequire(
    new URL('../../dispatcher/package.json', import.meta.url)
);

const Docker = dispatcherRequire('dockerode');

let dispatcher: ApiServer;
let socketDirectory: string;
let socketPath: string;

beforeAll(async () => {
    socketDirectory = await mkdtemp(
        join(tmpdir(), 'beatcode-feature-')
    );

    socketPath = join(socketDirectory, 'dispatcher.sock');

    if (runSandbox) {
        await mkdir('/tmp/beatcode-dispatcher-source', {
            recursive: true,
        });
    }

    const docker = new Docker();
    const runner = new SandboxRunner(docker, 5);

    dispatcher = new ApiServer(runner, socketPath);

    await dispatcher.start();
});

afterAll(async () => {
    try {
        if (dispatcher) {
            await dispatcher.stop();
        }
    } finally {
        if (socketDirectory) {
            await rm(socketDirectory, {
                recursive: true,
                force: true,
            });
        }
    }
});

// ============================================================
// Request helpers
// ============================================================

async function apiRequest(
    path: string,
    method = 'GET',
    body?: object
) {
    const response = await fetch(`${apiUrl}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(60000),
    });

    const data = await response.text();

    expect(response.status, data).toBe(200);

    return JSON.parse(data);
}

async function dispatcherRequest(
    path: string,
    body: object
): Promise<any> {
    return new Promise((resolve, reject) => {
        const payload = JSON.stringify(body);

        const request = http.request({
            socketPath,
            path,
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload),
            },
        }, response => {
            let data = '';

            response.on('data', chunk => {
                data += chunk;
            });

            response.on('error', reject);

            response.on('end', () => {
                try {
                    expect(response.statusCode, data).toBe(200);
                    resolve(JSON.parse(data));
                } catch (error) {
                    reject(error);
                }
            });
        });

        request.setTimeout(90000, () => {
            request.destroy(new Error('Dispatcher timed out'));
        });

        request.on('error', reject);
        request.end(payload);
    });
}

// ============================================================
// Problem fixtures
// ============================================================

const problems = [
    {
        id: 1,
        title: 'Best Time to Buy and Sell Stock',
        difficulty: 'Easy',
        code: `
const { prices } = JSON.parse(process.argv[2]);

let min = Infinity;
let profit = 0;

for (const price of prices) {
    min = Math.min(min, price);
    profit = Math.max(profit, price - min);
}

console.log(profit);
        `,
    },
    {
        id: 2,
        title: 'Product of Array Except Self',
        difficulty: 'Medium',
        code: `
const { nums } = JSON.parse(process.argv[2]);

const result = Array(nums.length).fill(1);

let prefix = 1;

for (let i = 0; i < nums.length; i++) {
    result[i] = prefix;
    prefix *= nums[i];
}

let suffix = 1;

for (let i = nums.length - 1; i >= 0; i--) {
    result[i] *= suffix;
    suffix *= nums[i];
}

console.log(JSON.stringify(result));
        `,
    },
    {
        id: 3,
        title: 'Trapping Rain Water',
        difficulty: 'Hard',
        code: `
const { height } = JSON.parse(process.argv[2]);

let left = 0;
let right = height.length - 1;

let leftMax = 0;
let rightMax = 0;
let water = 0;

while (left < right) {
    if (height[left] <= height[right]) {
        leftMax = Math.max(leftMax, height[left]);
        water += leftMax - height[left];
        left++;
    } else {
        rightMax = Math.max(rightMax, height[right]);
        water += rightMax - height[right];
        right--;
    }
}

console.log(water);
        `,
    },
];

// ============================================================
// Explore Page
// ============================================================

describe('Feature: Explore Page — Arrays Selected', () => {

    test('loads available units', async () => {
        const data = await apiRequest('/units');

        expect(data).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: unitId,
                    title: 'Arrays',
                }),
            ])
        );
    });

    test('loads learning path', async () => {
        const data = await apiRequest('/learning-path');

        expect(data.units).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: unitId,
                }),
            ])
        );
    });

    test('loads prerequisites', async () => {
        const data = await apiRequest('/prerequisites');

        expect(data.prerequisites).toEqual(
            expect.arrayContaining([
                { from: 'arrays', to: 'two-pointer' },
                { from: 'arrays', to: 'stack' },
            ])
        );
    });

    test('loads selected unit overview', async () => {
        const data = await apiRequest(
            `/units/${unitId}/overview`
        );

        expect(data.id).toBe(unitId);
        expect(data.title).toBe('Arrays');
        expect(data.totalLessons).toBe(10);
        expect(data.totalExercises).toBe(30);
    });

    test('loads lesson overviews', async () => {
        const data = await apiRequest(
            `/units/${unitId}/overview`
        );

        expect(data.lessonOverviews).toHaveLength(10);

        expect(data.lessonOverviews).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: lessonId,
                    title: 'Array Fundamentals',
                    numQuestions: 3,
                    lessonWatched: false,
                    questionsCompleted: 0,
                }),
            ])
        );
    });

    test('loads all Explore page data together', async () => {
        const [units, prerequisites, overview] =
            await Promise.all([
                apiRequest('/learning-path'),
                apiRequest('/prerequisites'),
                apiRequest(`/units/${unitId}/overview`),
            ]);

        expect(units.units.some(
            (unit: any) => unit.id === unitId
        )).toBe(true);

        expect(prerequisites.prerequisites.length)
            .toBeGreaterThan(0);

        expect(overview.id).toBe(unitId);

        expect(overview.lessonOverviews.some(
            (lesson: any) => lesson.id === lessonId
        )).toBe(true);
    });
});

// ============================================================
// Video Page
// ============================================================

describe('Feature: Video Page — Array Fundamentals', () => {

    test('loads lesson information', async () => {
        const data = await apiRequest(lessonPath);

        expect(data.id).toBe(lessonId);
        expect(data.title).toBe('Array Fundamentals');
        expect(data.numQuestions).toBe(3);
    });

    test('loads lesson video', async () => {
        const data = await apiRequest(
            `${lessonPath}/video`
        );

        expect(data.id).toBe('O9v10jQkm5c');
        expect(data.title).toBe(
            'Array Fundamentals - Video'
        );
    });

    test('loads all three lesson exercises', async () => {
        const data = await apiRequest(
            `${lessonPath}/exercises`
        );

        expect(data).toHaveLength(3);

        for (const problem of problems) {
            expect(data).toEqual(
                expect.arrayContaining([
                    expect.objectContaining({
                        number: problem.id,
                        title: problem.title,
                        difficulty: problem.difficulty,
                    }),
                ])
            );
        }
    });
});

// ============================================================
// Problem Pages — All three array questions
// ============================================================

for (const problem of problems) {
    describe(
        `Feature: Problem ${problem.id} — ${problem.title}`,
        () => {

            const identifiers = {
                unitId,
                lessonId,
                questionId: String(problem.id),
            };

            const executionBody = {
                ...identifiers,
                language: 'js',
                sourceCode: problem.code,
            };

            test('ProblemOverview', async () => {
                const data = await apiRequest(
                    `${lessonPath}/exercises/${problem.id}`
                );

                expect(data.problem).toMatchObject({
                    number: problem.id,
                    title: problem.title,
                    difficulty: problem.difficulty,
                });

                expect(data.problem.description.length)
                    .toBeGreaterThan(0);

                expect(data.problem.examples.length)
                    .toBeGreaterThan(0);

                expect(data.problem.constraints.length)
                    .toBeGreaterThan(0);
            });

            test('TestCases', async () => {
                const data = await dispatcherRequest(
                    '/testCases',
                    identifiers
                );

                expect(data).toHaveLength(2);

                for (const testCase of data) {
                    expect(testCase.isSecret).toBe(false);
                    expect(testCase.isSubmissionOnly).toBe(false);
                    expect(testCase.commandArgs.length)
                        .toBeGreaterThan(0);
                    expect(testCase.expected)
                        .toHaveProperty('stdout');
                }
            });

            test('loads ProblemOverview and TestCases together', async () => {
                const [overview, cases] = await Promise.all([
                    apiRequest(
                        `${lessonPath}/exercises/${problem.id}`
                    ),
                    dispatcherRequest('/testCases', identifiers),
                ]);

                expect(overview.problem.number)
                    .toBe(problem.id);

                expect(cases).toHaveLength(2);
            });

            test.skipIf(!runGemini)(
                'CodeReview',
                async () => {
                    const data = await apiRequest(
                        '/ai/feedback',
                        'POST',
                        {
                            unitId,
                            lessonId,
                            problemId: problem.id,
                            language: 'javascript',
                            code: problem.code,
                        }
                    );

                    for (const field of [
                        'timeEfficiency',
                        'spaceEfficiency',
                        'review',
                        'hint',
                    ]) {
                        expect(typeof data[field]).toBe('string');
                        expect(data[field].trim().length)
                            .toBeGreaterThan(0);
                    }
                },
                90000
            );

            test.skipIf(!runSandbox)(
                'CodeRun',
                async () => {
                    const data = await dispatcherRequest(
                        '/run',
                        executionBody
                    );

                    expect(data.status).toBe('success');
                    expect(data.numTestCases).toBe(2);
                    expect(data.numTestCasesPassed).toBe(2);

                    for (const result of data.testCaseResults) {
                        expect(result.status).toBe('pass');
                    }
                },
                120000
            );

            test.skipIf(!runSandbox)(
                'CodeSubmit',
                async () => {
                    const data = await dispatcherRequest(
                        '/submit',
                        executionBody
                    );

                    expect(data.status).toBe('success');
                    expect(data.numTestCases).toBe(4);
                    expect(data.numTestCasesPassed).toBe(4);

                    // Successful hidden cases should not be exposed.
                    expect(data.testCaseResults).toHaveLength(2);
                },
                120000
            );
        }
    );
}