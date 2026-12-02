#!/usr/bin/env node
// TrapSkill CLI.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { basename, join } from "node:path";
import { obfuscateValue } from "./obfuscate.mjs";
import { generateDecoys } from "./decoys.mjs";
import { hardenSource } from "./harden.mjs";
import { auditPath } from "./audit.mjs";
import { handlerForPath, supportedExtensions } from "./formats/registry.mjs";
import { javascript } from "./formats/javascript.mjs";
import { python } from "./formats/python.mjs";

const HELP = `TrapSkill — defensive hardening for your own software.

Usage:
  trapskill hide <value> [--lang js|py] [--seed <s>]
      Print a runtime-reveal expression for <value> (hidden from text search).

  trapskill decoys [--count <n>] [--label <l>]
      Print a batch of synthetic canary credentials (tripwires / bait).

  trapskill audit <path>
      Scan a file or directory for credential-shaped literals (redacted output).

  trapskill harden <file> --secret <value> [--secret <value> ...] [--decoys] [--out <dir>]
      Replace each --secret in <file> with a reveal expression, inject the helper,
      optionally append a decoy block. Format auto-detected from the extension.
      Writes to <dir> (default .trapskill-hardened/). Never overwrites your input.

  trapskill formats       List supported formats.
  trapskill help

Honest scope: hiding defeats plain-text search, NOT execution. Never ship a real,
live credential in a file. Use env vars / a secret manager for real secrets.`;

const LANGS = { js: javascript, javascript, py: python, python };

function parseFlags(args) {
  const flags = { _: [], secret: [] };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--decoys") flags.decoys = true;
    else if (a === "--secret") flags.secret.push(args[++i]);
    else if (a === "--seed") flags.seed = args[++i];
    else if (a === "--count") flags.count = Number(args[++i]);
    else if (a === "--label") flags.label = args[++i];
    else if (a === "--out") flags.out = args[++i];
    else if (a === "--lang") flags.lang = args[++i];
    else if (a === "--json") flags.json = true;
    else flags._.push(a);
  }
  return flags;
}

function main(argv) {
  const [cmd, ...rest] = argv;
  const f = parseFlags(rest);

  switch (cmd) {
    case "hide": {
      const value = f._[0];
      if (!value) return fail("hide needs a <value>");
      const handler = LANGS[f.lang || "js"] || javascript;
      const { seed, expr, helperSource } = handler.obfuscate(value, f.seed);
      console.log(handler.comment("seed: " + seed));
      console.log(expr);
      console.log(handler.comment("prepend this helper once:"));
      console.log(helperSource);
      return 0;
    }
    case "decoys": {
      const { tag, tokens, note } = generateDecoys({ count: f.count || 6, label: f.label || "trap" });
      console.log("// " + note);
      console.log("// tag: " + tag);
      for (const t of tokens) console.log(t);
      return 0;
    }
    case "audit": {
      const path = f._[0];
      if (!path) return fail("audit needs a <path>");
      const res = auditPath(path);
      if (f.json) { console.log(JSON.stringify(res, null, 2)); return res.findings.length ? 2 : 0; }
      console.log(`scanned ${res.scannedFiles} file(s); ${res.findings.length} finding(s)`);
      for (const [file, list] of Object.entries(res.byFile)) {
        console.log("\n" + file);
        for (const x of list) {
          console.log(`  [${x.severity}] ${x.ruleId} @ ${x.line}:${x.column}  ${x.preview}  (${x.confidence})`);
        }
      }
      if (!res.findings.length) console.log("no credential-shaped literals found.");
      else console.log("\nMove likely-real secrets into env/secret managers; hide placeholders with `trapskill harden`.");
      return res.findings.some((x) => x.severity === "high") ? 2 : 0;
    }
    case "harden": {
      const file = f._[0];
      if (!file) return fail("harden needs a <file>");
      if (!f.secret.length && !f.decoys) return fail("harden needs at least one --secret or --decoys");
      const handler = (f.lang && LANGS[f.lang]) || handlerForPath(file) || javascript;
      const source = readFileSync(file, "utf8");
      const res = hardenSource(source, { secrets: f.secret, plantDecoys: !!f.decoys, handler });
      const outDir = f.out || ".trapskill-hardened";
      mkdirSync(outDir, { recursive: true });
      const outPath = join(outDir, basename(file));
      writeFileSync(outPath, res.output, "utf8");
      console.log(`hardened (${res.format}) -> ${outPath}`);
      console.log(`  values hidden:   ${res.hiddenValues}`);
      console.log(`  replacements:    ${res.replacements}`);
      console.log(`  decoys planted:  ${res.decoysPlanted}`);
      for (const w of res.warnings) console.log(`  warning: ${w}`);
      console.log("  note: verify the hardened file still behaves identically before shipping.");
      return 0;
    }
    case "formats": {
      console.log("Rewriting formats (fully supported):");
      console.log("  javascript/typescript/electron: " + javascript.extensions.join(" "));
      console.log("  python: " + python.extensions.join(" "));
      console.log("All extensions: " + supportedExtensions().join(" "));
      console.log("\nGuidance-only (see skills/trapskill/references/): wasm, android");
      return 0;
    }
    case "help":
    case "--help":
    case "-h":
    case undefined:
      console.log(HELP);
      return 0;
    default:
      return fail(`unknown command: ${cmd}`);
  }
}

function fail(msg) {
  console.error("error: " + msg + "\n");
  console.error(HELP);
  return 1;
}

process.exit(main(process.argv.slice(2)));
