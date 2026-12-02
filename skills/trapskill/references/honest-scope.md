# Appendix: Honest scope & threat model

TrapSkill is deliberately honest about what it does and does not do. Overclaiming is
worse than useless — it lulls you into shipping a real secret you think is safe.

## What TrapSkill protects against

| Threat | Covered? | How |
| :-- | :-- | :-- |
| `grep` / `strings` / text search for keys | **Yes** | Obfuscated literals aren't present as text |
| Casual reading of source | **Yes** | Value is reconstructed, not written |
| Automated scrapers harvesting credential shapes | **Partly** | Decoys waste their effort; real values are hidden from text |
| An attacker who **runs** the code | **No** | Runtime reconstructs the exact value |
| A debugger / memory dump / runtime hook | **No** | Value exists in memory when used |
| Full reverse-engineering by a determined analyst | **No** | Obfuscation raises cost, not an impassable wall |

## The one rule

**Obfuscation is not encryption.** A hidden value is recovered by anyone who executes
or steps through the code. Therefore:

> Never put a real, live credential into a file you ship or publish — hidden or not.
> Real secrets live in environment variables or a secret manager, injected at runtime,
> never committed.

## Where TrapSkill is genuinely valuable

- **Cost** — turning a 2-second `grep` into real reverse-engineering effort.
- **Deception** — decoys/canaries that send attackers down dead ends.
- **Tripwires** — any use of a canary is a clean exfiltration signal.
- **Hiding non-secret constants** — endpoints, feature flags, prompts you'd rather not
  advertise, where exposure is embarrassing but not catastrophic.

## Defensive-only

TrapSkill hardens software **you own**. It will not help crack, bypass, or
reverse-engineer third-party software, license checks, or DRM.
