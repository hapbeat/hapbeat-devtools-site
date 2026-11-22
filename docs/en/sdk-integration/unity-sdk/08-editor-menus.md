---
title: Editor Menu Reference
kind: reference
sidebar:
  order: 300
description: Reference for Hapbeat menu items in the Unity Editor — covering Window tools, scene operations, sample generation, and diagnostics.
---

The Hapbeat SDK consolidates all operations under the top-level Unity Editor menu **`Hapbeat`**. It uses a flat structure separated by dividers based on purpose, with SDK developer items isolated in a `Developer/` submenu at the bottom (hidden in end-user installs).

```
Hapbeat/
  Open Event Map                           ← Window (main screen for Event ID + Wiring management)
  Open Batch Setup                         ← Window (bulk Trigger setup for multiple GameObjects)
  Open Settings                            ← Window (connection settings / Override Addressing / latency compensation)
  Open Runtime Status                      ← Window (resolved override / appName at runtime)
  ─────────────────────────────
  Samples/Augment XRI Hand Demo            ← Apply haptic wiring to the XRI sample scene
  Samples/Augment XRI Hand Demo (+ diagnostic Event Logger)
  ─────────────────────────────
  Create Event Router                      ← Place [Hapbeat Event Router] in the scene
  Create Event Map                         ← Create a standalone EventMap .asset
  ─────────────────────────────
  Initial Scene Setup                      ← Create Router + EventMap in one command (for new scenes)
  Create HapbeatSDK Folder                 ← Generate the standard Assets/HapbeatSDK/ layout
  ─────────────────────────────
  Export Event Map (Selected)              ← Export the selected EventMap as a Markdown summary
  Export Event Map (All in Project)        ← Bulk-export all EventMaps in the project to Markdown
  Normalize Audio Folder (16kHz · 2ch ...) ← Normalize WAVs in a folder to 16kHz / stereo / PCM16
  ─────────────────────────────
  Attach Event Logger to Selected          ← Add logging wiring to UnityEvents on selected GameObjects
  Remove Event Logger Wiring from Selected ← Remove the above wiring
  Logs/Start Recording                     ← Start recording Hapbeat logs to file
  Logs/Stop Recording                      ← Stop recording and save
  Logs/Reveal Current File                 ← Show the current log file in Explorer/Finder
  Logs/Open Logs Folder                    ← Open the log storage folder
  Logs/Dump Last Recording to Console      ← Print the most recent log to the Console
  Close Edit-mode Transport                ← Force-close the Edit-mode UDP connection
  Disable Verbose Log on All Hapbeat Components ← Bulk-disable _verboseLog / _debugLog
  Diagnostics/Check Sample Versions        ← Check imported samples against the SDK version
  Diagnostics/Check for SDK Updates        ← Check for a newer SDK release right now
  Diagnostics/Check for SDK Updates on Startup ← Toggle the automatic check at Editor startup
  ─────────────────────────────
  Developer/Sync HapbeatSDK → Samples~ (Showcase)
  Developer/Sync HapbeatSDK → Samples~ (BasicExample)
```

Section breakdown:

1. **Window** (top): Opens editor windows. Placed first because they are used frequently.
2. **Samples**: Commands that apply wiring to imported samples.
3. **Create**: Day-to-day authoring operations. Create Event Router or Event Map individually.
4. **Initial / One-time**: For initial setup or special cases. Initial Scene Setup is an all-in-one command (Router + EventMap + folder).
5. **Authoring tools**: EventMap export / audio format conversion (asset processing).
6. **Diagnostics**: Wiring tests, log recording, emergency transport close, bulk verbose log disable, sample version / SDK update checks. For debugging purposes.
7. **Developer** (gate hidden in UPM consumer installs): SDK developer only. Hidden in UPM Git URL / registry installs by `HapbeatDevModeMenuGate`.

Hapbeat entries also appear in the following menu locations:

- **GameObject → Hapbeat → Event Router** (including Hierarchy right-click) — same as Create Event Router
- **Assets → Create → Hapbeat → Config / Event Map** — ScriptableObject creation
- **Add Component → Hapbeat/...** — Add individual Trigger / Helper components

---

## Window

### Settings

A window for editing connection settings.

