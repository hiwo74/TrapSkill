// TrapSkill — public API.
export { obfuscateValue, verifyRoundTrip, __tsReveal, randomSeed, REVEAL_HELPER_SOURCE } from "./obfuscate.mjs";
export { generateDecoys, decoyBlockSource } from "./decoys.mjs";
export { hardenSource } from "./harden.mjs";
export { auditText, auditPath } from "./audit.mjs";
export { javascript } from "./formats/javascript.mjs";
export { python, pythonObfuscate, pythonDecoyBlock, PY_REVEAL_HELPER_SOURCE } from "./formats/python.mjs";
export { HANDLERS, handlerForPath, handlerForExtension, supportedExtensions, GUIDANCE_ONLY } from "./formats/registry.mjs";
