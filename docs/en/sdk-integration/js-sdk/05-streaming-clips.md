---
title: Streaming — clips & ad-hoc PCM
kind: reference
description: A reference for how clip mode works internally (WAV requirements, pacing, pre-decode) and how to use streamPcm to push ad-hoc PCM.
sidebar:
  order: 5
  label: Streaming (clips)
---

Clip mode (the manifest's `stream_events` bucket) and `streamPcm()` both follow a path
where the waveform is **not stored on the device — the SDK streams it over UDP**. For when
to use this versus command mode, see [](/en/docs/sdk-integration/js-sdk/command-vs-clip/).
This page covers a clip stream's WAV requirements, pacing, and pre-decode, plus
`streamPcm()` for pushing ad-hoc PCM. For continuously modulating a waveform over time,
see [](/en/docs/sdk-integration/js-sdk/streaming-live/).

## WAV requirements

Clip-mode WAVs are mono or stereo PCM16 (uncompressed). The SDK parses the WAV header with
`parseWav()` to extract the PCM16 byte stream. `parseWav()` only parses the header and does not
warn about the sample rate. Material that is not 16 kHz is resampled to 16 kHz stereo by linear
interpolation when the SDK mixes it into the stream (no warning is emitted). Keeping the source
at 16 kHz avoids any interpolation degradation.

Hapbeat Studio writes clips out as `stream-clips/*.wav`, so they are normally already in
this format. For specifying the `clipBase` + `clipLoader` location, see
[](/en/docs/sdk-integration/js-sdk/project-structure/).

## Pacing (the rhythm of sending)

The device's ring buffer only holds about **256 ms** worth of audio (4096 frames at
16 kHz). The SDK therefore cannot burst the whole clip at once; instead it splits the data
into chunks at frame boundaries and sends each one **slightly ahead of its playback time**.
That look-ahead amount is `streamSendAheadSec` (default `0.15` s, capped below 0.256 s).

On the wire, the flow has three stages:

| Message | Role |
|---|---|
| `STREAM_BEGIN` | Starts the session. Declares metadata such as sampleRate / channels / gain / target. For Stream Gen 2 devices, the same BEGIN is resent before the first 3 DATA messages and then every 500 ms, in case one is dropped |
| `STREAM_DATA` | Per chunk. Sent `streamSendAheadSec` ahead of its playback time |
| `STREAM_END` | Delayed until the clip has **fully played out**, then sent |

`STREAM_END` is delayed until drain (full playout) so the tail is never clipped, whether
the firmware drains on END or flushes. `streamPcm()` is paced the same way.

## Pre-decode with preloadClips()

The first time you `play()` a clip, loading and decoding the WAV adds a slight delay to
that first playback. Calling `preloadClips()` pre-decodes all clip-mode (`streaming: true`)
events in the EventMap and warms the cache, so the first play is as delay-free as
subsequent ones.

```ts
import { connect, EventMap } from "@hapbeat/sdk";

const manifest = await fetch("/my-kit/my-kit-manifest.json").then((r) => r.json());
const hb = await connect({
  eventMap: EventMap.fromManifest(manifest),
  clipBase: "/my-kit/stream-clips/",
});

await hb.preloadClips(); // pre-decode all clips (anything that fails to load just warns)
hb.play("ambient.rumble"); // no delay even on the first play
```

## Ad-hoc stereo directional cues with streamPcm()

To stream a synthesized PCM16 buffer once, on the spot, use `streamPcm()`. It is paced the
same way as a clip. It is meant for a one-shot synthesized cue.

```ts
// pass synthesized PCM16 (interleaved stereo)
hb.streamPcm(pcm, { channels: 2, sampleRate: 16000, gain: 0.6 });
```

Setting `channels: 2` lets you carry L/R separately. A **directional cue** such as "came from
the right" or "came from the left" can also be added with `play(id, { pan })`; for synthesized
PCM it can also be expressed with the L/R of `channels: 2`. The `sampleRate` default is
`16000` and the `channels` default is `1`.

## Mixing multiple sources

You can play multiple clip `play()` / `streamPcm()` / `openStream()` calls at the same time.
Sources going to the same device are mixed into 16 kHz stereo and sent as a single session;
sources going to different devices are sent in separate sessions. `stop()` stops only that one.

## gain is applied only once

The `gain` (app gain) for a clip / `streamPcm()` is multiplied with the material strength
(the clip's `clip_gain`, 1 for `streamPcm()`) into `clamp(clip_gain × gain, 0, 1)`, and the SDK
applies it **once to the source PCM** before sending (`STREAM_BEGIN`'s `gain` is 1.0). The `gain` / `pan` / `loop` of a `StreamPlayback`
can be rewritten during playback.

If you want to **continuously modulate** intensity or direction during playback, use a
persistent stream (`openStream()`), where you write chunks yourself without pacing. For
details, see [](/en/docs/sdk-integration/js-sdk/streaming-live/).

## Playback handle (StreamPlayback)

Clip playback and `streamPcm()` return a `StreamPlayback` for each source.

| Item | Meaning |
|---|---|
| `status` | `Deferred` (waiting) / `Active` (sending) / `Stopped` (stopped) |
| `deferredReason` | Why it is waiting: `NoResolvedEndpoint` / `UnknownClass` / `LeaseUnavailable` / `Superseded` |
| `lostReason` | Why it was stopped, e.g. the device sent `STOP_ALL` or another app took over |
| `gain` / `pan` / `loop` | Can be changed during playback |
| `stop()` | Stops only that one |

With `connect({ onStreamLost })` you get notified when the device sent `STOP_ALL`, another app took over, and so on. After another app takes over, you can take it back with `hb.reacquireStreamOwnership()` (Node / React Native). You can check the destinations with `hb.devices()` / `hb.streamEndpoints()`, and receive changes through `onStreamEndpointChanged`.

## Next reads

- [](/en/docs/sdk-integration/js-sdk/streaming-live/) — continuous-modulation streams via `openStream()`
- [](/en/docs/sdk-integration/js-sdk/command-vs-clip/) — choosing between command and clip
- [](/en/docs/concepts/fire-vs-clip/) — the command vs. clip concept
- [](/en/docs/sdk-integration/js-sdk/project-structure/) — laying out kits and clips in your project
