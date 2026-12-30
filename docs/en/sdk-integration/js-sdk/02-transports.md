---
title: Transports — Node UDP / React Native UDP / Browser helper
kind: explanation
description: One API, three transports. Node and React Native send Wi-Fi UDP directly; the browser relays through hapbeat-helper over WebSocket. How the package's exports map switches automatically based on the runtime, and how the paths differ in capability.
sidebar:
  order: 2
  label: Transports
---

The JS/TS SDK has **one API and three transports (send paths)**.
Even though you call `connect()` the same way, the internal send method differs between
Node, React Native, and the browser.

- **Node** (Electron / server / CLI / creative coding) → sends a Wi-Fi
  **UDP** directly to the device.
- **React Native** (Android / iOS phone apps) → sends Wi-Fi **UDP** directly
  from the phone via the optional `react-native-udp`. Because a phone is not sandboxed
  like a browser, it can open a real UDP socket, so **no hapbeat-helper is needed**.
- **Browser** (WebXR / three.js / p5.js / jsPsych, etc.) → relays over
  **WebSocket** (`ws://localhost:7703`) to the locally running **hapbeat-helper**.
  Since browsers cannot open a raw UDP socket, the helper sends on its behalf.

You **don't need to choose** which one to use. The package's `exports` map looks at the
runtime / bundler and automatically picks the correct build.

## Why three builds are needed

Hapbeat devices receive **UDP** on the LAN and self-filter on the in-packet target
(details in [](/en/docs/concepts/group-player-addressing/)). Node can send UDP directly with
`node:dgram` and React Native with `react-native-udp`, but **the browser sandbox does not
permit raw UDP**.
So the browser side hands instructions to the local helper daemon over WebSocket, and the
helper performs the UDP send in its place.

To absorb this difference, the SDK has three entry points with different internals.

| Build | Entry | Dependency | Send path |
|---|---|---|---|
| Node | `dist/node.js` | `node:dgram` | direct UDP (unicast by default) |
| React Native | `dist/react-native.js` | `react-native-udp` | direct UDP (unicast by default) |
| Browser | `dist/browser.js` | `WebSocket` | via hapbeat-helper |

The transport implementations are split per entry so that `node:dgram` does not leak into
the browser bundle.

## Automatic selection via the exports map

The `package.json` of `@hapbeat/sdk` selects builds via `exports` conditions.

```jsonc
"exports": {
  ".": {
    "node":         { "default": "./dist/node.js" },          // Node runtime
    "react-native": { "default": "./dist/react-native.js" },  // React Native runtime
    "browser":      { "default": "./dist/browser.js" },       // a bundler's browser condition
    "default":      { "default": "./dist/browser.js" }        // everything else (WebXR, etc.)
  }
}
```

- **Run in Node** → matches the `node` condition → UDP build.
- **Bundle with React Native (Metro)** → matches the `react-native` condition → RN UDP build.
- **Bundle with Vite / webpack / esbuild** → matches the `browser` condition → helper build.
- Any other runtime falls back to `default` (= browser build).

Your code stays the same either way.

```ts
import { connect } from "@hapbeat/sdk"; // exports decides which build
const hb = await connect({ appName: "MyApp" });
```

## Node — direct UDP

The Node build opens a UDP4 socket with `node:dgram` and sends packets such as
`PLAY` / `STOP` / `CONNECT_STATUS` directly.

```ts
const hb = await connect({
  appName: "MyApp",          // OLED display name (up to 16 characters)
  port: 7700,                // default 7700 (command destination port)
  broadcastAddr: "255.255.255.255", // default (used when falling back)
  keepalive: true,           // default true
  unicast: true,             // default true (see below)
  // deviceTtlMs: 15000,     // how long a PONG keeps a device as a unicast destination
  // bindPort: 7700,         // opt-in: bind the well-known receive port (default: ephemeral)
});
```

- **Sends go to port `7700`** (the device command port). The **receive socket binds
  an ephemeral (OS-assigned) port by default** (DEC-036): only the daemon
  (hapbeat-helper) binds the well-known 7700, so the SDK never steals it from the
  helper. PONGs come back to the ephemeral source port, so discovery still works.
- Pass `bindPort: 7700` to opt in to binding the well-known receive port (a
  daemon-style listener that wants unsolicited broadcasts); it falls back to an
  ephemeral port if 7700 is busy.
