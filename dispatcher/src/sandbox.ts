import Docker from "dockerode";
import stream from "stream";
import streamPromises from "stream/promises";
import fs from 'node:fs/promises';
import { join } from "path";

enum Language {
    "javascript" = "js",
    "python" = "py",
    "c" = "c",
}

const NANO_TO_UNIT_FACTOR = 10 ** 9;
const SOURCE_ROOT = "/tmp/beatcode-dispatcher-source";
const GUEST_WORKING_DIRECTORY = "/exec";

type Command = string[];

interface LanguageExecutionData {
    image: string;
    filename: string;
    setupCommands: Command[];
    runCommand: Command;
}

interface SandboxRunnerExecResult {
    exitCode: number | null;
    stderr: string | null;
    stdout: string | null;
}

const sandboxData: Record<Language, LanguageExecutionData> = {
    [Language.javascript]: {
        "image": "node:24-alpine",
        "filename": "main.js",
        "setupCommands": [],
        "runCommand": ["node", "main.js"],
    },
    [Language.python]: {
        "image": "python:3.11-alpine",
        "filename": "main.py",
        "setupCommands": [],
        "runCommand": ["python3", "main.py"],
    },
    [Language.c]: {
        "image": "gcc:16.2.0",
        "filename": "main.c",
        "setupCommands": [
            ["gcc", "-o", "main", "main.c"],
        ],
        "runCommand": ["./main"],
    },
};

async function container_exec(
    docker: Docker,
    container: Docker.Container,
    cmd: Command,
    opts?: Docker.ExecCreateOptions,
): Promise<SandboxRunnerExecResult> {
    const dockerExec = await container.exec({
        ...opts,
        AttachStderr: true,
        AttachStdout: true,
        Cmd: cmd,
    });

    const dockerExecStream = await dockerExec.start({});

    const stdoutStream = new stream.PassThrough();
    const stderrStream = new stream.PassThrough();

    docker.modem.demuxStream(dockerExecStream, stdoutStream, stderrStream);

    dockerExecStream.resume();

    await streamPromises.finished(dockerExecStream);

    const stderr: Buffer | null = stderrStream.read();
    const stdout: Buffer | null = stdoutStream.read();

    const dockerExecInfo = await dockerExec.inspect();

    return {
        exitCode: dockerExecInfo.ExitCode,
        stderr: stderr?.toString() ?? null,
        stdout: stdout?.toString() ?? null,
    };
}

class SandboxRunner {
    private docker: Docker;
    private maxConcurrentContainers: number;

    private curRunningContainers: number = 0;
    private execTriggerQueue: (() => void)[] = [];

    constructor(docker: Docker, maxConcurrentContainers: number) {
        this.docker = docker;
        this.maxConcurrentContainers = maxConcurrentContainers;
    }

    private waitInQueue() {
        return new Promise<void>((resolve) => {
            if (this.curRunningContainers >= this.maxConcurrentContainers) {
                this.execTriggerQueue.push(() => {
                    this.curRunningContainers++;
                    resolve();
                });
            } else {
                this.curRunningContainers++;
                resolve();
            }
        });
    }

    private async createContainer(containerSettings: Docker.ContainerCreateOptions): Promise<Docker.Container> {
        let container: Docker.Container;
        try {
            container = await this.docker.createContainer(containerSettings);
        } catch (e: any) {
            if (e.statusCode !== 404 || e.reason !== "no such container" || containerSettings.Image === undefined) {
                throw e;
            }
            await this.docker.pull(containerSettings.Image);
            container = await this.docker.createContainer(containerSettings);
        }
        await this.waitInQueue();
        return container;
    }

    private async removeContainer(container: Docker.Container) {
        const removalPromise = container.remove({ force: true });
        this.curRunningContainers--;
        if (this.curRunningContainers < this.maxConcurrentContainers) {
            const execTrigger = this.execTriggerQueue.shift();
            if (execTrigger) {
                execTrigger();
            }
        }
        await removalPromise;
    }

    async createSourceTmp(
        filename: string,
        sourceCode: string,
    ): Promise<string> {
        const tempDir = await fs.mkdtemp(join(SOURCE_ROOT, "beatcode-container-"));
        try {
            await fs.chmod(tempDir, 0o755); // User read-write, others readonly
            await fs.writeFile(
                join(tempDir, filename),
                sourceCode,
                {
                    encoding: "utf8",
                    mode: 0o444, // Readonly
                    flag: "wx", // Write but fail if already exists
                },
            );
            return tempDir;
        } catch (error) {
            await fs.rm(tempDir, { recursive: true, force: true });
            throw error;
        }
    }

    async exec(sourceCode: string, language: Language): Promise<SandboxRunnerExecResult> {
        const languageData = sandboxData[language];

        const sourceFolder = await this.createSourceTmp(languageData.filename, sourceCode);

        const containerSettings: Docker.ContainerCreateOptions = {
            Image: languageData.image,
            OpenStdin: false,
            StdinOnce: false,
            AttachStdin: false,
            AttachStdout: false,
            AttachStderr: false,
            Tty: false,
            NetworkDisabled: true,
            HostConfig: {
                Runtime: "kata",
                NanoCpus: NANO_TO_UNIT_FACTOR * 0.25, // 0.25 CPU
                Memory: 1024 * 1024 * 256, // 256MiB
                MemorySwap: 1024 * 1024 * 256, // No swap
                PidsLimit: 128,
                CapDrop: ["ALL"], // Drop all kernel capabilities
                SecurityOpt: ["no-new-privileges:true"],
                ReadonlyRootfs: true,
                Binds: [
                    `${sourceFolder}:${GUEST_WORKING_DIRECTORY}:ro`,
                ],
                NetworkMode: "none",
            },
        };

        let container: Docker.Container | undefined;

        try {
            container = await this.createContainer(containerSettings);

            await container.start();

            const cwdOptions = {
                WorkingDir: GUEST_WORKING_DIRECTORY,
            };

            for (const command of languageData.setupCommands) {
                const result = await container_exec(this.docker, container, command, cwdOptions);
                if (result.exitCode !== 0) {
                    throw result.stderr;
                }
            }
            return await container_exec(this.docker, container, languageData.runCommand, cwdOptions);
        } finally {
            const cleanupPromises = [];
            if (container) {
                cleanupPromises.push(this.removeContainer(container));
            }

            cleanupPromises.push(fs.rm(sourceFolder, {
                recursive: true,
                force: true,
            }));

            await Promise.allSettled(cleanupPromises);
        }
    }
}

export {
    Language,
    SandboxRunner,
};

export type {
    SandboxRunnerExecResult
}
