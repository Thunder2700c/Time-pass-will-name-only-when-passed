#include "DriveByAim.h"

#include <cassert>

int main() {
    using namespace vcx;
    assert(SelectDriveByDirection({0.0F, 1.0F}) == DriveByDirection::Front);
    assert(SelectDriveByDirection({0.0F, -1.0F}) == DriveByDirection::Rear);
    assert(SelectDriveByDirection({-1.0F, 0.0F}) == DriveByDirection::Left);
    assert(SelectDriveByDirection({1.0F, 0.0F}) == DriveByDirection::Right);
    assert(SelectDriveByDirection({0.02F, 0.01F}) == DriveByDirection::None);
    assert(SelectDriveByDirection({0.8F, 0.8F}) == DriveByDirection::Front);
    assert(SelectDriveByDirection({-0.8F, -0.8F}) == DriveByDirection::Rear);
    return 0;
}
