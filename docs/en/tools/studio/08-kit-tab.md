---
title: Kit tab
kind: reference
sidebar:
  order: 301
description: "Complete reference for the Hapbeat Studio Kit tab (Vibration Clips): the Library and Kit Editor controls, actions, limitations, and persistence."
---

The **Kit tab** (*Vibration Clips*) is the primary Studio workspace. Manage WAV haptic assets in the **Library**, assemble them into a **Kit**, and deploy that Kit to a device.

This is a reference for every control. For a first Kit, see [Create your first Kit](/en/docs/tools/studio/getting-started/); for the authoring and deployment workflow, see [Create and distribute a Kit](/en/docs/tools/studio/kit-design/).

## At a glance

![Kit tab overview. Labels: tab selection, toolbar, Library, Kit Editor, mode help, mode rail, Deploy and Save Folder.](@assets/studio/kit-tab-overview.png)

1. **Tabs** — switch Editor / Scene / Kit / UI / Manage.
2. **Toolbar** — view layout, clip details (`i`), and interaction help (`?`).
3. **Library** — search, sort, import, and tune source clips.
4. **Kit Editor** — events in the selected Kit.
5. **Mode help** — compares FIRE / CLIP / BOTH.
6. **Mode rail** — chooses FIRE / CLIP / BOTH per Event.
7. **Deploy / Save Folder** — transfer to a device or export to a folder.

## Layout and common toolbar

The Kit tab has two panes: **Library** (left / top) and **Kit Editor** (right / bottom).

| Button | Mode | Layout |
| --- | --- | --- |
| `┃` | side | Library left, Kit Editor right |
| `━` | stacked | Library above, Kit Editor below; drag the divider to resize |

The selected view persists. The toolbar also provides:

| Control | Purpose |
| --- | --- |
| view mode (`┃` / `━`) | Places Library on the left or top. |
| `i` | Toggles clip metadata: duration, channels, sample rate, size, and Note. |
| `?` | Opens mouse / keyboard interaction help. |
| DevicePill | Shows the connected-device state. |
| Vol pill | Shows connected device volume as `Vol {wiper}/128 ({percent}%)`. |

## Library

![Library panel. Labels: work folder, search, flat/tree, import, and Amp presets.](@assets/studio/kit-detail-library.png)

The Library lists source haptic WAV files. Studio imports them from the chosen work folder.

### Folder and toolbar

- **Work folder**: the folder containing source files. Studio reads and writes `clips/` and metadata there. When it is unset, use "Choose work folder" in the Clips panel or the guide at the top (or "Open “(folder name)”" when the permission for the previous folder has expired); use `⇄` to change it or `×` to disconnect it.
- **Search**: filters by name, tag, or group.
- **Sort**: name ascending / descending, modified newest / oldest, or duration shortest / longest. The selection persists.
- **+ Import**: imports WAV, mp3, ogg, flac, aac, or m4a from the file picker. Multiple imports show progress.
- **Refresh**: rescans `clips/` for additions and removals. Studio also rescans when the window regains focus.
- **Flat / Tree**: switches between a flat list and grouping by the source-folder structure.

### Amp presets

The Amp preset bar saves and applies all Library `libraryClipGain` settings at once.

- Choose `(new)` to reset every clip to Amp 0.5, or choose a saved preset for immediate application.
- **Save as…** stores the current settings under a new preset name (default `amp-YYYYMMDD`; replacing an existing name asks first).
- **Delete** removes the selected preset after confirmation.

### Clip cards and Edit

| Element | Action |
| --- | --- |
| `▶` / `■` | Play / stop. With Helper and a device connected, this plays haptics; otherwise it previews browser audio. |
| Name | Click to rename. Allowed: lower-case English letters, digits, `-`, `_`. |
| Amp slider | The material strength (`clip_gain`), 0–100% in 5% steps; click the number for direct entry. |
| `+ Kit` | Adds to the active Kit; disabled with no active Kit. |
| Edit | Opens Name / Note / Group / Tags, Swap, and Archive. |
| `× Archive` | Moves the clip to `clips/archive/`; it is hidden in Studio and reappears if moved back. |
| `⇅ Swap` | Swaps clip name and Note; disabled when Note is empty. |

Turn on `i` to show duration, Mono/Stereo, sample rate, file size, and Note beneath each card. **File drop**: drag and drop audio files such as WAV onto the Clips panel to import them (same as + Import). To add a clip to a Kit, use the `+ Kit` button or the Enter key (dragging a clip onto the Kit is not supported).

The Edit dialog supports Name (max 64, lower-case / digits / `-` / `_`), free-form Note, Group, chip-style Tags, Swap, and Archive. Imported files use their original filename as Note; Notes appear on card hover.

## Kit Editor

![Kit Editor header. Labels: create Kit and capacity gauge.](@assets/studio/kit-detail-kitmeta.png)

The Kit Editor lists events in the selected Kit.

