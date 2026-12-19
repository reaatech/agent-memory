---
"@reaatech/agent-memory": minor
"@reaatech/agent-memory-core": minor
"@reaatech/agent-memory-storage": minor
"@reaatech/agent-memory-embedding": minor
"@reaatech/agent-memory-extraction": minor
"@reaatech/agent-memory-llm": minor
"@reaatech/agent-memory-policies": minor
"@reaatech/agent-memory-retrieval": minor
"@reaatech/agent-memory-events": minor
---

Modernize all packages to Node 22.18+, pnpm 12.30.1, TypeScript 7, Vitest 5, tsup 9, and current dependencies. Standardize CI, strict audit, Trivy, CodeQL, packed-package verification, live PostgreSQL/pgvector integration, Docker verification, OIDC npm publishing with provenance, and GitHub Packages mirroring.

Group PostgreSQL OR conditions beneath the active-lifecycle predicate so archived memories cannot bypass search filtering. Declare the documented 1536 vector dimensions in the schema so the HNSW index migrates cleanly.
