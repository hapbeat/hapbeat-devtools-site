---
title: UI tab
kind: reference
sidebar:
  order: 302
description: "Complete reference for the UI tab (Display etc.) in Hapbeat Studio: OLED display layout, button assignments, LED / Volume / Hold settings, and the default value and range of each."
---

The **UI tab** (subtitle *Display etc.*) is where you design the **appearance and controls** of the Hapbeat device. Edit the OLED display layout, button assignments, LED colors, Volume, and Hold feedback together, then use **Write to device (Deploy)** to apply them to the device.

It applies to Hapbeat devices (`duo_wl` / `band_wl`). The UI settings are written to the device's `/config/ui-config.json` (file system).

:::note
The OLED page layout and orientation are kept **independently for each Duo / Band model** (LED, Volume, and UI settings are shared). Switch the model being edited from the control bar.
:::

## Screen overview

![The whole UI tab in Hapbeat Studio. Numbers match the legend below (1 tab switch / 2 OLED preview / 3 page management / 4 model switch / 5 layout controls / 6 write to device / 7 element palette)](@assets/studio/ui-tab-overview.png)

1. **Tab switch** — switch between Editor / Scene / Kit / UI / Manage (currently UI)
2. **OLED preview** — simulator of the display layout. The button assignments (Press / Hold) are shown on the left and right
3. **Page management** — page tabs (main / exhibit / debug, etc.), `+ Page`, and presets
4. **Model switch** — Duo WL ⇄ Band WL (the layout is independent for each model)
5. **Layout controls** — Reset / orientation (Normal / 180°) / Save / Load
6. **Write to device (Deploy)** — writes the UI settings to the selected device
7. **Element palette** — the elements you can place on the OLED (Status / Controls / Identity / Network / Metadata)

Below the OLED preview are links to the **Volume settings / LED settings / UI settings** dialogs (described in the sections below).

## Display Editor (OLED layout)

The editor treats the OLED as a **16-character × 2-line character grid** (1 character = 8×16 px) and places blocks on it. Each element is sized by "width = number of characters". The Studio UI has no setting for character scale (`font_scale`); if a loaded ui-config contains `font_scale` (1× / 2×), Studio keeps that value when it writes the config back out.

![Display Editor (OLED simulator). 1 OLED display preview / 2 Press and Hold assignments of the left buttons / 3 assignments of the right buttons / 4 links to the settings dialogs](@assets/studio/ui-detail-simulator.png)

1. **OLED display preview** — real-time display of the placed elements
2. **Left button assignments** — the Press (short press) / Hold (long press) action of each button
3. **Right button assignments** — same as above (Duo has 5 buttons in total, left and right)
4. **Links to the settings dialogs** — Volume settings / LED settings / UI settings

### Placement operations

| Operation | Result |
|---|---|
| **Drag** from the palette → onto the grid | Adds the element |
| **Click** on the OLED | Choose an element that can be placed there from the popup |
| **Drag** a placed block | Moves it (at a position where it cannot be placed, it stays at the last position where it could be placed; when dragging from the palette, a red shadow appears at positions where it cannot be placed) |
| **×** on a block | Deletes it (immediate, cannot be undone) |
| **Double-click** `custom_text` | Edits the label text |

As a rule, the same element can appear only once per page (`app_name` once; for battery, the "%" and the "bar" can coexist). If there is not enough space or the element is a duplicate, a toast notifies you.

### Elements you can place

The palette is divided into **Status / Controls / Identity / Network / Metadata**. The width is in characters, and elements with a `variant` let you choose the size (S/M/L).

![The 5 groups of the element palette. 1 Status / 2 Controls / 3 Identity / 4 Network / 5 Metadata](@assets/studio/ui-detail-palette.png)

1. **Status** — changes dynamically; suited to always-on display (volume / remaining charge / connection state, etc.)
2. **Controls** — increase or decrease with button presses (player / group / page)
3. **Identity** — fixed information decided by settings (device name / address / app name, etc.)
4. **Network** — communication state and connection information (RSSI / SSID / IP)
5. **Metadata** — support information (FW version)

The number on each element card (`4` / `8` / `16`, etc.) is a choice of character width (variant).