- **Kit folder** is the output location for `manifest.json`, `install-clips/`, and `stream-clips/`. When unset, Studio creates `<kitId>/` inside the work folder. Choose a Unity `Assets/.../Kits/` folder when the Unity SDK should read the Kit directly.
- **Create** uses the entered Kit name. A Kit name is also its folder name, `manifest.name`, and Event ID prefix; it follows `^[a-z][a-z0-9-]*$`.
- **Name** is editable with the same rule; **Version** follows semver convention but is not enforced.
- **Kit rows** show `[▸/▼] [Kit name] [N events] [×]`; click to expand or collapse. The `×` on a Kit row archives the Kit (no confirmation): after saving the latest contents, it moves the Kit folder to `_archive/<Kit name>/` and removes it from the list (the files are not deleted).
- **Target Device** is optional metadata: Board, minimum firmware (`firmware_version_min`; after you type it, it is rounded to the major version only: 0.5.3 → 0.1.0, 1.2.0 → 1.0.0), and baseline volume. When a device is connected, the connected device's values are filled in automatically; `⟳ Import from device` also applies them manually.
- The **Capacity gauge** shows, for the device's clip storage area, "used / total", "Kit (estimated)", and "free". The Kit's estimated size is the size when FIRE-mode clips are converted to 16 kHz and stored as IMA ADPCM (mono is counted as stereo; the same audio is counted once; CLIP-mode audio is not included). With several devices, the one with the least free space is shown. ↻ re-reads the free space. When free space cannot be read from the device, it shows "Free space unknown" and, if the board is known, the size of that board's storage area as an estimate (it does not include what is already in use).
- If the Kit does not fit in the free space, the gauge warns in red and the Deploy button cannot be pressed (the status beside the button says "Cannot deploy: …" with the reason). Save Folder works regardless of capacity.

### Events and playback mode

![Events and playback mode. Labels: mode help, bulk change, Event actions, mode rail.](@assets/studio/kit-detail-events.png)

The Events header shows count and Kit capacity. Its sort select orders by name / duration / insertion order (each ascending or descending; "modified" can also be chosen, but Events have no date, so the order does not change). It also has a `?` mode reference, and a bulk selector that changes every Event to FIRE, CLIP, or BOTH.

Each Kit Event is an independent copy of the Library clip card. Changing Name, Amp, or Note in Library later does not change the Event. Remove deletes only the Event, never the Library source.

| Display | Symbol | manifest value | Main use |
| --- | --- | --- | --- |
| **FIRE** | `>` | `['command']` | Short one-shots and production use. Plays device-installed WAV with low latency and offline support. |
| **CLIP** | `♪` | `['stream_clip']` | Long material, dynamic modulation, and prototyping. SDK streams WAV over UDP. |
| **BOTH** | `>♪` | `['command', 'stream_clip']` | Compare both during development. Same base Event ID exists in both `events` and `stream_events`. |

Changing a mode, including bulk change, stops any preview. The Event Edit dialog offers Name, Note, read-only derived Event ID (`<kit>.<clip>`), Swap, and Remove from kit.

## Deploy and Save Folder

![Deploy and Save Folder. Labels: Deploy and Save Folder.](@assets/studio/kit-detail-deploy.png)

| Button | Action | Requires |
| --- | --- | --- |
| **Save Folder** | Writes `manifest.json` and WAV files to the Kit folder; does not send to a device. | Work folder and Kit folder |
| **Deploy** | Builds the same output and transfers its zip through Helper. | Work folder / Kit folder, Helper, and an online playback device |

Unchanged audio skips WAV re-encoding, so Amp-only changes are fast. Status beside the buttons reports missing folders, invalid Kit name, saving, saved, and device readiness. With multiple devices, Studio transfers to each in turn and shows per-device progress.

Deploy checks five things: a work folder or Kit folder is selected, the Kit name is valid, all Events have non-empty Event IDs, IDs match the contracts form `category.name` using `[a-z0-9_-]`, and no Event ID is duplicated in the Kit. If any one fails, Deploy stops. Deploy also checks that every destination device supports this Kit's format and audio format. If even one device does not, the whole Deploy stops and Studio points you to a firmware update or a Studio reload.

## Persistence and keyboard controls

| Data | Storage |
| --- | --- |
| Clip WAV and Kit output | Local work folder / Kit folder (source of truth) |
| Clip audio and encoded WAV cache | Browser IndexedDB |
| Clip / Kit metadata and Amp presets | JSON in the work folder (`clips-meta.json`, `kits-meta.json`, `amp-presets.json`) |
| View, sort, and info-toggle UI state | `localStorage` |

Note: a Kit made before 1.0 whose material strength is still under the old name `intensity` is not loaded by Studio 1.0, and Save Folder does not overwrite it (to prevent the strength from silently becoming 1). In that case the folder's status display shows the affected file and Event. A pre-1.0 Kit on a device shows its strength as "amp ?" in the Manage tab's Kit list; with firmware 1.0 or later and the Kit deployed again, it is shown.

Disk changes require **Refresh** or returning focus to the window. Kit metadata auto-saves after edits; Kit-folder WAV / manifest change only after Save Folder or Deploy.

Keyboard controls work only while a pane has cursor / focus, not while editing text:

| Key | Library | Kit Editor |
| --- | --- | --- |
| ↑ / ↓ | Move selection | Move selection |
| ← / → | Amp − / + 5% | Amp − / + 5% |
| Space | Play / stop | Play / stop |
| Enter | Add selected clip to active Kit | — |
| Delete / Backspace | — | Remove selected Event from Kit |

## Related pages

- [Create your first Kit](/en/docs/tools/studio/getting-started/)
- [Create and distribute a Kit](/en/docs/tools/studio/kit-design/)
- [Switch modes](/en/docs/tools/studio/modes/)
- [Studio overview](/en/docs/tools/studio/ui-overview/)
