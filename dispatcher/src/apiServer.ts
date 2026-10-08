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

function readPayload(req: http.IncomingMessage): Promise<string> {
    return new Promise((resolve) => {
        let payload = "";
        req.on("data", (chunk) => {
            payload += chunk;
        });
        req.on("end", () => {
            resolve(payload);
        });
    });
}

class ApiServer {
    private runner: SandboxRunner;
    private listen_address: string | number;
    private server: http.Server;

    constructor(runner: SandboxRunner, listen_address: string | number) {
        this.runner = runner;
        this.listen_address = listen_address;
        this.server = http.createServer(async (req, res) => {
            if (req.url === "/run" && req.method === "PUT") {
                this.handle_run(req, res);
            } else {
                res.writeHead(404).end();
            }
        });
    }

    private async handle_run(req: http.IncomingMessage, res: http.ServerResponse) {
        if (req.headers["content-type"] !== "application/json") {
            res.writeHead(400).end();
            return;
        }
        const payload = await readPayload(req);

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
                        this.server.listen(this.listen_address);
                    }, LISTEN_RETRY_TIMEOUT_MS);
                } else {
                    reject(e);
                }
            };
            this.server.once("listening", listeningListener);
            this.server.once("error", errorListener);
            this.server.listen(this.listen_address);
        });
    }

    stop(): Promise<void> {
        return new Promise<void>((resolve) => {
            this.server.once("close", () => {
                resolve();
            });
            this.server.close();
        });
    }
}

export { ApiServer };