| Element | Default width | variant (characters) | Content |
|---|---|---|---|
| **Volume** (volume) | 6 | — | `vol:05` |
| **Vol mode** (volume_mode) | 3 | — | `Fix` / `Var` |
| **Battery %** (battery) | 4 | bar variant = 8 | ` 85%` / `BAT[\|\|\|\|]` |
| **Player number** (player_number) | 4 | — | `P:01` |
| **Group ID** (group_id) | 5 | — | `Gr:01` |
| **Page number** (page_indicator) | 3 | — | `1/2` (current / total) |
| **Device name** (device_name) | 5 | compact=4 / medium=8 / wide=16 | NVS `dev_name`. The leftmost N characters |
| **App name** (app_name) | 8 | compact=4 / wide=16 | Name of the connected app. If several apps are on the same network, the one that connected last is shown (see below) |
| **Wear position** (position) | 8 | compact=4 / wide=16 | The NVS `pos_xxx` name (not a number) |
| **Address** (address) | 8 | compact=4 / wide=16 | Only the prefix part of the address |
| **Fixed text** (custom_text) | 8 | compact=4 / wide=16 | Any static label |
| **Connection status** (connection_status) | 4 | — | Wi-Fi + app connection `[--]` |
| **Wi-Fi strength** (wifi_status) | 5 | — | RSSI (dBm) when connected, `W:---` when not connected. Only what fits in 5 characters is shown (e.g. `W:-65`) |
| **SSID** (wifi_ssid) | 8 | compact=4 / wide=16 | The leftmost N characters of the SSID |
| **IP address** (ip_address) | 6 | compact=4 / wide=13 | The rightmost N characters (the last octet matters most) |
| **MQTT** (mqtt_status) | 4 | — | `[OK]` / `[NG]` (only for receivers connected to a broker) |
| **Alert mode** (alert_limit_mode) | 10 | compact=4 | Restricted mode / play all (receiver) |
| **FW version** (firmware_version) | 8 | compact=6 | `v0.1.0` |
| **Fixed bias** (pwm_bias_state, Band only, experimental) | 8 | compact=4 | `Bias:OFF` |
| **Bias value** (pwm_bias_value, Band only, experimental) | 8 | compact=4 | `Bias:10%` |
| **Average power** (average_power, Band only) | 8 | compact=4 | `P~1.2W` (estimate) |
| **Estimated runtime** (estimated_runtime, Band only) | 8 | compact=4 | `T~245m` (estimate from the remaining charge) |

#### The app name display cannot be separated by connection source

`app_name` shows the app name from the last connection notice (`CONNECT_STATUS`) the device received. This notice is not filtered by address, so **even if you separate devices by player / group, the display is overwritten when another app on the same network connects**.

Haptic delivery is still separated correctly, so operation is not affected, but the displayed app name cannot be used as proof that "my app is connected right now". To check the connection, use the connection status (`connection_status`).

How the sender's app name is decided is a setting of each SDK (in Unity, `HapbeatConfig.appName`).

### Pages

- The OLED can have **multiple pages**, which you move between with the device's buttons.
- **Double-click** a page tab to rename it inline (up to 32 characters). `+ Page` adds a blank page, and `×` deletes one (at least 1 page always remains).
- **Presets…** adds a page one at a time (shared by Duo / Band).

| Preset | Model | Content |
|---|---|---|
| **main (neck)** | Duo / Band | Device name + player / group + battery + Vol mode + volume |
| **main (band)** | Duo / Band | Device name + player / group + battery + wear position (compact) + volume |
| **exhibit** | Duo / Band | Address (compact) + player / group + app name (compact) + battery + volume |
| **debug** | Duo / Band | SSID (wide) + wear position (compact) + IP (compact) + FW (compact) |

The added page is named main / exhibit / debug (with (2) appended if the name exists). The factory pages are main / exhibit / debug for Duo and main / exhibit for Band.

### Button settings

In the simulator directly under the OLED, assign the **short press (Press)** and **long press (Hold)** action of each button. The number of buttons depends on the model.

- **Duo WL**: 5 buttons (`btn_1` to `btn_5`: upper left / middle left / lower left / upper right / lower right of the pentagonal case)
- **Band WL**: 3 buttons (`btn_l` / `btn_c` / `btn_r`: left / center / right)

Assignable actions (by group in the on-screen menu):

