#include "VehicleDamage.h"

#include <cassert>
#include <cmath>

using namespace vcx::vehicle;

int main() {
    VehicleCondition car;
    VehicleDamage::apply(car, {HitZone::Front, 35.0F, 1400.0F, 1.0F, false, false});
    assert(car.body < 100.0F);
    assert(car.engine < 100.0F);
    assert(car.fuelSystem < 100.0F);
    assert(!car.destroyed);

    const float before = VehicleDamage::healthPercent(car);
    VehicleDamage::apply(car, {HitZone::Left, 20.0F, 1200.0F, 1.0F, false, false});
    assert(VehicleDamage::healthPercent(car) < before);

    VehicleDamage::apply(car, {HitZone::Underbody, 60.0F, 1800.0F, 2.0F, false, true});
    assert(car.fireRisk > 0.0F);
    assert(car.body >= 0.0F && car.body <= 100.0F);

    VehicleDamage::repair(car);
    assert(car.body == 100.0F && car.engine == 100.0F);
    assert(!car.destroyed && !car.burning);

    VehicleCondition untouched;
    VehicleDamage::apply(untouched, {HitZone::Front, -2.0F, 1000.0F, 1.0F, false, false});
    assert(untouched.body == 100.0F);
    return 0;
}