- `keepalive` (default true) sends a **PING** every 5 seconds. Devices reply
  PONG only to a PING, so this is what keeps the unicast destination table
  alive. When `appName` is set it also sends `CONNECT_STATUS`, showing the app
  name on the device OLED (`hb.close()` sends an "app has left" notification to
  clear it).

### Sending is unicast by default

`PLAY` / `STOP` / `STOP_ALL` are **unicast to every device that
answered a PING**, and broadcast only while none has replied yet (never both).
Streams (clip / `streamPcm` / `openStream`) are never broadcast; they are sent by
unicast to each device found via PONG. While no device matches yet, that source is
`Deferred` (`deferredReason`).

Whenever a single power-saving client is associated with the AP, the AP buffers
group-addressed frames until its next DTIM beacon (100–300 ms). That is what a
late one-shot haptic and a periodically stuttering stream come from. Nothing on
the device can avoid it — the cause is an unrelated client — so the sender
unicasts instead.

- To fire many devices in **lockstep**, pass `unicast: false` to pin how commands are
  sent to broadcast (one send reaches them all, while unicast goes out device by device;
  it has no effect on streams).
- Devices whose address does not match `target` are dropped from the
  destination set. If *every* known device mismatches, commands fall back to
  broadcast — the device applies the same filter on receipt so nothing misfires,
  whereas skipping would swallow a STOP whenever the cached address is stale.
- The keep-alive PING above is what keeps the destination table current.

### Multi-NIC (multi-homed) caveat

If your PC has multiple network interfaces (wired + Wi-Fi, VPN, Docker / WSL2 / Hyper-V
virtual NICs, etc.), a broadcast addressed to `255.255.255.255` goes out through only one
NIC, the one with the lowest metric. Node also sends the discovery PING and `CONNECT_STATUS`
to the broadcast address of each local subnet (e.g. `192.168.1.255`), and pins later
broadcasts to the subnet that returned a PONG. So devices are normally found automatically
even with virtual NICs present. If you set `broadcastAddr` explicitly, this automatic handling
is disabled and only the address you specified is used. React Native cannot enumerate NICs, so
it sends to `255.255.255.255` only, as before. If devices are still not found, check that a NIC
is on the same LAN as the Hapbeat and that AP / client isolation is not enabled.

## React Native — direct UDP (helper-free)

The React Native build sends **UDP directly** from the phone (unicast by default,
same as Node) using the optional
peer dependency `react-native-udp`. A phone is not sandboxed like a browser, so it can open a
real UDP socket. That means **no hapbeat-helper is needed**, and the wire format is identical
to Node. The `react-native` condition in `exports` resolves `dist/react-native.js`.

```ts
const hb = await connect({ appName: "MyApp" });
hb.play("sample-kit.sine_100hz", { gain: 0.5 });
```

### Setup in the app

1. Install the dependencies.

   ```bash
   npm install react-native-udp fast-text-encoding
   ```

   - `react-native-udp` — the UDP native module (autolinked).
   - `fast-text-encoding` — a **required polyfill**. RN Hermes (including 0.86) ships
     `TextEncoder` but **not** `TextDecoder`, which the wire protocol needs to decode.

2. Add a `metro.config.js` resolver so `@hapbeat/sdk` resolves to its React Native build.

   ```js
   // metro.config.js
   config.resolver.unstable_enablePackageExports = true;
   config.resolver.unstable_conditionNames = ["react-native", "require", "default"];
   ```

3. Make **`import 'fast-text-encoding';` the first import** (before `@hapbeat/sdk`, at the top
   of `index.js` or `App.tsx`). Otherwise you get
   `ReferenceError: Property 'TextDecoder' doesn't exist`.

   ```ts
   import "fast-text-encoding"; // ← first, before @hapbeat/sdk
   import { connect } from "@hapbeat/sdk";
   ```

### Platform permission notes

- **Android**: the `INTERNET` permission is granted by default, and broadcast send works out
  of the box. Receiving discovery PONGs may need a multicast lock on some networks. On a
  network with AP / client isolation enabled, broadcasts do not reach the device.
- **iOS 14+**: requires the Local Network permission
  (add `NSLocalNetworkUsageDescription` to `Info.plist`).

For a complete, runnable example, see [](/en/docs/sdk-integration/js-sdk/examples/).

## Browser — via hapbeat-helper

