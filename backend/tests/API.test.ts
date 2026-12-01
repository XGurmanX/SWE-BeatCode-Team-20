
import { describe, expect, test } from 'vitest';

const serverUrl = process.env.API_URL || "http://localhost:5173/api";

const headers = {
    "Content-Type": "application/json",
    "X-User-Id": "local-test-user",
};

const unitId = "arrays";
const lessonId = "array-basics";
const exerciseNumber = 1;

const testedMethods = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"];

function describeAllMethods(
    description: string,
    testFunc: (method: string) => void
) {
    describe(description, () => {
        testedMethods.forEach(method => testFunc(method));
    });
}

function testGetEndpoint(path: string, expectedStatus: number = 200) {
    test(`GET returns status ${expectedStatus}`, async () => {
        const fetchResult = await fetch(`${serverUrl}${path}`, {
            method: "GET",
            headers,
        });

        expect(fetchResult.status).toBe(expectedStatus);
    });
}

function testUnsupportedMethods(
    path: string,
    methods: string[] = ["POST", "PUT", "PATCH", "DELETE"]
) {
    methods.forEach(method => {
        test(`${method} returns status 404`, async () => {
            const fetchResult = await fetch(`${serverUrl}${path}`, {
                method,
                headers,
            });

            expect(fetchResult.status).toBe(404);
        });
    });
}

// Unknown endpoints

describeAllMethods('/notARealPath', method =>
    test(`${method} returns status 404`, async () => {
        const fetchResult = await fetch(`${serverUrl}/notARealPath`, {
            method,
            headers,
        });

        expect(fetchResult.status).toBe(404);
    })
);

// User API

describe('/me', () => {
    testGetEndpoint('/me');
    testUnsupportedMethods('/me');

    test('GET returns a user object', async () => {
        const fetchResult = await fetch(`${serverUrl}/me`, {
            headers,
        });

        expect(fetchResult.status).toBe(200);

        const body = await fetchResult.json();

        expect(body).toBeTypeOf("object");
        expect(body).not.toBeNull();
        expect(Array.isArray(body)).toBe(false);
    });
});

// Units API

describe('/units', () => {
    testGetEndpoint('/units');
    testUnsupportedMethods('/units');
});

describe('/units/:unitId', () => {
    const path = `/units/${unitId}`;

    testGetEndpoint(path);
    testUnsupportedMethods(path);

    test('GET with non-existent unit ID returns status 404', async () => {
        const fetchResult = await fetch(
            `${serverUrl}/units/fakeUnitId`,
            { headers }
        );

        expect(fetchResult.status).toBe(404);
    });
});

describe('/units/:unitId/overview', () => {
    const path = `/units/${unitId}/overview`;

    testGetEndpoint(path);
    testUnsupportedMethods(path);

    test('GET with non-existent unit ID returns status 404', async () => {
        const fetchResult = await fetch(
            `${serverUrl}/units/fakeUnitId/overview`,
            { headers }
        );

        expect(fetchResult.status).toBe(404);
    });
});

describe('/units/:unitId/progress', () => {
    const path = `/units/${unitId}/progress`;

    testGetEndpoint(path);
    testUnsupportedMethods(path);

    test('GET with non-existent unit ID returns status 404', async () => {
        const fetchResult = await fetch(
            `${serverUrl}/units/fakeUnitId/progress`,
            { headers }
        );

        expect(fetchResult.status).toBe(404);
    });
});

describe('/units/:unitId/lessons', () => {
    const path = `/units/${unitId}/lessons`;

    testGetEndpoint(path);
    testUnsupportedMethods(path);

    test('GET with non-existent unit ID returns status 404', async () => {
        const fetchResult = await fetch(
            `${serverUrl}/units/fakeUnitId/lessons`,
            { headers }
        );

        expect(fetchResult.status).toBe(404);
    });
});

// Lessons API

describe('/units/:unitId/lessons/:lessonId', () => {
    const path = `/units/${unitId}/lessons/${lessonId}`;

    testGetEndpoint(path);
    testUnsupportedMethods(path);

    test('GET with non-existent lesson ID returns status 404', async () => {
        const fetchResult = await fetch(
            `${serverUrl}/units/${unitId}/lessons/fakeLessonId`,
            { headers }
        );

        expect(fetchResult.status).toBe(404);
    });

    test('GET with non-existent unit ID returns status 404', async () => {
        const fetchResult = await fetch(
            `${serverUrl}/units/fakeUnitId/lessons/${lessonId}`,
            { headers }
        );

        expect(fetchResult.status).toBe(404);
    });
});

