# Test-only signing key

`preview.keystore` signs **internal test builds only** (app ID `io.munchspace.tradeway.preview`).
It is committed on purpose so GitHub Actions can build without anyone running EAS by hand.

- Never use it for the Play Store. The production app (`io.munchspace.tradeway`) uses a separate key that EAS creates and keeps for the first store build.
- If this repo is ever made public or shared outside the team, replace this key: a new key means testers reinstall the app once.
