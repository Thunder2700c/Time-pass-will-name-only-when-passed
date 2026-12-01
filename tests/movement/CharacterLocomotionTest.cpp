#include "CharacterLocomotion.h"

#include <cassert>
#include <cmath>

int main() {
    using namespace vcx;
    CharacterLocomotion movement;

    movement.Update({0.0F, 1.0F, false, false}, {true, false, false}, 1.0F / 60.0F);
    assert(movement.State().mode == LocomotionMode::Grounded);
    assert(movement.State().velocityY > 0.0F);

    movement.Update({0.0F, 1.0F, false, true}, {true, false, false}, 1.0F / 60.0F);
    assert(movement.State().mode == LocomotionMode::Crouched);
    assert(movement.State().velocityY < 1.5F);

    movement.Update({1.0F, 0.0F, false, false}, {false, true, false}, 1.0F / 60.0F);
    assert(movement.State().mode == LocomotionMode::Swimming);

    movement.Update({0.0F, 1.0F, false, false}, {false, false, true}, 1.0F / 60.0F);
    assert(movement.State().mode == LocomotionMode::Climbing);
    assert(movement.State().velocityZ > 0.0F);

    movement.Update({0.0F, 0.0F, true, false}, {true, false, false}, 1.0F / 60.0F);
    assert(movement.State().mode == LocomotionMode::Airborne);
    assert(movement.State().velocityZ > 0.0F);

    const float before = movement.State().velocityZ;
    movement.Update({}, {false, false, false}, 10.0F); // hitch delta is clamped
    assert(movement.State().velocityZ < before);
    assert(std::isfinite(movement.State().velocityZ));
    return 0;
}
