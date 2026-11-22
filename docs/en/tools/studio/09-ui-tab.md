---
title: UI tab
kind: reference
sidebar:
  order: 302
description: "Complete reference for Hapbeat Studio's UI tab: OLED layout, button assignments, LED, Volume, Hold settings, defaults, and valid ranges."
---

The **UI tab** (*Display etc.*) designs the Hapbeat device's appearance and controls. Edit OLED layout, button assignments, LED colors, Volume, and Hold feedback together, then use **Deploy** to write them to the device.

It applies to Hapbeat devices (`duo_wl` / `band_wl`) and writes `ui-config.json` to device NVS. The OLED page layout and orientation are kept independently per Duo / Band model (LED, Volume, and UI settings are shared).

## At a glance

![UI tab overview. Labels: tabs, OLED preview, page management, model switch, layout controls, device deploy, element palette.](@assets/studio/ui-tab-overview.png)

1. **Tabs** — Editor / Scene / Kit / UI / Manage.
2. **OLED preview** — layout simulator with left/right button Press and Hold assignments.
3. **Pages** — page tabs, `+ Page`, and presets.
4. **Model switch** — Duo WL ⇄ Band WL; each model has its own layout.
5. **Layout controls** — reset, normal / 180° orientation, save, load.
6. **Deploy** — writes the UI configuration to selected devices.
7. **Element palette** — status, control, identification, network, and metadata elements.

## Display Editor (OLED layout)

The OLED is edited as a **16-character × 2-line grid** (one character is 8×16 px). Elements use character width and support `font_scale` 1× or 2×.

### Placement

- Select an element in the palette, then click the grid to place it.
- Drag placed elements to move them; drag resize handles to change width where supported.
- Use the delete action to remove the selected element.
- Elements cannot overlap or extend outside the grid. Snap rules keep layout within character cells.
- Save / Load exports or imports `ui-config.json`; Reset returns the selected model to its default layout.

### Available elements

| Group | Examples | Purpose |
| --- | --- | --- |
| Status | battery, volume, Wi-Fi, app connection | Shows device state. |
| Controllable | volume level, page indicator | Provides user-operable display feedback. |
| Identification | app name, device name, address | Identifies the device and connected app. |
| Network / metadata | IP, firmware, custom text | Shows deployment and diagnostic information. |
| Band only | fixed bias (`pwm_bias_state`, experimental, e.g. `Bias:OFF`), bias value (`pwm_bias_value`, experimental, e.g. `Bias:10%`), average power (`average_power`, e.g. `P~1.2W`, an estimate), estimated runtime (`estimated_runtime`, e.g. `T~245m`, an estimate from the remaining charge) | Shows Band-specific state; each is 8 characters wide (4 in compact). |

The displayed app name is the value from the most recently connected application. It cannot show a separate app name per simultaneous connection; assign the device name or address if persistent identification is needed.

### Pages and buttons

Create and name multiple OLED pages (for example main, exhibit, debug); select a page tab to edit it. `+ Page` adds a page and **Presets…** adds a starting layout one page at a time (shared by Duo / Band): **main (neck)**, **main (band)**, **exhibit**, and **debug**. The added page is named main / exhibit / debug (with (2) appended if the name exists). The factory pages are main / exhibit / debug for Duo and main / exhibit for Band.

Each left / right button has independent **Press** and **Hold** actions. Available actions, by group in the on-screen menu:

| Group | Actions |
| --- | --- |
| Page | Prev Page / Next Page / → page name / Toggle Page |
| Player / Group / Position | Player +1 / Player -1 / Group +1 / Group -1 / Position cycle |
| Volume (Band only) | Volume + / Volume - |
| PWM Bias (Band only, experimental) | Fixed bias ON/OFF |
| HP Audio (Duo only, enabled on DuoWL v4) | HP Volume + / HP Volume - |
| System | Wi-Fi select |
| Other | Display ON/OFF / LED ON/OFF / VibMode Var/Fix / alert restricted ⇄ all / haptic EQ LPF ⇄ OFF / — (None) |

