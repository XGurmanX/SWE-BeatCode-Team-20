import { describe, expect, test, beforeEach, afterEach } from 'vitest'
import Docker from "dockerode";
import { ApiServer } from '../src/apiServer'
import { SandboxRunner } from "../src/sandbox";

const docker = new Docker();
const runner = new SandboxRunner(docker, 5);
const listenAddress = parseInt(process.env.LISTEN_PORT ?? "") || process.env.LISTEN_ADDRESS || 8000;
const listenAddressIsUnixSock = typeof listenAddress === "string";
const serverUrl = listenAddressIsUnixSock ? listenAddress : `http://localhost:${listenAddress}`;
const apiServer = new ApiServer(runner, listenAddress);
await apiServer.start();

const testedMethods = ["GET", "POST", "PUT", "HEAD"];
function describeAllMethods(description: string, testFunc: (method: string) => void) {
    describe(description, () => {
        testedMethods.forEach(method => testFunc(method));
    });
}

describeAllMethods('/', method =>
    test(`${method} returns status 404`, async () => {
        const fetchResult = await fetch(serverUrl, { method });
        expect(fetchResult.status).toBe(404);
    })
);

describeAllMethods('/notARealPath', method =>
    test(`${method} returns status 404`, async () => {
        const fetchResult = await fetch(`${serverUrl}/notARealPath`, { method });
        expect(fetchResult.status).toBe(404);
    })
);

describe('/testCases', () => {
    const url = `${serverUrl}/testCases`;
    ["POST", "GET", "HEAD"].forEach(method => {
        test(`${method} returns status 404`, async () => {
            const fetchResult = await fetch(url, { method });
            expect(fetchResult.status).toBe(404);
        })
    });
    
    const headers = {
        "Content-Type": "application/json"
    };
    const method = "PUT";
    test('PUT with missing content type returns status 415', async () => {
        const fetchResult = await fetch(url, {
            method,
        });
        expect(fetchResult.status).toBe(415);
    });

    test('PUT with missing fields returns status 400', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                unitId: "testingUnitName",
                lessonId: "testingLessonName",
            }),
        });
        expect(fetchResult.status).toBe(400);
    });

    test('PUT with extra fields returns status 400', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                unitId: "testingUnitName",
                lessonId: "testingLessonName",
                questionId: "testingQuestionName",
                notARealKey: "fakeValue",
            }),
        });
        expect(fetchResult.status).toBe(400);
    });

    test('PUT with incorrect field types returns status 400', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                unitId: "testingUnitName",
                lessonId: "testingLessonName",
                questionId: 15,
            }),
        });
        expect(fetchResult.status).toBe(400);
    });

    test('PUT with invalid JSON returns status 400', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: `{
                unitId: "testingUnitName",
                lessonId: "testingLessonName",
                questionId: "testingQuestionName",
            }`,
        });
        expect(fetchResult.status).toBe(400);
    });

    test('PUT with oversized request returns status 413', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                unitId: "testingUnitName",
                lessonId: "testingLessonName",
                questionId: "x".repeat(1024 * 1024 * 2),
            }),
        });
        expect(fetchResult.status).toBe(413);
    });

    test('PUT with non-existent testCase ID returns status 404', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                unitId: "fakeUnitId",
                lessonId: "fakeLessonId",
                questionId: "fakeQuestionId",
            }),
        });
        expect(fetchResult.status).toBe(404);
    });

    test('PUT with valid body returns status 200', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                unitId: "testingUnitName",
                lessonId: "testingLessonName",
                questionId: "testingQuestionName",
            }),
        });
        expect(fetchResult.status).toBe(200);
    }, 20000);
});

function codeExecutionEndpointTests(url: string) {
    ["POST", "GET", "HEAD"].forEach(method => {
        test(`${method} returns status 404`, async () => {
            const fetchResult = await fetch(url, { method });
            expect(fetchResult.status).toBe(404);
        })
    });
    
    const headers = {
        "Content-Type": "application/json"
    };
    const method = "PUT";
    test('PUT with missing content type returns status 415', async () => {
        const fetchResult = await fetch(url, {
            method,
        });
        expect(fetchResult.status).toBe(415);
    });

    test('PUT with missing fields returns status 400', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                sourceCode: "console.log('a')",
                language: "js",
                unitId: "testingUnitName",
                lessonId: "testingLessonName",
            }),
        });
        expect(fetchResult.status).toBe(400);
    });

    test('PUT with extra fields returns status 400', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                sourceCode: "console.log('a')",
                language: "js",
                unitId: "testingUnitName",
                lessonId: "testingLessonName",
                questionId: "testingQuestionName",
                notARealKey: "fakeValue",
            }),
        });
        expect(fetchResult.status).toBe(400);
    });

    test('PUT with incorrect field types returns status 400', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                sourceCode: "console.log('a')",
                language: "js",
                unitId: "testingUnitName",
                lessonId: "testingLessonName",
                questionId: 15,
            }),
        });
        expect(fetchResult.status).toBe(400);
    });

    test('PUT with invalid JSON returns status 400', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: `{
                sourceCode: "console.log('a')",
                language: "js",
                unitId: "testingUnitName",
                lessonId: "testingLessonName",
                questionId: "testingQuestionName",
            }`,
        });
        expect(fetchResult.status).toBe(400);
    });

    test('PUT with oversized request returns status 413', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                sourceCode: "x".repeat(1024 * 1024 * 2),
                language: "js",
                unitId: "testingUnitName",
                lessonId: "testingLessonName",
                questionId: "testingQuestionName",
            }),
        });
        expect(fetchResult.status).toBe(413);
    });

    test('PUT with non-existent testCase ID returns status 404', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                sourceCode: "console.log('a')",
                language: "js",
                unitId: "fakeUnitId",
                lessonId: "fakeLessonId",
                questionId: "fakeQuestionId",
            }),
        });
        expect(fetchResult.status).toBe(404);
    });

    test('PUT with non-existent language returns status 400', async () => {
        const fetchResult = await fetch(url, {
            method,
            headers,
            body: JSON.stringify({
                sourceCode: "console.log('a')",
                language: "fakeLang",
                unitId: "testingUnitName",
                lessonId: "testingLessonName",
                questionId: "testingQuestionName",
            }),
        });
        expect(fetchResult.status).toBe(400);
    });
}

describe('/run', () => {
    const url = `${serverUrl}/run`;
    codeExecutionEndpointTests(url); 
});

describe('/submit', () => {
    const url = `${serverUrl}/submit`;
    codeExecutionEndpointTests(url); 
});
