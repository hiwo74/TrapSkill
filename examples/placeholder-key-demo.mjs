// TrapSkill — placeholder-key obfuscation demo.
//
// Shows the full "hide the API key" flow on a FAKE placeholder value. Run with:
//   node examples/placeholder-key-demo.mjs
//
// IMPORTANT: PLACEHOLDER_API_KEY below is deliberately fake. Never do this with a
// real, live key in a file you ship/publish — hiding defeats text search, not someone
// running the code. Real secrets belong in env vars / a secret manager.

import { obfuscateValue, hardenSource, __tsReveal, generateDecoys } from "../src/index.mjs";

const PLACEHOLDER_API_KEY = "sk-demo-PLACEHOLDER-not-a-real-key-0000";

console.log("=== 1. Obfuscate one value ===");
const { seed, data, expr } = obfuscateValue(PLACEHOLDER_API_KEY);
console.log("original : ", PLACEHOLDER_API_KEY);
console.log("seed     : ", seed);
console.log("data[]   : ", "[" + data.slice(0, 8).join(",") + ", ... ]", `(${data.length} bytes)`);
console.log("expr     : ", expr);
console.log("rebuilt  : ", __tsReveal(seed, data));
console.log("matches  : ", __tsReveal(seed, data) === PLACEHOLDER_API_KEY);

console.log("\n=== 2. Harden a source file in memory ===");
const source = [
  "export function callApi() {",
  `  const apiKey = "${PLACEHOLDER_API_KEY}";`,
  "  return fetch('https://example.com', { headers: { Authorization: 'Bearer ' + apiKey } });",
  "}",
].join("\n");

const { output, replacements, hiddenValues, decoysPlanted } = hardenSource(source, {
  secrets: [PLACEHOLDER_API_KEY],
  plantDecoys: true,
});

console.log("--- BEFORE (key visible to grep) ---");
console.log(source);
console.log("\n--- AFTER (key gone from text; decoys planted) ---");
console.log(output);
console.log(`\nhiddenValues=${hiddenValues} replacements=${replacements} decoysPlanted=${decoysPlanted}`);
console.log("plain-text search for the key now finds:", output.includes(PLACEHOLDER_API_KEY) ? "FOUND (!)" : "nothing");

console.log("\n=== 3. Generate standalone decoys / canary tripwires ===");
const { tag, tokens } = generateDecoys({ count: 4, label: "demo" });
console.log("tag:", tag);
for (const t of tokens) console.log("  " + t);

console.log("\nReminder: this hides from text search only. It is NOT encryption.");
