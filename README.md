# Vice City Extended Engine

A private-development, Android-first reVC-based engine project. Initial performance target: Samsung Galaxy S23 FE (Exynos 2200 / Xclipse 920). Other GPU families are later compatibility targets.

## Project status

**Active native gameplay-core development — reVC integration has not started yet.** Project-owned C++ gameplay modules are being implemented and host-tested while the Android upstream source and licensing are audited.

## Goals

- Preserve the original Vice City story, missions, atmosphere, and original cutscene camera direction.
- Establish a stable Android ARM64 build before expensive feature work.
- Keep renderer backends modular; profile Vulkan and OpenGL ES on the target device rather than assuming either is faster.
- Provide scalable Ultra Low and High graphics presets.
- Add native engine systems: modern character movement, swimming/climbing/crouching, four-direction vehicle aiming, improved vehicle dynamics, contextual NPC/police AI, and persistent companion/character possession.
- Keep classic Vice City wanted-level escape balance.
- Preserve existing mission/gameplay behavior while introducing new systems incrementally.

## First target

- Device: Samsung Galaxy S23 FE
- SoC: Exynos 2200
- GPU: Xclipse 920
- ABI: Android arm64-v8a
- Build approach: Android-capable reVC source, subject to source/license audit and reproducible build verification.

## Development rules

1. Do not claim a feature is integrated until it is implemented in the engine and tested in-game.
2. Do not claim an Android build works until an APK is built and launched on a real target device or a documented emulator.
3. Keep original game assets out of this repository. Users must supply game data from a legitimate copy.
4. Record the upstream source, commit, license, and exact files for every reused component.
5. Do not copy assets or code from proprietary games/engines unless their license explicitly permits it.
6. Keep engine code, game data, and optional user modifications separate.
7. Never overwrite an upstream feature without documenting compatibility and regression tests.

## Planned milestones

- [x] M0 — repository bootstrap and initial architecture
- [ ] M0.5 — upstream source/license audit (Android fork has no top-level LICENSE; permission remains unresolved)
- [ ] M1 — build and run an Android reVC baseline on Xclipse 920
- [x] M2-core — project-owned locomotion state machine prototype (host test passed; not yet wired to game ped)
- [x] M3-core — four-sector drive-by aim selector prototype (host test passed; not yet wired to vehicle weapon/animation systems)
- [ ] M2/M3 integration — connect movement and vehicle aiming to reVC gameplay systems
- [ ] M4 — scalable rendering and Xclipse performance profile
- [ ] M5 — persistent two-character squad possession prototype integrated with game entities
- [ ] M6 — selected physics, vehicle and AI upgrades
- [ ] M7 — mission/story expansion while preserving original missions

## Repository layout

- `docs/` — architecture, source audit, integration notes and test plans
- `engine/` — project-owned native engine modules
- `tests/` — unit and integration tests
- `third_party/` — dependencies only when their licenses and provenance are documented

## Legal and asset note

Grand Theft Auto: Vice City and its original assets are owned by their respective rights holders. This repository does not include Rockstar game data, proprietary assets, or an installer. The reVC ecosystem has multiple forks with different licenses and restrictions; no upstream code is assumed reusable until its exact license and provenance are checked. Private/noncommercial intent does not itself grant copyright permission.

## Current truth

This is the first project bootstrap commit. It is not yet a playable game, an Android APK, or an integrated reVC fork.
