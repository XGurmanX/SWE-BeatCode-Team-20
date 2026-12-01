import Docker from "dockerode";
import { ApiServer } from "./apiServer";
import { SandboxRunner } from "./sandbox";

const docker = new Docker();
const runner = new SandboxRunner(docker, 5);

const listenAddress = parseInt(process.env.LISTEN_PORT ?? "") || process.env.LISTEN_ADDRESS || 8000;
const server = new ApiServer(runner, listenAddress);
await server.start();
console.log("Server started");

const shutdownHandler = async () => {
    await server.stop();
};

process
    .on("SIGINT", shutdownHandler)
    .on("SIGTERM", shutdownHandler);
