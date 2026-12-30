---
title: API reference
kind: reference
description: The public Hapbeat.h API — begin / play / playSine / playSineSource / tick / discover and more.
sidebar:
  order: 5
  label: API reference
---

The public methods of the `Hapbeat` class (`src/Hapbeat.h`). The code is the
source of truth.

## Connection

| Method | Description |
|---|---|
| `bool begin(uint16_t port = 7700, const char* appName = "")` | open the UDP socket; `appName` (≤16 chars) shows on the connected Hapbeat OLED. Call after Wi-Fi connects |
| `void end()` | announce the app is leaving (clears the OLED app name) |
| `void setGroup(uint8_t group)` | group id sent in CONNECT_STATUS (level-1 default 0) |

## command (fire)

| Method | Description |
|---|---|
| `void play(const char* eventId, float gain = 1.0f, const char* target = "", float pan = 0.0f)` | fire a kit event. `eventId` is `<kit-name>.<file-name>`. The PLAY carries `clamp(gain, 0, 1)` (NaN / infinity become 0). `pan` is -1 (left) to +1 (right) |
| `void stop(const char* eventId, const char* target = "")` | stop a specific event |
| `void stopAll(const char* target = "")` | stop everything |
| `void ping()` | keep-alive / RTT probe |

## Synthesized sine

| Method | Description |
|---|---|
| `void playSine(float freqHz, float intensity, uint32_t durationMs, const char* target = "")` | one-shot sine (blocks ~`durationMs`). `intensity` 0..1 |
| `Playback playSineSource(float freqHz, float intensity, uint32_t durationMs = 0, const char* target = "", float pan = 0.0f, bool loop = false)` | register a continuous sine and return a move-only `Playback` (`durationMs` 0 = runs until stopped) |
| `void tick()` | mix the registered sources and send them (call every `loop()`) |

Members of `Hapbeat::Playback` (= `HapbeatPlayback`):

| Member | Description |
|---|---|
| `valid()` | false for an invalid handle obtained by passing bad values |
| `id()` | the handle's id |
| `isActive()` / `isStopped()` | is it playing / has it stopped |
| `status()` / `deferredReason()` | the state (`Deferred` / `Active` / `Stopped`) and the reason for waiting. `deferredReason()` is `NoResolvedEndpoint` (no device matching the target found yet) / `UnknownClass` (no reply yet to the lease PING) / `LeaseUnavailable` (no lease available on a Gen 2 device) / `Superseded` (taken by another app; take it back with `reacquireStreamOwnership()`) |
| `gain()` / `pan()` / `loop()` | current values |
| `setGain()` / `setPan()` / `setLoop()` | change while playing |
| `stop()` | stop just this one |

## Discovery / addressing

| Method | Description |
|---|---|
| `bool discover(uint32_t timeoutMs = 1500)` | broadcast PING → register every device that replies (blocks the full timeout). Commands then unicast, and streams (sine) are sent only to the devices found here |
| `void poll()` | consume arrived PONGs (optional — sends do it too) |
| `uint8_t deviceCount()` | live known devices (0 = commands go by broadcast, streams are not sent) |
| `IPAddress deviceIp()` | first known device IP |
| `void setDeviceIp(IPAddress ip)` | pin an IP as the command destination (never expires; not a stream destination); `0.0.0.0` clears |
| `void setDeviceTimeout(uint32_t ms)` | liveness window (default 15000) |
| `void setBroadcastOnly(bool on)` | always broadcast commands (no effect on streams) |
| `deviceIps(out, max)` | get the IPs of the known devices |
| `streamClass(ip)` / `streamEndpoints(out, max)` | the stream generation (Gen 1 / Gen 2) and connection info |
| `void reacquireStreamOwnership()` | take back stream ownership taken by another app |
| `void setWarningHandler(fn)` | set where warnings are reported |

`target`: `""` (every device) / `"player_1/pos_neck"` / `"*/pos_neck"` / `"*/*/group_2"`.
Matching is **positional**, so `"group_2"` on its own is compared with the player
slot and never matches, and `*` is only a wildcard as a whole segment (`"pos_*"`
does not match).

## level-1 notes

This version has **no EventMap class**. Keep loop and the like in the kit on the
Hapbeat. The SDK does not read the kit manifest, so the clip gain (`clip_gain`) is
not applied: it counts as 1 and `play()`'s `gain` sets the strength (the device does
not read `clip_gain` either). Stored-WAV / clip streaming and ESP-NOW transport are not
supported yet (see [](/en/docs/sdk-integration/arduino-sdk/command-vs-sine/)).

For the byte-level wire format, see `docs/wire-format.md` and
`src/HapbeatProtocol.h` in the repo. It is byte-compatible with `hapbeat-contracts`
and the Python / Unity / JS SDKs.
