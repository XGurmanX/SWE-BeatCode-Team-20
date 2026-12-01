import http from "http";
import { getTestCases, testCases } from "./testCases";
import { Language } from "./sandboxTypes";
import type { LessonId, QuestionId, UnitId } from "./sandboxTypes";
import type { SandboxRunner } from "./sandbox";

/**
 * Checks whether an object has only the keys provided in keys.
 * Does not check that all the keys exist.
 *
 * @param obj - The object to check.
 * @param keys - The only keys that do not make the function return false.
 * @returns Whether the obj contains only the provided keys.
 */
function onlyContainsKeys(obj: Object, keys: string[]): boolean {
    return !Object.keys(obj).some(key => !keys.includes(key));
}

interface CodeExecutionSchema {
    sourceCode: string;
    language: Language;
    unitId: UnitId;
    lessonId: LessonId;
    questionId: QuestionId;
}

/**
 * Checks whether a value is an object that fits the shape of CodeExecutionSchema.
 *
 * @param data - The object to check.
 * @returns Whether the value conforms to CodeExecutionSchema.
 */
function isCodeExecutionSchema(data: unknown): data is CodeExecutionSchema {
    if (typeof data !== "object" || data === null) {
        return false;
    }
    const obj = data as CodeExecutionSchema;

    return typeof obj.sourceCode === "string"
        && typeof obj.unitId === "string"
        && typeof obj.lessonId === "string"
        && typeof obj.questionId === "string"
        && Object.values(Language).includes(obj.language)
        && onlyContainsKeys(obj, ["sourceCode", "unitId", "lessonId", "questionId", "language"]);
}

interface GetTestCasesSchema {
    unitId: UnitId;
    lessonId: LessonId;
    questionId: QuestionId;
}

/**
 * Checks whether a value is an object that fits the shape of GetTestCasesSchema.
 *
 * @param data - The object to check.
 * @returns Whether the value conforms to GetTestCasesSchema.
 */
function isGetTestCasesSchema(data: unknown): data is GetTestCasesSchema {
    if (typeof data !== "object" || data === null) {
        return false;
    }
    const obj = data as GetTestCasesSchema;
    return typeof obj.unitId === "string"
        && typeof obj.lessonId === "string"
        && typeof obj.questionId === "string"
        && onlyContainsKeys(obj, ["unitId", "lessonId", "questionId"]);
}

/**
 * Exposes an HTTP endpoint for executing code through a sandbox runner.
 */
class ApiServer {
    private static MAX_REQUEST_LENGTH = 1024 * 1024;
    private static LISTEN_RETRY_TIMEOUT_MS = 5000;
    private runner: SandboxRunner;
    private listenAddress: string | number;
    private server: http.Server;

    /**
     * Creates an API server.
     *
     * @param runner - The sandbox runner used to execute submitted code.
     * @param listenAddress - The port or socket path on which the server listens.
     */
    constructor(runner: SandboxRunner, listenAddress: string | number) {
        this.runner = runner;
        this.listenAddress = listenAddress;
        this.server = http.createServer(async (req, res) => {
            switch (req.method) {
                case "PUT":
                    switch (req.url) {
                        case "/run":
                            await this.handleCodeExecution(req, res, false);
                            break;
                        case "/submit":
                            await this.handleCodeExecution(req, res, true);
                            break;
                        case "/testCases":
                            await this.getTestCases(req, res);
                            break;
                    }
                    break;
                case "GET":
                    if (req.url === "/health") {
                        res.writeHead(200).end();
                    }
                    break;
            }
            if (!res.writableEnded) {
                console.error(`${req.url} received request to unknown route`);
                res.writeHead(404).end();
            }
        });
    }

    /**
     * Returns true if the request's media type is the same as the provided mediaType, or false otherwise.
     *
     * @param req - The incoming HTTP request.
     * @param mediaType - The media type to check for.
     * @returns A true if the req is the same media type as the provided mediaType, otherwise false.
     */
    private static isMediaType(req: http.IncomingMessage, mediaType: string): boolean {
        const contentType = req.headers["content-type"];
        const actualMediaType = contentType?.split(";")[0].trim().toLowerCase();
        return mediaType === actualMediaType;
    }

    /**
     * Reads the request body into a UTF-8 string, rejecting bodies that exceed
     * the specified byte limit.
     *
     * @param req - The incoming HTTP request.
     * @param maxLength - Maximum allowed request body size in bytes.
     * @returns A promise that resolves with the request body.
     * @throws If reading the request fails or the body length exceeds the limit.
     */
    private static async readPayload(req: http.IncomingMessage, maxLength: number): Promise<string> {
        const chunks: Buffer[] = [];
        let length = 0;
        let exceedsMaxLength = false;

        for await (const chunk of req) {
            length += chunk.length;

            if (length > maxLength) {
                exceedsMaxLength = true;
                continue;
            }

            chunks.push(chunk);
        }

        if (exceedsMaxLength) {
            throw new Error("Request body exceeds maximum length");
        }

        return Buffer.concat(chunks).toString("utf8");
    }

