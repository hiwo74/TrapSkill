# Disclaimer

TrapSkill is provided for **defensive use on software you own or are authorised to
harden**. It is intended to raise the cost of casual secret extraction and automated
reverse-engineering, to plant decoys/tripwires, and to hide non-secret constants.

## Not a vault

TrapSkill performs **obfuscation and deception, not encryption**. Values it hides are
reconstructed at runtime and are recoverable by anyone who runs or analyses the code.
**Never place a real, live credential in a file you ship or publish** — hidden or not.
Use environment variables or a dedicated secret manager for real secrets.

## Acceptable use

Do **not** use TrapSkill to crack, bypass, defeat, or reverse-engineer third-party
software, license enforcement, or DRM that you do not own or lack permission to test.
The canary/decoy credentials it generates are synthetic and must never be presented as
genuine credentials to deceive a third party.

## No warranty

The software is provided "as is", without warranty of any kind. See [LICENSE](LICENSE).
You are responsible for verifying that hardened output behaves identically to your
original before shipping it.
