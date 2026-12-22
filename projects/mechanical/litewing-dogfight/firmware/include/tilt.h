// Sensor axes to roll and pitch. The filter is Skyflight's (Schematik); the axis turn is for LiteWing.
// Plain C++ with no Arduino in it, so ../test/tilt_test.cpp can check it on a computer.
#pragma once
#include <math.h>
#include <stdint.h>

namespace tilt {

static const float GYRO_LSB = 65.5f;  // +/-500 degrees a second
static const float FUSE_TAU = 0.25f;  // complementary filter time constant, seconds
static const float DEG = 57.29578f;

// The MPU6050 sits turned on the LiteWing. CircuitDigest's Betaflight guide sets the gyro to
// CW 270 degrees, which I read as: forward = -sensor y, left = sensor x. Not checked on a board.
// If it is wrong, use the three tick boxes on the game's menu, no new upload needed.
inline void toBoard(float x, float y, float &forward, float &left) { forward = -y; left = x; }

struct Pose {
  float roll = 0, pitch = 0;   // degrees. Right side down is +roll, nose down is +pitch.
  float biasX = 0, biasY = 0;  // the gyro's resting point, in sensor axes
  bool ready = false;

  // v: accelerometer x y z, temperature, gyro x y z, as the chip sends them
  void update(const int16_t v[7], float dt) {
    if (dt <= 0 || dt > 0.05f) dt = 0.002f;
    float ax, ay, gx, gy;
    const float az = v[2];
    toBoard(v[0], v[1], ax, ay);
    toBoard((v[4] - biasX) / GYRO_LSB, (v[5] - biasY) / GYRO_LSB, gx, gy);
    const float accRoll = atan2f(ay, az) * DEG;
    const float accPitch = atan2f(-ax, sqrtf(ay * ay + az * az)) * DEG;
    if (!ready || fabsf(accRoll - roll) > 180) { roll = accRoll; pitch = accPitch; ready = true; }
    const float alpha = FUSE_TAU / (FUSE_TAU + dt);
    roll = alpha * (roll + gx * dt) + (1 - alpha) * accRoll;
    pitch = alpha * (pitch + gy * dt) + (1 - alpha) * accPitch;
  }
};

}  // namespace tilt
