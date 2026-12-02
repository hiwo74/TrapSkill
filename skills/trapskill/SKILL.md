---
name: TrapSkill
description: >
  Use when hardening or auditing YOUR OWN software against casual secret extraction
  and AI/automated reverse-engineering: plant synthetic decoy/canary credentials as
  tripwires and bait, and obfuscate chosen string literals so they no longer appear
  to a text search. Defensive only — refuse to crack, bypass, or reverse-engineer
  software the user does not own. Default verb: trap_harden.
metadata:
  version: "0.1.0"
---

# TrapSkill — Decoy & Obfuscation Hardening Playbook

TrapSkill raises the cost of casually pulling secrets out of software **you own**. It
does two things, and is honest about the limits of each:

1. **Decoys / canaries** — plant believable but non-functional credentials so a
   scraper or automated agent wastes effort on dead values, and so any live use of one
   is an unambiguous exfiltration tripwire.
2. **String obfuscation** — replace chosen literals with a runtime-reconstructed
   expression, so the value no longer shows up in `grep`, `strings`, or a quick read.

**Honest scope (state this to the user, every time):** obfuscation defeats *text
search*, not *execution*. Anyone who runs or steps through the code recovers the
value. A real, live credential must never live in a shipped file — hidden or not. Use
env vars / a secret manager for real secrets. TrapSkill is for cost, deception, and
hiding placeholder/demo values — not a vault.

## Defensive-only boundary

Harden, audit, and plant traps in the user's **own** artifacts. **Refuse** to help
crack, bypass, defeat, or reverse-engineer third-party software, license checks, or
DRM the user does not own — offer to harden their own code instead.

## The 3-stage playbook

### Stage 1 — Decide what to hide (agent + user)
- Ask the user which exact literal values should be hidden. **Do not guess** that a
  string is a secret.
- Confirm none of them are *live* credentials destined for a shipped/published file.
  If one is, stop and recommend env/secret-manager instead of hiding it.

### Stage 2 — Trap & obfuscate (`trapskill`)
- Hide chosen values: `trap_harden` the file with the explicit `secrets` list. Each
  occurrence becomes `(__tsReveal("<seed>",[...]))`; the helper is injected once.
- Optionally plant a decoy block (`plantDecoys: true`) so fake credentials sit in-tree
  as bait. Wire the canary values into your own alerting if you host the service.
- Fresh random seeds give per-run polymorphism (two builds don't match byte-for-byte).

### Stage 3 — Verify equivalence (agent)
- **Run the project's own tests / a smoke run against the hardened output.** TrapSkill
  guarantees the hidden value rebuilds to identical bytes, but you must confirm the
  file still behaves the same before shipping. If anything breaks, ship the original.
- Never overwrite the user's source in place; hardened output lands in a separate dir.

## API / CLI

```bash
trapskill hide "<value>"                 # print a reveal expression for one value
trapskill decoys --count 8               # print synthetic canary credentials
trapskill harden app.js --secret "<v>" --decoys --out ./out
```

```js
import { obfuscateValue, hardenSource, generateDecoys, verifyRoundTrip } from "trapskill";

const { expr } = obfuscateValue("PLACEHOLDER_KEY_do_not_use");
const { output } = hardenSource(src, { secrets: ["PLACEHOLDER_KEY_do_not_use"], plantDecoys: true });
generateDecoys({ count: 6, label: "prod" });     // { tag, tokens, note }
verifyRoundTrip("abc");                            // true
```

## FORBIDDEN

- Do **not** present obfuscation as encryption or claim a hidden value is "secret".
- Do **not** hide a real, live credential inside a file that will be shipped/published.
- Do **not** help crack / bypass / reverse-engineer software the user does not own.