For Hold in Tmp mode you can choose "→ page name (tmp)", Display ON/OFF, (Band) Playback bias while held, and — (None). Exec can use all the actions available for Press. Use the preview to inspect assignments before deploying.

### Control bar

The control bar switches model, page, orientation, and layout import / export. A model switch never copies layout into another model: each model keeps an independent configuration.

## Deploy to a device

Use **Deploy** to write the selected model's current configuration to the selected device. The configuration becomes `ui-config.json` in NVS and survives restart. A failed or offline target is reported per device.

- **Prerequisite**: Helper is connected (except when writing to a USB-only device) and the target device is selected with the device pill in the control bar. The selection made in the Manage tab carries over when you switch tabs, and a single Hapbeat connected over Wi-Fi is selected automatically.
- **Route**: a Wi-Fi (LAN) device is written through Helper with `write_ui_config`. A USB-only device that is not on Wi-Fi is written over USB serial if its firmware supports USB writing (turn on "Settings" for that card in the Manage tab; Helper is not needed in this case). Firmware without USB support needs a Wi-Fi connection.

## UI settings dialog (OLED / buttons)

### OLED brightness

Choose OLED brightness from the supported device levels. The factory default is **3 (High)**. Brightness is device configuration, not just preview styling.

### Wearing position cycle (Position cycle)

When a button is assigned "Position cycle", each press switches the wearing position in the order set here. If the current position is not in the list, it goes to the first entry; after the last entry it returns to the first. With an empty list nothing happens. Use "Add position" to add, ↑ / ↓ to reorder, and "Remove" to take one out.

### Hold timing

Configure hold trigger duration and the time before color feedback begins. Defaults are **700 ms** trigger / **150 ms** color-change start. Hold feedback can use a selected color, brightness, and optional OLED indicator.

## LED settings dialog

LED conditions are independently enabled and ordered: lower numeric priority wins. Configure color, brightness (optionally per-condition), blink interval (0–10 s in 0.1 s increments; 0 is steady), and smooth / immediate fade.

| Condition | Meaning | Default RGB | Blink | Fade | Priority |
| --- | --- | --- | --- | --- | --- |
| `battery_critical` | battery ≤5%, device will stop soon | 128,0,0 | 0.5 s | smooth | 1 |
| `battery_low` | battery ≤15%, charging recommended | 255,120,0 | 2 s | smooth | 2 |
| `wifi_disconnected` | not connected to a Wi-Fi router (includes not configured, connecting, and waiting to retry; never shown in AP mode) | 255,200,0 | 1 s | immediate | 3 |
| `volume_mute` | volume is 0, so no haptics | 180,0,255 | steady | immediate | 4 |
| `app_connected` | receiving CONNECT_STATUS from an app | 0,42,255 | steady | immediate | 6 |
| `idle_wifi` | Wi-Fi connected, no app connection | 0,255,0 | steady | immediate | 7 |

## Volume settings dialog

Configures controls such as the Band volume knob in Var mode.

| Field | Range / meaning |
| --- | --- |
| `steps` | 1–64 volume steps. |
| `direction` | ascending (higher is louder) or descending (higher is quieter). |
| `default_level` | 0 through steps − 1; fixed to this value in Fix mode. |

## Defaults and persistence

| Setting | Default |
| --- | --- |
| OLED brightness | 3 (High) |
| Hold trigger / color-change start | 700 ms / 150 ms |
| Hold color / brightness | orange `#FF8800` (255,136,0) / raw 35 (about 14%) |
| Hold OLED indicator | off |
| Volume | 10 steps, ascending, fixed level 5 |
| Position cycle | right wrist → left wrist |
| Global LED brightness | 5 (moderate for near-face use) |
| Orientation | Duo normal / Band 180° flipped |

Editing auto-saves in `localStorage` (`hapbeat-studio-display-v2`), sessionStorage, and IndexedDB for this machine. **Deploy** writes the selected model to device NVS. Save / Load export or import `ui-config.json`; importing changes only the selected model slot.

## Related pages

- [Studio overview](/en/docs/tools/studio/ui-overview/)
- [Manage tab](/en/docs/tools/studio/manage-tab/)
- [Set up Hapbeat](/en/docs/tools/studio/initial-setup/)
