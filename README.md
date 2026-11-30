# Breakmap

![Node](https://img.shields.io/badge/node-%3E%3D24-339933?logo=nodedotjs&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-12-F69220?logo=pnpm&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Conventional Commits](https://img.shields.io/badge/commits-conventional-FE5196?logo=conventionalcommits&logoColor=white)

**Know which React components break before you merge.**

Breakmap detects breaking changes between two OpenAPI specs and shows which React components and hooks use the changed fields, before the code is merged. It ships as a CLI and (later) a GitHub Action.

> Status: repository setup only. No feature code yet.

## Requirements

- Node.js 24 (see `.nvmrc`)
- pnpm 12 (`npm i -g pnpm@12.23.0`)

## Getting started

```bash
pnpm install
pnpm build
pnpm test
```

## Commands

| Command          | What it does                        |
| ---------------- | ----------------------------------- |
| `pnpm build`     | Build every package                 |
| `pnpm test`      | Run tests in every package          |
| `pnpm lint`      | Lint the whole repo with ESLint     |
| `pnpm typecheck` | Type-check every package            |
| `pnpm format`    | Format the whole repo with Prettier |

## Packages

- `packages/core` (`@breakmap/core`): the library (spec diffing, reference tracing)
- `packages/cli` (`breakmap`): the command line tool, depends on core

Commits follow [Conventional Commits](https://www.conventionalcommits.org/), checked by a git hook.
