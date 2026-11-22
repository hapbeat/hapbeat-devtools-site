---
title: Keyboard Shortcuts
kind: reference
sidebar:
  order: 300
description: Keyboard shortcuts and mouse operations available in the Studio Kit tab and the waveform editor.
---

Click the **"?"** (Controls) button at the top of the Kit tab to display an up-to-date cheat sheet as a popover inside Studio. This page is the reference version of that cheat sheet.

## Library Panel (When a Clip Is Selected)

| Key | Action |
|------|--------|
| `↑` / `↓` | Move to previous / next clip |
| `←` / `→` | Adjust Library Amp (libraryClipGain) by ±5% |
| `Space` | Play / stop the selected clip |
| `Enter` | Add the selected clip to the active Kit |

## Kit Editor Panel (When an Event Is Selected)

| Key | Action |
|------|--------|
| `↑` / `↓` | Move to previous / next Kit Event |
| `←` / `→` | Adjust the Event clip_gain by ±5% |
| `Space` | Play / stop the selected Event |
| `Delete` / `Backspace` | Remove the selected Event from the Kit |

> 💡 To prevent `←` / `→` from also triggering native slider value changes, move focus away from the slider with `↓` / `↑` before switching cards.


## Waveform Editor: AI Trial and Event Detail Cards

The same keys as the Kit Editor. Click a card (an AI trial candidate, or a material / reserve in the event details) to focus it first.

| Key | Action |
|-----|--------|
| `↑` / `↓` | Move to the previous / next card (shown in the waveform panel; stops playback; scrolls into view) |
| `Space` | Play / stop the focused card |
| `←` / `→` | On the strength slider: strength ±1% (`Shift`: ±10%) |
| `Tab` | Between a card and its strength slider (★, comments and buttons are for the mouse; Tab skips them) |

- While typing (comment fields) or with a rating ★ focused, the arrow keys stay with that field.
- On the strength slider, `←` / `→` change the strength and `↑` / `↓` move between cards (like the Kit Amp slider).

## Editor Tab (Beta)

Does not apply while typing in a text field.

| Key | Action |
|------|--------|
| `Space` | Play / stop |
| `↑` / `↓` | Move to the previous / next clip |
| `Ctrl/Cmd+Z` | Undo |
| `Ctrl/Cmd+Shift+Z` | Redo |
| `Delete` | Delete the selection |
| `Ctrl/Cmd+A` | Select all (when the waveform has focus) |
| `Ctrl+wheel` | Zoom in / out (when the waveform has focus) |
| `Shift+wheel` | Move the playhead (when the waveform has focus) |

## Scene Tab (Beta)

Does not apply while typing in a text field.

| Key | Action |
|------|--------|
| `Space` | Play / stop |
| `↑` / `↓` | Select an item |
| `←` / `→` | Frame step (with `Shift`: 1 second) |
| `E` | Play from 0.5 seconds before the cue |
| `W` | Loop the section |
| `R` | Back to the start |
| `F` | Back to the full length |
| `S` | Speed |
| `L` | Loop |
| `,` / `.` | Previous / next cue |
| `M` | PC audio |
| `H` | Send haptics |
| `O` | Open the selected event in the editor |
| `1`–`9` | Chapters (only when chapters exist) |
| `Ctrl/Cmd+Z` | Undo a strength edit |
| `Ctrl/Cmd+Shift+Z` / `Ctrl+Y` | Redo |
| `Esc` | Clear the selected fire |

## Edit Modal

| Key | Action |
|------|--------|
| `Tab` | Move focus to the next field |
| `Enter` | Confirm and close |
| `Esc` | Cancel and close |

## Mouse Operations (Library)

| Action | Result |
|---|---|
| Click card | Select the card |
| `▶` button | Play / stop |
| `+ Kit` button | Add to the active Kit |
| Drag | Drop into the Kit panel to add |
| `Edit` button | Open name / Note / tag edit modal |
| `Swap` button | Swap Name ↔ Note |
| `×` button | Move to `clips/_archive/` (the file itself is retained) |

## Mouse Operations (Kit)

| Action | Result |
|---|---|
| Click card | Select the card |
| `> FIRE` / `♪ CLIP` / `>♪ BOTH` | Switch mode (see "Mode info" in the Kit header) |
| `Edit` button | Open Event details modal |
| `Swap` button | Swap clipName ↔ Note (also re-generates the eventId and renames the file) |
| `×` button | Remove from the Kit |

Card order within a Kit is controlled by the **Sort select in the Kit header** (name / last modified / duration / date added). The setting is persisted in `localStorage`.

## Bulk Operations

| Location | Action |
|---|---|
| Library | **Amp Preset bar**: save and load Amp presets for the entire Library |
| Kit header | **Bulk edit…** select: switch all Events in the Kit to FIRE / CLIP / BOTH at once |

## Notes

Shortcuts cannot be customized.
- Shortcuts respond only when the cursor is inside or focused on the panel.
- Shortcuts are disabled while a text field is being edited.
- On the Amp slider, `←` / `→` controls the slider value; use `↑` / `↓` to move between cards.
