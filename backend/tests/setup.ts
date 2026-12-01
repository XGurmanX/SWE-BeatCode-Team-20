import type { TestProject } from 'vitest/node';
import { execFile, fork, type ChildProcess } from 'node:child_process';
import { promisify } from 'node:util';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const exec = promisify(execFile);

const backendDir = fileURLToPath(new URL('../', import.meta.url));
const schemaPath = fileURLToPath(new URL('../database/schema.sql', import.meta.url));
const seedPath = fileURLToPath(new URL('../database/seed.sql', import.meta.url));

async function docker(args: string[]) {
    if (process.env.DOCKER_SUDO === '1') {
        return exec('sudo', ['-n', 'docker', ...args]);
    }

    return exec('docker', args);
}

export default async function setup(project: TestProject) {
    const containerName = `beatcode-test-${randomUUID()}`;
    let backend: ChildProcess | undefined;

    async function cleanup() {
        console.log('Cleaning up test environment...');

        if (backend && backend.exitCode === null && backend.signalCode === null) {
            const child = backend;

            await new Promise<void>(resolve => {
                const timer = setTimeout(() => {
                    child.kill('SIGKILL');
                }, 5000);

                child.once('exit', () => {
                    clearTimeout(timer);
                    resolve();
                });

                child.kill('SIGTERM');
            });
        }

        await docker([
            'rm', '-f', '-v', containerName,
        ]).catch(() => {});
    }

    try {
        console.log('Starting test MySQL database...');

        await docker([
            'run',
            '-d',
            '--name', containerName,
            '-p', '127.0.0.1::3306',

            '-e', 'MYSQL_ROOT_PASSWORD=test_root_password',
            '-e', 'MYSQL_DATABASE=beatcode',
            '-e', 'MYSQL_USER=beatcode',
            '-e', 'MYSQL_PASSWORD=test_password',

            '--mount',
            `type=bind,source=${schemaPath},target=/docker-entrypoint-initdb.d/01-schema.sql,readonly`,

            '--mount',
            `type=bind,source=${seedPath},target=/docker-entrypoint-initdb.d/02-seed.sql,readonly`,

            'mysql:8.4',
        ]);

        // Wait for MySQL and seed data.
        let databaseReady = false;

        for (let attempt = 0; attempt < 120; attempt++) {
            try {
                await docker([
                    'exec',
                    '-e', 'MYSQL_PWD=test_password',
                    containerName,
                    'mysql',
                    '-h', '127.0.0.1',
                    '-u', 'beatcode',
                    'beatcode',
                    '-e', "SELECT slug FROM units WHERE slug = 'arrays'",
                ]);

                databaseReady = true;
                break;
            } catch {
                await delay(1000);
            }
        }

        if (!databaseReady) {
            throw new Error('Test database failed to initialize');
        }

        // Retrieve the assigned MySQL port.
        const { stdout } = await docker([
            'port', containerName, '3306/tcp',
        ]);

        const dbPort = stdout.trim().split(':').pop();

        if (!dbPort || !/^\d+$/.test(dbPort)) {
            throw new Error('Could not determine MySQL port');
        }

        console.log(`MySQL ready on port ${dbPort}`);
        console.log('Starting Express backend...');

        backend = fork('src/index.js', [], {
            cwd: backendDir,

            env: {
                ...process.env,

                NODE_ENV: 'test',
                PORT: '0',
                LISTEN_HOST: '127.0.0.1',

                DB_HOST: '127.0.0.1',
                DB_PORT: dbPort,

                MYSQL_DATABASE: 'beatcode',
                MYSQL_USER: 'beatcode',
                MYSQL_PASSWORD: 'test_password',
            },

            stdio: ['ignore', 'inherit', 'inherit', 'ipc'],
        });

        const server = backend;

        // Wait for the backend to report its port.
        const port = await new Promise<number>((resolve, reject) => {
            const timer = setTimeout(() => {
                reject(new Error('Backend startup timed out'));
            }, 30000);

            server.once('message', (message: { port: number }) => {
                clearTimeout(timer);
                resolve(message.port);
            });

            server.once('error', error => {
                clearTimeout(timer);
                reject(error);
            });

            server.once('exit', code => {
                clearTimeout(timer);
                reject(new Error(`Backend exited with code ${code}`));
            });
        });

        const serverUrl = `http://127.0.0.1:${port}`;

        // Verify backend health.
        const health = await fetch(`${serverUrl}/health`);

        if (!health.ok) {
            throw new Error('Backend health check failed');
        }

        // Verify seeded API data.
        const response = await fetch(`${serverUrl}/api/units`, {
            headers: {
                'X-User-Id': 'local-test-user',
            },
        });

        if (!response.ok) {
            throw new Error(`API returned status ${response.status}`);
        }

        const units = await response.json();

        if (
            !Array.isArray(units) ||
            !units.some(unit => unit.id === 'arrays')
        ) {
            throw new Error('Required seed data is missing');
        }

        // Provide the URL to API.test.ts.
        project.provide('apiUrl', `${serverUrl}/api`);

        console.log(`Test API ready at ${serverUrl}/api`);

        return cleanup;

    } catch (error) {
        const logs = await docker([
            'logs', containerName,
        ]).catch(() => undefined);

        if (logs) {
            console.error(logs.stdout);
            console.error(logs.stderr);
        }

        await cleanup();
        throw error;
    }
}