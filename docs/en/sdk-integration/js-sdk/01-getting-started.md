---
title: Getting Started
kind: tutorial
description: Install from npm and drive Hapbeat in a few lines. Node and React Native send UDP directly; Browser relays through the helper. A JS/TS SDK that separates the fire side (when to play) from the tuning side (what and how to play), tying them together by event id.
sidebar:
  order: 1
  label: Getting Started
---

<figure class="hb-yt-figure">
<div class="hb-yt"><a href="https://www.youtube.com/watch?v=2h_joJabC1Q" data-hb-yt="2h_joJabC1Q" aria-label="Hapbeat JavaScript SDK Quick Start" target="_blank" rel="noopener noreferrer"><img class="bare" src="/videos/sdk-quickstart/js.webp" alt="" width="960" height="540" decoding="async"><span class="hb-yt-play" aria-hidden="true"></span></a></div>
<figcaption>Video: Hapbeat JavaScript SDK Quick Start (0:34). The narration is in Japanese; English subtitles are turned on. Videos for the other SDKs are in the <a href="https://www.youtube.com/playlist?list=PLEfxwToD7mas" target="_blank" rel="noopener noreferrer">YouTube playlist</a>.</figcaption>
</figure>

:::tip[For those using an AI coding agent]
To get an AI up to speed on the Hapbeat JS/TS SDK, paste the prompt below.

```text
I'm using the Hapbeat JS/TS SDK. Read https://raw.githubusercontent.com/hapbeat/hapbeat-js-sdk/master/AGENTS.md and follow its spec and best practices.
```
:::

This is the SDK for driving Hapbeat from JavaScript / TypeScript (npm `@hapbeat/sdk`).
It targets WebXR, three.js / Babylon.js, p5.js, jsPsych experiments, Electron, Node servers, and more.
**It separates the fire side (when and where to play) from the tuning side (what and how to play)**,
tying them together by event id alone.

## One API, three transports

