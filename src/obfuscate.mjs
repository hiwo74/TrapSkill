// TrapSkill — string obfuscation engine.
//
// HONEST SCOPE: this is OBFUSCATION, not encryption. A value run through here is
// hidden from a plain-text search (grep, "strings", a casual reader) because it no
// longer appears as readable text in the file. It is NOT secret from anyone who
// runs or steps through the code — the runtime reconstructs the exact bytes. Never
// put a real, live credential into a shipped file, hidden or not. Use this to raise
// the cost of casual extraction, to hide placeholder/demo values, and to make decoys
// blend in — not as a vault.
//
// Mechanism: each character is XORed against a keystream derived from a per-value
// seed via an FNV-1a-style mixing function. Encode and decode share the identical
// keystream (XOR is symmetric), so the embedded `__tsReveal` helper rebuilds the
// original string at runtime. A fresh random seed per value yields different bytes
// each run (polymorphism), so two obfuscations of the same string do not match.

const FNV_OFFSET = 2166136261 >>> 0;
const FNV_PRIME = 16777619;

/** Deterministic 32-bit FNV-1a hash of a seed string. */
function seedHash(seed) {
  let h = FNV_OFFSET;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, FNV_PRIME) >>> 0;
  }
  return h;
}

/**
 * Reconstruct an obfuscated value at runtime. This exact function (as source text)
 * is injected into hardened output so the file is self-contained.
 * @param {string} seed
 * @param {number[]} data
 * @returns {string}
 */
export function __tsReveal(seed, data) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  let out = "";
  for (let i = 0; i < data.length; i++) {
    h ^= (i + 1);
    h = Math.imul(h, 16777619) >>> 0;
    out += String.fromCharCode(data[i] ^ (h & 0xff));
  }
  return out;
}

// The reveal helper as a string, for injection into hardened files.
export const REVEAL_HELPER_SOURCE = `function __tsReveal(seed, data) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  let out = "";
  for (let i = 0; i < data.length; i++) { h ^= (i + 1); h = Math.imul(h, 16777619) >>> 0; out += String.fromCharCode(data[i] ^ (h & 0xff)); }
  return out;
}`;

/** Generate a short random seed string. */
export function randomSeed(bytes = 6) {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  let s = "";
  for (let i = 0; i < bytes * 2; i++) {
    s += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return s;
}

/**
 * Obfuscate an ASCII string value.
 * @param {string} value - the string to hide (ASCII; code points must be < 256).
 * @param {string} [seed] - optional seed; a random one is generated when omitted.
 * @returns {{ seed: string, data: number[], expr: string }}
 *   `expr` is a JS expression that, given the injected helper, evaluates to `value`.
 */
export function obfuscateValue(value, seed = randomSeed()) {
  if (typeof value !== "string") throw new TypeError("obfuscateValue expects a string");
  for (let i = 0; i < value.length; i++) {
    if (value.charCodeAt(i) > 255) {
      throw new RangeError(
        `obfuscateValue only supports ASCII/Latin-1 (char at index ${i} is > 255). ` +
        `Keep secrets/keys ASCII, or encode non-ASCII before hiding.`
      );
    }
  }
  let h = seedHash(seed);
  const data = [];
  for (let i = 0; i < value.length; i++) {
    h ^= (i + 1);
    h = Math.imul(h, FNV_PRIME) >>> 0;
    data.push(value.charCodeAt(i) ^ (h & 0xff));
  }
  const expr = `__tsReveal(${JSON.stringify(seed)},[${data.join(",")}])`;
  return { seed, data, expr };
}

/** Convenience: round-trip check that an obfuscation reconstructs the original. */
export function verifyRoundTrip(value, seed) {
  const { seed: s, data } = obfuscateValue(value, seed);
  return __tsReveal(s, data) === value;
}
