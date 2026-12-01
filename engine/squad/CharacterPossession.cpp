#include "CharacterPossession.h"

#include <utility>

namespace vcx {

bool CharacterPossession::Register(CharacterState character) {
    if (character.id == 0 || character.name.empty() || characters_.count(character.id) != 0) {
        return false;
    }
    character.control = ControlMode::IdleAI;
    characters_.emplace(character.id, std::move(character));
    return true;
}

bool CharacterPossession::SetInitialPlayer(CharacterId id) {
    auto* target = Find(id);
    if (target == nullptr || playerCharacter_ != 0) {
        return false;
    }
    playerCharacter_ = id;
    target->control = ControlMode::Player;
    return true;
}

bool CharacterPossession::SwitchTo(CharacterId targetId) {
    auto* target = Find(targetId);
    if (target == nullptr || playerCharacter_ == 0 || targetId == playerCharacter_) {
        return false;
    }

    auto* previous = Find(playerCharacter_);
    if (previous == nullptr) {
        return false;
    }

    // Both entities remain registered in-place. Only input ownership changes.
    previous->control = ControlMode::CompanionAI;
    target->control = ControlMode::Player;
    playerCharacter_ = targetId;
    return true;
}

bool CharacterPossession::SetCompanionTask(CharacterId id, std::string task) {
    auto* character = Find(id);
    if (character == nullptr || id == playerCharacter_) {
        return false;
    }
    character->currentTask = std::move(task);
    character->control = ControlMode::CompanionAI;
    return true;
}

const CharacterState* CharacterPossession::Find(CharacterId id) const noexcept {
    const auto it = characters_.find(id);
    return it == characters_.end() ? nullptr : &it->second;
}

CharacterState* CharacterPossession::Find(CharacterId id) noexcept {
    const auto it = characters_.find(id);
    return it == characters_.end() ? nullptr : &it->second;
}

} // namespace vcx
