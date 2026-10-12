import http from "http";
import { Language } from "./sandbox";
import type { SandboxRunner, SandboxRunnerExecResult } from "./sandbox";

const LISTEN_RETRY_TIMEOUT_MS = 5000;

interface ApiRunSchema {
    sourceCode: string;
    language: Language;
}

function isApiRunSchema(data: unknown): data is ApiRunSchema {
    if (typeof data !== "object" || data === null) {
        return false;
    }
    const obj = data as ApiRunSchema;
    return typeof obj.sourceCode === "string" && Object.values(Language).includes(obj.language);
}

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

class ApiServer {
    private runner: SandboxRunner;
    private listenAddress: string | number;
    private server: http.Server;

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
            result = await this.runner.exec(parsed.sourceCode, parsed.language);
        } catch (e) {
            console.error("Internal server error while trying to run sandboxed code", parsed, e);
            res.writeHead(500).end();
            return;
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.write(JSON.stringify(result));
        res.end();
    }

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
