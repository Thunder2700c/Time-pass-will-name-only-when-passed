# Vice City Extended Engine

Android-first reVC-based engine project. Primary validation target: Samsung Galaxy S23 FE (Exynos 2200 / Xclipse 920, arm64-v8a).

## Current status

**Baseline import is being automated now.** The intended foundation is the existing Android reVC port, not a newly invented engine. The repository will receive its source tree and Android build system before gameplay feature integration. No APK has been built or device-tested by this project yet.

## Upstream baseline

- Repository: https://github.com/codepdbh/revc-android-port-evolved
- Branch: `miami`
- Pinned source commit at import setup: `e1229d046146843f6f3c78710f7fecb88a796dc5`
- Android project: `android/launcher`
- Native engine: `src/`, `vendor/`, root CMake and build configuration
- The upstream `gamefiles/` directory is deliberately excluded from the import. Do not commit proprietary Vice City game data. Supply game files separately from a legitimate copy.
- Upstream `LICENSE.md` is included with its MIT-PoU additional provenance and credit conditions. The AI-use record/PR has not been submitted by this agent because it has no write access to the upstream repository. This remains an outstanding compliance action; do not treat the import as cleared for redistribution.

## What this project is building

- Preserve the original Vice City story, missions, atmosphere, music and original cutscene camera direction.
- Get the untouched Android baseline building and launching before feature changes.
- Reproduce and diagnose the Samsung Xclipse 920 startup/loading crash before renderer changes.
- Profile GLES/ANGLE/Vulkan behaviour on-device; do not assume a backend is faster without measurements.
- Later add scalable Ultra Low and High graphics presets, modern movement, four-direction drive-by aiming, improved vehicle dynamics, contextual NPC/police AI, and persistent character possession.
- Keep classic Vice City wanted-level escape balance.
- Do not claim features are integrated until they run in the actual game.

## Milestones

- [x] Repository bootstrap and project requirements.
- [x] Locate Android-capable upstream engine and identify its Android launcher/build layout.
- [x] Inspect upstream license; record its extra provenance/credit condition.
- [ ] Import upstream source tree and submodules (automation committed; awaiting Actions execution).
- [ ] Build untouched Android ARM64 baseline.
- [ ] Install and test baseline on S23 FE / Xclipse 920; collect logs, FPS and memory data.
- [ ] Diagnose/fix baseline crash if reproduced.
- [ ] Integrate project-owned gameplay modules one at a time, with regression tests.

## Persistent development log

Every substantial code/import/build change must be recorded in [docs/PROJECT_LOG.md](docs/PROJECT_LOG.md), including commit, files changed, test status, blockers, and the next exact action. Update this file in the same commit as the work.

## Important truth

A source import is not a successful build. An APK is not a successful device test. Keep those statuses separate and never claim success without evidence.


## Automation attempt log

- 2026-12-01: First Actions run stopped before source checkout because the branch advanced while the workflow was starting and checkout tried to fetch the earlier event SHA. No upstream files were imported in that run. The workflow now explicitly checks out the current `main` branch before importing. See [the run log](https://github.com/Thunder2700c/Time-pass-will-name-only-when-passed/actions/runs/46641761323).


## Import automation debugging

- 2026-12-01: GitHub Actions checkout failed because this repository uses Git's SHA-256 object format, while the standard checkout action initialized a SHA-1 client. The upstream source checkout itself was not reached. The import workflow now initializes the target repository with `git init --object-format=sha256` and fetches the current `main` branch manually before copying upstream files.
- Failed runs: [46641761323](https://github.com/Thunder2700c/Time-pass-will-name-only-when-passed/actions/runs/46641761323), [46641804415](https://github.com/Thunder2700c/Time-pass-will-name-only-when-passed/actions/runs/46641804415), [46641954640](https://github.com/Thunder2700c/Time-pass-will-name-only-when-passed/actions/runs/46641954640), [46641960071](https://github.com/Thunder2700c/Time-pass-will-name-only-when-passed/actions/runs/46641960071), [46641966464](https://github.com/Thunder2700c/Time-pass-will-name-only-when-passed/actions/runs/46641966464). No complete upstream import or APK has been confirmed by those runs.

## Imported source commit

- Commit: ce36e2fd16bb4d147e8d775909207a34e208d2016768468c22a4bab1b823f837
- Next: untouched Android debug build, then S23 FE/Xclipse 920 test.

## Latest Android baseline build

- Debug build outcome: **failure**.
- APK not confirmed. Inspect this workflow run's Gradle logs and fix the first build error.