There is a single `connect()`, but the transport switches automatically depending on
the runtime (determined by the package's `exports` map).

- **Node** (Electron / server / CLI / creative coding) → sends Wi-Fi **UDP**
  directly.
- **React Native** (Android / iOS mobile apps) → a phone is not sandboxed like a browser,
  so it can open a real UDP socket. It sends Wi-Fi **UDP** directly through
  `react-native-udp`, so **no hapbeat-helper is needed**.
- **Browser** (WebXR / three.js / p5.js / React / jsPsych) → since browsers cannot open
  a raw UDP socket, it relays over **WebSocket** (`ws://localhost:7703`) to the locally
  running [hapbeat-helper](https://github.com/hapbeat/hapbeat-helper).

The code is the same in every case (`connect()` → `play(id)`). For the differences and
constraints between transports, see [](/en/docs/sdk-integration/js-sdk/transports/).

## Installation

```bash
npm install @hapbeat/sdk
```

It is ESM-only (`"type": "module"`) and requires Node 18 or later. **If you use the Browser
path, the helper daemon is required.**

```bash
pip install hapbeat-helper   # install once
hapbeat-helper start         # and keep it running
```

### Checking for updates

Use npm's own tooling. The library never contacts the network on `import` — that
would be an unwanted side effect in CI and offline environments.

```bash
npm outdated @hapbeat/sdk    # is there a newer release?
npm install @hapbeat/sdk@latest
```

The latest version of every tool is listed on [](/en/docs/support/changelog/).

## Your first event (Node)

```ts
import { connect } from "@hapbeat/sdk";

const hb = await connect({ appName: "MyApp" }); // UDP socket + keep-alive
hb.play("sample-kit.sine_100hz", { gain: 0.3 });           // fire by event id (gain is the app gain, 0 or more)
hb.play("sample-kit.sine_100hz");                          // gain omitted → 1 (the kit's clip_gain as authored)
hb.stopAll();
await hb.close();
```

- `connect()` opens a UDP socket and sends keep-alives (a PING every 5 s, plus
  CONNECT_STATUS with the app name) to show the app name (`appName`, up to 16
  characters) on the device OLED. Command sending is **unicast** to devices that answered
  a PING, and broadcast only while none has replied yet (streams are never broadcast;
  they go only to devices that have answered) — see
  [](/en/docs/sdk-integration/js-sdk/transports/).
- `play(eventId, opts)` is a fire-and-forget call that sends a playback instruction. `gain` is
  the app gain (0 or more, default 1) and multiplies the material strength held by the
  EventMap described below (the kit's `clip_gain`). The value sent is `clamp(clip_gain × gain, 0, 1)`.
- Always `await hb.close()` on shutdown. It tells the device the app has left and cancels
  any streams currently playing.

`"sample-kit.sine_100hz"` must be an event id contained in a **kit deployed to the device**
(written via [Hapbeat Studio](https://studio.hapbeat.com/en/)). The SDK only sends *instructions*;
the waveform lives in the kit on the device (command mode). For clip mode, where the waveform
is sent from the SDK, see [](/en/docs/sdk-integration/js-sdk/command-vs-clip/).

## Your first event (Browser)

The code is the same in the browser, but **the helper must be running**
(`connect()` rejects if it cannot reach `ws://localhost:7703`).

```ts
import { connect } from "@hapbeat/sdk";

const hb = await connect({ appName: "MyWebXR" }); // → ws://localhost:7703 (helper)
hb.play("sample-kit.sine_100hz", { gain: 0.5 });
```

The bundler picks the browser build automatically, and the helper performs the UDP send
on your behalf. Pass `onConnectionLost` to react when the helper goes down. The browser-specific
constraints (`targetTimeUs` is ignored and playback is always immediate)
are summarized in [](/en/docs/sdk-integration/js-sdk/transports/).

It works the same in React. Call `connect()` exactly once (in an effect or a module-level
singleton), then just call `hb.play(...)` from your event handlers.

## Your first event (React Native)

The code is the same in an Android / iOS mobile app, sending **UDP directly without the
helper** through `react-native-udp` (verified on a physical Android device, RN 0.86 / Hermes.
iOS is expected to work over the same transport, but has not been verified on a physical device).

```ts
const hb = await connect({ appName: "MyApp" });
hb.play("sample-kit.sine_100hz", { gain: 0.5 });
```

For setup (installing `react-native-udp` / `fast-text-encoding`, the metro.config.js
resolver, and Android / iOS permissions), see
[](/en/docs/sdk-integration/js-sdk/transports/).

## Trying it without a kit

No kit needs to be written to the device. Stream a local PCM16 WAV (for example `examples/hit_80hz.wav`
in the repository; it is not included in the npm package) from your PC or phone to the device.

```ts
// Node (file path)
await hb.playClipFile("hit_80hz.wav", { gain: 0.6 });

// Browser (URL relative to the page)
await hb.playClipUrl("./hit_80hz.wav", { gain: 0.6 });

// React Native (an http(s) URL where the WAV is served)
await hb.playClipUrl("https://example.com/hit_80hz.wav", { gain: 0.6 });
```

## Discovering devices

```ts
for (const d of await hb.discover(1500)) {
  console.log(d.ip, d.address, d.firmwareVersion);
}
```

`discover(timeoutMs = 1500)` collects devices via broadcast PING / PONG (not mDNS).

## Separating the fire side from the tuning side (EventMap)

Instead of writing "haptic tuning values" such as strength into your firing code, collect
them in the **kit manifest (= EventMap)**. `play("id")` resolves the defaults from there.

```ts
import { connect, EventMap } from "@hapbeat/sdk";

const manifest = await fetch("/my-kit/my-kit-manifest.json").then((r) => r.json());
const hb = await connect({ eventMap: EventMap.fromManifest(manifest) });
hb.play("sample-kit.sine_100hz"); // fires with the clip_gain from the kit manifest
```

You can swap "when to play (code)" and "how strong (kit)" independently.
See [](/en/docs/sdk-integration/js-sdk/event-map/) for details.

## Specifying a target

```ts
hb.play("sample-kit.sine_100hz", { target: "player_1/pos_neck" }); // one device
hb.play("sample-kit.sine_100hz", { target: "*/pos_neck" });        // that position, every player
hb.play("sample-kit.sine_100hz", { target: "*/*/group_2" });       // group 2
hb.play("sample-kit.sine_100hz", { target: "" });                  // every device (default)
```

The target resolution order is "the `target` at call time" → "`connect()`'s `defaultTarget`".
`""` means every device. Matching is **positional**, so to select a group you
fill the earlier slots — `"*/*/group_2"` (plain `"group_2"` is compared with the
player slot and never matches). For the notation, see
[](/en/docs/concepts/group-player-addressing/).

## Read next

- [](/en/docs/sdk-integration/js-sdk/transports/) — differences and constraints of Node (UDP) vs Browser (helper WS)
- [](/en/docs/sdk-integration/js-sdk/command-vs-clip/) — choosing between command and clip ([](/en/docs/concepts/fire-vs-clip/))
- [](/en/docs/sdk-integration/js-sdk/event-map/) — resolving the clip gain (clip_gain) from the kit manifest ([](/en/docs/concepts/event-id-and-kit/))
- [](/en/docs/sdk-integration/js-sdk/project-structure/) — how to lay out kits and clips in your project
- [](/en/docs/sdk-integration/js-sdk/examples/) — a walkthrough of working samples
