// TrapSkill — JavaScript / TypeScript / Electron format handler.
//
// Thin adapter around the core engine so every format exposes the same shape to the
// registry. Applies to .js/.mjs/.cjs/.ts/.tsx/.jsx and Electron main/renderer code.

import { obfuscateValue, REVEAL_HELPER_SOURCE } from "../obfuscate.mjs";
import { decoyBlockSource } from "../decoys.mjs";

export function javascriptObfuscate(value, seed) {
  const { seed: s, data, expr } = obfuscateValue(value, seed);
  return { seed: s, data, expr, helperSource: REVEAL_HELPER_SOURCE };
}

export const javascript = {
  id: "javascript",
  extensions: [".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx"],
  revealHelper: REVEAL_HELPER_SOURCE,
  obfuscate: javascriptObfuscate,
  decoyBlock: (opts) => decoyBlockSource({ label: "js", ...opts }),
  helperMarker: "function __tsReveal(",
  comment: (s) => `// ${s}`,
};
