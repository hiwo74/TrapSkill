import { test } from "node:test";
import assert from "node:assert/strict";
import { auditText } from "../src/index.mjs";

test("flags real-looking secret shapes", () => {
  const f = auditText(`
    const a = "ghp_abcdefghijklmnopqrstuvwxyz0123456789";
    const b = "AKIAABCDEFGHIJKLMNOP";
    const c = "sk-ant-abcdefghijklmnopqrstuvwxyz0123";
  `);
  const ids = f.map((x) => x.ruleId);
  assert.ok(ids.includes("github-token"));
  assert.ok(ids.includes("aws-access-key"));
  assert.ok(ids.includes("anthropic-key"));
  assert.ok(f.every((x) => !/ghp_abcdef/.test(x.preview)), "previews must be redacted");
});

test("downgrades obvious decoys/examples to low confidence", () => {
  const f = auditText('const k = "AKIAIOSFODNN7EXAMPLE";');
  assert.equal(f.length, 1);
  assert.equal(f[0].ruleId, "aws-access-key");
  assert.equal(f[0].severity, "low");
  assert.match(f[0].confidence, /decoy|example/i);
});

test("a hinted secret is downgraded even if key-shaped", () => {
  const f = auditText('const t = "sk-testabcdefghijklmnopqrstuv";');
  assert.equal(f.length, 1);
  assert.equal(f[0].ruleId, "openai-key");
  assert.equal(f[0].severity, "low");
});

test("reports line and column", () => {
  const f = auditText('ok\nok\nconst k = "sk-abcdefghijklmnopqrstuv";');
  assert.equal(f[0].line, 3);
  assert.ok(f[0].column > 0);
});

test("clean text yields no findings", () => {
  assert.equal(auditText("const x = 1; // nothing secret here").length, 0);
});
