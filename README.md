<div align="center">

# 🪤 TrapSkill

**Defensive hardening for your own software.**
Plant decoy credentials as tripwires, obfuscate the string literals you choose, and
audit your tree for leaks — so casual extraction and automated reverse-engineering come
up empty.

[![CI](https://github.com/hiwo74/TrapSkill/actions/workflows/ci.yml/badge.svg)](https://github.com/hiwo74/TrapSkill/actions/workflows/ci.yml)
![Node](https://img.shields.io/badge/node-%E2%89%A518-3ddc97)
![Dependencies](https://img.shields.io/badge/dependencies-0-3ddc97)
![License](https://img.shields.io/badge/license-MIT-5aa7ff)
![Use](https://img.shields.io/badge/use-defensive%20only-ffb454)

</div>

---

> **Honest scope, up front.** TrapSkill does **obfuscation and deception, not
> encryption.** Anything it hides is rebuilt at runtime and recoverable by anyone who
> runs the code. **Never ship a real, live credential in a file — hidden or not.** Real
> secrets belong in environment variables or a secret manager. TrapSkill raises cost,
> plants traps, and hides non-secret constants. [Full threat model →](skills/trapskill/references/honest-scope.md)

## Why

A plain `grep` or `strings` over a shipped bundle often hands an attacker your keys,
endpoints, and logic in seconds. TrapSkill makes that first easy pass fail: the values
you choose aren't there as text, and the "credentials" that *are* lying around are
decoys that trip an alarm the moment anyone tries them.

## Features

| | |
| :-- | :-- |
| 🪤 **Decoys / canaries** | Generate believable, non-functional credentials. Scrapers waste effort; any live use is a clean exfiltration tripwire. |
| 🙈 **String obfuscation** | Chosen literals become a runtime-rebuilt expression with per-value polymorphism — gone from `grep`, `strings`, and a quick read. |
| 🔎 **Secret auditor** | Scan a file or tree for credential-shaped literals. Redacted output; decoys auto-downgraded so real leaks stand out. |
| 🌐 **Multi-format** | JavaScript / TypeScript / Electron and Python are rewritten directly. WASM & Android ship as honest guidance appendices. |
| 🤖 **Agent skill** | A packaged *decide → trap → verify* playbook so a coding agent applies it correctly and safely. |
| 🧪 **Verifiable & zero-dep** | Hidden values rebuild to identical bytes. No dependencies, no build step, Node ≥ 18. |

## Quick start

```bash
git clone https://github.com/hiwo74/TrapSkill.git && cd TrapSkill
node examples/placeholder-key-demo.mjs   # watch a fake key vanish and rebuild
npm test                                 # run the suite (no install needed)
```

### The 30-second demo

```
--- BEFORE (key visible to grep) ---
const apiKey = "sk-demo-PLACEHOLDER-not-a-real-key-0000";

--- AFTER (key gone from text; decoys planted) ---
function __tsReveal(seed, data) { /* ... */ }
const apiKey = (__tsReveal("qp8616o1yfsb",[197,55,160,207,143,233, ...]));
// SYNTHETIC canary credentials. None are valid. Any live use indicates exfiltration.
const __trapCanary_27e6 = { canaryTokens: ["AKIAIOSFODNN7EXAMPLE_27E6_0", ...] };
```

## CLI

```bash
trapskill hide "sk-demo-PLACEHOLDER-0000" --lang py   # reveal expression (JS or Python)
trapskill decoys --count 8 --label prod               # synthetic canary tokens
trapskill audit ./src                                 # find credential-shaped literals
trapskill harden src/config.js --secret "PLACEHOLDER" --decoys --out ./out
trapskill formats                                     # list supported formats
```

(Run as `node src/cli.mjs <cmd>` from the repo, or `npm link` for a global `trapskill`.)
Full reference: [docs/cli.md](docs/cli.md).

## API

```js
import { obfuscateValue, hardenSource, generateDecoys, auditPath, python } from "trapskill";

const { expr } = obfuscateValue("PLACEHOLDER");               // __tsReveal("seed",[...])
const { output } = hardenSource(src, { secrets: ["PLACEHOLDER"], plantDecoys: true });
hardenSource(pySrc, { secrets: ["PLACEHOLDER"], handler: python });
generateDecoys({ count: 6, label: "prod" });                  // { tag, tokens, note }
auditPath("./src");                                           // { scannedFiles, findings, byFile }
```

Full reference: [docs/api.md](docs/api.md).

## How the obfuscation works

Each character is XORed against a keystream derived from a per-value **seed** via an
FNV-1a-style mixing function. Encode and decode share the identical keystream (XOR is
symmetric), so the injected reveal helper rebuilds the exact original at runtime. A
fresh random seed per value gives **polymorphism** — two builds of the same string
differ byte-for-byte. ASCII/Latin-1 values only. The JavaScript and Python helpers use
the *same* algorithm, so a value hidden for one reconstructs under the other.

## Documentation

- [Concepts](docs/concepts.md) · [Installation](docs/installation.md) · [CLI](docs/cli.md) · [API](docs/api.md)
- Appendices: [JavaScript](skills/trapskill/references/format-javascript.md) · [Python](skills/trapskill/references/format-python.md) · [WASM](skills/trapskill/references/format-wasm.md) · [Android](skills/trapskill/references/format-android.md) · [Honest scope](skills/trapskill/references/honest-scope.md)
- Agent skill: [skills/trapskill/SKILL.md](skills/trapskill/SKILL.md)

## Project layout

```
src/            engine: obfuscate, decoys, harden, audit, cli, formats/
skills/         the TrapSkill agent skill + reference appendices
docs/           human documentation
website/        static landing page
examples/       runnable demo
test/           node --test suite
```

## Defensive only

TrapSkill hardens software **you own**. It will not help crack, bypass, or
reverse-engineer third-party software, license checks, or DRM. See
[DISCLAIMER](DISCLAIMER.md).

## License

[MIT](LICENSE) © hiwo74
