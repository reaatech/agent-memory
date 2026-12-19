# @reaatech/agent-memory

## 0.2.0

### Minor Changes

- [#122](https://github.com/reaatech/agent-memory/pull/122) [`9cda91b`](https://github.com/reaatech/agent-memory/commit/9cda91bcb01515ee92afa8c01b6c4e745e5e3957) Thanks [@reaatech](https://github.com/reaatech)! - Modernize all packages to Node 22.18+, pnpm 12.30.1, TypeScript 7, Vitest 5, tsup 9, and current dependencies. Standardize CI, strict audit, Trivy, CodeQL, packed-package verification, live PostgreSQL/pgvector integration, Docker verification, OIDC npm publishing with provenance, and GitHub Packages mirroring.

  Group PostgreSQL OR conditions beneath the active-lifecycle predicate so archived memories cannot bypass search filtering. Declare the documented 1536 vector dimensions in the schema so the HNSW index migrates cleanly.

### Patch Changes

- Updated dependencies [[`9cda91b`](https://github.com/reaatech/agent-memory/commit/9cda91bcb01515ee92afa8c01b6c4e745e5e3957)]:
  - @reaatech/agent-memory-core@0.2.0
  - @reaatech/agent-memory-storage@0.2.0
  - @reaatech/agent-memory-embedding@0.2.0
  - @reaatech/agent-memory-extraction@0.2.0
  - @reaatech/agent-memory-llm@0.2.0
  - @reaatech/agent-memory-policies@0.2.0
  - @reaatech/agent-memory-retrieval@0.2.0
  - @reaatech/agent-memory-events@0.2.0
