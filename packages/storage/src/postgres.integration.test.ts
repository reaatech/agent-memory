import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import {
  type Memory,
  MemoryImportance,
  MemoryLifecycle,
  MemorySource,
  MemoryType,
} from '@reaatech/agent-memory-core';
import { Pool } from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PostgresMemoryStorage } from './postgres.js';
import { MemoryQuery } from './types.js';

const connectionString = process.env.TEST_DATABASE_URL;
const pool = connectionString ? new Pool({ connectionString }) : undefined;
const storage = connectionString ? new PostgresMemoryStorage({ connectionString }) : undefined;

function memory(overrides: Partial<Memory>): Memory {
  const now = new Date();
  return {
    id: randomUUID(),
    tenantId: randomUUID(),
    ownerId: randomUUID(),
    content: 'test memory',
    type: MemoryType.FACT,
    source: MemorySource.USER_STATEMENT,
    importance: MemoryImportance.MEDIUM,
    confidence: 1,
    tags: [],
    lifecycle: MemoryLifecycle.ACTIVE,
    createdAt: now,
    updatedAt: now,
    lastAccessedAt: now,
    embeddings: {
      vector: [1, ...Array.from({ length: 1535 }, () => 0)],
      model: 'test',
      dimensions: 1536,
    },
    version: 1,
    history: [],
    ...overrides,
  };
}

describe.skipIf(!connectionString)('PostgresMemoryStorage integration', () => {
  beforeAll(async () => {
    if (!pool) return;
    await pool.query(
      'DROP TABLE IF EXISTS memory_contradictions, memory_versions, memories, tenants CASCADE',
    );
    await pool.query(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  });

  afterAll(async () => {
    await storage?.close();
    await pool?.end();
  });

  it('applies the active lifecycle predicate to both sides of an OR query', async () => {
    if (!storage || !pool) return;
    const tenantId = randomUUID();
    const ownerId = randomUUID();
    const active = memory({ tenantId, ownerId, type: MemoryType.PREFERENCE });
    const archived = memory({
      tenantId,
      ownerId,
      type: MemoryType.FACT,
      lifecycle: MemoryLifecycle.ARCHIVED,
    });
    const otherTenant = memory({ type: MemoryType.PREFERENCE });
    await pool.query('INSERT INTO tenants (id, name) VALUES ($1, $2), ($3, $4)', [
      tenantId,
      'Tenant A',
      otherTenant.tenantId,
      'Tenant B',
    ]);
    await storage.create(active);
    await storage.create(archived);
    await storage.create(otherTenant);

    const result = await storage.search(
      new MemoryQuery().byTenant(tenantId).or({ type: 'type', value: MemoryType.FACT }),
    );

    expect(result.memories).toHaveLength(1);
    expect(result.memories[0]?.tenantId).toBe(tenantId);
    expect(result.memories[0]?.lifecycle).toBe(MemoryLifecycle.ACTIVE);
  });
});