| Group | Actions |
|---|---|
| Page | Prev Page / Next Page / → page name / Toggle Page |
| Player / Group / Position | Player +1 / Player -1 / Group +1 / Group -1 / Position cycle |
| Volume (Band only) | Volume + / Volume - |
| PWM Bias (Band only, experimental) | Fixed bias ON/OFF |
| HP Audio (Duo only, enabled on DuoWL v4) | HP Volume + / HP Volume - |
| System | Wi-Fi select |
| Other | Display ON/OFF / LED ON/OFF / VibMode Var/Fix / alert restricted ⇄ all / haptic EQ LPF ⇄ OFF / — (None) |

For Hold in Tmp mode you can choose "→ page name (tmp)", Display ON/OFF, (Band) Playback bias while held, and — (None). Exec can use all the actions available for Press.

**Hold keeps 2 modes independently** (switching does not erase the other's value).

| Mode | Label | Behavior |
|---|---|---|
| momentary | **Tmp** | Runs only while held and reverts on release (`goto_page`, etc.) |
| latch | **Exec** | Same behavior as a short press; does not revert on release |

**Factory button assignments** (the values restored by Reset):

| Duo | Press | Hold (Exec) | | Band | Press | Hold (Exec) |
|---|---|---|---|---|---|---|
| btn_1 | player_inc | prev_page | | btn_l | group_dec | volume_down |
| btn_2 | vib_mode | wifi_select | | btn_c | toggle_page | wifi_select |
| btn_3 | player_dec | led_toggle | | btn_r | group_inc | volume_up |
| btn_4 | group_inc | next_page | | | | |
| btn_5 | group_dec | display_toggle | | | | |

### Control bar

![The control bar. 1 page tabs / 2 presets / 3 model switch / 4 Reset / 5 orientation / 6 Save and Load / 7 Write to device](@assets/studio/ui-detail-controlbar.png)

1. **Page tabs** — switch pages, `+ Page`, rename
2. **Presets** — adds one page for the model
3. **Model switch** — Duo WL ⇄ Band WL
4. **Reset** — returns the current model to the factory values
5. **Orientation** — Normal / 180°
6. **Save / Load** — export / import of `ui-config`
7. **Write to device** — Deploy to the selected device

| Control | Role |
|---|---|
| **Device model switch** | Switches the model being edited between Duo and Band (the layout is kept independently for each model) |
| **Orientation (Normal / 180°)** | The OLED display orientation. **A Band is upside down when worn, so its default is 180° (flipped)**; a Duo defaults to Normal |
| **Save (export)** | Downloads the current settings as `ui-config_<date and time>.json` |
| **Load (import)** | Loads a `ui-config.json` (updates only the slot of the matching model) |
| **Reset** | Returns the current model's page layout + buttons + LED + Volume + UI settings to the **factory values** (with confirmation; the other model's page layout is not touched) |
| **Device pill** | Shows the device to write to (with multiple selected, the first name plus `+N`). Pressing it opens the device selection modal. When writing to a USB-only device, its name is shown |
| **Write (Deploy)** | Writes the UI settings to the selected device (see below) |

---

## Deploy (write to the device)

**Write** in the control bar writes the UI settings (Display + LED + Volume + Hold) to the `ui-config.json` of the selected device.

- **Prerequisite**: Helper is connected (except when writing to a USB-only device) and the target device is already selected with the device pill in the control bar. The selection made in the Manage tab carries over when you switch tabs, and if only one Hapbeat is connected over Wi-Fi it is selected automatically
- **Target**: Hapbeat devices only (`duo_wl` / `band_wl`). Sensors, brokers, and the like are excluded automatically
- **Route**: a Wi-Fi (LAN) device is written through Helper with `write_ui_config`. A USB-only device that is not on Wi-Fi is written over USB serial if its firmware supports USB writing (turn on "Settings" for that card in the Manage tab; Helper is not needed in this case). Firmware without USB support needs a Wi-Fi connection
- When several devices are selected, they are written one after another, and progress and success or failure are shown per device

