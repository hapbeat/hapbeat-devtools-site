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

> 💡 To prevent `←` / `→` from also triggering native slider value changes, when focus remains on the Amp slider, `↓` / `↑` first removes focus from the slider and then moves to the next card.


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

`Space` does not work while typing in a text field. `↑` / `↓`, `Ctrl/Cmd+Z`, and `Delete` do not work while a text field, slider, checkbox, or button (other than a clip row) has focus, while processing, or while the original audio, an AI trial preview, or an event material is shown.

| Key | Action |
|------|--------|
| `Space` | Play / stop |
| `↑` / `↓` | Move to the previous / next clip |
| `←` / `→` (when the scene video panel has focus) | Step 1/30 second while the video is paused |
| `Ctrl/Cmd+Z` | Undo |
| `Ctrl/Cmd+Shift+Z` | Redo |
| `Delete` | Delete the selection |
| `Ctrl/Cmd+A` | Select all (when the waveform has focus) |
| `Ctrl+wheel` | Zoom in / out (when the waveform has focus) |
| `Shift+wheel` | Move the playhead (when the waveform has focus) |
| `↑` / `↓` (when the waveform-height divider bar has focus) | Change the waveform height in 20 px steps |
| `↑` / `↓` (when the audio / haptics divider bar has focus) | Change the audio / haptics height split in 10 px steps (shown only when there is an audio row) |
| `Esc` | Close the open menu or dialog (create recipe, confirm, PC timing) |

## Scene Tab (Beta)

`Space` does not work while typing in a text field. Undo, redo, and `Esc` do not work while typing in a text field or while a dialog is open. The other keys do not work while typing in a text field or while an input control such as a slider or checkbox has focus.

| Key | Action |
|------|--------|
| `Space` | Play / stop |
| `↑` / `↓` | Select an item |
| `↑` / `↓` (when the timeline has focus and a marker (bar) is selected) | Make the selected marker one step stronger / weaker (about ±1 dB; with `Shift`, about ±3 dB). Nothing changes while "Lock gain" is on. In a game project, this changes the multiplier of that marker's event (every marker with the same name moves). When no marker is selected, or focus is outside the timeline, these keys select items |
| `Ctrl+wheel` / `wheel` or `Shift+wheel` (on the timeline) | Zoom in / out / scroll left and right (also works during playback) |
| `A` (video project) | Add a marker at the playhead (of the selected event; otherwise the placeholder "Tap (placeholder)"). Double-clicking an empty part of the timeline and "+ Marker" do the same |
| `Delete` / `Backspace` (video project) | Delete the selected marker |
| `Ctrl/Cmd+D` (video project) | Duplicate the selected marker (placed 0.2 seconds later) |
| `Alt+wheel` (on the timeline) | Change the selected marker's strength by ±1 dB (±3 dB with `Shift`). Nothing changes while "Lock gain" is on |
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
| `Ctrl/Cmd+Z` | Undo (strength edits; in a video project, also adding, deleting, duplicating, and moving markers) |
| `Ctrl/Cmd+Shift+Z` / `Ctrl+Y` | Redo |
| `Esc` | Clear the marker selection |

## Edit Modal

| Key | Action |
|------|--------|
| `Tab` | Move focus to the next field |
| `Enter` | Add a tag in the tag field (Library Edit modal only). Name and Note are applied as you type, so no confirm step is needed |
| `Esc` | Close the modal (changes are already applied as you type and are not undone) |

## Mouse Operations (Library)

| Action | Result |
|---|---|
| Click card | Select the card |
| `▶` button | Play / stop |
| `+ Kit` button | Add to the active Kit |
| `Edit` button | Open name / Note / tag edit modal |
| `Swap` button | Swap Name ↔ Note |
| `×` button | Move to `clips/_archive/` (the file itself is retained) |

## Mouse Operations (Kit)

| Action | Result |
|---|---|
| Click card | Select the card |
| `> FIRE` / `♪ CLIP` / `>♪ BOTH` | Switch mode (see "Mode help" in the Kit header) |
| `Edit` button | Open Event details modal |
| `Swap` button | Swap clipName ↔ Note (also re-generates the eventId and renames the file) |
| `×` button | Remove from the Kit |

Card order within a Kit is controlled by the **Sort select in the Kit header** (name / last modified / duration / date added). The setting is persisted in `localStorage`.

## Bulk Operations

| Location | Action |
|---|---|
| Library | **Amp Preset bar**: save and load Amp presets for the entire Library |
| Events header | **Change all…** select: switch all Events in the Kit to FIRE / CLIP / BOTH at once |

## Settings

Shortcuts cannot be customized.
- Keys for a panel that has a selected card work even when the cursor is outside that panel. When nothing is selected, the panel under the cursor or with focus is the target.
- Shortcuts are disabled while a text field is being edited.
- On the Amp slider, `←` / `→` controls the slider value; use `↑` / `↓` to move between cards.
