---
title: Installation Requirements
kind: reference
sidebar:
  order: 300
  label: Installation
description: How to install the Hapbeat Unity SDK into a Unity project via UPM.
---

The Hapbeat Unity SDK can be installed **directly from a Git URL** via the Unity Package Manager (UPM). No `.unitypackage` download or manual copy is required.

## Requirements

- **Unity 6 (6000.0) or later** (verified: 6000.3.12f1, 6000.3.15f1, 6000.0.59f2). If you have no preference, we recommend 6000.3.12f1, the version used to build the Hapbeat demos.
- **Git** installed on your PC and available on PATH (required because Unity runs `git clone` internally)
- A network environment where you can connect to the devices on the same network (the same subnet)
- Set Active Input Handling to **"Both"** (the Unity 6 default) or "Input System Package". The samples' key controls (Space / R / F, etc.) and `HapbeatKeyDispatcher` read input through the Input System package (`com.unity.inputsystem` 1.0.0 or later). Without the package, the key controls do not respond

## Installation

### 1. Add via Git URL in Package Manager

1. In Unity Editor, open `Window` → `Package Manager`
2. Click **`+`** in the top-left → **`Install package from git URL...`**
3. Paste the following URL and click **Add**:

```
https://github.com/Hapbeat/hapbeat-unity-sdk.git
```

