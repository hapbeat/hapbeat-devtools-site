---
title: UI Overview
kind: reference
sidebar:
  order: 300
description: Quick reference for Hapbeat Studio's overall layout and the common header and tabs (Editor, Scene, Kit, UI, and Manage), with entry points to each tab's full reference.
---

This page covers Studio's **overall layout** and the **UI shared by every tab** (header, log, toasts). What each tab contains and what each control does is documented in a dedicated reference page per tab.

| Tab | Subtitle | In a nutshell | Details |
|------|----------|---------------|---------|
| **Editor** (BETA) | Waveform | Edit waveforms, assign materials to events, AI suggestions | [Waveform Editor and Scene Check](/en/docs/tools/studio/editor-scene-beta/) |
| **Scene** (BETA) | Video sync | Check and edit the haptics of events against a game recording or a video (you can also make a project that adds haptics to a video) | Same page |
| **Kit** | Vibration Clips | Bundle WAV materials into a Kit and deploy it to devices | [Kit tab](/en/docs/tools/studio/kit-tab/) |
| **UI** | Display etc. | Design the look and behavior of the OLED display, buttons, LEDs, Volume, and Hold | [UI tab](/en/docs/tools/studio/ui-tab/) |
| **Manage** | Config | Device discovery, Wi-Fi, firmware OTA, settings, and playback tests | [Manage tab](/en/docs/tools/studio/manage-tab/) |

---

## Overall Layout

Studio's screen has three sections.

