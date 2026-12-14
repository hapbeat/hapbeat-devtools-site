---
title: Kit tab
kind: reference
sidebar:
  order: 301
description: "Complete reference for the Hapbeat Studio Kit tab (Vibration Clips): the Library and Kit Editor controls, actions, limitations, and persistence."
---

The **Kit tab** (subtitle *Vibration Clips*) is the Studio tab you will use most. Manage WAV haptic assets in the **Library**, assemble them into a **Kit**, and deploy that Kit to a device.

This page is a complete reference of **what each control does**. For the steps to make your first Kit, see [Create your first Kit](/en/docs/tools/studio/getting-started/); for the Kit authoring and deployment workflow, see [Build and Distribute a Kit](/en/docs/tools/studio/kit-design/); for the concepts of Kit, Event ID, and manifest, see [](/en/docs/concepts/event-id-and-kit/).

## At a glance

![Whole Kit tab of Hapbeat Studio. Numbers match the legend below (1 tab selection / 2 toolbar / 3 Library panel / 4 Kit Editor panel / 5 mode help / 6 mode rail / 7 Deploy and Save Folder)](@assets/studio/kit-tab-overview.png)

1. **Tabs** — switch Editor / Scene / Kit / UI / Manage (Kit is current).
2. **Toolbar** — view layout (side / stacked), clip details (`i`), and Controls help (`?`).
3. **Library panel** — list of source clips (search, sort, Import, Amp presets).
4. **Kit Editor panel** — the Events in the selected Kit (`demo-kit` in the figure).
5. **Mode help** — opens the comparison of the playback modes (FIRE / CLIP / BOTH).
6. **Mode rail** — FIRE / CLIP / BOTH for each Event.
7. **Deploy / Save Folder** — transfer to a device / export to a folder.

Note: the image is a demo display (anonymous sample data).

## Layout and view modes

The Kit tab has two panes.

- **Library panel**: the list of WAV source clips (left / top; the heading on screen is "Clips").
- **Kit Editor panel**: the list of Events in the selected Kit (right / bottom; the heading on screen is "Kits").

The **view mode toggle** at the left end of the toolbar switches between two layouts.

| Button | Mode | Layout |
| --- | --- | --- |
| `┃` | side | Library on the left, Kit Editor on the right (left-right split) |
| `━` | stacked | Library above, Kit Editor below (top-bottom split; drag the divider to resize) |

The view mode is not saved; Studio returns to side (left-right split) every time you open it.

## Common toolbar

![Common toolbar. 1 view layout (side / stacked) / 2 clip details (i) / 3 Controls help (?)](@assets/studio/kit-detail-toolbar.png)

1. **View layout** — Library on the left (side) / on top (stacked).
2. **Clip details (`i`)** — turns the display of duration, channels, size, and so on on / off.
3. **Controls help (`?`)** — a list of mouse / keyboard controls.

Controls on the toolbar at the top of the pane:

| Control | Purpose |
| --- | --- |
| **view mode** (`┃` / `━`) | Places Library on the left or top. |
| **`i` (info toggle)** | Turns the clip details (duration, channels, sample rate, size, Note) on / off. |
| **`?` (Controls help)** | Opens a cheat sheet of mouse / keyboard controls in a popover. See [Keyboard Shortcuts](/en/docs/tools/studio/shortcuts/) for details. |
| **DevicePill** | Shows the state of the connected device. |
| **Vol** pill | Shows the connected device volume (MCP4018 wiper) as `Vol {wiper}/128 ({percent}%)` (only while connected). |

---

## Library panel

![Library panel. 1 work folder / 2 search / 3 flat / tree / 4 Import / 5 Amp presets](@assets/studio/kit-detail-library.png)

1. **Work folder** — chooses the folder of WAV source clips.
2. **Search** — filters by name / Note / description / tag.
3. **Flat / Tree** — switches the list display.
4. **Import** — adds WAV files ("⟳ Rescan" next to it re-reads the work folder).
5. **Amp presets** — save / load Amp settings.

The list of haptic WAV source files. They are imported automatically from the work folder. A new work folder receives 107 sample template clips in `template/`, split into 7 categories (`sine-tones` `impact` `hand-ui` `shot-charge` `loop` `creature` `showcase-kit`). In tree view only `template/` is open and the category folders start closed. Each clip has tags and a description; the description is searchable and appears when you hover over the card.

### Work folder chip (📂)

Chooses the folder (work folder) that holds the WAV source clips. Studio reads and writes `clips/` and the metadata there.

