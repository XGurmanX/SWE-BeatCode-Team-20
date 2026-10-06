import Docker from "dockerode";
import stream from "stream";
import streamPromises from "stream/promises";
import fs from "fs";
import tar from "tar-stream";

const sandbox_data = {
    "javascript": {
        "image": "node:24-alpine",
        "filename": "main.js",
        "setupCommands": [
        ],
        "runCommand": ["node", "main.js"],
    },
    "python": {
        "image": "python:3.11-alpine",
        "filename": "main.py",
        "setupCommands": [
        ],
        "runCommand": ["python3", "main.py"],
    },
};

async function run_sandboxed(docker, sourceCode, language) {
    const language_data = sandbox_data[language];
    const container = await docker.createContainer({
        Image: language_data.image,
        OpenStdin: false,
        StdinOnce: false,
        AttachStdin: false,
        AttachStdout: true,
        AttachStderr: true,
        // Tty: true,
        HostConfig: {
            Runtime: "kata",
        },
    });

    await container.start();

    const pack = tar.pack();
    pack.entry({ name: language_data.filename }, sourceCode);
    pack.finalize();

    await exec(container, ["mkdir", "/app"]);

    await container.putArchive(pack, {
        path: "/app",
    });
    
    for (const command of language_data.setupCommands) {
        await exec(container, command, {
            WorkingDir: "/app",
        });
    }

    const result = await exec(container, language_data.runCommand, {
        WorkingDir: "/app",
    });

    await container.stop();
    await container.remove();
    return result;
}

const docker = new Docker();
// const result = await run_sandboxed(docker, "console.log('test javascript');", "javascript");
// const result = await run_sandboxed(docker, "print('test python')", "python");

console.log(result);

async function exec(
    container,
    cmd,
    opts,
) {
    const dockerExec = await container.exec({
        ...opts,
        AttachStderr: true,
        AttachStdout: true,
        Cmd: cmd,
    });

    const dockerExecStream = await dockerExec.start();

    const stdoutStream = new stream.PassThrough();
    const stderrStream = new stream.PassThrough();

    docker.modem.demuxStream(dockerExecStream, stdoutStream, stderrStream);

    dockerExecStream.resume();

    await streamPromises.finished(dockerExecStream);

    const stderr = stderrStream.read();
    const stdout = stdoutStream.read();

    const dockerExecInfo = await dockerExec.inspect();

    return {
        exitCode: dockerExecInfo.ExitCode,
        stderr: stderr?.toString(),
        stdout: stdout?.toString(),
    };
}