describe('/units/:unitId/lessons/:lessonId/video', () => {
    const path = `/units/${unitId}/lessons/${lessonId}/video`;

    testGetEndpoint(path);
    testUnsupportedMethods(path);

    test('GET with non-existent lesson ID returns status 404', async () => {
        const fetchResult = await fetch(
            `${serverUrl}/units/${unitId}/lessons/fakeLessonId/video`,
            { headers }
        );

        expect(fetchResult.status).toBe(404);
    });
});

// Lesson Progress API

describe('/units/:unitId/lessons/:lessonId/progress', () => {
    const path = `/units/${unitId}/lessons/${lessonId}/progress`;
    const url = `${serverUrl}${path}`;
    const method = "PATCH";

    const validBody = {
        lessonWatched: true,
        exampleCompleted: true,
        questionsCompleted: 3,
    };

    testUnsupportedMethods(path, [
        "GET",
        "POST",
        "PUT",
        "DELETE",
    ]);

    test('PATCH with empty body returns status 400', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({}),
        });

        expect(fetchResult.status).toBe(400);
    });

    test('PATCH with incorrect lessonWatched type returns status 400', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                ...validBody,
                lessonWatched: "true",
            }),
        });

        expect(fetchResult.status).toBe(400);
    });

    test('PATCH with incorrect exampleCompleted type returns status 400', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                ...validBody,
                exampleCompleted: 15,
            }),
        });

        expect(fetchResult.status).toBe(400);
    });

    test('PATCH with incorrect questionsCompleted type returns status 400', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                ...validBody,
                questionsCompleted: "three",
            }),
        });

        expect(fetchResult.status).toBe(400);
    });

    test('PATCH with negative questionsCompleted returns status 400', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                ...validBody,
                questionsCompleted: -1,
            }),
        });

        expect(fetchResult.status).toBe(400);
    });

    test('PATCH with fractional questionsCompleted returns status 400', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                ...validBody,
                questionsCompleted: 1.5,
            }),
        });

        expect(fetchResult.status).toBe(400);
    });

    test('PATCH with invalid JSON returns status 400', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: `{
                lessonWatched: true,
                exampleCompleted: true,
                questionsCompleted: 3,
            }`,
        });

        expect(fetchResult.status).toBe(400);
    });

    test('PATCH with oversized request returns status 413', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                ...validBody,
                extraData: "x".repeat(1024 * 1024 * 2),
            }),
        });

        expect(fetchResult.status).toBe(413);
    });

    test('PATCH with non-existent lesson ID returns status 404', async () => {
        const fetchResult = await fetch(
            `${serverUrl}/units/${unitId}/lessons/fakeLessonId/progress`,
            {
                method,
                headers,
                body: JSON.stringify(validBody),
            }
        );

        expect(fetchResult.status).toBe(404);
    });

    test('PATCH with non-existent unit ID returns status 404', async () => {
        const fetchResult = await fetch(
            `${serverUrl}/units/fakeUnitId/lessons/${lessonId}/progress`,
            {
                method,
                headers,
                body: JSON.stringify(validBody),
            }
        );

        expect(fetchResult.status).toBe(404);
    });

    test('PATCH with valid body returns status 200', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify(validBody),
        });

        expect(fetchResult.status).toBe(200);
    });

    test('PATCH with valid reset values returns status 200', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                lessonWatched: false,
                exampleCompleted: false,
                questionsCompleted: 0,
            }),
        });

        expect(fetchResult.status).toBe(200);
    });
});

// Exercises API

describe('/units/:unitId/lessons/:lessonId/exercises', () => {
    const path = `/units/${unitId}/lessons/${lessonId}/exercises`;

    testGetEndpoint(path);
    testUnsupportedMethods(path);

    test('GET with non-existent lesson ID returns status 404', async () => {
        const fetchResult = await fetch(
            `${serverUrl}/units/${unitId}/lessons/fakeLessonId/exercises`,
            { headers }
        );

        expect(fetchResult.status).toBe(404);
    });
});

describe('/units/:unitId/lessons/:lessonId/exercises/:number', () => {
    const path =
        `/units/${unitId}/lessons/${lessonId}/exercises/${exerciseNumber}`;

    testGetEndpoint(path);
    testUnsupportedMethods(path);

    test('GET with non-existent exercise number returns status 404', async () => {
        const fetchResult = await fetch(
            `${serverUrl}/units/${unitId}/lessons/${lessonId}/exercises/99999`,
            { headers }
        );

        expect(fetchResult.status).toBe(404);
    });

    test('GET with invalid exercise number returns status 400', async () => {
        const fetchResult = await fetch(
            `${serverUrl}/units/${unitId}/lessons/${lessonId}/exercises/fakeNumber`,
            { headers }
        );

        expect(fetchResult.status).toBe(400);
    });

    test('GET with negative exercise number returns status 400', async () => {
        const fetchResult = await fetch(
            `${serverUrl}/units/${unitId}/lessons/${lessonId}/exercises/-1`,
            { headers }
        );

        expect(fetchResult.status).toBe(400);
    });

    test('GET with non-existent lesson ID returns status 404', async () => {
        const fetchResult = await fetch(
            `${serverUrl}/units/${unitId}/lessons/fakeLessonId/exercises/1`,
            { headers }
        );

        expect(fetchResult.status).toBe(404);
    });

    test('GET with non-existent unit ID returns status 404', async () => {
        const fetchResult = await fetch(
            `${serverUrl}/units/fakeUnitId/lessons/${lessonId}/exercises/1`,
            { headers }
        );

        expect(fetchResult.status).toBe(404);
    });
});