| Setting | Purpose |
|---|---|
| UDP Port | UDP port (default 7700) |
| App Name | Client app name displayed on the Hapbeat device's display. **Max 16 characters** (display grid width). The default `app_name` element (8×1) shows only the first 8 characters. If left blank, `Application.productName` is used automatically (truncated if over 16 characters). `<p>` / `<g>` are replaced with the override values just before sending |
| **Override Addressing (this build)** | The player / group pinned for the whole build. When blank (disabled), the EventMap's own target is used as-is → [](/en/docs/sdk-integration/unity-sdk/targeting/) |
| Auto Reconnect | Automatically reopens a connection dropped by a socket error (interval doubles from 2 s up to 30 s). Leave ON for unattended operation |
| Ping Interval (s) | Keepalive send interval (seconds) |
| Stream Buffer (s) | How far ahead CLIP (StreamClip) data is sent (seconds). Shorter makes Stop respond faster; longer is more stable. Range 10–200 ms, default 50 ms |
| Command Unicast | Send Play / Stop / StopAll to known devices by unicast (ON by default) → [](/en/docs/concepts/communication-model/) |
| Enable Logging | Print Play / Stop / connection / errors to the Console |
| Verbose Log | Also print PONG / keepalive / protocol details (for debugging) |
| Sound / Haptics Offset → Offset (ms) | Compensation (ms) for the time difference between sound and haptics on this device (+ = delay the haptics, − = delay the app's sound). Adjustable only in Play mode and saved per device (HapbeatAvSync.OffsetMs). Each entry's Delay Offset is added on top |
| No Network | Opens no UDP socket and sends nothing. Calls, Triggers, logs and Fired events work as usual (streams stay Deferred). For recording or checking a scene without sounding the real device. The launch argument -HapbeatNoNetwork also enables it for a single run |

Use this for ping testing with a physical device or editing settings outside a scene. The content is the same as the Inspector for a `HapbeatConfig` ScriptableObject created via `Assets/Create/Hapbeat/Config`.

### Runtime Status

A window for checking the **resolved values** during Play mode. It shows not the settings themselves, but "what is actually being sent right now."

- **Override Addressing (this device)** — the current player / group set by the runtime API or the settings panel
  - **Edit (works outside Play Mode too)** — enter Player / Group and press **Save to this device** to store them (also possible outside Play Mode)
- **App Name** — the `appName` template, and the actual string sent after `<p>` / `<g>` substitution
- **Connection** (Play Mode only) — Connected / Transport / Port / Alive devices, and the list of discovered devices

It lets you confirm whether the override is in effect, and whether the string that should appear on the OLED is what you expect, without looking at a device.

### Event Map

**The main screen for Hapbeat integration work.** Manage all Event IDs in the scene, trigger wiring (which Trigger is attached to which GameObject), and ParameterBinding settings — all from one place.

Key features:

- Left pane: All entries in the EventMap.asset (displayed as cards showing mode / target / gain, etc.)
- Right pane: Detailed editing for the selected entry (Event ID / streamClip / target / gain / Notes / Bindings)
- Wiring section: Reverse-scan to find which Triggers fire the selected entry
- Test Play / Snapshot/Restore during Play mode (save and restore values when tuning against a physical device)

Details: [Event Map Window](/en/docs/sdk-integration/unity-sdk/event-map/)

### Batch Setup

A helper window for bulk-adding Trigger components to multiple GameObjects (e.g. 6 pins with the same tag). Drag and drop references to apply wiring to multiple targets at once.

Use cases:

- Adding the same `HapbeatCollisionTrigger` to 6 bowling pins
- Wiring `HapbeatUnityEventTrigger` to many XR interactables

---

## Samples

### Samples/Augment XRI Hand Demo

Applies Hapbeat's haptic components and UnityEvent wiring to `HandsDemoScene`, the XR Interaction Toolkit sample scene. It works on the open scene, and a single Undo reverts everything. It is idempotent, so re-running never duplicates anything.

The `(+ diagnostic Event Logger)` variant additionally logs every XRI event on the poke button to the Console. For use while reviewing where to wire things.

For the whole procedure, see [](/en/docs/sdk-integration/unity-sdk/xri-handdemo-quickstart/).

---

## Scene Operations

### Initial Scene Setup

The recommended starting point for a new scene. Sets up the following in one command:

- `Assets/HapbeatSDK/` folder layout (Kits / Scenes / EventMaps)
- `[Hapbeat Event Router]` GameObject (contains the `HapbeatManager` singleton)
- `Assets/HapbeatSDK/EventMaps/<scene-name>-EventMap.asset`
- Opens the Event Map window with the new asset selected

Re-running is idempotent — if a Router or EventMap already exists, it is reused without duplication or overwriting.

### Create Event Router

Places only the `[Hapbeat Event Router]` GameObject in the scene. It contains the `HapbeatManager` singleton. Use this when you already have an EventMap and only need to add a Router to the scene.

> You can also use Hierarchy right-click → `Hapbeat → Event Router` for the same result.

### Create Event Map

Creates only `Assets/HapbeatSDK/EventMaps/...asset` without adding a Router to the scene. For advanced cases where you need multiple EventMaps (e.g. one per scene).

> `Assets → Create → Hapbeat → Event Map` creates the same asset but prompts for a save location (the standard HapbeatSDK path is not enforced).

---

## Setup / Asset Preparation

### Create HapbeatSDK Folder

Generates the standard layout under `Assets/HapbeatSDK/`:

```
Assets/HapbeatSDK/
├── Kits/        ← Haptic waveforms (deployed from Studio or placed manually)
├── Scenes/      ← Generated sample scenes
└── EventMaps/   ← EventMap.asset
```

`Initial Scene Setup` calls this internally, so you rarely need to run it explicitly. Useful when you want to set up the folder structure manually before doing anything else.

### Normalize Audio Folder (16kHz · 2ch · PCM16)

Normalizes all WAVs in the specified folder to the Hapbeat standard format (16kHz / stereo / PCM16). Use this to bulk-convert audio assets intended for StreamClip mode, such as Tutorial audio files.

---

## Export

### Export Event Map (Selected) / (All in Project)

Exports the contents of a `HapbeatEventMap.asset` as a Markdown summary. Intended for AI-assisted wiring discussions or pasting into design documents.

- `Selected` — Only the EventMap currently selected in the Project view
- `All in Project` — Bulk-exports all EventMaps found via `t:HapbeatEventMap`

Details: [AI-Assisted Workflow](/en/docs/sdk-integration/unity-sdk/ai-assisted-workflow/)

---

## Diagnostics / Debug

Diagnostic utilities available to users. The recommended flow for bug reports is to attach Logs to the issue.

### Attach Event Logger to Selected / Remove Event Logger Wiring from Selected

Adds or removes logging wiring that outputs UnityEvent invocations (e.g. `XRGrabInteractable.selectEntered`) on the selected GameObject to the Console.

Useful for visualizing what is happening before setting up Triggers, or for confirming fire timing. When building wiring with AI assistance, observing "which events fire when" first helps keep the design grounded. Details: [AI-Assisted Workflow](/en/docs/sdk-integration/unity-sdk/ai-assisted-workflow/).

### Logs/

A set of features for recording Hapbeat-related logs (Console output + runtime events) to a file.

| Menu | Purpose |
|---|---|
| Start Recording | Start writing filtered logs to a file |
| Stop Recording | Stop recording and reveal the file in Explorer/Finder |
| Reveal Current File | Show the current log file in Explorer/Finder (only active while recording) |
| Open Logs Folder | Open the folder where past logs are stored |
| Dump Last Recording to Console | Print the most recent log to the Console (for review after stopping) |

**Recommended bug reporting flow:**

1. Run `Logs/Start Recording`
2. Reproduce the issue (Play → trigger problem → Stop)
3. Run `Logs/Stop Recording` to save → attach the file to the issue or DM

### Close Edit-mode Transport

Force-closes any UDP / mDNS transport open in Edit mode. For rare cases such as "I want to test the connection before entering Play mode" or "the port is held open and I can't start Play."

Under normal circumstances you will not need this.

---

## Developer (Local / Embedded install only)

For SDK developers. Hidden in end-user UPM Git URL / registry / tarball installs by `HapbeatDevModeMenuGate` — the menu does not appear at all.

### Sync HapbeatSDK → Samples~ (Showcase) / (BasicExample)

Writes back Scenes / EventMaps / Animations edited under `Assets/HapbeatSDK/SDK_Samples/<sample>/` to the package's `Samples~/<sample>/`. A maintainer-only command for SDK developers.

---

## ScriptableObject Creation (`Assets/Create/Hapbeat/`)

Right-click in the Project view → `Create → Hapbeat`:

| Item | Purpose |
|---|---|
| Config | `HapbeatConfig.asset` (stores connection settings) |
| Event Map | `HapbeatEventMap.asset` (stores the Event ID list) |

Generated at the location you right-clicked. **One per project is sufficient** — recommended location is `Assets/HapbeatSDK/EventMaps/`.

---

## Components (`Add Component → Hapbeat/`)

In a GameObject's Inspector → Add Component → search for `Hapbeat`:

| Component | Purpose |
|---|---|
| Hapbeat Collision Trigger | Fires on physics collision / Trigger Enter / Exit |
| Hapbeat Sequence Trigger | Handles grab / hold / release in one component |
| Hapbeat Tick Trigger | Snap-fires based on the rate of change in a continuous value (e.g. Slider) (class name `HapbeatTickEmitter`) |
| Hapbeat UnityEvent Trigger | Fires from any UnityEvent via the `Fire()` method |
| Hapbeat Parameter Binding | Maps Transform / Rigidbody values to gain / pan in real time |
| Hapbeat Action Helper | Wrapper to call Stop / StopAll / Ping from a UnityEvent |
| Hapbeat Event Logger (Diagnostic) | Logs UnityEvent invocations to the Console (for debugging) |
| Hapbeat Key Dispatcher | Maps key presses to UnityEvents (for samples / prototypes) |
| Hapbeat Status Overlay | Displays connection state and logs on a Canvas |
| Hapbeat Address Override Panel | A panel for switching player / group at runtime (Override Addressing (this device)) |

> For firing from Animator states, use **`HapbeatStateBehaviour`**. Because it is a StateMachineBehaviour, it is added via the **Animator window: select a state → Inspector → Add Behaviour**, not through Add Component. Details: [Trigger Components](/en/docs/sdk-integration/unity-sdk/triggers/#hapbeatstatebehaviour).

Details: [Trigger Components](/en/docs/sdk-integration/unity-sdk/triggers/) / [Parameter Binding](/en/docs/sdk-integration/unity-sdk/parameter-binding/)
