<div align="center">

<img src="docs/assets/logo.svg" alt="TrapSkill logo" width="88" />

# 🪤 TrapSkill

**Defensive hardening for your own software.**
Plant decoy credentials as tripwires, obfuscate the string literals you choose, and
audit your tree for leaks — so casual extraction and automated reverse-engineering
come up empty.

[![CI](https://img.shields.io/github/actions/workflow/status/hiwo74/TrapSkill/ci.yml?branch=master&style=for-the-badge&label=CI)](https://github.com/hiwo74/TrapSkill/actions/workflows/ci.yml)
[![Formats](https://img.shields.io/badge/formats-JS%20%C2%B7%20TS%20%C2%B7%20Python-0ea5e9?style=for-the-badge)](#-format-coverage)
[![Dependencies](https://img.shields.io/badge/dependencies-0-3ddc97?style=for-the-badge)](package.json)
[![Node](https://img.shields.io/badge/node-%E2%89%A518-3ddc97?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![License](https://img.shields.io/badge/license-MIT-5aa7ff?style=for-the-badge)](LICENSE)
[![Use](https://img.shields.io/badge/use-defensive%20only-ffb454?style=for-the-badge)](DISCLAIMER.md)

<img src="docs/assets/demo.svg" alt="Animated demo: grep finds a secret, TrapSkill hides it and plants decoys, grep finds nothing" width="760" />

</div>

---

> **Honest scope, up front.** TrapSkill does **obfuscation and deception, not
> encryption.** Anything it hides is rebuilt at runtime and recoverable by anyone who
> runs the code. **Never ship a real, live credential in a file — hidden or not.** Real
> secrets belong in environment variables or a secret manager. TrapSkill raises cost,
> plants traps, and hides non-secret constants.
> [Full threat model →](skills/trapskill/references/honest-scope.md)

## The problem, in one picture

A plain `grep` or `strings` over a shipped bundle often hands over your keys, endpoints,
and logic in seconds. TrapSkill makes that first easy pass fail — and turns the
"credentials" an attacker *does* find into tripwires.

<div align="center">
<img src="docs/assets/before-after.svg" alt="Before: grep finds the key. After: grep finds nothing and decoys sit as bait." width="900" />
</div>

## ✨ Features

| | |
| :-- | :-- |
| 🪤 **Decoys / canaries** | Generate believable, non-functional credentials. Scrapers waste effort on dead tokens; any live use is a clean exfiltration tripwire. |
| 🙈 **String obfuscation** | Chosen literals become a runtime-rebuilt expression with per-value polymorphism — gone from `grep`, `strings`, and a quick read. |
| 🔎 **Secret auditor** | Scan a file or tree for credential-shaped literals. Redacted output; decoys auto-downgraded so real leaks stand out. |
| 🌐 **Multi-format** | JavaScript / TypeScript / Electron and Python are rewritten directly. WASM & Android ship as honest guidance appendices. |
| 🤖 **Agent skill** | A packaged *decide → trap → verify* playbook so a coding agent applies it correctly and safely. |
| 🧪 **Verifiable & zero-dep** | Hidden values rebuild to identical bytes (cross-checked against CPython). No dependencies, no build step, Node ≥ 18. |

## 🚀 Quick start

```bash
git clone https://github.com/hiwo74/TrapSkill.git && cd TrapSkill
node examples/placeholder-key-demo.mjs   # watch a fake key vanish and rebuild
npm test                                 # run the suite (no install needed)
```

### Hide a value

```bash
node src/cli.mjs hide "sk-demo-PLACEHOLDER-0000"            # JavaScript
node src/cli.mjs hide "sk-demo-PLACEHOLDER-0000" --lang py  # Python
```

### Harden a file (never overwrites your input)

```bash
node src/cli.mjs harden src/config.js --secret "PLACEHOLDER" --decoys --out ./out
```

```
--- BEFORE (key visible to grep) ---
const apiKey = "sk-demo-PLACEHOLDER-not-a-real-key-0000";

--- AFTER (key gone from text; decoys planted) ---
function __tsReveal(seed, data) { /* ... */ }
const apiKey = (__tsReveal("qp8616o1yfsb",[197,55,160,207,143,233, ...]));
// SYNTHETIC canary credentials. None are valid. Any live use indicates exfiltration.
const __trapCanary_27e6 = { canaryTokens: ["AKIAIOSFODNN7EXAMPLE_27E6_0", ...] };
```

### Audit a tree for leaks

```bash
node src/cli.mjs audit ./src      # redacted findings; decoys auto-downgraded
```

## 🔧 How it works

Each character is XORed against a keystream derived from a per-value **seed** via an
FNV-1a-style mixing function. Encode and decode share the identical keystream (XOR is
symmetric), so the injected reveal helper rebuilds the exact original at runtime. A
fresh random seed per value gives **polymorphism** — two builds of the same string
differ byte-for-byte. The JavaScript (`__tsReveal`) and Python (`_ts_reveal`) helpers
use the **same** algorithm, verified against the real interpreter.

<div align="center">
<img src="docs/assets/how-it-works.svg" alt="value + seed → FNV keystream → XOR → byte array → __tsReveal rebuilds at runtime" width="900" />
</div>

## 🧭 The playbook (decide → trap → verify)

TrapSkill ships an agent skill that encodes a safe three-stage loop:

1. **Decide** — hide only the exact values *you* choose; never guess a string is a secret, and never hide a live credential bound for a shipped file.
2. **Trap & obfuscate** — hide those values and optionally plant decoys in the right language.
3. **Verify** — run your own tests against the hardened output to confirm byte-for-byte identical behaviour before shipping.

See [skills/trapskill/SKILL.md](skills/trapskill/SKILL.md).

## 🌐 Format coverage

| Format | Extensions | Support |
| :-- | :-- | :-- |
| JavaScript / TypeScript / Electron | `.js .mjs .cjs .ts .tsx .jsx` | ✅ Rewriting — hide + decoys |
| Python | `.py .pyw` | ✅ Rewriting — hide + decoys (shared keystream) |
| WebAssembly | `.wasm` | 📘 [Guidance appendix](skills/trapskill/references/format-wasm.md) |
| Android | `.apk .aab .dex` | 📘 [Guidance appendix](skills/trapskill/references/format-android.md) |

> Guidance-only formats are honest about *not* auto-rewriting binaries — they map the
> ideas onto the platform and tell you what actually helps, rather than claiming
> coverage TrapSkill doesn't provide.

## 📦 API

```js
import { obfuscateValue, hardenSource, generateDecoys, auditPath, python } from "trapskill";

const { expr } = obfuscateValue("PLACEHOLDER");               // __tsReveal("seed",[...])
const { output } = hardenSource(src, { secrets: ["PLACEHOLDER"], plantDecoys: true });
hardenSource(pySrc, { secrets: ["PLACEHOLDER"], handler: python });
generateDecoys({ count: 6, label: "prod" });                  // { tag, tokens, note }
auditPath("./src");                                           // { scannedFiles, findings, byFile }
```

Full reference: [docs/api.md](docs/api.md) · [docs/cli.md](docs/cli.md).

## ❓ FAQ

<details>
<summary><b>Is this encryption? Can I put my real API key in here?</b></summary>

No. It's obfuscation — the value is reconstructed at runtime and recoverable by anyone
who runs or debugs the code. **Never** put a real, live credential in a shipped file.
Use environment variables or a secret manager. TrapSkill is for cost, deception, and
hiding non-secret constants.
</details>

<details>
<summary><b>Then what is it good for?</b></summary>

Turning a 2-second `grep` into real reverse-engineering effort; sending scrapers down
dead ends with decoys; getting a free exfiltration tripwire when a canary is used; and
hiding non-secret constants (endpoints, flags, prompts) you'd rather not advertise.
</details>

<details>
<summary><b>Will the hardened code still work?</b></summary>

Yes — hidden values rebuild to identical bytes. The round-trip is the project's core
contract and is tested (including a cross-check against CPython). Still, always run
your own tests against the output before shipping; hardened output is written to a
separate directory and never overwrites your source.
</details>

<details>
<summary><b>Does it modify my source in place?</b></summary>

No. Output goes to <code>.trapskill-hardened/</code> (or <code>--out</code>). Your
input file is untouched.
</details>

## 📚 Documentation

- [Concepts](docs/concepts.md) · [Installation](docs/installation.md) · [CLI](docs/cli.md) · [API](docs/api.md)
- Appendices: [JavaScript](skills/trapskill/references/format-javascript.md) · [Python](skills/trapskill/references/format-python.md) · [WASM](skills/trapskill/references/format-wasm.md) · [Android](skills/trapskill/references/format-android.md) · [Honest scope](skills/trapskill/references/honest-scope.md)

## 🗂 Project layout

```
src/            engine: obfuscate, decoys, harden, audit, cli, formats/
skills/         the TrapSkill agent skill + reference appendices
docs/           human documentation + assets/
website/        static landing page
examples/       runnable demo
test/           node --test suite (16 tests)
```

## 🛡 Defensive only

TrapSkill hardens software **you own**. It will not help crack, bypass, or
reverse-engineer third-party software, license checks, or DRM. See [DISCLAIMER](DISCLAIMER.md).

## 🤝 Contributing

Issues and PRs welcome — see [CONTRIBUTING](CONTRIBUTING.md) and [SECURITY](SECURITY.md).

## 📄 License

[MIT](LICENSE) © hiwo74
