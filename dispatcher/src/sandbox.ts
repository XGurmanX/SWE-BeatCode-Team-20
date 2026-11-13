import Docker from "dockerode";
import stream from "stream";
import streamPromises from "stream/promises";
import fs from 'node:fs/promises';
import { join } from "path";
import { setTimeout } from "node:timers/promises";

import { testCases } from "./testCases";

enum Language {
    "javascript" = "js",
    "python" = "py",
    "c" = "c",
}

const NANO_TO_UNIT_FACTOR = 10 ** 9;
const SOURCE_ROOT = "/tmp/beatcode-dispatcher-source";
const GUEST_SOURCE_ROOT = "/exec";
const GUEST_BUILD_ROOT = "/build";
const EXEC_TIMEOUT = 5000;

type Command = string[];
type QuestionId = string;
type CommandArgs = string[];

interface TestCase {
    testName: string;
    commandArgs: CommandArgs;
    isSecret?: boolean;
    expected: {
        exitCode?: number;
        stderr?: string;
        stdout?: any;
    };
    isSubmissionOnly?: boolean;
}

interface TestCaseResultNoError {
    status: "pass" | "fail",
    input: CommandArgs;
    actual: ContainerExecResult & {
        interpretedStdout: string | number;
    },
    expected: ContainerExecResult,
}

interface TestCaseResultError {
    status: "error",
    message: string,
}

type TestCaseResult = TestCaseResultNoError | TestCaseResultError;

interface LanguageExecutionData {
    image: string;
    filename: string;
    needsTmpfs?: boolean;
    setupCommands?: {
        workingDirectory: string;
        command: Command;
        failureMessage: string;
    }[];
    runCommand: {
        workingDirectory: string;
        command: Command;
    };
}

interface SandboxRunnerExecResultSuccess {
    status: "success";
    numTestCasesPassed: number;
    numTestCases: number;
    testCaseResults: TestCaseResult[];
}

interface SandboxRunnerExecResultGenericError {
    status: "unknownQuestionId" | "executionTimeout";
}

interface SandboxRunnerExecResultBuildError {
    status: "buildError";
    output: ContainerExecResult;
    failureMessage: string;
}

type SandboxRunnerExecResult = SandboxRunnerExecResultSuccess
    | SandboxRunnerExecResultBuildError
    | SandboxRunnerExecResultGenericError;

interface ContainerExecResult {
    exitCode?: number;
    stderr?: string;
    stdout?: string;
}

// Execution configuration for each supported language.
const sandboxData: Record<Language, LanguageExecutionData> = {
    [Language.javascript]: {
        "image": "node:24-alpine",
        "filename": "main.js",
        "runCommand": {
            "workingDirectory": GUEST_SOURCE_ROOT,
            "command": ["node", "main.js"],
        },
    },
    [Language.python]: {
        "image": "python:3.11-alpine",
        "filename": "main.py",
        "runCommand": {
            "workingDirectory": GUEST_SOURCE_ROOT,
            "command": ["python3", "main.py"],
        },
    },
    [Language.c]: {
        "image": "gcc:16.2.0",
        "filename": "main.c",
        "needsTmpfs": true,
        "setupCommands": [
            {
                "workingDirectory": GUEST_BUILD_ROOT,
                "command": ["gcc", "-o", "./main", join(GUEST_SOURCE_ROOT, "main.c")],
                "failureMessage": "Failed to compile program",
            },
        ],
        "runCommand": {
            "workingDirectory": GUEST_BUILD_ROOT,
            "command": ["./main"],
        },
    },
};

const defaultTestCaseInterpreter = (stdout: string) => {
    return stdout.trim();
};

/**
 * Manages isolated code execution using Docker containers running the Kata runtime.
 *
 * This allows the containers to run as Firecracker VMs, or other types of VM.
 */
class SandboxRunner {
    private docker: Docker;
    private maxConcurrentContainers: number;

    // Number of containers currently holding execution slots.
    private curRunningContainers: number = 0;

    // FIFO queue of callbacks waiting for an available execution slot.
    private execTriggerQueue: (() => void)[] = [];

    /**
     * Creates a sandbox runner with a concurrency limit.
     *
     * @param docker - Docker client used to manage containers.
     * @param maxConcurrentContainers - Maximum number of reserved execution slots.
     */
    constructor(docker: Docker, maxConcurrentContainers: number) {
        this.docker = docker;
        this.maxConcurrentContainers = maxConcurrentContainers;
    }

