# Android reVC base audit

Inspected upstream: [codepdbh/revc-android-port-evolved](https://github.com/codepdbh/revc-android-port-evolved), branch `miami`, README.

## Verified from upstream README

- The fork describes the reVC engine as tested on Android, including arm64.
- Android renderer path uses the `librw` reimplementation; supported backends listed upstream include OpenGL ES 2.0+.
- The fork describes completed Android wiring for game code, SDL2/OpenAL/mpg123, arm64-v8a, touch input, save paths and game-data loading.
- Game data is expected under internal storage `reVC`; the APK does not include Rockstar's game assets.
- The README documents a known startup/game-load crash on recent Samsung Xclipse devices. It attributes the reported runaway graphics allocation to ANGLE's OpenGL ES-to-Vulkan translation path, not to stable texture/buffer counts in the engine.

## Unresolved before integration

- No top-level LICENSE file was found at the inspected branch path. This is not a licence grant. Do not copy upstream code into this project until the upstream authors clarify the applicable licence and permissions.
- The Xclipse issue must be reproduced and isolated on the target Galaxy S23 FE (Xclipse 920). Do not assume the A55 report predicts the exact behavior of this device.
- Need inspect the upstream Gradle/CMake configuration and native source tree, then pin a commit SHA before adapting code.

## Engineering consequence

The first target remains an Android arm64 baseline, but graphics-driver selection and memory telemetry are now release blockers. Do not build new rendering features on top of an unverified Xclipse path.
