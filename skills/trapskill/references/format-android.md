# Appendix: Android (guidance-only)

**Status: guidance, not automated rewriting.** TrapSkill does not repackage `.apk`,
`.aab`, or rewrite `.dex`. Doing that correctly means re-signing, zip-aligning, and
respecting the manifest/resource tables — a job for the Android toolchain, not a text
rewriter. Here's how TrapSkill's ideas map onto Android instead.

## Map the ideas onto the platform

- **Don't hide secrets in the client at all.** Anything shipped in an APK is
  extractable (`apktool`, `jadx`). API keys, signing material, and server secrets
  belong on a backend the app calls — the single most important rule on mobile.
- **String hiding** is still useful to slow casual `strings`/`jadx` reads for
  *non-secret* constants and to make decoys blend in. Apply it at the **source** level
  (Java/Kotlin string constants, or a small JNI reveal in native code) before you
  build — the same `_ts_reveal`/`__tsReveal` keystream ports directly.
- **Decoys / canaries.** Embed synthetic tokens (`trapskill decoys`) in resources or
  assets as bait. Because they're invalid, any server-side use is a clean exfiltration
  tripwire — wire them into your backend alerting.
- **Native (NDK) logic.** Mirror the WASM guidance: move the sensitive check into a
  `.so` with one-way hashing and whole-input mixing so it isn't a readable Java gate.

## Build-time tools to combine with TrapSkill

- R8/ProGuard for name obfuscation and dead-code stripping.
- Play Integrity / app attestation for runtime trust (server-verified).
- Certificate pinning for the backend connection.

## Honest scope

Rooted devices, Frida, and emulators defeat purely client-side protection. TrapSkill's
role on Android is **deception + raising cost + keeping real secrets off the device** —
not making the APK uncrackable.
