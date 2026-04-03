# WPS Native Parser Workspace

This directory is the dedicated workspace for reconstructing the native WPS
Word/OOXML parser implementation.

It is intentionally separate from `reverse/doc_viewupdater/`, which remains the
workspace for the older web `doc_viewupdater` reverse line.

## Layout

- `analysis/`
  - native parser notes, callpath maps, and pseudocode tranches
- `baseline/ooxml-fixtures/`
  - parser-first text-form OPC fixture corpus and checked-in `DocumentIR`
    snapshots
- `scripts/`
  - fixture harness and runtime launcher
- `TASKS.md`
  - active task board for the native parser line
- `STATUS.md`
  - current state and latest reconstruction position

## Workflow

1. Recover native parser stages and function bodies in `analysis/`.
2. Close one vertical slice to a pseudocode-quality explanation.
3. Reflect that slice into `src/ooxml/` only after the reverse evidence is
   stable.
4. Validate the TypeScript side with:

```bash
node wps_native_parser/scripts/run-ooxml-fixture-suite.mjs
```

## Related Roots

- `reverse/doc_viewupdater/`
  - web WPS SDK `doc_viewupdater` reverse work only
- `src/ooxml/`
  - TypeScript parser scaffold and importer implementation
- `src/doc_viewupdater/`
  - downstream consumer / bridge target
