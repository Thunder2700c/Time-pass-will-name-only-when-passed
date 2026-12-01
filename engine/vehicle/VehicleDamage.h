#pragma once

#include <cstdint>

namespace vcx::vehicle {

enum class HitZone : std::uint8_t { Front, Rear, Left, Right, Roof, Underbody };

struct DamageEvent {
    HitZone zone{HitZone::Front};
    float impactSpeedMps{0.0F};
    float massKg{1200.0F};
    float damageScale{1.0F};
    bool projectile{false};
    bool explosive{false};
};

struct VehicleCondition {
    float body{100.0F};
    float engine{100.0F};
    float fuelSystem{100.0F};
    float tyres{100.0F};
    float fireRisk{0.0F};
    bool engineDisabled{false};
    bool burning{false};
    bool destroyed{false};
};

class VehicleDamage final {
public:
    static void apply(VehicleCondition& condition, const DamageEvent& event) noexcept;
    static void repair(VehicleCondition& condition) noexcept;
    static float healthPercent(const VehicleCondition& condition) noexcept;

private:
    static float clampHealth(float value) noexcept;
};

} // namespace vcx::vehicle