Because the browser build cannot send UDP, it hands instructions (`play_event` /
`stream_begin`, etc.) over WebSocket to the local **hapbeat-helper**, and the helper performs
the UDP send on its behalf (the helper decides whether a command goes by unicast or broadcast;
streams go to the device's IP).

### Installing and running the helper

```bash
pip install hapbeat-helper
hapbeat-helper start      # listens on ws://localhost:7703
```

### Connecting

```ts
const hb = await connect({
  appName: "MyWebXR",
  helperUrl: "ws://localhost:7703", // default
  connectTimeoutMs: 4000,           // default. Time until reject when the helper is unresponsive
  onConnectionLost: () => {
    // called when the helper goes down / restarts after the connection was established
    console.warn("Lost connection to hapbeat-helper");
  },
});
```

- If the helper is unreachable or does not respond within `connectTimeoutMs`, `connect()`
  **rejects**. Guide the user to `pip install hapbeat-helper` and start it.
- `onConnectionLost` is only called when an already-established connection is later lost
  (the helper quits or restarts). An initial connection failure is handled by the reject
  side of `connect()`.

> **Note**: the browser path connects to a hapbeat-helper running on the same PC
> (`ws://localhost:7703`). It cannot be used from browsers on devices that cannot run the helper
> (Safari on iPhone / iPad, the Quest browser, etc.). When connecting from a page served over
> HTTPS, Firefox refuses `ws://` connections by default (set `network.websocket.allowInsecureFromHTTPS`
> to `true` in `about:config`; Chrome and Edge do not need this).

## Capability differences between transports

`play` / `stop` / `stopAll` (command mode) behave **the same on all transports**.
Node and React Native both send UDP directly and match in capability; the browser
(via the helper) is constrained only in `targetTimeUs`.

| Feature | Node (direct UDP) | React Native (direct UDP) | Browser (helper WS) |
|---|---|---|---|
| command playback `play(id)` | ✅ | ✅ | ✅ |
| `target` specification (command) | ✅ device self-filters | ✅ device self-filters | ✅ |
| `targetTimeUs` (synced playback) | ✅ carried in the packet | ✅ carried in the packet | ⚠️ **ignored** (immediate playback only) |
| clip / live streaming | ✅ | ✅ | ✅ |
| per-device targeting of clip / stream | ✅ scoped by in-packet address | ✅ scoped by in-packet address | ✅ scoped by putting the device IP in each endpoint's session |
| send path | ✅ commands unicast by default (broadcast only until a device is found) / streams only by unicast per device | ✅ commands unicast by default (broadcast only until a device is found) / streams only by unicast per device | decided by the helper |
| keep-alive | ✅ PING every 5 s (+ `CONNECT_STATUS`) | ✅ PING every 5 s (+ `CONNECT_STATUS`) | — |
| device discovery `discover()` | ✅ broadcast PING/PONG | ✅ broadcast PING/PONG | ✅ via the helper's `rescan` |

Why the browser-side constraints exist:

- **`targetTimeUs` ignored**: the helper WS level-1 protocol does not expose a scheduled
  playback time and only relays immediate playback.

These relate to [](/en/docs/sdk-integration/js-sdk/command-vs-clip/) /
[](/en/docs/sdk-integration/js-sdk/streaming-clips/) /
[](/en/docs/sdk-integration/js-sdk/streaming-live/) as well.

## Bundlers and Electron

- **Vite / webpack / esbuild** automatically resolve the `browser` condition in `exports`,
  so no special configuration is needed (the browser build is selected at bundle time).
- **Electron** can use either depending on your setup. Even in the renderer process, you can
  use the **node build (direct UDP)** if Node integration is enabled. Because you can send
  directly to devices without standing up the helper separately, the node build is the more
  convenient choice for desktop apps.

## Summary

- One API, three transports. The selection is made automatically by the `exports` map.
- Node = direct UDP (sends to 7700; unicast to known devices by default and broadcast only
  until one is found; receive bind is ephemeral by default, `bindPort` to opt in; keep-alive;
  mind multi-NIC).
- React Native = direct UDP (requires `react-native-udp` + the `fast-text-encoding` polyfill,
  a `metro.config.js` resolver, polyfill as the first import; no helper needed).
- Browser = via hapbeat-helper (requires `pip install hapbeat-helper`; constraints on
  `targetTimeUs`).
- Command-mode behavior matches across all paths, so starting with command lets you avoid
  worrying about the difference at first.

## Read next

- [](/en/docs/sdk-integration/js-sdk/getting-started/) — installation and your first event
- [](/en/docs/sdk-integration/js-sdk/command-vs-clip/) — choosing between command and clip
- [](/en/docs/sdk-integration/js-sdk/streaming-live/) — continuous streaming (`openStream`)
