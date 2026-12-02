# Installation

TrapSkill is a zero-dependency Node project. **Node ≥ 18** is the only requirement.

## From source (recommended today)

```bash
git clone https://github.com/hiwo74/TrapSkill.git
cd TrapSkill
npm test            # optional: run the suite (no deps to install)
node examples/placeholder-key-demo.mjs
```

Run the CLI directly:

```bash
node src/cli.mjs help
```

## As a dependency

Until a registry release is published, install straight from GitHub:

```bash
npm install github:hiwo74/TrapSkill
```

```js
import { obfuscateValue, hardenSource, auditPath } from "trapskill";
```

## Optional: link the CLI globally

```bash
npm link           # from the repo root → `trapskill` on your PATH
trapskill help
```

## Verifying your install

```bash
npm test                               # 12+ tests, all should pass
node src/cli.mjs formats               # lists supported formats
node src/cli.mjs audit .               # scans this repo (finds only decoys)
```
