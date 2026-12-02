# CLI reference

```
trapskill <command> [options]
```

All commands are also available programmatically — see [api.md](api.md).

## `hide <value>`

Print a runtime-reveal expression for one value, plus the helper to prepend.

| Option | Default | Meaning |
| :-- | :-- | :-- |
| `--lang js\|py` | `js` | Output language (JavaScript or Python) |
| `--seed <s>` | random | Force a seed (deterministic output) |

```bash
trapskill hide "sk-demo-PLACEHOLDER-0000" --lang py
```

## `decoys`

Print a batch of synthetic canary credentials.

| Option | Default | Meaning |
| :-- | :-- | :-- |
| `--count <n>` | 6 | How many tokens |
| `--label <l>` | `trap` | Grouping label mixed into the tag |

## `audit <path>`

Scan a file or directory for credential-shaped literals. Output is **redacted**
(never the full value). Exit code `2` if any high-severity finding.

| Option | Meaning |
| :-- | :-- |
| `--json` | Machine-readable output |

```bash
trapskill audit ./src
```

## `harden <file>`

Replace chosen secrets with reveal expressions and/or plant decoys. Format is
auto-detected from the file extension. **Never overwrites the input** — output lands
in `--out` (default `.trapskill-hardened/`).

| Option | Default | Meaning |
| :-- | :-- | :-- |
| `--secret <value>` | — | A literal to hide (repeatable) |
| `--decoys` | off | Append a decoy block |
| `--lang js\|py` | auto | Override format detection |
| `--out <dir>` | `.trapskill-hardened` | Output directory |

```bash
trapskill harden src/config.js --secret "PLACEHOLDER" --decoys --out ./out
```

## `formats`

List supported formats (rewriting vs guidance-only).

## `help`

Print usage.
