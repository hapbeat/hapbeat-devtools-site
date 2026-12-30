---
title: Command vs Clip
kind: explanation
description: play(id) auto-routes between command (device built-in clip) and clip (the SDK streams a WAV) based on the kit manifest bucket. Decision criteria, clip resolution, and how gain is handled.
sidebar:
  order: 3
  label: Command vs Clip
---

**The same `play(id)` call automatically splits into two playback modes depending on the
kit manifest bucket.** The calling code is one line either way and is unaware of the mode.

The split is determined by information in the
[EventMap (haptic file = kit manifest)](/en/docs/sdk-integration/js-sdk/event-map/).
See also [](/en/docs/concepts/fire-vs-clip/) for a shared conceptual explanation.

## Two modes

| manifest bucket | mode | what happens | deploy required |
|---|---|---|---|
| `events` | **command** | the SDK sends `PLAY`, and the **device** plays its built-in clip | yes (write the kit in Studio) |
| `stream_events` | **clip** | the SDK loads the WAV (`clipBase` + `clipLoader`) and **UDP-streams** it | no |

```ts
import { connect, EventMap } from "@hapbeat/sdk";

const manifest = await fetch("/my-kit/my-kit-manifest.json").then((r) => r.json());
const hb = await connect({
  eventMap: EventMap.fromManifest(manifest),
  clipBase: "/my-kit/stream-clips/", // where clip-mode WAVs live
});

hb.play("sample-kit.sine_100hz"); // command → the device plays its built-in clip
hb.play("rain.loop");  // clip    → the SDK streams a WAV
hb.stop("rain.loop");  // clip ends the stream currently playing
```

If you do not pass `eventMap`, the SDK has no bucket information, so **everything is sent as
command** (in which case `clip_gain` is treated as `1.0`).

## Which to choose

| | command | clip |
|---|---|---|
| recommended | mass-produced / production short one-shots | prototyping / long-form / frequently swapped stages |
| latency | small, stable | a bit larger, environment-dependent |
| pre-deploy | required (write the kit in Studio) | not required (just drop the WAV) |
| swapping the haptic | re-deploy the kit | just replace the WAV |

When in doubt, the basic rule is **clip while prototyping, command once it's settled**.
command is the lightest and most stable since it just calls the device's built-in clip, while
clip lets you stream a WAV on the spot so you can iterate without the hassle of deployment.

## clip resolution (clipBase + clipLoader)

In clip mode, the SDK concatenates the manifest's `clip` filename to `clipBase` and loads
the WAV with `clipLoader` before streaming. The default loader switches per environment.

| environment | `clipBase` | default `clipLoader` |
|---|---|---|
| Node | directory path | `fs.readFile` |
| Browser | URL prefix | `fetch` |
| React Native | URL prefix (http(s)) | `fetch` |

```ts
// Browser: resolve a kit served as static assets by URL
const hb = await connect({
  eventMap: EventMap.fromManifest(manifest),
  clipBase: "/my-kit/stream-clips/",
});

// Node: resolve by directory path
const hb = await connect({
  eventMap: EventMap.fromManifest(manifest),
  clipBase: "./kits/my-kit/stream-clips/",
});
```

If you want to load from a bundle or IndexedDB, override `clipLoader`.

```ts
const hb = await connect({
  eventMap: EventMap.fromManifest(manifest),
  clipLoader: async (ref) => loadFromBundle(ref), // return ArrayBuffer | Uint8Array
});
```

If you `play` a clip event without `clipBase` / `clipLoader` set, the SDK cannot read the
WAV, emits a warning, and plays nothing. command-mode events do not need this.

## gain multiplies the material strength

`play`'s `gain` is **a multiplier on the kit manifest's `clip_gain` (the material strength)**
(it does not replace it). The value sent is `clamp(clip_gain × gain, 0, 1)`: in command it is sent
as PLAY's `gain`, and in clip mode the SDK applies it to the source PCM before sending
(STREAM_BEGIN's `gain` is 1.0). Either way, the strength is applied only once.

```ts
hb.play("rain.loop");              // fires at the clip_gain (the kit's value) as authored
hb.play("rain.loop", { gain: 0.3 }); // fires at clip_gain × 0.3
```

`gain` is 0 or more (1 = as authored) and may exceed 1. Only the final product is capped to 0–1. You can change the strength and left/right balance during playback by
rewriting `gain` / `pan` on the `StreamPlayback` returned by `playStream(id)` (clip) or
`streamPcm()`.

## clip WAV constraints

- Prepare clip WAVs as mono or stereo PCM16 (uncompressed). The SDK aligns them to 16 kHz
  stereo (resampling by linear interpolation when the rate is not 16 kHz) and mixes them.
  Keeping the source at 16 kHz avoids any degradation.
- Multiple clips, `streamPcm`, and `openStream` can play at the same time. Those going to
  the same device are mixed into a single session, and `StreamPlayback.stop()` stops only that one.
- If you write the same id into both `events` and `stream_events` (Studio's BOTH), then on
  manifest load `stream_events` overrides last, so **the clip side wins**.

## Browser constraints

Both command-mode and clip-mode `target` can narrow to individual devices on both Node and
Browser. The only constraint on the browser (via helper WS) is `targetTimeUs`, which is
**ignored** through the helper, so playback is always immediate.

For details on the target syntax, see [](/en/docs/concepts/group-player-addressing/).
