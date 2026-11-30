# Architecture and folder structure

## Layering (dependencies point down only)

```
cli / action / report-ui   (delivery layers: I/O, UX, formatting for humans)
          |
        core               (pure logic: no I/O except loaders)
```

- `core` never imports from `cli`, `action`, or `report-ui`.
- Delivery packages never re-implement logic that belongs in `core`.
- Pipeline stages (loader -> diff -> mapper -> tracer -> graph -> suggester -> reporters) communicate
  only through typed data. A stage receives plain data and returns plain data.
- Stages must not import each other's internals. Import from the stage's `index.ts` only.

## Folder layout: feature-first, co-located

Group by pipeline stage/feature, not by file type. Everything for one feature lives together.

```
packages/core/src/
  spec-loader/
    index.ts              public API of the feature (the only file others may import)
    load-spec.ts
    load-spec.test.ts     test sits next to source
    errors.ts             SpecLoadError etc.
    types.ts
  diff-engine/
  type-mapper/
  reference-tracer/
  impact-graph/
  fix-suggester/
  reporters/
  shared/                 cross-feature helpers (only when 2+ features need it)
    result.ts
    assert.ts
  index.ts                package public API: re-export deliberately, never `export *` blindly

packages/cli/src/
  commands/               one file per command (analyze.ts, init.ts)
  output/                 terminal rendering
  index.ts                argv parsing and wiring only
```

Frontend packages (`report-ui`, `apps/demo-app`) follow `.claude/rules/frontend-components.md`.

## File and naming rules

- Files and folders: `kebab-case`. React components: `PascalCase.tsx` inside a `kebab-case` or `PascalCase` folder (see frontend rules).
- One main export per file. A file is named after what it exports.
- Max ~200 lines per file, ~40 lines per function. Split before it hurts.
- Types: `PascalCase`; constants: `SCREAMING_SNAKE_CASE` only for true constants; booleans start with `is/has/can/should`.
- No `utils.ts` / `helpers.ts` / `common.ts` dumping grounds. Name the file for its job (`normalize-path.ts`).
- Barrel (`index.ts`) files only at feature boundaries, never inside deep folders (hurts tree-shaking and creates cycles).
- No circular imports. If two modules need each other, extract the shared piece.
- Shared code is promoted to `shared/` only on the second real use (no speculative abstractions).

## Package boundaries

- Each package exposes a minimal public surface through `package.json` `exports`. Deep imports are blocked.
- New package = new folder under `packages/` or `apps/` with its own `package.json`, `tsconfig.json`, `tsconfig.build.json`, and test config, mirroring `packages/core`.
- Dependencies between packages use `workspace:*`.
