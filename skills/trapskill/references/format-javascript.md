# Appendix: JavaScript / TypeScript / Electron

Fully supported by the rewriting engine. Extensions: `.js .mjs .cjs .ts .tsx .jsx`.

## What TrapSkill does here

- **Hide literals** — each chosen value becomes `(__tsReveal("<seed>",[...]))`, and the
  `__tsReveal` helper is injected once at the top of the file.
- **Plant decoys** — appends a `const __trapCanary_<tag>` block of synthetic tokens.

## Usage

```bash
trapskill harden src/config.js --secret "sk-demo-PLACEHOLDER-0000" --decoys
```

```js
import { hardenSource, javascript } from "trapskill";
const { output } = hardenSource(src, { secrets: ["PLACEHOLDER"], handler: javascript });
```

## Notes & footguns

- **Module vs CommonJS:** the injected helper is a plain function declaration with no
  `require`/`import`, so it is safe in both ESM and CommonJS. Do not wrap it in a
  CommonJS-only preamble inside an ESM file.
- **TypeScript:** the reveal expression is a runtime `string`, so it fits anywhere a
  `string` is expected. It will **not** satisfy places that need a *compile-time
  constant* (`as const`, enum values, literal types). Keep those out of the secret
  list.
- **Minifiers/bundlers:** run TrapSkill on the **built** output (or on source that
  will be bundled unchanged). A bundler that constant-folds strings may re-expose a
  value if it runs after hiding — order matters.
- **Electron:** treat `main`, `preload`, and `renderer` bundles as ordinary JS. The
  renderer is shipped to the client, so the honest-scope rule is sharpest there.

## Honest scope

This hides values from text search and casual reading. A debugger, a runtime hook, or
reading the reconstructed value after `__tsReveal` runs recovers it. Never ship a real
live credential in renderer/client code.
