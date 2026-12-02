// TrapSkill — format registry.
//
// Maps file extensions to a handler. Text-rewriting formats (JavaScript, Python) are
// fully implemented. Binary/compiled targets (WASM, Android) are intentionally NOT
// auto-rewritten here — doing that safely needs format-aware tooling and is easy to
// get subtly wrong. For those, TrapSkill ships *guidance* appendices under
// skills/trapskill/references/ and a decoy-sidecar helper, and is honest that it does
// not rewrite the binary. Never claim coverage a handler does not actually provide.

import { javascript } from "./javascript.mjs";
import { python } from "./python.mjs";

export const HANDLERS = [javascript, python];

/** Resolve a handler by file extension (e.g. ".py"). Returns null if unsupported. */
export function handlerForExtension(ext) {
  const e = String(ext || "").toLowerCase();
  return HANDLERS.find((h) => h.extensions.includes(e)) || null;
}

/** Resolve a handler by file path. */
export function handlerForPath(path) {
  const m = String(path).match(/(\.[^.\\/]+)$/);
  return m ? handlerForExtension(m[1]) : null;
}

/** All supported extensions, for CLI help / docs. */
export function supportedExtensions() {
  return HANDLERS.flatMap((h) => h.extensions);
}

// Documented, not-yet-rewriting targets — surfaced so callers can be honest about scope.
export const GUIDANCE_ONLY = [
  { id: "wasm", extensions: [".wasm"], reference: "skills/trapskill/references/format-wasm.md" },
  { id: "android", extensions: [".apk", ".dex", ".aab"], reference: "skills/trapskill/references/format-android.md" },
];
