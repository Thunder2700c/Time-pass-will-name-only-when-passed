#include "CharacterLocomotion.h"

#include <algorithm>
#include <cmath>

namespace vcx {
namespace {
float ClampAxis(float value) noexcept { return std::clamp(value, -1.0F, 1.0F); }
float Approach(float current, float target, float amount) noexcept {
    if (current < target) return std::min(current + amount, target);
    return std::max(current - amount, target);
}
}

CharacterLocomotion::CharacterLocomotion(MovementConfig config) : config_(config) {}

void CharacterLocomotion::Reset() noexcept { state_ = {}; }

void CharacterLocomotion::Update(const MovementInput& input,
                                 const MovementEnvironment& environment,
                                 float deltaSeconds) noexcept {
    // Limit physics integration after a frame hitch to avoid a huge single step.
    const float dt = std::clamp(deltaSeconds, 0.0F, 0.05F);
    if (dt <= 0.0F) return;

    const float x = ClampAxis(input.moveX);
    const float y = ClampAxis(input.moveY);
    const float inputLength = std::sqrt(x * x + y * y);
    const float norm = inputLength > 1.0F ? 1.0F / inputLength : 1.0F;
    const float moveX = x * norm;
    const float moveY = y * norm;

    if (environment.inWater) {
        state_.mode = LocomotionMode::Swimming;
        state_.velocityX = Approach(state_.velocityX, moveX * config_.swimSpeed, config_.acceleration * dt);
        state_.velocityY = Approach(state_.velocityY, moveY * config_.swimSpeed, config_.acceleration * dt);
        const float verticalInput = input.jump ? config_.swimSpeed : (input.crouch ? -config_.swimSpeed : 0.0F);
        state_.velocityZ = Approach(state_.velocityZ, verticalInput, config_.acceleration * dt);
        state_.velocityZ -= config_.gravity * config_.waterGravityScale * dt;
        return;
    }

    if (environment.climbable && (std::abs(moveY) > 0.01F || input.jump)) {
        state_.mode = LocomotionMode::Climbing;
        state_.velocityX = 0.0F;
        state_.velocityY = 0.0F;
        state_.velocityZ = (moveY != 0.0F ? moveY : 1.0F) * config_.climbSpeed;
        return;
    }

    if (environment.grounded) {
        state_.velocityZ = 0.0F;
        if (input.jump) {
            state_.mode = LocomotionMode::Airborne;
            state_.velocityZ = config_.jumpSpeed;
        } else {
            state_.mode = input.crouch ? LocomotionMode::Crouched : LocomotionMode::Grounded;
        }
    } else {
        state_.mode = LocomotionMode::Airborne;
    }

    const float speed = state_.mode == LocomotionMode::Crouched ? config_.crouchSpeed : config_.walkSpeed;
    state_.velocityX = Approach(state_.velocityX, moveX * speed, config_.acceleration * dt);
    state_.velocityY = Approach(state_.velocityY, moveY * speed, config_.acceleration * dt);
    if (state_.mode == LocomotionMode::Airborne) state_.velocityZ -= config_.gravity * dt;
}

} // namespace vcx
