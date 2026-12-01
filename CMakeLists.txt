cmake_minimum_required(VERSION 3.16)
project(vcx_squad_prototype LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_library(vcx_squad engine/squad/CharacterPossession.cpp)
target_include_directories(vcx_squad PUBLIC engine/squad)

add_library(vcx_movement engine/movement/CharacterLocomotion.cpp)
target_include_directories(vcx_movement PUBLIC engine/movement)

add_library(vcx_vehicle engine/vehicle/DriveByAim.cpp)
target_include_directories(vcx_vehicle PUBLIC engine/vehicle)

add_executable(vcx_squad_test tests/squad/CharacterPossessionTest.cpp)
target_link_libraries(vcx_squad_test PRIVATE vcx_squad)

add_executable(vcx_movement_test tests/movement/CharacterLocomotionTest.cpp)
target_link_libraries(vcx_movement_test PRIVATE vcx_movement)

add_executable(vcx_vehicle_test tests/vehicle/DriveByAimTest.cpp)
target_link_libraries(vcx_vehicle_test PRIVATE vcx_vehicle)

enable_testing()
add_test(NAME squad_possession COMMAND vcx_squad_test)
add_test(NAME character_locomotion COMMAND vcx_movement_test)
add_test(NAME vehicle_driveby_aim COMMAND vcx_vehicle_test)
