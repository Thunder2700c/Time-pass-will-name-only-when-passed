#include "CharacterPossession.h"

#include <cassert>

int main() {
    using namespace vcx;

    CharacterPossession squad;
    CharacterState tommy{1, "Tommy", {1, 2, 3}, 100.0F};
    CharacterState lance{2, "Lance", {20, 30, 0}, 85.0F};

    assert(squad.Register(tommy));
    assert(squad.Register(lance));
    assert(squad.SetInitialPlayer(1));
    assert(squad.SetCompanionTask(2, "Engage enemies south"));

    const auto lancePositionBefore = squad.Find(2)->position;
    assert(squad.SwitchTo(2));
    assert(squad.PlayerCharacter() == 2);
    assert(squad.Find(1)->control == ControlMode::CompanionAI);
    assert(squad.Find(2)->control == ControlMode::Player);
    assert(squad.Find(2)->position.x == lancePositionBefore.x);
    assert(squad.Find(2)->health == 85.0F);

    assert(squad.SwitchTo(1));
    assert(squad.PlayerCharacter() == 1);
    assert(squad.Find(2)->control == ControlMode::CompanionAI);
    assert(squad.Find(1)->control == ControlMode::Player);
    return 0;
}
