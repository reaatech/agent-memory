import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scratch = process.env.RUNNER_TEMP ?? path.resolve(root, '..', '.work');
await mkdir(scratch, { recursive: true });
const temporary = await mkdtemp(path.join(scratch, 'agent-memory-packed-'));
const packages = [
  '@reaatech/agent-memory',
  '@reaatech/agent-memory-core',
  '@reaatech/agent-memory-storage',
  '@reaatech/agent-memory-embedding',
  '@reaatech/agent-memory-extraction',
  '@reaatech/agent-memory-llm',
  '@reaatech/agent-memory-policies',
  '@reaatech/agent-memory-retrieval',
  '@reaatech/agent-memory-events',
];
const run = (command, args, options = {}) =>
  execFileSync(command, args, { encoding: 'utf8', ...options });

try {
  for (const name of packages) {
    run('pnpm', ['--filter', name, 'pack', '--pack-destination', temporary], {
      cwd: root,
      stdio: 'inherit',
    });
  }
  const archives = (await readdir(temporary))
    .filter((file) => file.endsWith('.tgz'))
    .map((file) => path.join(temporary, file));
  assert.equal(archives.length, packages.length);

  const consumer = path.join(temporary, 'consumer');
  await mkdir(consumer);
  await writeFile(
    path.join(consumer, 'package.json'),
    JSON.stringify({ private: true, type: 'module' }),
  );
  run('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', ...archives], {
    cwd: consumer,
    stdio: 'inherit',
  });

  await writeFile(
    path.join(consumer, 'esm.mjs'),
    `import assert from 'node:assert/strict';
const names = ${JSON.stringify(packages)};
const modules = await Promise.all(names.map((name) => import(name)));
assert.equal(modules.length, 9);
for (const module of modules) assert.equal(Object.keys(module).length > 0, true);
assert.equal(typeof modules[0].AgentMemory, 'function');
assert.equal(typeof modules[2].PostgresMemoryStorage, 'function');
console.log('esm ok');
`,
  );
  run('node', ['esm.mjs'], { cwd: consumer, stdio: 'inherit' });

  await writeFile(
    path.join(consumer, 'cjs.cjs'),
    `const assert = require('node:assert/strict');
const names = ${JSON.stringify(packages)};
const modules = names.map((name) => require(name));
assert.equal(modules.length, 9);
for (const module of modules) assert.equal(Object.keys(module).length > 0, true);
assert.equal(typeof modules[0].AgentMemory, 'function');
console.log('cjs ok');
`,
  );
  run('node', ['cjs.cjs'], { cwd: consumer, stdio: 'inherit' });

  const typesFile = path.join(consumer, 'types.ts');
  await writeFile(
    typesFile,
    `import { AgentMemory, type AgentMemoryConfig } from '@reaatech/agent-memory';
import { MemoryLifecycle, type Memory } from '@reaatech/agent-memory-core';
import { PostgresMemoryStorage, MemoryQuery, type MemoryStorage } from '@reaatech/agent-memory-storage';
import { OpenAIEmbeddingProvider } from '@reaatech/agent-memory-embedding';
import { MemoryExtractor } from '@reaatech/agent-memory-extraction';
import { OpenAILLMProvider } from '@reaatech/agent-memory-llm';
import { PolicyEngine } from '@reaatech/agent-memory-policies';
import { MemoryRetriever } from '@reaatech/agent-memory-retrieval';
import { InMemoryEventBus } from '@reaatech/agent-memory-events';
const config = {} as AgentMemoryConfig;
const memory = {} as Memory;
const storage = {} as MemoryStorage;
void config;
void memory;
void storage;
void AgentMemory;
void MemoryLifecycle;
void PostgresMemoryStorage;
void MemoryQuery;
void OpenAIEmbeddingProvider;
void MemoryExtractor;
void OpenAILLMProvider;
void PolicyEngine;
void MemoryRetriever;
void InMemoryEventBus;
`,
  );
  run(
    'pnpm',
    [
      'exec',
      'tsc',
      '--ignoreConfig',
      '--noEmit',
      '--strict',
      '--skipLibCheck',
      '--module',
      'nodenext',
      '--moduleResolution',
      'nodenext',
      '--target',
      'es2022',
      typesFile,
    ],
    { cwd: root, stdio: 'inherit' },
  );
  console.log('types ok');
  console.log('Packed packages verified.');
} finally {
  await rm(temporary, { recursive: true, force: true });
}
