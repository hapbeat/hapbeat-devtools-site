---
title: command vs sine
kind: explanation
description: The two haptic modes in the Arduino SDK — firing a kit event (command) versus synthesizing a waveform on the MCU (sine) — and how to choose.
sidebar:
  order: 2
  label: command vs sine
---

This Arduino library (level-1) gives you **two** ways to make haptics. Neither
needs an audio file on the MCU.

## command (fire) mode

```cpp
hb.play("sample-kit.sine_100hz", 0.6f);
```

- The waveform lives in the **kit on the Hapbeat**. The MCU sends a trigger of a few tens of bytes (longer for longer event ids).
- Deploy the kit to the device first with [Hapbeat Studio](https://studio.hapbeat.com/en/).
- Event ids are `<kit-name>.<file-name>` and must exist in the deployed kit.
- **Good for**: pre-authored haptics (impacts, clicks) played by a fixed id.

## synthesized sine mode

```cpp
hb.playSine(160.0f, 0.7f, 400);     // frequency, intensity, duration
```

- The waveform is **synthesized on the MCU** in real time. No kit, no WAV, no Studio.
- With library 1.0.0 or later it plays on firmware 0.5.0 and later (Stream Gen 2) as well as 0.4.x and earlier (Gen 1).
- The handle returned by `playSineSource()` lets you change intensity, pan, and loop while playing, via `setGain()` / `setPan()` / `setLoop()` / `stop()`, and you can play several sines at once (the frequency is fixed at registration and cannot be changed from the handle).
- **Good for**: the quickest check, sensor/UI-driven expression, no files to prepare.

## Choosing

| | command | sine |
|---|---|---|
| Kit on the Hapbeat | **required** (deploy via Studio) | not needed |
| Data on the MCU | none (trigger only) | none (synthesized live) |
| Expressiveness | whatever you authored in the kit | live intensity & pan (frequency fixed at registration) |
| First step | needs a deployed kit | no kit needed; buzzes once `discover()` finds the device (recommended) |

When in doubt, verify connectivity with **sine** first, then put your authored
haptics on **command**.

## level-1 scope

Not included in this version (future work):

- Stored-WAV / clip streaming
- An EventMap (tuning layer)
- ESP-NOW transport (router-free path)

For the synthesized sine API, see [](/en/docs/sdk-integration/arduino-sdk/streaming/).
