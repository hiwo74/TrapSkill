import { test } from "node:test";
import assert from "node:assert/strict";
import {
  obfuscateValue,
  verifyRoundTrip,
  __tsReveal,
  hardenSource,
  generateDecoys,
} from "../src/index.mjs";

test("obfuscation round-trips exactly", () => {
  for (const v of ["", "a", "sk-demo-PLACEHOLDER-0000", "AKIAIOSFODNN7EXAMPLE_ABCD_0", "x".repeat(300)]) {
    const { seed, data } = obfuscateValue(v);
    assert.equal(__tsReveal(seed, data), v);
    assert.equal(verifyRoundTrip(v), true);
  }
});

test("same seed is deterministic; default seeds differ (polymorphism)", () => {
  const a = obfuscateValue("hello", "fixedseed");
  const b = obfuscateValue("hello", "fixedseed");
  assert.deepEqual(a.data, b.data);
  const c = obfuscateValue("hello");
  const d = obfuscateValue("hello");
  // Random seeds almost always differ; guard against the astronomically unlikely tie.
  assert.ok(c.seed !== d.seed || JSON.stringify(c.data) !== JSON.stringify(d.data));
});

test("non-Latin-1 (code point > 255) is rejected with a clear error", () => {
  assert.throws(() => obfuscateValue("你好"), /ASCII|Latin-1/);
  // café is valid Latin-1 (é = 0xE9) and must round-trip, not throw.
  assert.equal(verifyRoundTrip("café"), true);
});

test("hardenSource removes the secret from text and stays functional", () => {
  const key = "sk-demo-PLACEHOLDER-not-real-0000";
  const src = `const k = "${key}"; export const get = () => k;`;
  const { output, hiddenValues, replacements } = hardenSource(src, { secrets: [key] });
  assert.equal(hiddenValues, 1);
  assert.equal(replacements, 1);
  assert.ok(!output.includes(key), "plain key must not survive in output");
  assert.ok(output.includes("__tsReveal("), "reveal helper expression injected");
  // Pull out the reveal expression and evaluate it with the imported helper in scope.
  const m = output.match(/__tsReveal\("[^"]*",\[[0-9,]*\]\)/);
  assert.ok(m, "reveal expression present");
  const rebuilt = eval(m[0]); // direct eval sees the imported __tsReveal binding
  assert.equal(rebuilt, key);
});

test("hardenSource warns when a secret is not present", () => {
  const { warnings, hiddenValues } = hardenSource("const x = 1;", { secrets: ["absent-value"] });
  assert.equal(hiddenValues, 0);
  assert.ok(warnings.some((w) => /not found/.test(w)));
});

test("decoys are synthetic and well-formed", () => {
  const { tag, tokens, note } = generateDecoys({ count: 6, label: "t" });
  assert.equal(tokens.length, 6);
  assert.match(tag, /^[0-9a-f]{4}$/);
  assert.ok(tokens.some((t) => t.startsWith("AKIAIOSFODNN7EXAMPLE")));
  assert.ok(tokens.some((t) => t.startsWith("trap_canary_")));
  assert.match(note, /SYNTHETIC/);
});
