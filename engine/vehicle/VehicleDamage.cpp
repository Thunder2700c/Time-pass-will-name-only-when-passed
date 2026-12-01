#include "VehicleDamage.h"

#include <algorithm>
#include <cmath>

namespace vcx::vehicle {

float VehicleDamage::clampHealth(float value) noexcept {
    return std::clamp(value, 0.0F, 100.0F);
}

void VehicleDamage::apply(VehicleCondition& c, const DamageEvent& e) noexcept {
    if (c.destroyed || e.impactSpeedMps <= 0.0F || e.massKg <= 0.0F ||
        e.damageScale <= 0.0F) {
        return;
    }

    // Kinetic energy is converted to a deliberately game-scaled damage value.
    // This is a gameplay model, not a real crash-safety simulation.
    const float speed = std::min(e.impactSpeedMps, 80.0F);
    const float mass = std::clamp(e.massKg, 100.0F, 5000.0F);
    const float energyKJ = (0.5F * mass * speed * speed) / 1000.0F;
    float damage = std::clamp(energyKJ * 0.018F * e.damageScale, 0.0F, 75.0F);

    if (e.projectile) damage = std::max(damage, 3.0F) * 0.65F;
    if (e.explosive) damage = std::max(damage * 2.4F, 25.0F);

    c.body = clampHealth(c.body - damage);
    switch (e.zone) {
        case HitZone::Front:
            c.engine = clampHealth(c.engine - damage * 0.75F);
            c.fuelSystem = clampHealth(c.fuelSystem - damage * 0.12F);
            break;
        case HitZone::Rear:
            c.fuelSystem = clampHealth(c.fuelSystem - damage * 0.65F);
            c.engine = clampHealth(c.engine - damage * 0.12F);
            break;
        case HitZone::Left:
        case HitZone::Right:
            c.tyres = clampHealth(c.tyres - damage * 0.35F);
            c.engine = clampHealth(c.engine - damage * 0.08F);
            break;
        case HitZone::Roof:
            c.body = clampHealth(c.body - damage * 0.15F);
            break;
        case HitZone::Underbody:
            c.fuelSystem = clampHealth(c.fuelSystem - damage * 0.45F);
            c.engine = clampHealth(c.engine - damage * 0.35F);
            break;
    }

    c.fireRisk = std::clamp(c.fireRisk + damage * 0.006F +
        (e.explosive ? 0.22F : 0.0F), 0.0F, 1.0F);
    c.engineDisabled = c.engine <= 0.0F || c.body <= 5.0F;
    c.burning = c.fireRisk >= 0.85F || c.fuelSystem <= 0.0F;
    c.destroyed = c.body <= 0.0F || (c.burning && c.engine <= 10.0F);
}

void VehicleDamage::repair(VehicleCondition& c) noexcept {
    c = VehicleCondition{};
}

float VehicleDamage::healthPercent(const VehicleCondition& c) noexcept {
    return (c.body + c.engine + c.fuelSystem + c.tyres) * 0.25F;
}

} // namespace vcx::vehicle
