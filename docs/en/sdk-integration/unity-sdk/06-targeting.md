---
title: Targeting
kind: explanation
sidebar:
  order: 200
description: How Hapbeat decides which devices receive haptic feedback, and which of player / position / group to split by for each setup.
---

<!-- hapbeat:include targeting-overview -->

## Configure in Unity

### Set the Event Map Target

Decide the normal destination per Event Map entry. Open the Event Map with `Hapbeat → Open Event Map` and edit the entry's **Targeting**. For example, specifying `*/pos_neck` makes every Trigger that plays that entry send only to the Hapbeat at the neck.

An Event Map Target belongs to the haptic effect itself. You do not need to duplicate the setting on every GameObject that plays the same entry.

### Select an Address Override

When several HMDs share the same Event Map and only the destination should differ per terminal, use Address Override instead of editing the Event Map.

- **this build** — Override Addressing in `Hapbeat → Open Settings`. Use this to pin the player / group for an exhibition terminal.
- **this device** — The API below or the runtime panel. Use this when you distribute a single build and pick the player / group on each terminal that launches it.

Address Override only overwrites the Event Map's Target; the asset itself is not changed.

### Setting it from a script

```csharp
// Call at startup, or when the number is confirmed on a settings screen
HapbeatManager.Instance.SetAddressOverride(player: 3, group: HapbeatManager.AddressOverrideDisabled, persist: true);
```

- `player` / `group` are 1–99. An axis passed `AddressOverrideDisabled` (`-1`) is not overwritten
- With `persist: true` the value is saved to PlayerPrefs and restored on the next launch
- When reassigning, call `ClearPersistedAddressOverride()` (in Play mode, the **Clear Saved Override** button on the `HapbeatManager` inspector)

The current values can be checked from `Hapbeat > Open Runtime Status` (→ [Editor Menu Reference](/en/docs/sdk-integration/unity-sdk/editor-menus/)).

### Placing a settings panel

Adding a single `HapbeatAddressOverridePanel` to a GameObject generates a runtime UI for picking player / group and applying it. You do not need to build a UI hierarchy in the scene. It can sit as a screen-fixed HUD or as a 3D panel for VR.

For its settings and how it takes controller input, see [Other Components](/en/docs/sdk-integration/unity-sdk/components/).

### Examples

| Sample | Contents |
| --- | --- |
| **VR Config Example** | A scene dedicated to override settings. Reusable as-is as a VR-side settings screen |
| **Showcase / Z4 Stream Console** | `AddressOverrideDemo` is a thin class that just inherits the panel. Reads as a starting point for your own UI |

Both are imported from Samples in the Package Manager.

## Checking it on site

Include `<p>` / `<g>` in `HapbeatConfig.appName` and they are replaced with the current override values just before sending, then shown on the OLED (`-` when disabled).

```text
appName = "Booth <p>/<g>"
→ player=3, group disabled: "Booth 3/-"
```

This lets you confirm "is this HMD paired with the right Hapbeat" from the device screen alone.

## Operational notes

- **Leave the player part of the EventMap target as `*`** — on units with the override disabled it reaches every device, on configured units only its pair, so the same EventMap can be reused
- **If you use a group override, match the group number on the device side too** — matching is positional, so a `group_5` target only reaches group_5 devices
- **Per-source-app exclusive control is not implemented** — switching exclusively between several apps that use the same number (a scheme where the device pins the first app_id) requires simultaneous changes across contracts / firmware / SDK, so it does not exist today. If you need it, file it with your use case at [GitHub Issues](https://github.com/Hapbeat/hapbeat-unity-sdk/issues)

## See also

- [Address System](/en/docs/concepts/group-player-addressing/) — the address specification
- [Communication Model](/en/docs/concepts/communication-model/) — transmission paths and device-count guidance
- [Editor Menu Reference](/en/docs/sdk-integration/unity-sdk/editor-menus/) — where Settings / Runtime Status live