1. **Header** (always visible): the app name and a version switcher on the left, the tabs in the center (Editor / Scene / Kit / UI / Manage; Editor and Scene are marked BETA, and the desktop app's default layout shows Scene / Kit / UI / Manage; Editor appears when you turn on "Show all features" in the panel opened from "Connection" at the top right), and on the right a Docs link, a language switch (JA / EN), and the Helper status pill. The ▴ / ▾ at the left end of the tab row collapses the header, which gives the waveform editor and other panels more height. While collapsed, the tabs, the Docs link, the language switch, and the Helper pill are hidden, and only a thin bar with the app name and the current tab name remains. ▾ restores the header, and the collapsed state is saved.
2. **Tab body**: the content of the selected tab.
3. **Shared bottom area**: the log drawer (LogDrawer) and toast notifications for operation results.

### Switching tabs and keeping state

- Click a tab at the top (**Editor** / **Scene** / **Kit** / **UI** / **Manage**) to switch. The selected tab is also kept at the end of the URL (for example `#kit`), so opening or reloading that link starts on the same tab. If the URL has no tab, Studio opens the last-used tab (`hapbeat-studio-tab` in `localStorage`), and then Kit.
- Each tab **stays mounted once opened** (hidden with `display:none`). The Kit tab's Library load result, scroll position, selected Kit, and so on are not lost when you move between tabs (the load cost applies only on the first visit).

---

## Common Header Elements

### App name + version switcher

To the right of the title "Hapbeat Studio", the current version (for example `v1.0.0 ▾`) appears. In the browser version it is a dropdown for switching versions (the desktop app only displays the version, without switching). Picking one jumps to that version's permanent URL ([Versions and Rollback](#versions-and-rollback)).

### Docs link

The **Docs** link at the right of the header opens the "Initial Setup" page of this developer portal in a new tab.

### Helper connection status pill

Studio can design Kits and UIs on its own, but **writing to devices, OTA, playback tests on real devices, and part of library/folder access** go through [hapbeat-helper](/en/docs/tools/helper/getting-started/). The pill at the right end of the header shows the Helper status.

| Display | State | On click |
|------|------|-----------|
| Green dot + **Helper** | Connected, version OK | [Helper Manage modal](#helper-manage-modal) (version, re-initializing device discovery, and commands to stop the Helper or remove auto-start; in the desktop app, the app's panel) |
| Orange dot + **Helper** | Connected, but a 0.x Helper is below `0.5.0` | Helper Manage modal (update steps such as `pipx upgrade hapbeat-helper`) |
| Gray dot + **Helper** (turns red on hover) | Disconnected | Onboarding modal (installation steps + auto-start command) |

When the Helper needs an update, a **dismissible amber banner** (`Current vX / required v0.5.0+`) also appears below the header. Dismissing it lasts only for the session and is not persisted (an outdated Helper should be noticed at every launch).

While connected, hovering over the pill shows the hapbeat-helper version (in the desktop app the label reads "Connection"). For Helper 1.x, Studio judges by supported features rather than version and only prompts a Helper update for the features that are missing. If the Helper generation is newer than Studio, a "Studio update required" banner appears; reload the page.

### Helper Manage Modal

Opened by clicking the pill with the green or orange dot. It shows the Helper version at the top and contains the following.

1. Update guidance: when an update is required, it shows the steps stop → `pipx upgrade hapbeat-helper` → restart; when a newer version is merely available, it shows optional update steps. Both are shown in a copy-ready form.
2. Re-initializing device discovery: when a device does not return to the device list (for example right after rewriting its firmware), re-initializes only the Helper's discovery.
3. Commands to pause the Helper, remove auto-start, and uninstall it
4. Studio version switcher and build information

### Onboarding Modal

Opened by clicking the pill with the gray dot (disconnected). Guides you through OS-specific installation steps and the auto-start command. "Retry connection" tries to reconnect immediately.

---

## Shared Bottom Area

### Log drawer (LogDrawer)

A collapsible drawer at the bottom of the screen. It shows logs of exchanges with the Helper and device responses (for troubleshooting).

### Toasts

Toasts in a corner of the screen report whether a write to the device (applying settings) succeeded or failed, OTA failures, and Helper errors. Write success or failure is shown only when the actual result arrives from the Helper, so a toast never says "success" just because the command was sent. Kit Deploy results are reported in the Kit tab.

---

## Versions and Rollback

Each Studio release leaves a **snapshot at a permanent URL**. If a new version has an issue, you can switch back to an older one and keep working.

| URL | Contents |
|---|---|
| `https://studio.hapbeat.com/` | Latest (always updated) |
| `https://studio.hapbeat.com/v1.0/` etc. | **Immutable snapshot** of each minor version (frozen, kept permanently) |

In the browser version, the version label next to the title in the header (`v1.0.0 ▾`) is a **dropdown**: pick a version to jump to its permanent URL. Opening the URL directly works too.

---

## Data Persistence (Overview)

Studio is **fully client-side**, and nothing is stored on any server. Where data is stored depends on its type.

| Data | Location | Notes |
|---|---|---|
| Library / Kit WAVs and `manifest.json` | User-specified **local folder** (work folder / Kit folder) | The disk is the source of truth (disk-as-truth). See the [Kit tab](/en/docs/tools/studio/kit-tab/) |
| Library / Kit metadata and encoded-WAV cache | Browser **IndexedDB** | Used to skip re-encoding materials, etc. |
| UI settings (Display / LED / Volume / Hold) | **localStorage** + IndexedDB, Deploy writes them to the device's `ui-config.json` | See the [UI tab](/en/docs/tools/studio/ui-tab/) |
| Device settings (Wi-Fi / name / address / AP, etc.) | The device's **NVS** (on the device) | The Studio-side cache is for display. See the [Manage tab](/en/docs/tools/studio/manage-tab/) |
| UI state such as sort order, view mode, and input history | **localStorage** | Per machine |
| Waveform editor and Scene check records, UI settings, and work in progress | The **edit folder** opened in the waveform editor (`.hapbeat-editor/` and so on) | See [Waveform Editor and Scene Check](/en/docs/tools/studio/editor-scene-beta/) |
| Cue tables, material WAVs, Scene check UI settings (`Saved/HapticViewer/studio-scene-ui.json`), and for a video project the per-marker changes (`viewer-edits.json`) and versions (`Saved/HapticViewer/versions/`) | The folder of the **game project / video project** opened in Scene check | Same as above |

For the Kit side, migrating to another machine only requires sharing the work folder / Kit folder. If you use the waveform editor or Scene check, move the edit folder and the game project as well.

---

## Related Pages

- [Kit tab](/en/docs/tools/studio/kit-tab/) — Full reference for Library / Kit Editor / Deploy
- [UI tab](/en/docs/tools/studio/ui-tab/) — Full reference for Display / buttons / LEDs / Volume / Hold
- [Manage tab](/en/docs/tools/studio/manage-tab/) — Full reference for device management, Wi-Fi, firmware, and tests
- [Keyboard Shortcuts](/en/docs/tools/studio/shortcuts/) — Keyboard / mouse operations
- [Build and Distribute a Kit](/en/docs/tools/studio/kit-design/) — Step-by-step Kit creation (how-to)
- [Initial Setup](/en/docs/tools/studio/initial-setup/) — First-time setup after you receive your device
- [Desktop app (Windows)](/en/docs/tools/studio/desktop-app/) — Differences from the web version (which tabs are shown, the "Connection" label at the top right)
- [Waveform Editor and Scene Check](/en/docs/tools/studio/editor-scene-beta/) — Details of the Editor / Scene tabs
