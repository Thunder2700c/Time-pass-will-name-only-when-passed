#pragma once

namespace vcx {

enum class LocomotionMode { Grounded, Airborne, Swimming, Climbing, Crouched };

struct MovementInput {
    float moveX{0.0F};
    float moveY{0.0F};
    bool jump{false};
    bool crouch{false};
};

struct MovementEnvironment {
    bool grounded{true};
    bool inWater{false};
    bool climbable{false};
};

struct MovementConfig {
    float walkSpeed{3.8F};
    float crouchSpeed{1.5F};
    float swimSpeed{2.2F};
    float climbSpeed{2.0F};
    float jumpSpeed{5.2F};
    float gravity{15.0F};
    float waterGravityScale{0.18F};
    float acceleration{18.0F};
};

struct MovementState {
    LocomotionMode mode{LocomotionMode::Grounded};
    float velocityX{0.0F};
    float velocityY{0.0F};
    float velocityZ{0.0F};
};

// Engine-independent locomotion simulation. The game adapter supplies collision
// facts and applies the returned velocity to the game's character entity.
class CharacterLocomotion {
public:
    explicit CharacterLocomotion(MovementConfig config = {});
    const MovementState& State() const noexcept { return state_; }
    void Reset() noexcept;
    void Update(const MovementInput& input, const MovementEnvironment& environment, float deltaSeconds) noexcept;

private:
    MovementConfig config_;
    MovementState state_{};
};

} // namespace vcx
