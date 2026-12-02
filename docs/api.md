# Programmatic API

```js
import {
  obfuscateValue, verifyRoundTrip, __tsReveal, randomSeed, REVEAL_HELPER_SOURCE,
  generateDecoys, decoyBlockSource,
  hardenSource,
  auditText, auditPath,
  javascript, python, pythonObfuscate, pythonDecoyBlock,
  handlerForPath, supportedExtensions,
} from "trapskill";
```

## Obfuscation

```js
const { seed, data, expr } = obfuscateValue("PLACEHOLDER");
// expr -> __tsReveal("<seed>",[...])
__tsReveal(seed, data);        // "PLACEHOLDER"
verifyRoundTrip("PLACEHOLDER"); // true
```

- ASCII/Latin-1 values only (code points < 256); throws otherwise.
- Omit the seed for a random one (polymorphism); pass one for deterministic output.

## Hardening source

```js
const { output, hiddenValues, replacements, decoysPlanted, warnings, format } =
  hardenSource(source, {
    secrets: ["PLACEHOLDER", "ANOTHER"],  // exact literals you choose
    plantDecoys: true,
    handler: python,                      // default: javascript
  });
```

## Decoys

```js
const { tag, tokens, note } = generateDecoys({ count: 6, label: "prod" });
const block = decoyBlockSource({ label: "prod" });   // JS source string
pythonDecoyBlock({ count: 4 });                       // Python source string
```

## Auditing

```js
auditText('const k = "AKIA...";');   // [{ ruleId, severity, line, column, preview, confidence }]
auditPath("./src");                   // { scannedFiles, findings, byFile }
```

Findings are redacted — `preview` never contains the full matched value. Values
matching `example/placeholder/canary/...` are downgraded to `severity: "low"`,
`confidence: "likely-decoy/example"`.

## Formats

```js
javascript.extensions;        // [".js", ".mjs", ...]
python.extensions;            // [".py", ".pyw"]
handlerForPath("a/b.py");     // -> python handler
supportedExtensions();        // all rewriting extensions
```