    /**
     * Reads in a JSON payload from the provided request, and checks it against the provided typeGuard.
     * If there is any issues processing the request's payload, an appropriate response will automatically be sent and undefined will be returned.
     *
     * @param req - The incoming HTTP request.
     * @param res - The HTTP response to send to the client.
     * @param typeGuard - The typeGuard used to validate the schema of the payload.
     * @returns A promise containing the validated JSON payload, or undefined if there was an issue.
     */
    private static async jsonEndpoint<T>(
        req: http.IncomingMessage,
        res: http.ServerResponse,
        typeGuard: (data: unknown) => data is T
    ): Promise<T | undefined> {
        if (!ApiServer.isMediaType(req, "application/json")) {
            console.error(`${req.url} JSON endpoint received request that didn't have "application/json" header`);
            res.writeHead(415).end();
            return;
        }

        const payload = await ApiServer.readPayload(req, ApiServer.MAX_REQUEST_LENGTH)
            .catch(e => {
                if (e instanceof Error &&
                    e.message === "Request body exceeds maximum length") {
                    console.error(`${req.url} received oversized body`);
                    res.writeHead(413).end();
                } else {
                    console.error(`${req.url} internal server error reading request body`);
                    res.writeHead(500).end();
                }
                console.error("Error reading request body", e);
            });
        if (payload === undefined) {
            return;
        }

        let parsed: unknown;
        try {
            parsed = JSON.parse(payload);
        } catch (e) {
            res.writeHead(400).end();
            return;
        }
        if (!typeGuard(parsed)) {
            res.writeHead(400).end();
            return;
        }
        return parsed;
    }

    /**
     * Handles code execution requests.
     *
     * Executes the submitted code, and responds with the test case results as JSON.
     *
     * @param req - The incoming HTTP request.
     * @param res - The HTTP response to send to the client.
     * @param isSubmission - Whether to use the full test suite for final submission.
     */
    private async handleCodeExecution(req: http.IncomingMessage, res: http.ServerResponse, isSubmission: boolean) {
        const data = await ApiServer.jsonEndpoint(req, res, isCodeExecutionSchema);
        if (data === undefined) {
            return;
        }

        const questionTestCases = getTestCases(testCases, data.unitId, data.lessonId, data.questionId)
        if (questionTestCases === undefined) {
            console.error(`${req.url} received request for unknown question`);
            res.writeHead(404).end();
            return;
        }

        await this.runner.exec(data, isSubmission).then(result => {
            res.writeHead(200, { "Content-Type": "application/json" }).write(JSON.stringify(result));
            res.end();
        }).catch(e => {
            console.error("Internal server error while trying to run sandboxed code", data, e);
            res.writeHead(500).end();
        })
    }

    /**
     * Handles requests for PUT /testCases.
     *
     * Responds with the test cases for the provided questionId.
     *
     * @param req - The incoming HTTP request.
     * @param res - The HTTP response to send to the client.
     */
    private async getTestCases(req: http.IncomingMessage, res: http.ServerResponse) {
        const data = await ApiServer.jsonEndpoint(req, res, isGetTestCasesSchema);
        if (data === undefined) {
            return;
        }

        const questionTestCases = getTestCases(testCases, data.unitId, data.lessonId, data.questionId)
        if (questionTestCases === undefined) {
            console.error(`${req.url} received request for unknown question`);
            res.writeHead(404).end();
            return;
        }
        const publicTestCases = questionTestCases.cases.filter(testCase => !testCase.isSecret);

        res.writeHead(200, { "Content-Type": "application/json" }).write(JSON.stringify(publicTestCases));
        res.end();
    }

    /**
     * Starts listening for incoming HTTP requests.
     *
     * Retries after a delay if the requested address is already in use.
     *
     * @returns A promise that resolves when the server starts listening,
     * or rejects if a non-retryable error occurs.
     */
    start(): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            const listeningListener = () => {
                this.server.removeListener("error", errorListener);
                resolve();
            };
            const errorListener = (e: any) => {
                this.server.removeListener("listening", listeningListener);
                if (e.code === "EADDRINUSE") {
                    console.error(`Address in use, retrying in ${ApiServer.LISTEN_RETRY_TIMEOUT_MS / 1000}s...`);
                    setTimeout(() => {
                        this.server.close();
                        this.server.once("listening", listeningListener);
                        this.server.once('error', errorListener);
                        this.server.listen(this.listenAddress);
                    }, ApiServer.LISTEN_RETRY_TIMEOUT_MS);
                } else {
                    reject(e);
                }
            };
            this.server.once("listening", listeningListener);
            this.server.once("error", errorListener);
            this.server.listen(this.listenAddress);
        });
    }

    /**
     * Stops the HTTP server from accepting new connections and waits for it to close.
     *
     * All current requests are handled before the server fully closes.
     *
     * @returns A promise that resolves when the server has fully closed.
     */
    stop(): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            this.server.once("close", (e) => {
                if (e) {
                    reject(e);
                }
                resolve();
            });
            this.server.close();
        });
    }
}

export { ApiServer };
