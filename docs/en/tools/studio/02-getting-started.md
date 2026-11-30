---
title: Create Your First Kit
kind: tutorial
description: From opening Hapbeat Studio for the first time to transferring your first Kit to a device.
sidebar:
  order: 2
---

Hapbeat Studio is a haptic content design tool that runs entirely client-side in your browser. It handles everything from waveform (Kit) and UI (OLED / LED) design to device management, all within a single SPA.

**Launch**: [Open Hapbeat Studio](https://studio.hapbeat.com/en/)

## Prerequisites

- Recommended browser: Chrome / Edge (required for Web Audio API + WebSocket + IndexedDB + File System Access API)
- To transfer Kits to a device, `hapbeat-helper` must be installed and running ([](/en/docs/tools/studio/initial-setup/))
- A Hapbeat device with firmware flashed must be connected to Wi-Fi

## 1. Choose a Work Folder

The first time you open the Kit tab, a "**First, choose a work folder**" guide appears in the center of the screen. The work folder is a folder on your computer that holds the vibration clips (WAV) and Kit data.

![The first screen. The guide in the center and ① the Choose work folder button](@assets/studio/getting-started-work-folder.png)

1. Make a new empty folder (for example `Hapbeat` in Documents).
2. Press ① **Choose work folder** and select that folder.
3. Allow access if the browser asks.

When you choose an empty folder, a `clips/` folder is created inside it and the 107 built-in template clips are copied into `clips/template/`. The clips are split into category folders (`sine-tones`, `impact`, `hand-ui`, `shot-charge`, `loop`, `creature`, `showcase-kit`). In the Clips panel of the Kit tab, `template/` is open and the category folders are closed. Open the category you want, then press ▶ to preview a clip.

![The Kit tab after choosing a work folder. The template folder and the category folders are listed in the Clips panel](@assets/studio/getting-started-sample-clips.png)

If you choose a folder whose `clips/` folder already contains WAV files, such as a work folder you used with Studio before, Studio loads its contents as they are. WAV files placed directly in the folder (outside `clips/`) are not loaded, so move them into `clips/`. You can also add WAV files later by drag-and-drop or `+ Import`.

Studio opens the same folder next time. If the browser's permission has expired, it shows "Open your work folder again"; press **Open “(folder name)”** and allow access.

> 💡 You can optionally configure a **Kit folder** separately (via the `+ Kit` chip next to the Kits heading). For example, pointing it to `<Project>/Assets/HapbeatSDK/Kits/` in your Unity project lets the Unity SDK read Kits created by Studio directly. If not specified, a Kit folder will be created inside the work folder.

## 2. Create a New Kit

Type a Kit name in the input field at the top of the Kit panel, then click **Create** (or press Enter).

A Kit name can contain only lowercase letters, digits, and hyphens, and must start with a lowercase letter (`^[a-z][a-z0-9-]*$`). When you press Create, uppercase letters are converted to lowercase and characters that are not allowed are removed. If you press Create with the field empty, the Kit is created with the name shown faintly in the field.

## 3. Add Clips to the Kit

Add a clip card from the Clips panel to the active Kit with its **`+ Kit` button**. With the keyboard, you can also select a clip in the Clips panel and press **Enter** (dragging a clip onto the Kit is not supported).

The Event ID of each added Kit Event is automatically generated in the format `<kit-name>.<clip-name>`.

## 4. Select a Mode

Use the Mode selector on each Kit Event row to choose a playback method.

| Mode | Display | Use case |
|------|---------|---------|
| **FIRE** (command) | `> FIRE` | Short one-shot. Sends the Event ID and intensity; plays a WAV stored on the device |
| **CLIP** (stream_clip) | `♪ CLIP` | Longer / dynamically modulated. Helper or SDK streams PCM over the network |
| **BOTH** (command + stream_clip) | `>♪ BOTH` | Outputs both FIRE and CLIP entries for a single event, useful for testing during development |

Starting with **FIRE** is the simplest approach. Click the **"Mode help"** button in the Events header for detailed help. See [Switch Modes](/en/docs/tools/studio/modes/) for more information.

## 5. Adjust the Material Strength (clip_gain)

Use the Amp slider on each Kit Event card to set the material strength (`clip_gain`, 0–100%). With the keyboard, press **← / →** on a selected Event to adjust by ±5%.

## 6. Preview with the Keyboard

Select a Kit Event and press **Space** to play / stop. Use **↑ / ↓** to move between Events.

- With Helper + device connected → verify vibration on the physical device
- Without connection → preview the waveform via browser audio

## 7. Save Folder and Deploy

Kit edits are auto-saved as metadata (`kits-meta.json`), but **writing WAV files and `manifest.json` to the Kit folder is now an explicit action** (as of 2026-05-25). Two buttons appear at the bottom of the Kit panel:

| Button | Action |
|---|---|
| **Save Folder** | Writes `manifest.json` + WAVs to the local Kit folder. No Helper or device required |
| **Deploy** | Runs the same build as Save Folder, then transfers the zip to the device via Helper |

Save Folder is for local output only; Deploy also sends to the device. When only Amp (clip_gain) / device_wiper values are changed, WAV re-encoding is skipped via cache, so the operation is fast.

## 8. Fire Events on a Real Device

- Studio: select a Kit Event and press Space (works for both FIRE and CLIP)
- SDK: send the Event ID
- Manage tab → Kit subtab: fire test events from installed Kits

## Next Steps

- [](/en/docs/tools/studio/ui-overview/) — Roles of each panel and tab
- [](/en/docs/tools/studio/kit-design/) — Detailed Kit build and distribution workflow
- [](/en/docs/tools/studio/modes/) — When to use FIRE / CLIP / BOTH
- [](/en/docs/tools/studio/shortcuts/)