// Learning Path API

describe('/learning-path', () => {
    testGetEndpoint('/learning-path');
    testUnsupportedMethods('/learning-path');
});

// Prerequisites API

describe('/prerequisites', () => {
    testGetEndpoint('/prerequisites');
    testUnsupportedMethods('/prerequisites');
});

// AI Feedback API

describe('/ai/feedback', () => {
    const path = '/ai/feedback';
    const url = `${serverUrl}${path}`;
    const method = "POST";

    const validBody = {
        unitId,
        lessonId,
        problemId: exerciseNumber,
        code: "def solve(nums):\n    return sorted(nums)",
        language: "python",
    };

    const postFeedback = (body: unknown) =>
        fetch(url, {
            method,
            headers,
            body: JSON.stringify(body),
        });

    testUnsupportedMethods(path, [
        "GET",
        "PUT",
        "PATCH",
        "DELETE",
    ]);

    // Validation (these never reach Gemini)

    test('POST with empty body returns status 400', async () => {
        const fetchResult = await postFeedback({});

        expect(fetchResult.status).toBe(400);
    });

    test('POST with invalid JSON returns status 400', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: `{ unitId: "${unitId}", code: "x" }`,
        });

        expect(fetchResult.status).toBe(400);
    });

    test.each<[string, Record<string, unknown>]>([
        ['missing unitId', { unitId: undefined }],
        ['blank unitId', { unitId: "   " }],
        ['incorrect unitId type', { unitId: 5 }],
        ['missing lessonId', { lessonId: undefined }],
        ['blank lessonId', { lessonId: "" }],
        ['incorrect problemId type', { problemId: "1" }],
        ['negative problemId', { problemId: -1 }],
        ['fractional problemId', { problemId: 1.5 }],
        ['missing code', { code: undefined }],
        ['blank code', { code: "  \n " }],
        ['missing language', { language: undefined }],
        ['blank language', { language: "" }],
    ])('POST with %s returns status 400', async (_name, override) => {
        const fetchResult = await postFeedback({ ...validBody, ...override });

        expect(fetchResult.status).toBe(400);
        expect(await fetchResult.json()).toEqual({
            error: "Invalid or missing request fields",
        });
    });

    test.each<[string, string]>([
        ['code', "x".repeat(20001)],
        ['unitId', "x".repeat(101)],
        ['lessonId', "x".repeat(101)],
        ['language', "x".repeat(51)],
    ])('POST with oversized %s returns status 413', async (field, value) => {
        const fetchResult = await postFeedback({ ...validBody, [field]: value });

        expect(fetchResult.status).toBe(413);
    });

    // Problem lookup (reaches the database, but not Gemini)

    test('POST with non-existent unit ID returns status 404', async () => {
        const fetchResult = await postFeedback({
            ...validBody,
            unitId: "fakeUnitId",
        });

        expect(fetchResult.status).toBe(404);
    });

    test('POST with non-existent lesson ID returns status 404', async () => {
        const fetchResult = await postFeedback({
            ...validBody,
            lessonId: "fakeLessonId",
        });

        expect(fetchResult.status).toBe(404);
    });

    test('POST with non-existent problem number returns status 404', async () => {
        const fetchResult = await postFeedback({
            ...validBody,
            problemId: 99999,
        });

        expect(fetchResult.status).toBe(404);
    });

    // Live Gemini call: uses API quota and the answer varies between runs,
    // so it only runs when RUN_GEMINI_TESTS=true and checks the shape,
    // not exact wording.

    const bigO = /^O\(.+\)$/;

    test.skipIf(process.env.RUN_GEMINI_TESTS !== "true")(
        'POST with valid body returns time and space complexity',
        async () => {
            const fetchResult = await postFeedback(validBody);

            expect(fetchResult.status).toBe(200);

            const body = await fetchResult.json();

            expect(Object.keys(body).sort()).toEqual(
                ["hint", "review", "spaceEfficiency", "timeEfficiency"]
            );
            expect(body.timeEfficiency).toMatch(bigO);
            expect(body.spaceEfficiency).toMatch(bigO);
            expect(body.review).toBeTypeOf("string");
            expect(body.hint).toBeTypeOf("string");
        },
        30000
    );
});
