import Docker from "dockerode";
import { Language, runSandboxed } from "./sandbox";

const docker = new Docker();

const promises = [];
promises.push(runSandboxed(docker, "console.log('test javascript');", Language.javascript));
promises.push(runSandboxed(docker, "print('test python')", Language.python));
promises.push(runSandboxed(docker, `
int main() {
    return 35;
}
`, Language.c));

const results = await Promise.all(promises);

results.forEach(result => {
    console.log(result);
})
