# AGENTS.md

Guidance for AI coding agents working in this repository.

## What this project is

TrapSkill is a defensive hardening toolkit: decoy/canary credentials + string
obfuscation + a secret auditor, with an agent skill playbook. Zero dependencies,
Node ≥ 18, ES modules, no build step.

## Hard rules

1. **Defensive only.** Never add or assist features for cracking, bypassing, or
   reverse-engineering third-party software. If asked, refuse and offer to harden the
   user's own code.
2. **Honest scope, always.** Obfuscation is not encryption. Never claim protection the
   code does not deliver. Keep the honest-scope warnings intact in code, docs, and UI.
3. **Exactness is the contract.** The obfuscation round-trip must reconstruct the
   original byte-for-byte. Any change to the keystream must update **both** the JS
   (`__tsReveal`) and Python (`_ts_reveal`) helpers so they stay identical, and must
   keep all tests green.
4. **No overwriting source.** Hardened output goes to a separate directory; never write
   over the user's input file.

## Where things live

| Path | Purpose |
| :-- | :-- |
| `src/obfuscate.mjs` | Core keystream + reveal helper |
| `src/decoys.mjs` | Synthetic canary generator |
| `src/harden.mjs` | Format-aware orchestrator |
| `src/audit.mjs` | Plaintext secret scanner |
| `src/formats/` | Per-language handlers + registry |
| `src/cli.mjs` | CLI entry |
| `skills/trapskill/` | Agent skill + reference appendices |
| `docs/` | Human docs |
| `website/` | Static landing page |
| `test/` | `node --test` suite |

## Before you finish

- `npm test` passes.
- `node src/cli.mjs audit .` finds only decoys/examples (no real secrets).
- `docs/` and `CHANGELOG.md` updated for behaviour changes.
