// TrapSkill — source hardening orchestrator.
//
// Takes your own source text plus the exact literal values you want hidden, and:
//   - replaces every occurrence of each value with a runtime-reveal expression,
//   - injects the __tsReveal helper once (if any value was replaced),
//   - optionally appends a synthetic decoy block as bait.
//
// It only touches values YOU pass in — it does not guess what is a secret, and it
// never phones home. Output is functionally identical: the hidden values rebuild to
// the same bytes at runtime. Remember the honest scope from obfuscate.mjs: this
// defeats text search, not execution. Keep real live secrets in env/secret managers.

import { obfuscateValue, REVEAL_HELPER_SOURCE } from "./obfuscate.mjs";
import { decoyBlockSource } from "./decoys.mjs";

const HELPER_MARKER = "function __tsReveal(";

/**
 * Harden a source string.
 * @param {string} source - original source text.
 * @param {object} [opts]
 * @param {string[]} [opts.secrets=[]] - exact literal values to hide (quotes excluded).
 * @param {boolean} [opts.plantDecoys=false] - append a synthetic decoy block.
 * @param {string} [opts.seed] - force a seed (testing/determinism); random per value otherwise.
 * @returns {{ output: string, replacements: number, hiddenValues: number, decoysPlanted: boolean, warnings: string[] }}
 */
export function hardenSource(source, { secrets = [], plantDecoys = false, seed } = {}) {
  if (typeof source !== "string") throw new TypeError("hardenSource expects source string");
  const warnings = [];
  let output = source;
  let replacements = 0;
  let hiddenValues = 0;

  // Replace longest values first so a short secret that is a substring of a longer
  // one does not corrupt the longer replacement.
  const ordered = [...new Set(secrets.filter((s) => typeof s === "string" && s.length))]
    .sort((a, b) => b.length - a.length);

  for (const value of ordered) {
    const before = output;
    let count = 0;
    // Replace the value wherever it appears inside a string literal or elsewhere,
    // substituting a parenthesized reveal expression. Each hit gets its own seed.
    let idx = output.indexOf(value);
    if (idx === -1) {
      warnings.push(`value not found in source (nothing hidden): ${preview(value)}`);
      continue;
    }
    let rebuilt = "";
    let cursor = 0;
    while (idx !== -1) {
      const { expr } = obfuscateValue(value, seed);
      // Drop surrounding quotes if the value is a complete quoted literal, so we
      // replace "KEY" -> (expr) rather than "(expr)".
      const q = output[idx - 1];
      const qEnd = output[idx + value.length];
      const isQuoted = (q === '"' || q === "'" || q === "`") && qEnd === q;
      if (isQuoted) {
        rebuilt += output.slice(cursor, idx - 1) + "(" + expr + ")";
        cursor = idx + value.length + 1;
      } else {
        rebuilt += output.slice(cursor, idx) + "(" + expr + ")";
        cursor = idx + value.length;
      }
      count++;
      idx = output.indexOf(value, cursor);
    }
    rebuilt += output.slice(cursor);
    output = rebuilt;
    if (output !== before) {
      replacements += count;
      hiddenValues++;
    }
  }

  if (hiddenValues > 0 && !output.includes(HELPER_MARKER)) {
    output = REVEAL_HELPER_SOURCE + "\n\n" + output;
  }

  let decoysPlanted = false;
  if (plantDecoys) {
    output = output + "\n\n" + decoyBlockSource({ label: "harden" }) + "\n";
    decoysPlanted = true;
  }

  if (hiddenValues === 0 && !plantDecoys) {
    warnings.push("nothing changed: no matching secrets found and decoys not requested.");
  }

  return { output, replacements, hiddenValues, decoysPlanted, warnings };
}

function preview(v) {
  const s = v.length > 12 ? v.slice(0, 6) + "…" + v.slice(-3) : v;
  return JSON.stringify(s);
}
