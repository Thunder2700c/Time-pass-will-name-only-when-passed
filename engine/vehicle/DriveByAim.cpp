#include "DriveByAim.h"

#include <cmath>

namespace vcx {

DriveByDirection SelectDriveByDirection(AimVector2D aim, float deadZone) noexcept {
    const float magnitudeSquared = aim.localRight * aim.localRight + aim.localForward * aim.localForward;
    const float threshold = deadZone > 0.0F ? deadZone : 0.0F;
    if (magnitudeSquared < threshold * threshold) return DriveByDirection::None;

    // Dominant-axis selection produces four stable sectors around the vehicle.
    if (std::abs(aim.localForward) >= std::abs(aim.localRight)) {
        return aim.localForward >= 0.0F ? DriveByDirection::Front : DriveByDirection::Rear;
    }
    return aim.localRight >= 0.0F ? DriveByDirection::Right : DriveByDirection::Left;
}

} // namespace vcx
