#pragma once

namespace vcx {

enum class DriveByDirection { Front, Rear, Left, Right, None };

struct AimVector2D {
    float localRight{0.0F};
    float localForward{0.0F};
};

// Input vector must already be transformed into vehicle-local space:
// +X is right and +Y is forward.
DriveByDirection SelectDriveByDirection(AimVector2D localAim, float deadZone = 0.12F) noexcept;

} // namespace vcx