    /**
     * Reserves an execution slot, waiting if the concurrency limit is reached.
     *
     * @returns A promise that resolves when an execution slot is reserved.
     */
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

    /**
     * Creates a container, pulling its image if Docker reports it missing.
     *
     * Reserves an execution slot after the container has been created.
     *
     * @param containerSettings - Docker configuration for the new container.
     * @returns The created container with an execution slot reserved.
     * @throws If container creation or image pulling fails.
     */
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

    /**
     * Removes a container and releases its execution slot.
     *
     * Wakes the next queued execution when a slot becomes available.
     *
     * @param container - Container to remove.
     */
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

    /**
     * Writes source code to a new temporary directory.
     *
     * @param filename - Name of the source file to create.
     * @param sourceCode - Source code to write.
     * @returns The path of the newly created temporary directory.
     * @throws If any I/O operations fail.
     */
    private async createSourceTmp(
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

    /**
     * Executes a command inside a running container and captures its output.
     *
     * Docker multiplexes stdout and stderr into a single stream when TTY is
     * disabled, so demuxStream separates them into independent output streams.
     *
     * @param container - Running container in which to execute the command.
     * @param cmd - Executable and arguments to run.
     * @param opts - Additional Docker execution options.
     * @returns The exit code and captured stdout and stderr.
     * @throws If Docker fails to create, start, inspect, or stream the execution.
     */
    private async containerExec(
        container: Docker.Container,
        cmd: Command,
        opts?: Docker.ExecCreateOptions,
    ): Promise<ContainerExecResult> {
        const dockerExec = await container.exec({
            ...opts,
            AttachStderr: true,
            AttachStdout: true,
            Cmd: cmd,
        });

        const dockerExecStream = await dockerExec.start({});

        const stdoutStream = new stream.PassThrough();
        const stderrStream = new stream.PassThrough();

        this.docker.modem.demuxStream(dockerExecStream, stdoutStream, stderrStream);

        dockerExecStream.resume();

        await streamPromises.finished(dockerExecStream);

        const stderr: Buffer | null = stderrStream.read();
        const stdout: Buffer | null = stdoutStream.read();

        const dockerExecInfo = await dockerExec.inspect();

        return {
            exitCode: dockerExecInfo.ExitCode ?? undefined,
            stderr: stderr?.toString(),
            stdout: stdout?.toString(),
        };
    }

    /**
     * Executes a command inside a running container and captures its output.
     *
     * Has a maximum execution time, after which it will return undefined.
     *
     * @param timeoutMs - The maximum time in milliseconds allowed to execute.
     * @param container - Running container in which to execute the command.
     * @param cmd - Executable and arguments to run.
     * @param opts - Additional Docker execution options.
     * @returns The exit code and captured stdout and stderr, or undefined.
     * @throws If Docker fails to create, start, inspect, or stream the execution.
     */
    private async containerExecTimeout(
        timeoutMs: number,
        container: Docker.Container,
        cmd: Command,
        opts?: Docker.ExecCreateOptions,
    ): Promise<ContainerExecResult | undefined> {
        const resolved = await Promise.race([
            this.containerExec(container, cmd, opts),
            setTimeout(timeoutMs),
        ]);
        if (resolved === undefined) {
            return undefined;
        }

        return resolved;
    }

    /**
     * Executes source code in a Kata Docker container.
     *
     * The sourceCode is executed according to the sandboxData language definitions.
     *
     * @param sourceCode - Source code to execute.
     * @param language - Language in which the source code is written.
     * @param questionId - The ID of the question used to determine which test cases to run against.
     * @returns The program's exit code, stdout, and stderr.
     * @throws If setup, container execution, or other required operations fail.
     */
    async exec(sourceCode: string, language: Language, questionId: string, isSubmission: boolean): Promise<SandboxRunnerExecResult> {
        const languageData = sandboxData[language];
        if (!(questionId in testCases)) {
            return {
                "status": "unknownQuestionId",
            };
        }
        const interpreter = testCases[questionId].interpreter ?? defaultTestCaseInterpreter;
        let questionTestCases = testCases[questionId].cases;
        if (!isSubmission) {
            questionTestCases = questionTestCases.filter(testCase => testCase.isSubmissionOnly === false);
        }

        const sourceFolder = await this.createSourceTmp(languageData.filename, sourceCode);

        const tmpfs: Record<string, string> = {};
        if (languageData.needsTmpfs ?? false) {
            tmpfs[GUEST_BUILD_ROOT] = "rw,nosuid,nodev,exec,size=64m,mode=1777";
        }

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
                    `${sourceFolder}:${GUEST_SOURCE_ROOT}:ro`,
                ],
                Tmpfs: tmpfs,
                NetworkMode: "none",
            },
        };

        let container: Docker.Container | undefined;

        try {
            container = await this.createContainer(containerSettings);
            const defContainer = container;

            await container.start();

            if (languageData.setupCommands !== undefined) {
                for (const command of languageData.setupCommands) {
                    const result = await this.containerExecTimeout(EXEC_TIMEOUT, container, command.command, { WorkingDir: command.workingDirectory });
                    if (result === undefined) {
                        return {
                            status: "executionTimeout",
                        }
                    }
                    if (result.exitCode !== 0) {
                        return {
                            "status": "buildError",
                            "output": result,
                            "failureMessage": command.failureMessage,
                        };
                    }
                }
            }

            const testCaseExecs = await Promise.all(questionTestCases.map(async testCase => {
                const command = languageData.runCommand.command.concat(testCase.commandArgs);
                return {
                    testCase,
                    actual: await this.containerExecTimeout(EXEC_TIMEOUT, defContainer, command, { WorkingDir: languageData.runCommand.workingDirectory }),
                };
            }));

            function hasActual(
                test: typeof testCaseExecs[0]
            ): test is typeof testCaseExecs[0] & { actual: ContainerExecResult } {
                return test.actual !== undefined;
            }

            if (!testCaseExecs.every(hasActual)) {
                return {
                    status: "executionTimeout",
                }
            }

            const testCaseResults: {
                isSecret: boolean,
                testCaseResult: TestCaseResult,
            }[] = testCaseExecs.map(testCaseResults => {
                const expected = testCaseResults.testCase.expected;
                const actual = testCaseResults.actual;
                const isSecret = testCaseResults.testCase.isSecret ?? false;

                let interpretedStdout: TestCaseResultNoError["actual"]["interpretedStdout"];
                try {
                    interpretedStdout = interpreter(actual.stdout ?? "");
                } catch {
                    return {
                        isSecret,
                        testCaseResult: {
                            status: "error",
                            message: "Failed to interpret stdout",
                        } satisfies TestCaseResultError,
                    };
                }
                const stdoutValid = (expected.stdout ?? "") === (interpretedStdout ?? "");
                const stderrValid = (expected.stderr ?? "") === (actual.stderr ?? "");
                const exitCodeValid = (expected.exitCode ?? 0) === (actual.exitCode ?? 0);

                const responseActual = {
                    ...testCaseResults.actual,
                    interpretedStdout,
                } satisfies TestCaseResultNoError["actual"];

                const status = stdoutValid && stderrValid && exitCodeValid ? "pass" : "fail";
                return {
                    isSecret,
                    testCaseResult: {
                        status,
                        expected,
                        actual: responseActual,
                        input: testCaseResults.testCase.commandArgs,
                    } satisfies TestCaseResultNoError,
                };
            });

            const failedSecretCases = testCaseResults.filter(test => test.isSecret)
                .filter(test => test.testCaseResult.status !== "pass")
                .map(test => test.testCaseResult);
            const shownTestCases = testCaseResults.filter(test => !test.isSecret)
                .map(test => test.testCaseResult);
            const shownCasesHaveFailure = shownTestCases.some(testCase => testCase.status !== "pass");
            if (!shownCasesHaveFailure && failedSecretCases.length > 0) {
                shownTestCases.push(failedSecretCases[0]);
            }

            const numTestCasesPassed = testCaseResults.filter(test => test.testCaseResult.status === "pass").length;
            const numTestCases = testCaseResults.length;

            return {
                status: "success",
                numTestCasesPassed,
                numTestCases,
                testCaseResults: shownTestCases,
            };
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
    SandboxRunnerExecResult,
    QuestionId,
    TestCase
}
