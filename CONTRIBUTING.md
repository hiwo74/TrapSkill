# Contributing to TrapSkill

Thanks for your interest! TrapSkill is a small, zero-dependency project — contributions
are welcome.

## Ground rules

- **Defensive only.** TrapSkill hardens software the user owns. We do not accept
  features whose primary purpose is cracking, bypassing, or reverse-engineering
  third-party software, license checks, or DRM.
- **Be honest about scope.** Never add a feature, doc, or message that claims a
  protection it doesn't deliver (e.g. calling obfuscation "encryption"). Honest
  limitations are a feature here, not a bug.
- **No empty theatre.** No greppable banners, no empty honeypot stubs, no "shield"
  comments that do nothing. Decoys must be plausible; helpers must actually work.

## Development

```bash
git clone https://github.com/hiwo74/TrapSkill.git
cd TrapSkill
npm test            # node --test, no deps
```

- Code is ES modules, Node ≥ 18, no build step.
- Keep the public API in `src/index.mjs` tidy and documented in `docs/api.md`.
- Every new format handler implements the shape in `src/formats/registry.mjs` and adds
  a reference appendix under `skills/trapskill/references/`.

## Pull requests

1. Add or update tests — the obfuscation **round-trip must stay exact**.
2. Update `docs/` and `CHANGELOG.md`.
3. Run `npm test` and `node src/cli.mjs audit .` before pushing.
4. Keep commits focused; describe behaviour changes clearly.

## Reporting issues

Use GitHub issues. For anything security-sensitive, see [SECURITY.md](SECURITY.md).
