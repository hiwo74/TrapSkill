// TrapSkill — plaintext secret auditor.
//
// Scans your own source/config for credential-shaped literals that would be trivially
// recoverable by grep or an automated agent. It reports findings with a redacted
// preview — it never prints the full matched value — so you can decide what to move
// into env/secret managers or hide. Detection is heuristic: it flags shapes, and it
// marks obvious decoys/examples as low confidence so they don't drown the signal.

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname, relative } from "node:path";

const RULES = [
  { id: "aws-access-key", re: /\bAKIA[0-9A-Z]{16}\b/g, severity: "high" },
  { id: "openai-key", re: /\bsk-[A-Za-z0-9]{20,}\b/g, severity: "high" },
  { id: "anthropic-key", re: /\bsk-ant-[A-Za-z0-9_-]{20,}\b/g, severity: "high" },
  { id: "google-api-key", re: /\bAIza[0-9A-Za-z_-]{35}\b/g, severity: "high" },
  { id: "github-token", re: /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36}\b/g, severity: "high" },
  { id: "github-pat", re: /\bgithub_pat_[A-Za-z0-9_]{50,}\b/g, severity: "high" },
  { id: "slack-token", re: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g, severity: "high" },
  { id: "private-key-block", re: /-----BEGIN (?:RSA |EC |OPENSSH |PGP |DSA )?PRIVATE KEY-----/g, severity: "high" },
  { id: "jwt", re: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g, severity: "medium" },
  { id: "generic-secret-assign", re: /\b(?:api[_-]?key|secret|token|password|passwd|client[_-]?secret)\b["'\s]*[:=]\s*["'][A-Za-z0-9+/_=.-]{12,}["']/gi, severity: "medium" },
];

const DECOY_HINT = /(example|sample|placeholder|dummy|fake|test|canary|honeypot|synthetic|do-not-use|changeme|xxxx|0000)/i;

const DEFAULT_SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", "out", ".trapskill-hardened"]);
const TEXT_EXT = new Set([".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".py", ".json", ".env", ".yml", ".yaml", ".toml", ".ini", ".cfg", ".txt", ".md", ".html", ".sh", ".rb", ".go", ".java", ".php", ".cs", ".properties", ""]);

/** Redact a matched value, keeping only short head/tail. */
function redact(v) {
  if (v.length <= 10) return v[0] + "…";
  return v.slice(0, 4) + "…" + v.slice(-3) + ` (${v.length} chars)`;
}

/**
 * Audit a string of text.
 * @returns {Array<{ruleId, severity, line, column, preview, confidence}>}
 */
export function auditText(text) {
  const findings = [];
  const lines = text.split(/\r?\n/);
  for (let ln = 0; ln < lines.length; ln++) {
    const line = lines[ln];
    for (const rule of RULES) {
      rule.re.lastIndex = 0;
      let m;
      while ((m = rule.re.exec(line)) !== null) {
        const value = m[0];
        const looksDecoy = DECOY_HINT.test(value) || value.includes("AKIAIOSFODNN7EXAMPLE");
        findings.push({
          ruleId: rule.id,
          severity: looksDecoy ? "low" : rule.severity,
          line: ln + 1,
          column: m.index + 1,
          preview: redact(value),
          confidence: looksDecoy ? "likely-decoy/example" : "possible-real-secret",
        });
      }
    }
  }
  return findings;
}

function walk(dir, skipDirs, acc) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    let st;
    try { st = statSync(full); } catch { continue; }
    if (st.isDirectory()) {
      if (!skipDirs.has(name)) walk(full, skipDirs, acc);
    } else if (st.isFile() && st.size <= 2 * 1024 * 1024 && TEXT_EXT.has(extname(name).toLowerCase())) {
      acc.push(full);
    }
  }
  return acc;
}

/**
 * Audit a file or directory tree.
 * @param {string} path
 * @param {object} [opts]
 * @param {Set<string>} [opts.skipDirs]
 * @returns {{ scannedFiles: number, findings: Array, byFile: Record<string, Array> }}
 */
export function auditPath(path, { skipDirs = DEFAULT_SKIP_DIRS } = {}) {
  const st = statSync(path);
  const files = st.isDirectory() ? walk(path, skipDirs, []) : [path];
  const byFile = {};
  let total = [];
  for (const f of files) {
    let text;
    try { text = readFileSync(f, "utf8"); } catch { continue; }
    const found = auditText(text);
    if (found.length) {
      const rel = st.isDirectory() ? relative(path, f) : f;
      byFile[rel] = found;
      total = total.concat(found.map((x) => ({ ...x, file: rel })));
    }
  }
  return { scannedFiles: files.length, findings: total, byFile };
}
