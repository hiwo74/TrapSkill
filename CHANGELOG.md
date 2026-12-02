# Changelog

All notable changes to TrapSkill are documented here. This project follows
[Semantic Versioning](https://semver.org/).

## [0.2.0] — 2026-12-03

### Added
- **Multi-format engine**: pluggable format handlers with a registry.
  - JavaScript / TypeScript / Electron handler (`.js .mjs .cjs .ts .tsx .jsx`).
  - Python handler (`.py .pyw`) with a matching `_ts_reveal` helper — identical
    keystream to the JS engine.
- **Secret auditor** (`auditText`, `auditPath`, `trapskill audit`): scans for
  credential-shaped literals with redacted output; decoys/examples auto-downgraded.
- **CLI**: `audit`, `formats`, `--lang`, `--json`; `harden` now auto-detects format.
- **Reference appendices**: JavaScript, Python, WASM (guidance), Android (guidance),
  and a full honest-scope threat model.
- **Docs**: installation, concepts, CLI reference, API reference.
- **Website**: static landing page under `website/`.
- Project meta: CONTRIBUTING, SECURITY, DISCLAIMER, AGENTS, CI workflow.

### Changed
- `hardenSource` is now format-aware via a `handler` option (defaults to JavaScript).

## [0.1.0] — 2026-12-03

### Added
- Core string obfuscation engine (`obfuscateValue`, `__tsReveal`, per-value seeds).
- Synthetic decoy / canary credential generator.
- `hardenSource` orchestrator and the `trapskill` CLI (`hide`, `decoys`, `harden`).
- Placeholder-key demo and initial test suite.
- The `TrapSkill` agent skill playbook.
