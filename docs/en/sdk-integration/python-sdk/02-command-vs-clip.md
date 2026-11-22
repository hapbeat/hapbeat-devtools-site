---
title: Choosing between command and clip
kind: explanation
description: play(id) auto-branches on the kit manifest bucket between command (the device's installed clip) and clip (the SDK streams the WAV). Decision criteria and how to write it.
sidebar:
  order: 2
  label: command and clip
---

**The same `play(id)` call automatically splits into two playback modes
depending on the kit manifest bucket.** The calling code is one line either way.

## The two modes

| manifest bucket | mode | what happens | pre-deploy |
|---|---|---|---|
| `events` | **command** | the SDK sends a PLAY and the **device** plays its installed clip | required (flash the kit in Studio) |
| `stream_events` | **clip** | the SDK reads the WAV from the kit's `stream-clips/` and **streams it over UDP** | not required |

```python
import hapbeat
hb = hapbeat.connect(app_name="MyApp", kit="kits/my-kit")

hb.play("sample-kit.sine_100hz")   # command → the device plays its installed clip
hb.play("rain.loop")    # clip    → the SDK streams the WAV
hb.stop("rain.loop")    # clip ends the active stream
```

The branch is decided by the information in the EventMap (haptic file). If you
do not pass an EventMap, everything is sent as command.

## Which to choose

| | command | clip |
|---|---|---|
| Recommended | production use, short one-shots | prototyping, long-form, stages with frequent swaps |
| Latency | low, stable | somewhat higher, environment-dependent |
| Pre-deploy | required (flash in Studio) | not required (just drop in the WAV) |
| Swapping the haptic | re-deploy the kit | just replace the WAV |

When in doubt, the basic rule is **prototype with clip, ship with command**.

## How gain is handled (multiplies the material strength)

`gain` is a multiplier on the kit manifest's `clip_gain` (the material strength) and on the haptic file's per-event `gain`; it does
not replace them. The value sent is `clamp(clip_gain × haptic-file gain × gain, 0, 1)` (without a haptic file, `clamp(clip_gain × gain, 0, 1)`): in command it is sent as
PLAY's `gain`, and in clip mode the SDK applies it to the source PCM before sending
(STREAM_BEGIN's `gain` is 1.0). If `gain` is omitted it is 1 (the kit's `clip_gain` as
authored).

```python
hb.play("rain.loop")            # clip_gain (the kit's value) as authored
hb.play("rain.loop", gain=0.3)  # clip_gain × 0.3
```

## Notes

- Author clip WAVs as uncompressed PCM16, mono or stereo. The SDK converts them to
  16 kHz stereo before sending (anything other than 16 kHz is resampled by linear
  interpolation). Preparing the source material at 16 kHz avoids the degradation
  from interpolation.
- Multiple clips can play at the same time. Clips going to the same device are
  mixed by the SDK into 16 kHz stereo PCM16 and sent as one session; clips going
  to different devices are sent in separate sessions. `stop(id)` and
  `StreamPlayback.stop()` stop only that one clip.
- If the same id appears in both `events` and `stream_events` (Studio's BOTH),
  clip takes priority.