- **When unset**: choose the folder with "Choose work folder" in the Clips area or the guide at the top of the screen (or "Open “(folder name)”" when the permission for the previous folder has expired).
- **When set**: shows the folder name plus `⇄` (change) / `×` (disconnect).

### Library toolbar

| Control | Purpose |
| --- | --- |
| **Search box** | Filters by name / Note / description / tag (group is not searched). |
| **Sort select** | Sort order, in 6 ways: `Name ↑ / ↓`, `Modified (newest first / oldest first)`, `Duration (shortest first / longest first)` (persisted). |
| **+ Import** | Adds WAV / mp3 / ogg / flac / aac / m4a from the file dialog. With 2 or more files, a progress bar is shown. |
| **⟳ Rescan** | Re-reads the work folder and reflects added / removed files in the list (a tooltip explains it on hover). Also runs automatically when the window regains focus. |
| **Flat / Tree** (`=` / `▸`) | Shows the list flat, or grouped by the folder structure of the source files. |

### Amp preset bar

Saves / loads the Library-side Amp (`libraryClipGain`) in bulk.

- **Preset select**: `(new)` (resets the Amp of every clip to 0.5) plus the saved presets. Choosing one applies it immediately.
- **Save as…**: saves the current Amp settings as a new preset (default name `amp-YYYYMMDD`; replacing an existing name asks first).
- **Delete**: deletes the selected preset (with confirmation).

### Clip cards

Each source clip appears as one card.

| Element | Description |
| --- | --- |
| **▶ / ■** | Play / stop. With Helper and a device connected, it vibrates the actual device; when not connected, it previews with browser audio. |
| **Name** (inline edit) | Click to rename. Allowed characters: lower-case English letters, digits, `-`, `_` (a violation shows a warning). |
| **Amp slider** | The strength of the clip (`clip_gain`), 0–100% in 5% steps. Click the number to enter it directly. |
| **+ Kit** | Adds the clip to the selected (active) Kit. Disabled when there is no active Kit. |
| **Edit** | Opens the detail modal (edit Name / Note / Group / Tags, Swap, Archive). |
| **× Archive** | Moves the clip to `clips/_archive/` (hidden from Studio, no confirmation; moving the file back restores it). |
| **⇅ Swap** | Swaps the clip name and Note (for when you want to rename after temporarily setting the clip file name aside). Disabled when Note is empty. |

While `i` (info toggle) is on, the bottom of each card shows **duration / channels (Mono/Stereo) / sample rate / file size / Note**.

**File drop**: drag and drop audio files such as WAV onto the Clips panel to import them (same as + Import). To add a clip to a Kit, use the `+ Kit` button or the Enter key (dragging a clip onto the Kit is not supported).

### Library Edit modal

The clip detail modal opened with "Edit".

- **Name** (lower-case English letters / digits / `-` / `_`, up to 64 characters)
- **Note** (free-form memo. On import, the original file name is set automatically; it is shown on card hover)
- **Group** (a label for organizing, for example `impacts`)
- **Tags** (chip style; add with Enter, delete with `×`)
- **⇅ Swap** (Name ↔ Note. The Name side has its extension removed and is sanitized to alphanumerics)
- **Archive** (moves the clip to `clips/_archive/` after a confirmation dialog)

---

## Kit Editor panel

![Top of the Kit Editor. 1 Kit creation / 2 capacity gauge](@assets/studio/kit-detail-kitmeta.png)

1. **Kit creation** — enter a Kit name and press Create (Name / Version / Target Device are also edited in this area).
2. **Capacity gauge** — usage of the device's clip storage area, the Kit's estimated size, and free space.

The list of Events in the selected Kit.

### Kit folder chip (📦 Kit)

The output location for the Kit build artifacts (`<Kit name>-manifest.json` + `install-clips/` + `stream-clips/`). **When unset, Studio creates `<kitId>/` inside the work folder.** If you choose a Unity `Assets/.../Kits/` folder, the SDK can read the Kit directly ([Build and Distribute a Kit](/en/docs/tools/studio/kit-design/)).

### Creating a new Kit

Enter a Kit name in the **input field + Create**. The Kit name is shared as the **folder name + `manifest.name` + Event ID prefix**, and the naming rule is `^[a-z][a-z0-9-]*$` (starts with a lower-case letter; lower-case letters / digits / `-`). Invalid characters are removed automatically and upper-case letters become lower-case (in the creation field this happens when you press Create (Enter); in the Name field after creation, as you type).

### Kit list and Kit details

