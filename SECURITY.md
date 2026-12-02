# Security Policy

## Honest scope first

TrapSkill is an **obfuscation and deception** tool, not encryption. By design, any
value it hides is reconstructed at runtime and can be recovered by anyone who executes
the code. **Do not report "the hidden value can be recovered by running the code" as a
vulnerability — that is documented, expected behaviour.** See
[honest-scope](skills/trapskill/references/honest-scope.md).

## What is in scope

- The obfuscation round-trip producing **incorrect** output (a hidden value that does
  not reconstruct to the original).
- The auditor printing a **full, unredacted** secret value.
- A hardening transform that silently changes program behaviour beyond the hidden
  literal.
- Any code path that phones home or exfiltrates input.

## Reporting

Please open a **private** GitHub security advisory on the repository, or a regular
issue for non-sensitive matters. Include a minimal reproduction. We aim to acknowledge
within a few days.

## Supported versions

The latest `0.x` release on the default branch is supported. TrapSkill is pre-1.0; APIs
may change.
