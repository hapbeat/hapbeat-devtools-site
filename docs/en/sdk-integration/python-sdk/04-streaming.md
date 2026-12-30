---
title: Clip streaming in detail
kind: reference
description: Reading WAVs (16 kHz PCM16), streaming pacing, ad-hoc sending via stream_pcm, stopping, and current limitations.
sidebar:
  order: 4
  label: Streaming details
---

How clip mode works, and how to send PCM without going through a manifest.

## WAV requirements

- Mono or stereo PCM16 (uncompressed) is accepted. Anything other than 16 kHz is
  resampled to 16 kHz by the SDK using linear interpolation (`read_wav_pcm16`
  warns for non-16 kHz). Preparing the source material at 16 kHz avoids the
  degradation from interpolation.
- Reading is based on the stdlib `wave` module (`hapbeat.read_wav_pcm16`).

## Pacing (256 ms ring)

The device's ring buffer can only hold about 256 ms (4096 frames at 16 kHz), so
instead of sending the whole clip at once, the SDK **sends frame-aligned chunks
slightly ahead of their playback time (default `stream_send_ahead=0.15` seconds)**
to prevent buffer overflow. The transmission is
`STREAM_BEGIN → STREAM_DATA×N → STREAM_END`, and END is sent only after the clip
has finished playing. It runs on a dedicated daemon thread. Multiple sources can play at the same time,
and those going to the same device are mixed into one stream.

```python
hb = hapbeat.connect(app_name="MyApp", kit="kits/my-kit", stream_send_ahead=0.15)
hb.play("rain.loop")     # clip event → stream starts
hb.stop("rain.loop")     # stream ends (STREAM_END)
```

## Ad-hoc PCM sending (no manifest)

You can stream synthesized PCM directly. A directional cue can also be given with `play(id, pan=...)` (-1 = left, 0 = center, +1 = right). For PCM synthesized and sent with `stream_pcm`, it can also be expressed through a left/right amplitude difference in stereo (`channels=2`). However, on a device with a single motor (the capability report's `haptic_channels` is 1) a left/right difference cannot be produced, so neither `pan` nor a stereo left/right difference works as a directional cue (for clips, the SDK mixes without applying `pan`, and stereo is averaged into one channel for playback).

```python
import struct
sr = 16000
frames = bytearray()
for i in range(int(sr * 0.3)):
    env = 1.0 - i / (sr * 0.3)
    frames += struct.pack("<hh", int(2000 * env), int(8000 * env))  # biased right
hb.stream_pcm(bytes(frames), sample_rate=sr, channels=2)
```

You can also stream an arbitrary WAV file directly:

```python
hb.play_clip_file("assets/oneshot.wav", gain=0.6)
```

## Caching and preloading

Clip WAVs are read on first playback and cached thereafter. To avoid the read
latency on the first playback, preload them in advance:

```python
hb.preload_clips()       # read the WAVs for all clip-mode events ahead of time
```

## Gain is applied once

The SDK applies `clamp(clip_gain × haptic-file gain × call gain, 0, 1)` **once to the source PCM** before sending,
and sends 1.0 as STREAM_BEGIN's `gain`. `clip_gain` is the kit manifest's material strength,
the haptic file's `gain` is the per-event multiplier (1 if absent), and the call `gain` is the app gain (1 if omitted). `StreamPlayback.gain` is only the call `gain`; changing it during playback leaves `clip_gain` and the haptic file's `gain` intact.

## Playback handle

`play_clip()` / `play_clip_file()` / `stream_pcm()` return a `StreamPlayback` per source. `play()` returns a `StreamPlayback` only for clip events; for command events it returns a `bool` indicating whether the send succeeded (`play_clip()` / `play_clip_file()` also return `False` when the WAV cannot be read).

```python
pb = hb.play_clip_file("assets/oneshot.wav", gain=0.6)
pb.gain = 0.3      # can be changed during playback
pb.stop()          # stops only this one
```

| Attribute / method | Meaning |
|---|---|
| `status` | `Deferred` (waiting) / `Active` (sending) / `Stopped` (stopped) |
| `deferred_reason` | Why it is waiting: `NoResolvedEndpoint` / `UnknownClass` / `LeaseUnavailable` / `Superseded` |
| `gain` / `pan` / `loop` | Can be changed during playback |
| `stop()` | Stops only that one |

You can check the state of the destinations with `stream_endpoints()`. If playback is put on hold because another app is streaming to the same device, take it back with `reacquire_stream_ownership()`.

## Current limitations

- Implemented: file clips, ad-hoc PCM, mixing of multiple sources, changing gain / pan during playback, loop, and delivery to multiple devices.
- Not supported: live capture from a microphone, etc. (pass the PCM to `stream_pcm` yourself).
