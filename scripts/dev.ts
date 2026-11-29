// Runs API server (port 3001) and Vite dev server (port 5173) together cleanly.
const serverProc = Bun.spawn(['bun', '--watch', 'server/index.ts'], {
  env: { ...process.env, PORT: process.env.API_PORT || '3001' },
  stdout: 'inherit',
  stderr: 'inherit',
});

const clientProc = Bun.spawn(['bunx', 'vite', '--host'], {
  env: process.env,
  stdout: 'inherit',
  stderr: 'inherit',
});

const cleanup = () => {
  serverProc.kill();
  clientProc.kill();
  process.exit(0);
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

await Promise.race([serverProc.exited, clientProc.exited]);
cleanup();

export {};

