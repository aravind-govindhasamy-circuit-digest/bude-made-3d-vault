// g++ -std=c++17 -I ../firmware/include tilt_test.cpp -o /tmp/tilt_test && /tmp/tilt_test
#include <cassert>
#include <cstdio>
#include <initializer_list>
#include "tilt.h"

// What the chip reads when the board rests at a roll and a pitch (degrees), given its turn on the board.
static void sensor(float roll, float pitch, int16_t v[7]) {
  const float r = roll / tilt::DEG, p = pitch / tilt::DEG;
  const float forward = -sinf(p), left = sinf(r) * cosf(p), up = cosf(r) * cosf(p);
  v[0] = 16384 * left; v[1] = -16384 * forward; v[2] = 16384 * up;  // inverse of toBoard
  v[3] = 0; v[4] = 40; v[5] = -25; v[6] = 0;                        // a resting gyro offset
}

int main() {
  for (float roll : {-60.f, -20.f, 0.f, 35.f}) for (float pitch : {-40.f, 0.f, 25.f}) {
    tilt::Pose pose; pose.biasX = 40; pose.biasY = -25;
    int16_t v[7]; sensor(roll, pitch, v);
    for (int i = 0; i < 1000; i++) pose.update(v, 0.002f);
    assert(fabsf(pose.roll - roll) < 0.3f && fabsf(pose.pitch - pitch) < 0.3f);
  }
  // A quick turn: the gyro must lead in the same direction that the accelerometer settles on.
  tilt::Pose pose; int16_t v[7]; sensor(0, 0, v); v[4] = v[5] = 0; pose.update(v, 0.002f);
  // rolling right at 100 degrees a second: board x axis, which is -sensor y
  v[5] = -(int16_t)(100 * tilt::GYRO_LSB);
  for (int i = 0; i < 25; i++) pose.update(v, 0.002f);
  assert(pose.roll > 3 && fabsf(pose.pitch) < 0.5f);
  puts("tilt: all good");
}
