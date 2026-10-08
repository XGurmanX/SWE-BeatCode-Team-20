import Docker from "dockerode";
import { ApiServer } from "./apiServer";

const docker = new Docker();
const listen_address = process.env.LISTEN_ADDRESS || 8000;

const server = new ApiServer(docker, listen_address);
await server.start();
console.log("Server started");
