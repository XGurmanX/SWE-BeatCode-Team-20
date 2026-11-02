import http from "http";
import { Language } from "./sandbox";
import type { QuestionId, SandboxRunner, SandboxRunnerExecResult } from "./sandbox";

const LISTEN_RETRY_TIMEOUT_MS = 5000;

interface ApiRunSchema {
    sourceCode: string;
    language: Language;
    questionId: QuestionId;
}

/**
 * Checks whether a value is an object that fits the shape of ApiRunSchema
 *
 * @param data - The object to check
 * @returns Whether the value conforms to ApiRunSchema
 */
function isApiRunSchema(data: unknown): data is ApiRunSchema {
    if (typeof data !== "object" || data === null) {
        return false;
    }
    const obj = data as ApiRunSchema;
    return typeof obj.sourceCode === "string"
        && typeof obj.questionId === "string"
        && Object.values(Language).includes(obj.language);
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
async function readPayload(req: http.IncomingMessage, maxLength: number): Promise<string> {
    const chunks: Buffer[] = [];
    let length = 0;

    for await (const chunk of req) {
        length += chunk.length;

        if (length > maxLength) {
            throw new Error("Request body exceeds maximum length");
        }

        chunks.push(chunk);
    }

    return Buffer.concat(chunks).toString("utf8");
}

/**
 * Exposes an HTTP endpoint for executing code through a sandbox runner.
 */
class ApiServer {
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
            if (req.url === "/run" && req.method === "PUT") {
                this.handleRun(req, res);
            } else {
                res.writeHead(404).end();
            }
        });
    }

    /**
     * Handles code execution requests sent to `PUT /run`.
     *
     * Validates the request, executes the submitted code, and responds with the result as JSON.
     *
     * @param req - The incoming HTTP request.
     * @param res - The HTTP response to send to the client.
     */
    private async handleRun(req: http.IncomingMessage, res: http.ServerResponse) {
        const contentType = req.headers["content-type"];
        const mediaType = contentType?.split(";")[0].trim().toLowerCase();

        if (mediaType !== "application/json") {
            res.writeHead(415).end();
            return;
        }

        let payload: string;
        try {
            payload = await readPayload(req, 1024 * 1024);
        } catch (e) {
            if (e instanceof Error &&
                e.message === "Request body exceeds maximum length") {
                res.writeHead(413).end();
            } else {
                res.writeHead(400).end();
            }
            console.error("Error reading request body", e);
            res.writeHead(400).end();
            return;
        }

        let parsed: unknown;
        let result: SandboxRunnerExecResult;
        try {
            parsed = JSON.parse(payload);
        } catch (e) {
            res.writeHead(400).end();
            return;
        }
        if (!isApiRunSchema(parsed)) {
            res.writeHead(400).end();
            return;
        }
        try {
            result = await this.runner.exec(parsed.sourceCode, parsed.language, parsed.questionId);
        } catch (e) {
            console.error("Internal server error while trying to run sandboxed code", parsed, e);
            res.writeHead(500).end();
            return;
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.write(JSON.stringify(result));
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
                    console.error(`Address in use, retrying in ${LISTEN_RETRY_TIMEOUT_MS / 1000}s...`);
                    setTimeout(() => {
                        this.server.close();
                        this.server.once("listening", listeningListener);
                        this.server.once('error', errorListener);
                        this.server.listen(this.listenAddress);
                    }, LISTEN_RETRY_TIMEOUT_MS);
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
