# Appendix: WebAssembly (guidance-only)

**Status: guidance, not automated rewriting.** TrapSkill does **not** rewrite `.wasm`
binaries. Editing a module safely (preserving the type section, export table,
relocation, and the public ABI callers depend on) needs format-aware tooling, and a
naive byte patch corrupts the module. Rather than claim coverage it doesn't provide,
TrapSkill gives you a playbook and honest expectations.

## Where WASM actually helps

The strongest defensive use of WASM is **moving the sensitive decision into the
module** so JavaScript only passes inputs and reads a result — the logic never exists
as readable JS. For example an unlock/verify routine:

```
unlock(keyPtr, keyLen) -> outLen      // JS writes the key bytes, reads the UTF-8 result
```

Keep these principles:

- **One-way comparisons.** Compare a hash of the input against a stored digest
  (`SHA-256`), never a cleartext equality the attacker can read off.
- **Whole-input mixing.** Fold the entire key into an accumulator; avoid per-byte or
  per-segment checks that can be brute-forced one unit at a time.
- **No cleartext parameters beside the module.** Don't ship the salt/rounds/expected
  value in a readable sidecar; that reopens the box without touching the WASM.

## What TrapSkill can do today

- Generate **decoy canary tokens** to embed in a text custom-section or a sidecar you
  control, as bait/tripwire (see `trapskill decoys`). This is deception, not integrity.
- Audit the **JS glue** around the module for plaintext secrets (`trapskill audit`).

## Honest scope

A determined analyst can still disassemble WASM (`wasm2wat`) and reason about it. WASM
raises cost and removes easy JS-level reads; it is not an impenetrable vault. Treat the
module boundary as *defense in depth*, not a guarantee.