Each Kit row is `[▸/▼] [Kit name] [N events] [×]`; click to expand or collapse. Opening the active Kit expands its details.

The `×` on a Kit row archives the Kit (no confirmation). After saving the latest contents, it moves the Kit folder to `_archive/<Kit name>/` and removes it from the list (the files are not deleted).

**Kit metadata**

- **Name** (inline edit, `^[a-z][a-z0-9-]*$`; an invalid name shows an error in red)
- **Version** (follows semver convention, not enforced)

**Target Device** (collapsible / optional) — records the hardware settings the Kit author tuned in the manifest.

| Field | Content |
| --- | --- |
| **Board** | Target board (for example `duo_wl_v3`). |
| **FW min** | Minimum required firmware version (`firmware_version_min`). After you type it, it is rounded to the major version only (0.5.3 → 0.1.0, 1.2.0 → 1.0.0). |
| **Volume level / Wiper (0-127) / Volume steps** | Baseline volume. When a device is connected, the connected device's values are filled in automatically. `⟳ Load from device` also applies them manually. |

**Capacity gauge** — for the device's clip storage area, shows "Used / total", "Kit (est.)", and "Free". The Kit's estimated size is the size when FIRE-mode clips are converted to 16 kHz and stored as IMA ADPCM (mono is also counted as stereo; the same audio is counted once; CLIP-mode audio is not included). With several devices, the one with the least free space is shown. ↻ re-reads the free space. When free space cannot be read from the device, it shows "Free space unknown" and, if the board is known, the size of that board's storage area as an estimate (it does not include what is already in use).

If the Kit does not fit in the free space, the gauge warns in red and the Deploy button cannot be pressed (the status beside the button says "Cannot deploy: …" with the reason). Save Folder works regardless of capacity.

### Events header and bulk actions

![Events and playback mode. 1 mode help / 2 Change all / 3 Event actions / 4 mode rail](@assets/studio/kit-detail-events.png)

1. **Mode help** — opens the comparison of FIRE / CLIP / BOTH.
2. **Change all** — switches the mode of all Events at once.
3. **Event actions** — Amp slider / Edit / Swap / remove.
4. **Mode rail** — FIRE / CLIP / BOTH (per Event).

- Shows **Events (N)** and the Kit capacity (the capacity counts FIRE-mode clips only).
- **Duplicate warning**: if two or more Events in the Kit have the same Event ID, a warning appears above Events. Pressing Save Folder / Deploy in that state shows a dialog and stops, so change an Event's Name to remove the duplicate.
- **Sort select**: sorts by name / duration / insertion order (each ascending or descending). "Modified" can also be chosen, but Events have no date, so the order does not change. The selection is persisted in `hapbeat-studio-kit-sort`.
- **Mode help** (`?`): opens a modal comparing the device-side behavior of each playback mode (for the exact specification, see [Switch modes](/en/docs/tools/studio/modes/)).
- **Change all…** select: switches every Event in the Kit to `> FIRE`, `♪ CLIP`, or `>♪ BOTH` at once.

### Kit Event row

Each Event consists of the same clip card as in Library plus a **mode selector rail** on the right.

- The card part is the same as in Library (▶ play / name / Amp / Edit / ⇅ Swap / × remove from Kit). Name, Amp, and Note are an **independent copy of the Library clip** (changing them later in Library does not affect the Event in the Kit).
- **× Remove**: removes the Event from the Kit (the original Library clip remains).
- **Mode selector** (3-way radio, below).

### Playback mode (FIRE / CLIP / BOTH)

Choose the playback mode of each Event from 3 options (the UI representation of the `KitEvent.modes` array).

| Display | Symbol | manifest value | Main use |
| --- | --- | --- | --- |
| **FIRE** | `>` | `['command']` | Short one-shots and production use. Plays the WAV built into the device (low latency, offline). |
| **CLIP** | `♪` | `['stream_clip']` | Long material, dynamic modulation, and prototyping. The SDK streams the WAV over UDP. |
| **BOTH** | `>♪` | `['command', 'stream_clip']` | For trying both during development. The same base eventId exists in both the `events` and `stream_events` buckets. |

Changing a mode, including bulk change, automatically stops any preview that is playing. For help choosing, see [](/en/docs/concepts/fire-vs-clip/); for the operations and limitations in Studio, see [Switch modes](/en/docs/tools/studio/modes/).

### Kit Event Edit modal

