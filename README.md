# TrapSkill

**Defensive hardening for your own software.** TrapSkill makes casual secret
extraction and automated/AI reverse-engineering more expensive by doing two things:

1. **Decoys / canaries** — plant believable but non-functional credentials so a
   scraper wastes effort on dead values, and so any live use of one is an
   unambiguous exfiltration tripwire.
2. **String obfuscation** — replace chosen literals with a runtime-reconstructed
   expression, so the value no longer shows up in `grep`, `strings`, or a quick read.

> **Honest scope.** Obfuscation defeats *text search*, not *execution*. Anyone who
> runs or steps through the code recovers the value. **Never put a real, live
> credential in a shipped/published file — hidden or not.** Use environment variables
> or a secret manager for real secrets. TrapSkill is for raising cost, for deception,
> and for hiding placeholder/demo values — it is not a vault or encryption.

## Install / run

No build step. Node ≥ 18.

```bash
node examples/placeholder-key-demo.mjs   # see the whole flow on a FAKE key
npm test                                 # run the test suite
```

## CLI

```bash
# Hide one value (prints a runtime-reveal expression)
node src/cli.mjs hide "sk-demo-PLACEHOLDER-0000"

# Generate synthetic canary credentials (tripwires / bait)
node src/cli.mjs decoys --count 8 --label prod

# Harden a file: hide explicit secrets + plant decoys (writes to ./out, never in place)
node src/cli.mjs harden app.js --secret "sk-demo-PLACEHOLDER-0000" --decoys --out ./out
```

## API

```js
import {
  obfuscateValue, verifyRoundTrip, __tsReveal,
  hardenSource, generateDecoys, decoyBlockSource,
} from "trapskill";

const { expr } = obfuscateValue("PLACEHOLDER");        // -> __tsReveal("<seed>",[...])
verifyRoundTrip("PLACEHOLDER");                         // true

const { output } = hardenSource(src, {
  secrets: ["PLACEHOLDER"],   // exact literals YOU choose to hide
  plantDecoys: true,          // append a synthetic decoy block
});

generateDecoys({ count: 6, label: "prod" });            // { tag, tokens, note }
```

## How the obfuscation works

Each character is XORed against a keystream derived from a per-value seed via an
FNV-1a-style mixing function. Encode and decode share the identical keystream (XOR is
symmetric), so the injected `__tsReveal` helper rebuilds the exact original string at
runtime. A fresh random seed per value means two obfuscations of the same string don't
match byte-for-byte (polymorphism). ASCII/Latin-1 values only.

## Agent skill

`skills/trapskill/SKILL.md` is a playbook for coding agents: a 3-stage
decide → trap → verify loop, defensive-only boundaries, and the honest-scope rules
above.

## Defensive only

TrapSkill is for hardening software **you own**. It will not help crack, bypass, or
reverse-engineer third-party software, license checks, or DRM.

## License

[MIT](LICENSE) © hiwo74
