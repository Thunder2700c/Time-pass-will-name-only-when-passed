#pragma once

#include <cstdint>
#include <string>
#include <unordered_map>

namespace vcx {

using CharacterId = std::uint32_t;

struct Vec3 {
    float x{0.0F};
    float y{0.0F};
    float z{0.0F};
};

enum class ControlMode {
    Player,
    CompanionAI,
    IdleAI
};

struct CharacterState {
    CharacterId id{0};
    std::string name;
    Vec3 position{};
    float health{100.0F};
    ControlMode control{ControlMode::IdleAI};
    std::string currentTask;
};

class CharacterPossession {
public:
    bool Register(CharacterState character);
    bool SetInitialPlayer(CharacterId id);
    bool SwitchTo(CharacterId target);
    bool SetCompanionTask(CharacterId id, std::string task);

    CharacterId PlayerCharacter() const noexcept { return playerCharacter_; }
    const CharacterState* Find(CharacterId id) const noexcept;
    CharacterState* Find(CharacterId id) noexcept;

private:
    std::unordered_map<CharacterId, CharacterState> characters_;
    CharacterId playerCharacter_{0};
};

} // namespace vcx
