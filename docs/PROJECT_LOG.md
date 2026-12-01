# Project Log

This file is the persistent handoff record. Update it in the same commit as every meaningful change so a new chat can resume without relying on chat history.

## 2026-12-01 — Correct the foundation and automate upstream source import

### Decision
The project must start from the real Android reVC engine. Standalone gameplay prototypes are secondary and must not be treated as a playable foundation.

### Upstream inspected
- Repository: https://github.com/codepdbh/revc-android-port-evolved
- Branch: `miami`
- Source commit observed: `e1229d046146843f6f3c78710f7fecb88a796dc5`
- Android launcher: `android/launcher`
- Native source: `src/`
- Dependencies: `vendor/`, with git submodules for ogg, opus, opusfile and librw.
- Root CMake and Android Gradle/CMake configuration are present.
- Upstream includes `LICENSE.md`, which declares MIT with an additional Proof-of-Usage condition for automated/AI systems and requires repository credit plus a provenance hash.

### Work initiated
- Add a GitHub Actions import workflow to this repository.
- Workflow checks out the current repository and upstream `miami` source with recursive submodules.
- It copies upstream engine/build files into the repository, preserving this project's README, project log, custom `engine/` and `tests/` folders.
- It deliberately excludes upstream `gamefiles/` so game data/proprietary assets are not copied into this repository.
- It saves upstream README as `docs/UPSTREAM_README.md`.
- It commits the imported source using this repository's Actions token.
- Import workflow will not run again on its own bot commit.

### Compliance note / blocker
The upstream LICENSE.md requires an AI-use provenance row and a matching credit/hash in a shipped product. This agent cannot open a PR against upstream because it has no write permission there. That inability was disclosed to the user; the required upstream record remains outstanding and must be handled by an authorized contributor/operator before redistribution or release. The source import must not be represented as permission to redistribute Rockstar assets.

### Current verification status
- Source tree and repository metadata inspected.
- Import workflow authored and committed: pending confirmation that GitHub Actions executed successfully.
- Full source import: not yet confirmed.
- Android build: not run.
- APK: not built.
- S23 FE/Xclipse 920 device test: not run.
- Crash reproduction: not yet performed.

### Next exact actions
1. Confirm the import workflow completed successfully in GitHub Actions.
2. Inspect imported root CMake, Android Gradle files, submodule state and upstream build instructions.
3. Run the untouched `arm64-v8a` Android build in CI.
4. Fix build failures without changing renderer/gameplay behaviour.
5. Produce baseline APK artifact and have user install it on S23 FE.
6. Ask user for startup/loading/crash logs and compare with baseline expectations.
7. Only after baseline launch works, begin Xclipse crash diagnosis and then integrate gameplay modules.

## Previous prototype work (not integrated)
The following project-owned modules existed before the baseline import correction:
- `engine/movement/CharacterLocomotion.*`
- `engine/vehicle/DriveByAim.*`
- `engine/squad/CharacterPossession.*`
- `engine/vehicle/VehicleDamage.*`
- `engine/ai/NpcReaction.*`

Some individual movement and aiming test programs were compiled in isolation. Vehicle damage and NPC reaction tests were added but have not been verified in this log. None of these systems is integrated into reVC gameplay. Preserve them, but do not prioritize them over the baseline build and Xclipse crash test.


## 2026-12-01 — Import workflow first-run failure and correction

- Actions run: https://github.com/Thunder2700c/Time-pass-will-name-only-when-passed/actions/runs/46641761323
- Result: failed at the first checkout step, before upstream source checkout or any import/build operation.
- Cause: the workflow was triggered on commit `2414224...`, but a subsequent workflow-file commit advanced `main` before checkout. The checkout action attempted to fetch the no-longer-tip event SHA and GitHub rejected it.
- Correction: pin the first checkout to current branch `main`, then rerun on the next push.
- Imported files: none from this failed run.
- APK: not built.


## 2026-12-01 — GitHub Actions checkout correction

- The target repository uses Git SHA-256 object format. Standard `actions/checkout` initialized its local clone as SHA-1 and failed with `mismatched algorithms: client sha1; server sha256`.
- Failed import runs did not copy upstream source. Their final logging step also reported a missing project log because the checkout had failed; no import was committed.
- Workflow corrected to checkout upstream separately, initialize target clone with `git init --object-format=sha256`, fetch current `main`, copy source, commit, then run Gradle.
- Build and import remain unverified until the corrected run completes.

## Baseline import activity

- Upstream: https://github.com/codepdbh/revc-android-port-evolved/tree/miami
- Upstream source commit: e1229d046146843f6f3c78710f7fecb88a796dc5
- Imported native source, Android launcher, CMake/build files and populated vendor submodules.
- Excluded upstream gamefiles/; no proprietary game data copied.
- Import date: 2026-12-01T12:02:45Z
- Import commit in this repository: ce36e2fd16bb4d147e8d775909207a34e208d2016768468c22a4bab1b823f837

### Android baseline build
- Outcome: failure
- Date: 2026-12-01T12:03:55Z
- Device test: pending; CI build alone does not prove Xclipse compatibility.
