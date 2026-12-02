import { test } from "node:test";
import assert from "node:assert/strict";
import {
  hardenSource, python, javascript,
  pythonObfuscate, pythonDecoyBlock,
  handlerForPath, handlerForExtension, supportedExtensions,
  obfuscateValue, __tsReveal,
} from "../src/index.mjs";

test("registry resolves handlers by path and extension", () => {
  assert.equal(handlerForPath("a/b/c.py").id, "python");
  assert.equal(handlerForPath("a/b/c.mjs").id, "javascript");
  assert.equal(handlerForExtension(".TSX").id, "javascript");
  assert.equal(handlerForPath("a/b/c.wasm"), null);
  assert.ok(supportedExtensions().includes(".py"));
});

test("python handler shares the JS keystream (same data array)", () => {
  const v = "sk-demo-PLACEHOLDER-0000";
  const js = obfuscateValue(v, "fixed");
  const py = pythonObfuscate(v, "fixed");
  assert.deepEqual(py.data, js.data, "python and js must produce identical bytes for same seed");
  // Shared algorithm: the JS reveal reconstructs the python-emitted data.
  assert.equal(__tsReveal(py.seed, py.data), v);
  assert.match(py.expr, /^_ts_reveal\(/);
  assert.match(py.helperSource, /def _ts_reveal\(/);
});

test("hardenSource with python handler injects the python helper", () => {
  const key = "PLACEHOLDER_TOKEN_0000";
  const src = `API_KEY = "${key}"\n`;
  const { output, hiddenValues, format } = hardenSource(src, { secrets: [key], handler: python });
  assert.equal(format, "python");
  assert.equal(hiddenValues, 1);
  assert.ok(!output.includes(key));
  assert.ok(output.includes("def _ts_reveal("));
  assert.ok(output.includes("_ts_reveal("));
});

test("python decoy block is valid-looking python with synthetic tokens", () => {
  const block = pythonDecoyBlock({ count: 3 });
  assert.match(block, /_TRAP_CANARY_[0-9A-F]{4} = \(/);
  assert.ok(block.includes("AKIAIOSFODNN7EXAMPLE") || block.includes("trap_canary_"));
});

test("default handler is javascript", () => {
  const { format } = hardenSource('x="PLACEHOLDER"', { secrets: ["PLACEHOLDER"] });
  assert.equal(format, "javascript");
  assert.equal(javascript.id, "javascript");
});