What is written is **the layout of the model being edited** (the device firmware holds only one model's worth).

---

## UI settings dialog (OLED / buttons)

Open it from "UI settings". It sets the OLED brightness and the Hold timing.

![UI settings dialog. 1 OLED brightness / 2 Trigger time / 3 Feedback color / 4 Feedback brightness / 5 OLED display during Hold / 6 Wearing position cycle](@assets/studio/ui-detail-modal-ui.png)

1. **OLED brightness** — Low / Mid / High (applied immediately when selected)
2. **Trigger time** — the time until Hold triggers (slider / presets)
3. **Feedback color** — the advance-notice color (a pure color)
4. **Feedback brightness** — the brightness of the advance notice (0–10)
5. **OLED display during Hold** — ON/OFF of the `"Hold..."` display
6. **Wearing position cycle and LED color** — the order of wearing positions switched by the button's "Position cycle", and the LED color of each position (see below)

### OLED brightness

A 3-level toggle. **The moment you select a level, it is applied immediately to the selected online devices** (`set_oled_brightness`).

| Value | Label | Guide |
|---|---|---|
| 1 | Low | Dark / night (dimmest) |
| 2 | Mid | Normal indoor |
| 3 | High | Bright / display (brightest) |

### Wearing position cycle and LED color (Position cycle)

When a button is assigned "Position cycle", each press switches the wearing position in the order set here. If the current position is not in the list, it goes to the first entry; after the last entry it returns to the first. With an empty list nothing happens. Use "Add position" to add, ↑ / ↓ to reorder, and × to take one out of the list.

The color picker and HEX field on each row set the LED color for that wearing position (the "Wear position" entry in the LED settings only controls on/off and brightness). A rule (`pos_<position>`, priority 5) is created only for positions that have a color; pressing "None" removes the color of that position and returns it to the app connection state color. Taking a position out of the list also removes its color. A position that still has a color but is not in the list appears in a "(not in the list)" row, and "Add to list" puts it back. There can be at most 12 rules across the whole LED.

:::note
Lighting the LED in the wear-position color requires firmware that supports the wear-position rules (`pos_<position>`). The firmware currently published (the 1.0 series of each model) does not read these rules, so setting a color does not light the LED (other rules keep working).
:::

### Hold timing

Designs the advance-notice feedback until a long press (Hold) triggers. After the press, at **Color change starts** the LED switches to the specified color + brightness, then fades linearly to 0 (off) toward the **Trigger time**, where the action triggers.

| Item | Field | Range / unit |
|---|---|---|
| **Trigger time** | `hold_ms` | 300–3000 ms (50 ms steps). Presets 600 / 800 / 1000 / 1200 / 1500 / 2000 |
| **Color change starts** | `hold_feedback_start_ms` | 0 to (trigger time − 50) ms (50 ms steps) |
| **Feedback color** | `hold_feedback_color` | Color picker + HEX (specify a pure color; brightness is a separate axis) |
| **Feedback brightness** | `hold_feedback_brightness` | 0–10 steps (gamma 1.8; independent of the global LED brightness) |
| **Show "Hold..." on OLED while holding** | `hold_show_oled_indicator` | ON/OFF (default OFF, so the position / group display of a short press is not hidden) |

The timeline visualizes "Short press 0–start ms", "Pending start–trigger ms (color → fade out)", and "▾ trigger". From the press until color change starts counts as a short press, and releasing after the color changes but before the trigger time is also equivalent to a short press (no action).

:::caution
The settings in this dialog are **not written to the device until you press Deploy** (except the immediate effect of the OLED brightness).
:::

---

## LED settings dialog

Set the LED colors per condition (rule) according to the state.

![LED settings dialog. 1 Global brightness / 2 Warnings / 3 Wear position / 4 App connection state](@assets/studio/ui-detail-modal-led.png)

1. **Global brightness** — applies to rules without an individual setting (0–10)
2. **Warnings** — enable / color / brightness / blink / fade for each warning condition
3. **Wear position** — on/off and brightness of the wear-position color (the color of each position is set in the UI settings)
4. **App connection state** — enable / color / brightness / blink / fade for Idle and App connected

- **Global brightness** (`globalBrightness`): 0–10 steps. Applies where a rule has no individual setting
- Rules are in 3 groups: **Warnings** (light up with top priority) / **Wear position** (when there is no warning, lights in the color of the current wear position, with priority over the app connection state. Here you only set "Show the wear-position colour" on/off and the brightness (common to all positions); the color of each position is set in the UI settings under "Wearing position cycle and LED color") / **App connection state** (when there is neither a warning nor a wear-position color, switches between Idle ⇄ App connected)
- Each rule: **enable checkbox** / **#priority** (the lower the number, the earlier it fires) / **Color** / **Brightness** (turn on `Per rule` to override) / **Blink (s)** (0–10 in 0.1 steps; 0 = steady) / **Fade** (Smooth / Instant)

**Conditions and factory values**:

| Condition | Display name | Description | Group | Factory color (RGB) | Blink | Fade | Priority |
|---|---|---|---|---|---|---|---|
| battery_critical | Battery critical | Battery ≤5%, will stop soon | Warnings | 128,0,0 | 0.5 s | Smooth | 1 |
| battery_low | Battery low | Battery ≤10%, charging recommended (the Studio LED settings screen shows "≤15%", but the device lights this at 10% or below) | Warnings | 255,120,0 | 2 s | Smooth | 2 |
| wifi_disconnected | Wi-Fi not connected | Not connected to a Wi-Fi router (includes not configured, connecting, and waiting to retry; never lit in AP mode) | Warnings | 255,200,0 | 1 s | Instant | 3 |
| volume_mute | Volume mute | Volume = 0, no vibration | Warnings | 180,0,255 | Steady | Instant | 4 |
| pos_r_wrist / pos_l_wrist etc. | Wear position: right wrist / left wrist etc. | The current wear position matches | Wear position | Right wrist 226,45,63 · left wrist 0,81,109 (255,255,255 for other positions). Brightness 4 (of 10) | Steady | Instant | 5 |
| app_connected | App connected | Receiving CONNECT_STATUS from an app | State | 0,42,255 | Steady | Instant | 6 |
| idle_wifi | Idle | Wi-Fi connected, no app connection | State | 0,255,0 | Steady | Instant | 7 |

---

## Volume settings dialog

Configures the number of volume steps, the direction, and the fixed value for Fix mode. This determines the number and direction of the steps changed by the Duo WL volume knob and the Band WL Volume +/- buttons (Var mode).

![Volume settings dialog. 1 Steps / 2 Direction / 3 Fixed value](@assets/studio/ui-detail-modal-volume.png)

1. **Steps** — the number of volume steps (1–64)
2. **Direction** — ascending / descending
3. **Fixed value** — the volume in Fix mode (0 to steps − 1)

| Item | Field | Range |
|---|---|---|
| **Steps** | `steps` | 1–64 |
| **Direction** | `direction` | Ascending (up = louder) / Descending (up = quieter) |
| **Fixed value** | `default_level` | 0 to (steps − 1). **Fixed to this value in Fix mode** |

---

## Defaults (factory / Reset button)

These are the values for a new state (first boot). All items except orientation are also applied by the "Reset" button. Orientation (Normal / 180°) is not changed by "Reset"; switch it with the Normal / 180° buttons.

| Setting | Default |
|---|---|
| OLED brightness | 3 (High) |
| Hold: trigger time / color change starts | 700 ms / 150 ms |
| Hold: feedback color / brightness | orange `#FF8800` (255,136,0) / raw 35 (about 14%) |
| Hold: OLED indicator | OFF |
| Volume | 10 steps, ascending, fixed value 5 |
| Position cycle | `r_wrist` (right wrist) → `l_wrist` (left wrist) |
| LED color of wear positions | Right wrist `#E22D3F` (226,45,63), left wrist `#00516D` (0,81,109). Brightness 4 (of 10), priority 5 |
| Global LED brightness | 5 (moderate; meant for use near the face) |
| Orientation | Duo = Normal / Band = 180° (flipped) |

---

## Persistence and import / export

- All settings being edited are saved automatically to `localStorage` (`hapbeat-studio-display-v2`) + sessionStorage + IndexedDB (per machine)
- **Deploy** writes the settings of the model being edited to the device's `ui-config.json`
- **Save / Load** exports or imports `ui-config.json` (loading updates only the slot of the matching model)

---

## Related pages

- [Screen layout (overview)](/en/docs/tools/studio/ui-overview/) — the big picture and the common header
- [Manage tab](/en/docs/tools/studio/manage-tab/) — device selection, USB / OTA writing, settings
- [Set up Hapbeat](/en/docs/tools/studio/initial-setup/) — first-time setup
