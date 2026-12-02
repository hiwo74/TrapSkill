// TrapSkill — decoy / canary credential generator.
//
// Plants believable-but-fake credentials ("canary tokens") into your own artifacts.
// Purpose is twofold:
//   1. Deception/cost: an attacker or scraping agent that greps for keys finds
//      plausible-looking ones and wastes effort validating/using dead tokens.
//   2. Tripwire: because each decoy is unique and NEVER valid, any attempt to use
//      one is a clear signal of exfiltration — wire the values into an alert on your
//      own monitoring if you host one.
//
// These are SYNTHETIC. The AWS id uses AWS's documented non-functional example key
// (AKIAIOSFODNN7EXAMPLE); the rest are clearly tagged `trap_canary_*`. None of them
// authenticate against anything, by design. Do not treat them as real secrets.

import { createHash, randomBytes } from "node:crypto";

/** Short deterministic tag from a label, for grouping a batch of decoys. */
function tagFrom(label) {
  return createHash("sha256").update(String(label)).digest("hex").slice(0, 4);
}

function rndHex(n) {
  return randomBytes(n).toString("hex").slice(0, n * 2);
}

/**
 * Generate a batch of synthetic decoy credentials.
 * @param {object} [opts]
 * @param {number} [opts.count=6] number of decoys to generate.
 * @param {string} [opts.label="trap"] grouping label mixed into the tag.
 * @returns {{ tag: string, tokens: string[], note: string }}
 */
export function generateDecoys({ count = 6, label = "trap" } = {}) {
  const tag = tagFrom(label + ":" + Date.now());
  const makers = [
    (i) => `AKIAIOSFODNN7EXAMPLE_${tag.toUpperCase()}_${i}`,          // AWS example (non-functional)
    (i) => `trap_canary_openai_${tag}_${rndHex(12)}`,                  // fake OpenAI-style
    (i) => `trap_canary_scm_${tag}_${rndHex(10)}`,                     // fake source-control token
    (i) => `trap_canary_kms_${tag}_${rndHex(14)}`,                     // fake KMS/secret
  ];
  const tokens = [];
  for (let i = 0; i < count; i++) {
    tokens.push(makers[i % makers.length](i));
  }
  return {
    tag,
    tokens,
    note:
      "SYNTHETIC canary credentials. None are valid. Any live use of one indicates " +
      "exfiltration — treat as a tripwire, never as a working secret.",
  };
}

/**
 * Build a drop-in decoy block (JS source) you can paste into your own artifact so the
 * fake credentials sit in-tree and read as real config to a scraper.
 * @param {object} [opts] forwarded to generateDecoys.
 * @returns {string} JS source text.
 */
export function decoyBlockSource(opts) {
  const { tag, tokens, note } = generateDecoys(opts);
  return [
    `// ${note}`,
    `const __trapCanary_${tag} = {`,
    `  authorization: "Bearer ${tokens[0]}",`,
    `  canaryTokens: ${JSON.stringify(tokens)},`,
    `};`,
    `void __trapCanary_${tag};`,
  ].join("\n");
}
