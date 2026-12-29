# AGENTS.md — debian-uplift

## Overview

CLI installer for Debian packages built on Node.js native TypeScript execution (no build/transpile step).

## Runtime & Commands

- Execute `.ts` files directly with Node.js native type stripping (no `dist/` output).
- Type-check separately: `npm run typecheck` (`tsc --noEmit`).
- Run CLI: `npm start` (`node src/index.ts`).
- Run tests: `npm test` (`node --test`).
- Zero unnecessary runtime dependencies; prefer Node.js built-ins (`node:os`, `node:fs`, `node:crypto`, `node:stream`, `node:child_process`, `node:readline/promises`, `node:test`).

## TypeScript & Module Rules

- Always use explicit `.ts` extensions on relative imports (e.g., `import { getHostArch } from './arch.ts'`).
- Use `import type` for type-only imports (`verbatimModuleSyntax: true`).
- Use erasable-only TypeScript syntax (`erasableSyntaxOnly: true`): no `enum`, no namespaces, no constructor parameter properties.

## Code Style (Strict)

- **No semicolons** anywhere.
- **No inline/single-line `if` statements** — always use braced blocks:
    ```ts
    if (condition) {
        return value
    }
    ```
- **Naming consistency (`[Name][Type: Url|TmpPath]`)**:
    - Spec methods: `getArtifactUrl`, `getArtifactTmpPath`, `getSha256Url`, `getSha256TmpPath`.
    - Variables & call sites: `artifactUrl`, `artifactTmpPath`, `sha256Url`, `sha256TmpPath` (avoid mixing `tmpDeb` or `getTmpPackagePath`).
- Keep code modular, minimal, and easy to unit-test with injected dependencies.

## Architecture & Module Boundaries

Keep each concern strictly separated:

- `src/core/arch.ts` — Architecture normalization and `ArchResolver` factory (`deb`, `uname`, or explicit `map`).
- `src/core/downloader.ts` — `FileDownloader` interface (`downloadFile(url, destPath)`) and `HttpDownloader`. No hashing or checksum verification here.
- `src/core/verifier.ts` — `ChecksumVerifier` interface and `CryptoVerifier`. Strictly verifies `verifySha256(filePath, expectedHash)`.
- `src/core/installer.ts` — `PackageInstaller` interface and `AptInstaller`. Wraps `sudo apt-get install -y <artifactTmpPath>`.
- `src/core/pipeline.ts` — `DebPackageSpec`, `PipelineDeps`, and `runDebInstallPipeline`. Orchestrates: resolve arch -> download `artifactUrl` to `artifactTmpPath` and `sha256Url` to `sha256TmpPath` via `downloadFile` -> verify SHA-256 -> install via `apt-get` -> clean up `artifactTmpPath` and `sha256TmpPath`.
- `src/tasks/*.ts` — Declarative `DebPackageSpec` definitions (`getArtifactUrl`, `getArtifactTmpPath`, `getSha256Url`, `getSha256TmpPath`; no HTTP fetches or hashing inside a spec).
- `src/menu/` — Menu types (`types.ts`), registry (`registry.ts`), and interactive CLI loop (`cli.ts`).
- `src/index.ts` — Single composition root wiring concrete dependencies.

## Non-Negotiable Constraints

- `PipelineDeps.resolveArch` is **required** (never optional, never silently fall back to `getHostArch` inside `runDebInstallPipeline`).
- Downloads are strictly tied to the resolved architecture.
- Always clean up `artifactTmpPath` and `sha256TmpPath` on verification failure and in `finally` after installation.
- Keep unit tests isolated with mocked `downloader`, `verifier`, `installer`, and `resolveArch`.
