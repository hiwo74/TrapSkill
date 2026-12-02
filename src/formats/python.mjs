// TrapSkill — Python (.py) format handler.
//
// Emits Python source: a `_ts_reveal` helper plus obfuscated literal expressions.
// The keystream algorithm is byte-for-byte identical to the JS engine
// (FNV-1a-style mixing), so the SAME obfuscated `data` array reconstructs in both
// languages. Honest scope is unchanged: this hides literals from text search, not
// from running the interpreter.

import { obfuscateValue } from "../obfuscate.mjs";
import { generateDecoys } from "../decoys.mjs";

export const PY_REVEAL_HELPER_SOURCE = `def _ts_reveal(seed, data):
    h = 2166136261
    for ch in seed:
        h ^= ord(ch)
        h = (h * 16777619) & 0xffffffff
    out = []
    for i, b in enumerate(data):
        h ^= (i + 1)
        h = (h * 16777619) & 0xffffffff
        out.append(chr(b ^ (h & 0xff)))
    return "".join(out)`;

/**
 * Obfuscate a value into a Python reveal expression.
 * @param {string} value
 * @param {string} [seed]
 * @returns {{ seed: string, data: number[], expr: string, helperSource: string }}
 */
export function pythonObfuscate(value, seed) {
  const { seed: s, data } = obfuscateValue(value, seed);
  return {
    seed: s,
    data,
    expr: `_ts_reveal(${JSON.stringify(s)}, [${data.join(", ")}])`,
    helperSource: PY_REVEAL_HELPER_SOURCE,
  };
}

/** Build a Python decoy/canary block as source text. */
export function pythonDecoyBlock(opts) {
  const { tag, tokens, note } = generateDecoys({ label: "py", ...opts });
  return [
    `# ${note}`,
    `_TRAP_CANARY_${tag.toUpperCase()} = (`,
    ...tokens.map((t) => `    ${JSON.stringify(t)},`),
    `)`,
  ].join("\n");
}

export const python = {
  id: "python",
  extensions: [".py", ".pyw"],
  revealHelper: PY_REVEAL_HELPER_SOURCE,
  obfuscate: pythonObfuscate,
  decoyBlock: pythonDecoyBlock,
  helperMarker: "def _ts_reveal(",
  comment: (s) => `# ${s}`,
};
