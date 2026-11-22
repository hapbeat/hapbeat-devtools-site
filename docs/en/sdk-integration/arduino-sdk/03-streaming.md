---
title: Synthesized sine streaming
kind: howto
description: One-shot playSine and the continuous playSineSource / tick loop for expressive, hold-to-play haptics — plus how to keep it smooth.
sidebar:
  order: 3
  label: Sine streaming
---

Synthesize a 16 kHz sine (mono) on the MCU, mix it per device into 16 kHz stereo
PCM16, and stream it to the Hapbeat. No stored audio, and intensity / pan can be
changed while playing.

## One-shot

```cpp
hb.playSine(160.0f, 0.7f, 400);   // 160 Hz, intensity 0.7, 400 ms
```

`playSine` blocks for `durationMs`. Good for short haptic feedback.

## Continuous (hold / live control)

To buzz while a button is held, or to drive intensity from a sensor, use
**`playSineSource()`**. Keep the returned handle and call `tick()` every `loop()`
to keep the device ring buffer filled.

```cpp
HapbeatPlayback tone;

void onPressDown() {
  tone = hb.playSineSource(160.0f, 0.8f);   // durationMs 0 = runs until stopped
}

void loop() {
  // ... handle input ...
  hb.tick();                                // call every loop (prevents dropouts)
}

void onPressUp() {
  tone.stop();                              // stop
}
```

- Change intensity and pan while playing with `tone.setGain(0.5f)` / `tone.setPan(-1.0f)`.
  To change the frequency, `stop()` and call `playSineSource()` again with the new value.
- `tick()` sends a **bounded** amount per call, so as long as you don't block
  `loop()` for ~160 ms+, it self-paces (if you stall for 3 s or more, it starts
  over with a new generation).
- Up to 8 sources can play at once (`MAX_STREAM_SOURCES`). `HapbeatPlayback` is
  move-only; don't keep it longer than the `Hapbeat` object.

## Reducing choppiness

Synthesized sine is sent over UDP, so Wi-Fi conditions can cause dropouts. To fix:

- Call **`WiFi.setSleep(false)`** after connecting (kills ESP32 modem-sleep jitter).
- **Have the devices discovered**: a stream is sent by unicast only to devices that
  have answered with a PONG to `discover()` / `ping()` (the radio's MAC ACK + retry
  applies). With none found, nothing is sent and the source stays `Deferred` until
  one is found. See [](/en/docs/sdk-integration/arduino-sdk/discovery/), and call
  `ping()` every few seconds from `loop()`.
- **Call `tick()` frequently** from `loop()`. If heavy work stalls `loop()`,
  the device ring (~256 ms) starves and you hear gaps.

:::note
The sender keeps ~160 ms of audio buffered ahead, and combined with the device's
~256 ms ring this absorbs Wi-Fi jitter. With unicast, a retransmit turns a would-be
loss into jitter, which this buffer absorbs, so playback stays smooth.
:::
