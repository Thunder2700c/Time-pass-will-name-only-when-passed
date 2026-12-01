# Initial Architecture and Integration Strategy

## 1. Integration strategy

The first playable deliverable takes priority over a renderer rewrite. The selected Android reVC base must be pinned to an exact commit and audited for license, build instructions, Android ABI support, and game-data expectations before code is ported.

The initial integration target is arm64-v8a on the Galaxy S23 FE / Exynos 2200 / Xclipse 920. Keep graphics APIs behind a renderer boundary. Do not assume Vulkan, OpenGL ES, or a WebGPU backend is faster without device measurements.

## 2. Engine boundaries

- Platform layer: Android lifecycle, input, filesystem and audio integration.
- Game compatibility layer: original Vice City entities, missions, scripts, save data and cutscene behavior.
- Renderer: backend-neutral scene/material/light interfaces; backend implementations selected by device capability and profiling.
- Physics: preserve existing game physics initially; introduce external physics only for isolated systems until mission compatibility is demonstrated.
- Gameplay systems: movement, combat, vehicle handling, AI, squad and possession.
- Asset layer: load user-provided game data; never bundle copyrighted game assets.

## 3. Squad and character possession

A character is a persistent world entity, not a disposable player avatar. Each squad member owns independent transform, health, weapon/inventory state and AI task state.

The possession controller changes which entity receives player input. The previously controlled character remains in the world and receives an AI task derived from the shared encounter context. The newly controlled character keeps its current position and state. Switching must not respawn, teleport, reset health, or recreate either entity.

### Required runtime behavior

1. Tommy and Lance are registered as persistent entities.
2. Tommy receives player input; Lance executes an assigned companion combat task.
3. Possession changes to Lance without moving him.
4. Tommy is handed to companion AI and continues his assigned task.
5. Possession can switch back without losing either entity's state.

### Integration caveat

This module is a project-owned gameplay prototype. It is not connected to reVC's ped, weapon, animation, mission, or save systems yet. Those adapters must be implemented against the pinned upstream source.

## 4. Performance tiers

Ultra Low and High are configuration targets, not promises of performance. Use measured GPU time, CPU time, memory use, frame pacing and thermal behavior to set defaults. The S23 FE High preset must be profiled on the actual device. Low-end devices should receive reduced shadow distance, effects, resolution scale, LOD and NPC simulation density.

## 5. Compatibility and regression

Every engine integration should include:
- compile test for Android arm64-v8a;
- desktop host unit tests where possible;
- launch and save/load smoke test;
- original mission regression checks;
- frame-time and memory capture on target hardware;
- explicit confirmation that original cutscene camera timing is unchanged.
