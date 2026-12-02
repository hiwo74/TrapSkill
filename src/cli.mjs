#!/usr/bin/env node
// TrapSkill CLI.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { basename, join } from "node:path";
import { obfuscateValue } from "./obfuscate.mjs";
import { generateDecoys } from "./decoys.mjs";
import { hardenSource } from "./harden.mjs";

const HELP = `TrapSkill — defensive hardening for your own software.

Usage:
  trapskill hide <value> [--seed <s>]
      Print a runtime-reveal expression for <value> (hidden from text search).

  trapskill decoys [--count <n>] [--label <l>]
      Print a batch of synthetic canary credentials (tripwires / bait).

  trapskill harden <file> --secret <value> [--secret <value> ...] [--decoys] [--out <dir>]
      Replace each --secret in <file> with a reveal expression, inject the helper,
      optionally append a decoy block. Writes to <dir> (default .trapskill-hardened/).
      Never overwrites your input file.

  trapskill help

Honest scope: hiding defeats plain-text search, NOT execution. Never ship a real,
live credential in a file. Use env vars / a secret manager for real secrets.`;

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
      const { seed, expr } = obfuscateValue(value, f.seed);
      console.log("// seed: " + seed);
      console.log(expr);
      console.log("// (prepend the __tsReveal helper, or import it from trapskill)");
      return 0;
    }
    case "decoys": {
      const { tag, tokens, note } = generateDecoys({ count: f.count || 6, label: f.label || "trap" });
      console.log("// " + note);
      console.log("// tag: " + tag);
      for (const t of tokens) console.log(t);
      return 0;
    }
    case "harden": {
      const file = f._[0];
      if (!file) return fail("harden needs a <file>");
      if (!f.secret.length && !f.decoys) return fail("harden needs at least one --secret or --decoys");
      const source = readFileSync(file, "utf8");
      const res = hardenSource(source, { secrets: f.secret, plantDecoys: !!f.decoys });
      const outDir = f.out || ".trapskill-hardened";
      mkdirSync(outDir, { recursive: true });
      const outPath = join(outDir, basename(file));
      writeFileSync(outPath, res.output, "utf8");
      console.log(`hardened -> ${outPath}`);
      console.log(`  values hidden:   ${res.hiddenValues}`);
      console.log(`  replacements:    ${res.replacements}`);
      console.log(`  decoys planted:  ${res.decoysPlanted}`);
      for (const w of res.warnings) console.log(`  warning: ${w}`);
      console.log("  note: verify the hardened file still behaves identically before shipping.");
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
