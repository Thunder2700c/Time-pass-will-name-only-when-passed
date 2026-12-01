cmake_minimum_required(VERSION 3.16)
project(vcx_squad_prototype LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_library(vcx_squad
    engine/squad/CharacterPossession.cpp
)
target_include_directories(vcx_squad PUBLIC engine/squad)

add_executable(vcx_squad_test tests/squad/CharacterPossessionTest.cpp)
target_link_libraries(vcx_squad_test PRIVATE vcx_squad)

enable_testing()
add_test(NAME squad_possession COMMAND vcx_squad_test)
