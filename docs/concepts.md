# Concepts

TrapSkill is built on two defensive ideas and one guardrail.

## 1. Decoys / canaries

A **canary credential** is a believable but non-functional secret you place in your own
artifacts on purpose. It does two jobs:

- **Deception & cost** — an attacker or scraping agent that greps for keys finds
  plausible-looking ones and burns time validating dead tokens.
- **Tripwire** — because each canary is unique and never valid, any attempt to *use*
  one is an unambiguous signal that your code/artifact leaked. Wire the values into
  your own monitoring and you get a free exfiltration alarm.

TrapSkill's canaries are clearly synthetic (`AKIAIOSFODNN7EXAMPLE…`, `trap_canary_…`)
so you never confuse them with real secrets.

## 2. String obfuscation

Obfuscation replaces a readable literal with an expression that **reconstructs** it at
runtime. The value no longer appears as text, so `grep`, `strings`, and a quick read
come up empty.

TrapSkill's scheme: each character is XORed with a keystream derived from a per-value
**seed** via FNV-1a-style mixing. The same keystream encodes and decodes (XOR is
symmetric), and a fresh random seed per value yields **polymorphism** — two builds of
the same string differ byte-for-byte, so diffing builds doesn't reveal the constant.

## 3. The guardrail: honest scope

Obfuscation is **not** encryption. Anyone who runs the code recovers the value. The
single rule that follows:

> Never ship a real, live credential in a file — hidden or not. Real secrets go in
> env vars / a secret manager, injected at runtime.

See [honest-scope](../skills/trapskill/references/honest-scope.md) for the full threat
model table.

## Putting it together

The recommended loop (also the agent skill's 3 stages):

1. **Decide** what to hide — explicit values you choose, never a guess.
2. **Trap & obfuscate** — hide those values and optionally plant decoys.
3. **Verify** — run your own tests against the hardened output to confirm identical
   behaviour before shipping.
