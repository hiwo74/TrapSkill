# Appendix: Python

Fully supported by the rewriting engine. Extensions: `.py .pyw`.

## What TrapSkill does here

- **Hide literals** — each value becomes `_ts_reveal("<seed>", [...])`, and the
  `_ts_reveal` helper is injected once.
- **Plant decoys** — appends a `_TRAP_CANARY_<TAG>` tuple of synthetic tokens.

The keystream is **byte-for-byte identical** to the JavaScript engine (FNV-1a-style
mixing), so a value hidden for Python and the same value hidden for JS share the exact
same `data` array — handy when the same secret appears in a mixed codebase.

## Usage

```bash
trapskill harden app/settings.py --secret "PLACEHOLDER_TOKEN" --decoys
```

```js
import { pythonObfuscate, python, hardenSource } from "trapskill";
pythonObfuscate("PLACEHOLDER");                       // { expr, helperSource, ... }
hardenSource(pySource, { secrets: ["PLACEHOLDER"], handler: python });
```

## The injected helper

```python
def _ts_reveal(seed, data):
    h = 2166136261
    for ch in seed:
        h ^= ord(ch)
        h = (h * 16777619) & 0xffffffff
    out = []
    for i, b in enumerate(data):
        h ^= (i + 1)
        h = (h * 16777619) & 0xffffffff
        out.append(chr(b ^ (h & 0xff)))
    return "".join(out)
```

## Notes & footguns

- **ASCII/Latin-1 only** (code points < 256), same as the JS engine. Encode non-ASCII
  before hiding.
- **`.pyc` bytecode:** TrapSkill rewrites source, not compiled bytecode. Hide at the
  source level, then compile.
- **f-strings / constants:** the reveal is a normal runtime `str`; it cannot be used
  where Python needs a literal (e.g. a `match` pattern, a decorator argument resolved
  at import in some frameworks). Keep those out of the secret list.

## Honest scope

Running the interpreter reconstructs the value. This is text-search resistance, not
secrecy. Real secrets belong in environment variables or a secret manager.