To pin a specific version, append a tag. See [Releases](https://github.com/Hapbeat/hapbeat-unity-sdk/releases) for the available tags:

```
https://github.com/Hapbeat/hapbeat-unity-sdk.git#v1.0.1
```

### 2. Updating

- Package Manager → Select Hapbeat SDK → Click **Update** if shown in the right panel
- For tag-pinned URLs: edit `#vX.Y.Z` in `Packages/manifest.json` and save — Unity auto-reimports

When a newer release exists, the Editor logs a single line to the Console at startup — **once per Editor session**, and never repeated on script recompiles (domain reloads).

- Check on demand: `Hapbeat` → `Diagnostics` → `Check for SDK Updates`
- Turn the automatic check off: `Hapbeat` → `Diagnostics` → `Check for SDK Updates on Startup`

Package Manager cannot detect updates for tag-pinned Git URLs, so this check is effectively the only way to notice a new release.

### 3. Create the SDK Folder (optional, convenient on first setup)

Run `Hapbeat → Create HapbeatSDK Folder` to generate:

```
Assets/HapbeatSDK/
  Kits/        ← Haptic waveforms and manifest.json (Studio integration target)
  Scenes/      ← Generated scenes
  EventMaps/   ← EventMap.asset
```

This is generated automatically when you run `Hapbeat → Initial Scene Setup`, so you do not need to call it explicitly.

## Samples

Select Hapbeat SDK in Package Manager → **Import** from the **Samples** tab in the right panel:

| Sample | Contents | Requirements |
|---|---|---|
| **QuickStart (no Kit)** | No Kit and no Studio deployment needed. Scene A needs no code (a Collision Trigger on a falling cube); Scene B fires with a single `Fire()` line from your own script. URP | A Hapbeat on the same Wi-Fi (Helper and Studio not needed) |
| **BasicExample** | Minimal combination of Trigger × 3 + Helper + Dispatcher + StatusOverlay. Test with Space/R/F/S/C keys | A Hapbeat on the same Wi-Fi (Helper and Studio are not needed for playback; only Kit playback with the F key requires deploying the Kit with Studio first) |
| **Showcase** | Full SDK feature showcase with 5 zones (Bowling / Door / Fishing / Stream Console / Target Range). Works with keyboard and mouse — no XR required | Same |
| **XR Helpers** | XR Interaction Toolkit integration components (HapbeatXRGrabFilter / HapbeatXRSocketFilter / HapbeatXRHandSideRouter, which routes UnityEvents by left / right hand) | Only for projects with XRI installed |
| **XRI Hand Demo (haptics add-on)** | EventMap + Kit that add haptics to the XRI Hands Interaction Demo. The scene is not bundled — the wiring is applied by an Editor command → [](/en/docs/sdk-integration/unity-sdk/xri-handdemo-quickstart/) | XRI + XR Helpers + a hand-tracking HMD |
| **VR Config Example** | A minimal scene for checking things on a VR headset. Override settings and test firing only. No XRI dependency → [](/en/docs/sdk-integration/unity-sdk/targeting/) | A VR headset such as Quest |

Samples are unpacked to `Assets/Samples/Hapbeat SDK/<version>/<sample>/`. Open the scene immediately after import and hit Play to verify — no additional build steps required. The BasicExample / Showcase scenes are directly under the sample (`BasicExample.unity` / `Showcase.unity`); the VR Config Example is at `Scenes/VRConfigExample.unity`.

## Verifying the Setup

1. Power on the Hapbeat device and connect it to the same Wi-Fi as the PC running Unity (you can check whether it is online in Hapbeat Studio; playing from Unity itself does not require Studio / Helper to be running)
2. In Unity, open `Assets/Samples/Hapbeat SDK/<version>/BasicExample/BasicExample.unity`
3. Enter Play mode
4. Press **Space** for a one-shot stream — if the device vibrates, you're set (**R** = Stream loop, **S** = Stop all, **C** = Ping). The **F** key (Command (Fire)) plays a Kit clip stored on the device. To try it, first write the sample's `Kit/basic-exam-kit` to the device from Hapbeat Studio (writing requires Helper to be running)

If the UI shows `Pong: RTT=...ms`, the SDK ↔ device connection is established.

## Build Notes

- **iOS**: UDP sockets are available, but note the following.
  - Use **SDK 1.0.1 or later**. v0.5.0–v1.0.0 crash the app on iOS when a device is found while a StreamClip is playing (Kit playback (`Play`) does not crash).
  - iOS asks for local network permission. Add the text shown in the permission dialog (`NSLocalNetworkUsageDescription` in Info.plist) to your own project in a post-build step. You can use `AddLocalNetworkUsage` in `Assets/Editor/HbCheckBuild.cs` of the iOS verification project as is.
  - iOS verification project: [hapbeat-unity-ios-sample](https://github.com/hapbeat/hapbeat-unity-ios-sample) (try StreamClip and Kit playback with buttons). Verified environment: iPhone 17 Pro Max (iOS 26.6.2), Xcode 26.6, Unity 6000.0.59f2, the same code as SDK 1.0.1, device firmware a development build of v1.0.0 (1.0.0d49), signed with a free Apple ID. In this environment, device discovery, StreamClip and Kit playback were confirmed to vibrate without crashing.
  - Not verified: TestFlight / App Store signing (whether the multicast entitlement is required), playback from an iPhone with the released firmware (1.0.0 and 0.5.0), other iPhones and iOS versions, and heat and battery drain over long use.
- **Android**: Works out of the box (UDP socket available)
- **Quest (Android)**: `INTERNET` permission is automatically added to the manifest
- **WebGL**: UDP sockets are not available. Hapbeat communication does not work in WebGL builds

## Troubleshooting

| Symptom | Solution |
|---|---|
| Pasting the URL in Package Manager does nothing | Verify Git is on PATH (`git --version` must work from the command line) |
| A sample scene cannot be found | Check that the sample has been imported from Package Manager → Hapbeat SDK → the **Samples** tab. Re-importing an older Sample applies the latest scenes and Editor scripts |
| No haptic feedback during Play | Check that the device is powered on and on the same Wi-Fi as the PC (you can check whether it is online in Studio); verify that the EventMap target, or the Override Addressing setting, matches the device-side address ([](/en/docs/sdk-integration/unity-sdk/targeting/)) |
| Space / R / F keys have no effect | Check `Edit → Project Settings → Player → Active Input Handling` — if set to `Input Manager (Old)` only, change it to `Both` or `Input System Package` (Unity 6 default is `Both`) |
| Compile errors like `'InputSystem' does not exist` | A stale import may remain. Delete the relevant Sample under `Assets/Samples/Hapbeat SDK/` and re-import |

## Next Steps

- [](/en/docs/sdk-integration/unity-sdk/getting-started/) — Get vibration working with BasicExample as fast as possible
- [](/en/docs/sdk-integration/unity-sdk/integration/) — How to add Hapbeat to your own scene
- [](/en/docs/sdk-integration/unity-sdk/triggers/) — Collision / Sequence / UnityEvent / TickEmitter / StateBehaviour
- [](/en/docs/sdk-integration/unity-sdk/event-map/) — Manage Event ID and waveform mappings with a GUI
- [](/en/docs/sdk-integration/unity-sdk/streaming/) — Tuning the StreamClip buffer
- [](/en/docs/sdk-integration/unity-sdk/ai-assisted-workflow/) — Practical workflow for retrofitting haptics to existing scenes using Claude Code or similar
- [](/en/docs/sdk-integration/unity-sdk/editor-menus/) — Quick reference for all Hapbeat menu items
- [](/en/docs/sdk-integration/unity-sdk/targeting/) — How to decide which devices fire (splitting by player / position / group per setup)
