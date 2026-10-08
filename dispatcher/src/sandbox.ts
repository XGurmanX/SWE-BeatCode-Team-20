import Docker from "dockerode";
import stream from "stream";
import streamPromises from "stream/promises";
import tar from "tar-stream";

enum Language {
    "javascript" = "js",
    "python" = "py",
    "c" = "c",
}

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
        await container.stop();
        await container.remove();
        this.curRunningContainers--;
        if (this.curRunningContainers < this.maxConcurrentContainers) {
            const execTrigger = this.execTriggerQueue.shift();
            if (execTrigger) {
                execTrigger();
            }
        }
    }

    async exec(sourceCode: string, language: Language): Promise<SandboxRunnerExecResult> {
        const languageData = sandboxData[language];
        const containerSettings = {
            Image: languageData.image,
            OpenStdin: false,
            StdinOnce: false,
            AttachStdin: false,
            AttachStdout: false,
            AttachStderr: false,
            Tty: false,
            HostConfig: {
                Runtime: "kata",
            },
        };

        const container = await this.createContainer(containerSettings);

        await container.start();

        const pack = tar.pack();
        pack.entry({ name: languageData.filename }, sourceCode);
        pack.finalize();

        await container_exec(this.docker, container, ["mkdir", "/app"]);

        const cwdOptions = {
            WorkingDir: "/app",
        };

        // "any" typecast due to issue described here -> https://github.com/DefinitelyTyped/DefinitelyTyped/discussions/65542#discussioncomment-6071004
        // In NodeJS it is fine to treat tar.Pack as a ReadableStream
        await container.putArchive(pack as any, {
            path: "/app",
        });

        for (const command of languageData.setupCommands) {
            await container_exec(this.docker, container, command, cwdOptions);
        }
        const result = await container_exec(this.docker, container, languageData.runCommand, cwdOptions);

        this.removeContainer(container);

        return result;
    }
}

export {
    Language,
    SandboxRunner,
};

export type {
    SandboxRunnerExecResult
}
