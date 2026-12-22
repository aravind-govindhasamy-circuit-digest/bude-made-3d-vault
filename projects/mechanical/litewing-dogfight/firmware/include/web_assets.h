// The game's files, embedded in the firmware (flash). Paths as the browser asks for them;
// a ".gz" path is sent with Content-Encoding: gzip.
// The layout is Skyflight's (Schematik), so its own web_assets_*.cpp files fit too.
#pragma once
#include <stdint.h>

struct WebPart { const uint8_t *data; uint32_t size; };
struct WebAsset { const char *path; const WebPart *parts; uint8_t partCount; uint32_t size; };

#define WEB_ASSET_MAX 64
extern const WebAsset WEB_ASSETS[];
extern const int WEB_ASSET_COUNT;