- **Name** (lower-case English letters / digits / `-` / `_`; rebuilds the display name in the Kit and the eventId)
- **Note** (the Event's own memo; independent of Library)
- **Event ID** (read-only; derived automatically as `<kit name>.<clip name>`)
- **⇅ Swap** / **Remove from kit** (with confirmation; the Library source clip remains)

---

## Deploy and Save Folder

![Deploy and Save Folder. 1 Deploy / 2 Save Folder](@assets/studio/kit-detail-deploy.png)

1. **Deploy** — builds, then transfers to the device through Helper.
2. **Save Folder** — writes to a folder (does not send to a device).

Two buttons sit at the bottom of the Kit details (for the steps, see [Build and Distribute a Kit](/en/docs/tools/studio/kit-design/)).

| Button | Action | Requires |
| --- | --- | --- |
| **Save Folder** | Writes `<Kit name>-manifest.json` + WAV files to the Kit folder (does not send to a device). | Work folder / Kit folder, at least one Event, and a valid Kit name (Deploy needs the same) |
| **Deploy** | Does the same build, then transfers its zip to the device through Helper. | + Helper + an online playback device |

- For Events whose audio has not changed since the last save, WAV re-encoding is skipped by the cache (Amp-only changes are fast).
- The **status** beside the buttons shows folder not set / invalid Kit name / saving / saved / device readiness (`Helper offline` / no device found / `N device(s) ready`).
- With multiple devices selected, Studio transfers to each device in turn and shows the progress / result per device.

Pre-deploy checks are five: a work folder or Kit folder is selected, the Kit name is valid, all Events have non-empty Event IDs, the Event IDs match the contracts form (`category.name`, `[a-z0-9_-]`), and no Event ID is duplicated in the Kit. If even one is not met, Deploy stops. Deploy also checks that every destination device supports this Kit's format and audio format. If even one device does not, the whole Deploy stops and Studio points you to a firmware update or a Studio reload.

---

## Persistence and data model

| Data | Storage |
| --- | --- |
| Clip WAV / Kit output (`<Kit name>-manifest.json` / `install-clips/` / `stream-clips/`) | Work folder / Kit folder (**local folder**; the disk is the source of truth) |
| The original audio of Events added to a Kit | `<Kit name>/source/` in the Kit folder (the work folder if none is set). Playing and exporting a Kit Event use this file |
| Clip audio and encoded WAV cache | Browser **IndexedDB** |
| Clip / Kit metadata and Amp presets | JSON in the work folder (`clips-meta.json` / `kits-meta.json` / `amp-presets.json`) |
| Library and Kit sort order | `localStorage` |

Note: a Kit made before 1.0 whose material strength is still under the old name `intensity` is not loaded by Studio 1.0, and Save Folder does not overwrite it (to prevent the strength from silently becoming 1). In that case the folder's status display shows the affected file and Event. A pre-1.0 Kit on a device shows its strength as "amp ?" in the Manage tab's Kit list; with firmware 1.0 or later and the Kit deployed again, it is shown.

Disk changes are not detected automatically (rescan with the **⟳ Rescan** button, or by returning focus to the window). Kit metadata is saved automatically after each edit, but **the WAV / manifest inside the Kit folder do not change until you press Save Folder / Deploy**. For the structure of Kit / manifest, see [](/en/docs/concepts/event-id-and-kit/).

---

## Keyboard controls

These respond only while the cursor is in a panel or the panel has focus (disabled while typing text).

| Key | Library | Kit Editor |
| --- | --- | --- |
| **↑ / ↓** | Move the selection up / down (display order) | Move the selection up / down (display order) |
| **← / →** | Amp of the selected clip ±5% | Amp of the selected Event ±5% |
| **Space** | Play / stop | Play / stop (the device wiper is read when playback starts) |
| **Enter** | Add the selected clip to the active Kit | — |
| **Delete / Backspace** | — | Remove the selected Event from the Kit |

For the full list, see [Keyboard Shortcuts](/en/docs/tools/studio/shortcuts/).

---

## Related pages

- [Create your first Kit](/en/docs/tools/studio/getting-started/) — first tutorial
- [Build and Distribute a Kit](/en/docs/tools/studio/kit-design/) — authoring and deployment steps
- [Switch modes](/en/docs/tools/studio/modes/) — operation and limitations of FIRE / CLIP / BOTH
- [](/en/docs/concepts/event-id-and-kit/) — concepts of Kit / manifest / Event ID
- [](/en/docs/concepts/fire-vs-clip/) — help choosing a mode
- [](/en/docs/concepts/gain-architecture/) — where clip_gain enters the multiplication chain
