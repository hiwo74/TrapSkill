// TrapSkill — source hardening orchestrator (format-aware).
//
// Takes your own source text plus the exact literal values you want hidden, and:
//   - replaces every occurrence of each value with a runtime-reveal expression,
//   - injects the language-appropriate reveal helper once (if any value was replaced),
//   - optionally appends a synthetic decoy block in the right language.
//
// It only touches values YOU pass in — it does not guess what is a secret, and it
// never phones home. Output is functionally identical: the hidden values rebuild to
// the same bytes at runtime. Honest scope: this defeats text search, not execution.
// Keep real live secrets in env/secret managers.

import { javascript } from "./formats/javascript.mjs";

/**
 * Harden a source string with a given format handler.
 * @param {string} source
 * @param {object} [opts]
 * @param {string[]} [opts.secrets=[]] exact literal values to hide (quotes excluded).
 * @param {boolean} [opts.plantDecoys=false] append a synthetic decoy block.
 * @param {string} [opts.seed] force a seed (testing); random per value otherwise.
 * @param {object} [opts.handler] a format handler (default: javascript).
 * @returns {{ output, replacements, hiddenValues, decoysPlanted, warnings, format }}
 */
export function hardenSource(source, { secrets = [], plantDecoys = false, seed, handler = javascript } = {}) {
  if (typeof source !== "string") throw new TypeError("hardenSource expects source string");
  const warnings = [];
  let output = source;
  let replacements = 0;
  let hiddenValues = 0;

  // Longest first, so a short secret that is a substring of a longer one does not
  // corrupt the longer replacement.
  const ordered = [...new Set(secrets.filter((s) => typeof s === "string" && s.length))]
    .sort((a, b) => b.length - a.length);

  for (const value of ordered) {
    const before = output;
    let count = 0;
    let idx = output.indexOf(value);
    if (idx === -1) {
      warnings.push(`value not found in source (nothing hidden): ${preview(value)}`);
      continue;
    }
    let rebuilt = "";
    let cursor = 0;
    while (idx !== -1) {
      const { expr } = handler.obfuscate(value, seed);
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

  if (hiddenValues > 0 && !output.includes(handler.helperMarker)) {
    output = handler.revealHelper + "\n\n" + output;
  }

  let decoysPlanted = false;
  if (plantDecoys) {
    output = output + "\n\n" + handler.decoyBlock() + "\n";
    decoysPlanted = true;
  }

  if (hiddenValues === 0 && !plantDecoys) {
    warnings.push("nothing changed: no matching secrets found and decoys not requested.");
  }

  return { output, replacements, hiddenValues, decoysPlanted, warnings, format: handler.id };
}

function preview(v) {
  const s = v.length > 12 ? v.slice(0, 6) + "…" + v.slice(-3) : v;
  return JSON.stringify(s);
}
