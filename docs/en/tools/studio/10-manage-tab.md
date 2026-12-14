---
title: Manage tab
kind: reference
sidebar:
  order: 303
description: "Complete reference for Hapbeat Studio's Manage tab (Config): the device discovery sidebar, the Wi-Fi / Settings / Kit / Playback test / Firmware sections, OTA, and USB flashing."
---

The **Manage tab** (subtitle *Config*) is the center of device management. Use the **sidebar** on the left to discover and select devices, and the **detail pane** on the right to configure, update the firmware of, and test the selected device.

Most operations require a [hapbeat-helper](/en/docs/tools/helper/getting-started/) connection and the target device being **online** (buttons are disabled while it is offline).

## At a glance

![The whole Hapbeat Studio Manage tab. The numbers match the legend below (1 tab switch / 2 device selection / 3 section switch / 4 rescan / 5 add USB)](@assets/studio/manage-tab-overview.png)

1. **Tab switch** — switches between Editor / Scene / Kit / UI / Manage (Manage is the current one).
2. **Device selection** — check or click a card to select the target.
3. **Section switch** — Wi-Fi / Settings / Kit / Playback test / Firmware.
4. **Rescan** — asks Helper to discover devices again (Refresh).
5. **USB add** — adds a USB-connected device (`＋`).

Note: the image is a demo display (anonymous sample data; the SSID, IP, and device names are not real).

## Sidebar (device list)

![The sidebar. 1 device selection / 2 rescan / 3 add USB](@assets/studio/manage-detail-sidebar.png)

1. **Device selection** — check to select several; click to show the details.
2. **Rescan** — asks Helper to rescan (Refresh).
3. **USB add** — adds a USB-connected device (`＋`).

### Header

- **Devices**, the number of detected devices, and `(N selected)` when several are selected.
- **⟳ (Rescan)**: asks Helper to rescan (UDP broadcast PING → fetches the device list again). The button is just the ⟳ icon; hovering shows "Run device discovery again".

### Wi-Fi (LAN devices)

LAN devices discovered through mDNS and UDP broadcast appear as cards.

- **Online**: green dot. **Offline**: red **✕**. A device that stays offline for about 10 seconds disappears from the list automatically (the ✕ also removes it manually). Right after Studio opens, devices seen offline in the past are not shown at first. It returns automatically when the device reconnects.
- **Check boxes** select several devices (Explorer-like: click = select only that one / Ctrl = add / Shift = range). The selection is the target for Wi-Fi and OTA batch operations.
- Cards show a **role badge** (RECEIVER / SENDER / BROKER / TRANSMITTER), a purple **Hapbeat** pill for a Hapbeat device, an orange **AP** pill in AP mode, and the **IP / device address / firmware version**.
- While OTA is running, a progress line (`⚡ OTA [phase] N%`) appears. When it finishes it shows "✓ OTA complete — restarting…" and disappears automatically once the device comes back online after the restart. If it fails, "✗ OTA failed: reason" stays.

The first time, the first device is selected automatically and its details appear in the right pane.

### USB Serial

Devices connected directly by USB cable. Helper is not needed (Web Serial API).

- Use **＋** to add a USB device (the browser permission dialog appears only the first time; afterwards the device appears automatically).
- Each card is identified by `#number` (the browser cannot get COM-port names, so use `↻ Identify` (get_info) to get the name / firmware and tell them apart).
- The ⓘ in the header explains how to read the USB cards. With two or more devices, all / clear selects or clears them all (legend: "☑ = flash / bulk-settings target").
- **⚙ Settings**: turns the configuration connection on or off (one device only; the card with it on has a green frame, and turning on another card turns this one off).
- **↻ Identify**: gets the name and firmware with get_info.
- **✕**: closes this card and revokes the COM-port permission. You normally do not need it (unplugging the USB cable removes the card). Use it only to remove a COM port that is not a Hapbeat and was added by mistake.
- **☑**: selects write targets (flashing and bulk settings write only to checked devices). Select several and use **parallel flashing** in the Firmware section.
- Each card shows the flashing / settings state (waiting / writing / complete / failed).

### Empty states

- Helper not connected: `Helper disconnected` + `hapbeat-helper start` (USB Serial remains usable).
- Helper connected but no device: `Discovering…`.

---

## Onboarding wizard

When no device is selected, the right pane shows a **three-step first setup** ([Initial Setup](/en/docs/tools/studio/initial-setup/)).

1. **Select a USB device**: connect by USB, add the card with `＋`, and check its ☑ (it moves to Step 2 automatically). To only configure a device that already has firmware, connect with "⚙ Settings" and it goes to Step 3 (ESP-NOW-only devices skip Step 3 and go to the details).
2. **Flash firmware**: choose the type (DuoWL / BandWL / Peripheral) and Hardware Version, pick the firmware, and press "Write to N selected devices". Completion moves to Step 3 automatically.
3. **Wi-Fi setup**: press "Open Wi-Fi setup →" to open the Wi-Fi tab, then register the SSID / password.

---

## Device detail header

![The device detail header and section switch. 1 load from device / 2 restart / 3 section switch](@assets/studio/manage-detail-header.png)

1. **Load from device** — gets get_info / Wi-Fi status / profiles.
2. **Restart** — reboot.
3. **Section switch** — Wi-Fi / Settings / Kit / Playback test / Firmware.

At the top of the selected device are its name, the **SELECTED** pill, role / AP badge, IP, the `fw` version (+ build SHA), the device address (`player_N/pos_xxx/group_N`), and the offline state.

- When newer firmware is available, a "vXX available" chip appears next to `fw` (clicking it opens the Firmware tab).
- **Stored data**: the state of stored data reported by 1.x firmware (OK / format mismatch). On a mismatch it can be erased with "Reset…" (with confirmation; it cannot be undone).

- **⟳ Load from device**: gets `get_info` / `get_wifi_status` / `list_wifi_profiles` (receivers also get `get_ap_status` / `get_oled_brightness`). For a USB-connected device, it re-reads all the settings.
- **Restart**: `reboot` (some `set_*` changes take effect only after a restart).

## Section layout

The sections depend on the role and the transport.

| Role | Sections |
|---|---|
| receiver (UDP) | Wi-Fi / Settings / Kit / Playback test / Firmware |
| receiver (MQTT) | Wi-Fi / Settings / MQTT / Kit / Playback test / Firmware |
| receiver (DuoWL v4, ESP-NOW stream only) | ESP-NOW / Audio / EQ / DSP / Firmware |
| receiver (ESP-NOW stream only) | ESP-NOW / Firmware |
| sensor | Wi-Fi / Settings / MQTT / Sensor / Firmware |
| broker | Wi-Fi / Settings / MQTT / Firmware |
| transmitter | ESP-NOW / Firmware |

BandWL v5 (and firmware with the PWM build) gets a "PWM (experimental)" tab at the end.

- **Audio**: gain stage, A-V delay
- **EQ**: EQ
- **DSP**: DRC / 3D / beep / AGC

The Settings tab shows "Gain settings (DuoWL v4)" on DuoWL v4, and a haptic EQ section for software-EQ firmware.

When Studio detects disconnected Wi-Fi, it switches to the Wi-Fi section automatically (ESP-NOW stream receivers switch to the ESP-NOW section).

---

## Section: Wi-Fi

![The Wi-Fi section. 1 saved-profile actions / 2 add / 3 Wi-Fi mode switch / 4 AP password](@assets/studio/manage-detail-wifi.png)

1. **Saved-profile actions** — connect / edit / delete.
2. **Add** — adds a new profile (list refresh and clear all are in the same row).
3. **Wi-Fi mode switch** — STA ⇄ AP.
4. **AP password** — Set / Clear (open).

- **Current connection**: connected / disconnected, SSID, IP, RSSI, channel.
- **Profile list** (`list_wifi_profiles`): each row has the active mark (●) / SSID / 🔒 (password set) / **Connect** (`connect_wifi_profile`) / **Edit** (password only; the SSID cannot be changed) / **Remove**.
- **＋ Add profile** (disabled at the maximum number) / **⟳ Refresh list** / **Clear all** (`clear_wifi`, with confirmation).
- **Add / edit form**:
  - **SSID**: candidates found by Helper's OS scan on the PC (ordered by signal strength) are shown in a dropdown. **⟳ Scan** (`scan_wifi`) runs automatically when the form opens. The SSID is fixed when editing.
  - **Password**: show / hide toggle. When editing, leave it empty to keep the current password.
  - **Add & connect / Update & connect** (`set_wifi`): the list is fetched again afterwards.
  - **⚡ Write to N selected devices (sequentially)**: when several USB Serial devices are checked, applies the same Wi-Fi settings one device at a time (each device restarts after applying).

Restart the device after changing Wi-Fi.

### Wi-Fi mode (STA / AP)

- Shows the current mode + **⟳ Refresh** (`get_ap_status`).
- **Switch to AP mode** / **Return to normal mode (STA)** (both with confirmation, and a restart).
- **AP password**: 8–63 characters with `set_ap_pass`; leave it empty and press Clear for `clear_ap_pass` (open AP). An open AP lets anyone connect, so it is not recommended in public environments.
- AP mode requires firmware ≥ v0.1.0 (the mode field of `get_info`).
- In AP mode, if no client is connected for 10 minutes in a row, the device returns to STA mode automatically.

---

## Section: Settings

![The Settings section. 1 rename / 2 address / 3 write UI Config / 4 fetch debug info](@assets/studio/manage-detail-settings.png)

1. **Rename** — set_name.
2. **Address** — prefix / player / position / group.
3. **Write UI Config** — choose `ui-config.json` and write it.
4. **Fetch debug info** — lists the get_debug_dump result.

### Device identity

- **Name** (up to 32 characters, `set_name`; input history is offered in a datalist).
- **Address** (`[prefix/]player_N/pos_xxx/group_N`):
  - **prefix** (optional, history completion) / **player** (1–99) / **position** (choose from `pos_xxx`) / **group** (1–99, default 1; it becomes the trailing `/group_N` of the address).
  - Applied with `set_address`. The current value is shown as `Current: ...`.
- **Restart** (some `set_*` changes take effect only after a restart).

### UI Config

Choose `ui-config.json` with "Browse…" and press "Write" (`write_ui_config`). This field appears only in the settings tab of a receiver. Note: when working from the Display editor, the write button of the [UI tab](/en/docs/tools/studio/ui-tab/) is more convenient.

### Debug info

**Fetch** (`get_debug_dump`) lists the battery / volume / ESP-NOW / Wi-Fi / app connection / audio / FW (uptime, heap), and so on.

---

## Section: Kit

![The Kit section. 1 load list / 2 FIRE test / 3 copy Event ID](@assets/studio/manage-detail-kit.png)

1. **Load list** — kit_list.
2. **FIRE test** — click to send `preview_event`.
3. **Copy Event ID** — for pasting into a sensor mapping and the like.

(`♪ CLIP` plays only through streaming and cannot be sent from here.)

Manages the Kits already installed on the device.

- **⟳ Load list** (`kit_list`).
- Each Kit is collapsible (version, `N events`, **Delete** (`kit_delete`, with confirmation)).
- **`> FIRE` install-clips**: click an Event to test it (`preview_event`). Its Event ID can also be copied.
- **`♪ CLIP` stream-clips**: they play only through the SDK stream, so they cannot be sent from here (display only).
- The amp value is shown from the Kit manifest's `clip_gain`. `amp ?` appears for a Kit deployed before 1.0 or on firmware older than 1.0 (a warning appears above the Kit list). Update the firmware and deploy the Kit again.

---

## Section: Playback test

![The Playback test section. 1 choose a folder / 2 stream playback / 3 FIRE send test](@assets/studio/manage-detail-test.png)

1. **Choose a folder** — browse a WAV folder.
2. **Stream playback** — plays a CLIP live (play / pause / seek).
3. **FIRE send test** — PLAY / STOP / PING.

### Streaming test (♪ CLIP)

Browse a local folder, choose a WAV, and stream it live to the selected devices.

- **Quick test ▶ 100 Hz · 1 s**: streams a 100 Hz sine wave for one second without using a Kit or a sound folder.
- Choose a folder with "Browse…", move with the breadcrumbs and `📁 ..`; keyboard, double-click, and drag operations are supported.
- **▶ Play stream / ■ Stop / ⏸ Pause / ▶ Resume**, a seek slider, and the playback position.
- **Gain slider** (0–100%): a live multiplier for CLIP playback (it does not affect FIRE).
- With several LAN devices selected, they are streamed to at the same time.

### Command test (> FIRE)

- Enter an **Event ID** (the last five inputs are offered in a datalist, for example `impact.damage`).
- To the selected devices: **▶ PLAY** (`preview_event`, gain=1.0; the device does not read the manifest's `clip_gain`, so it plays the device's WAV as it is) / **■ STOP** / **PING** (RTT measurement, times out after 3 seconds).
- Broadcast: enter a **Target** (for example `player_1`, `*/pos_chest`, `*/*/group_2`; empty = all) and use **▶ PLAY ALL** / **■ STOP ALL**.

---

## Section: Firmware

![The Firmware section. 1 refresh library / 2 type / 3 Hardware Version / 4 firmware grid / 5 choose a local .bin / 6 Wi-Fi OTA write](@assets/studio/manage-detail-firmware.png)

1. **Refresh library** — fetches again from Releases / builds (⟳ Refresh).
2. **Type** — DuoWL / BandWL / Peripheral.
3. **Hardware Version** — v3 / v4, and so on.
4. **Firmware grid** — choose from the firmware that fits that board.
5. **Choose a local .bin** — select any `.bin`.
6. **Wi-Fi OTA write** — writes over the LAN (several devices one after another).

Covers choosing the firmware source, OTA, USB Serial writing, choosing the version, and board verification.

### Firmware library

- Production comes from GitHub Releases and development from `.pio` builds (**⟳ Refresh**).
- Narrow down by **type tab** (DuoWL / BandWL / Peripheral) → **Hardware Version** (v3 / v4, etc.) → the grid of firmware that fits that board.
- ESP-NOW firmware is collapsed by default. Open "ESP-NOW firmware" and choose from it only for a device you have decided to use with ESP-NOW (it is open from the start for a device already running on ESP-NOW).
- Details after selecting: version, role, transport, and board. The **version picker** can also choose an archived version (a downgrade; a warning is shown). The release date and artifact sizes (OTA app / SERIAL full) are shown.
- The version picker shows only the three newest versions and opens the rest with "N more ▾".
- Writing an archived (non-latest) version shows a confirmation dialog.
- If the firmware series (the leading number) differs from the device's current series, a "The firmware line changes" notice appears. If the app's SDK and Helper series are at least the firmware series, every feature works. Close it with "Got it".

### Local .bin

Write any `.bin` by specifying it directly (`Browse…`; the handle is kept in IndexedDB). For Wi-Fi OTA, even if you choose a merged image, only its app section is automatically cut out and sent. USB Serial write needs a merged image (the whole image including the bootloader).

### Wi-Fi OTA write

- Overwrites the selected firmware over the LAN (automatic restart).
- With several LAN devices selected, they are written **in sequence** (`OTA write (N devices)`).
- When progress stalls for 3 seconds or more, a stall warning and a **Cancel** button appear (it drains the TCP session).
- Progress and results are kept even if you switch devices or tabs (a page-singleton OTA controller).

### USB Serial write

- Writes directly over USB (no Wi-Fi needed; a Web Serial-capable browser).
- With several ports selected, they are written **in parallel**.
- **Erase option** (erase everything before writing) / **Erase Flash** (chip erase): a warning says that Wi-Fi settings, the name, and so on are erased too.
- **Reselect COM port** switches the write target.

**Board mismatch confirmation**: when the board declared by the firmware differs from the board reported by the device, a confirmation dialog appears (one device at a time for a single write, a list of targets for several). An OTA image is checked for chip ID and format before it is sent.

---

## Section: ESP-NOW / MQTT / Sensor

- **ESP-NOW** (stream receiver / transmitter): set the channel to **1 / 6 / 11** (the same on the transmitter and every receiver). Receivers set the default gain (0–1) and transmitters set the input level (0–100); then press **Update**. Receivers also have "Display & power" (OLED brightness, auto off, wake source, status LED, low-battery display) and a reception status view, and transmitters have "SOLID48 transmitter tuning" (Opus complexity, playback buffer).
- **MQTT** (sensor / broker / receiver-MQTT): broker host / port, client list and connection status, topic registry, message metrics, and a connection flow diagram. For the setup steps, see [Set Up MQTT Alerts](/en/docs/tools/studio/mqtt-alerts/).
- **Sensor** (sensor): the current sensor values (r/g/b/clear and so on), the input → Event ID mapping table, and a live adjustment view.

---

## Dependencies and limits (Helper / online)

- Without a **Helper connection**, LAN discovery, configuration, OTA, and Kit deployment cannot run. If a 0.x Helper is below 0.5.0, the header pill shows "Helper update required" and streaming playback from Studio produces no sound. With a 1.x Helper, availability is decided per feature, and guidance appears only where a feature is missing (e.g. "Initialize…" for saved data shows "Update Helper to reset").
- `get_*` / `set_*` calls to an **offline** device are disabled.
- **The serial connection for configuration is one device at a time** (a single master). Selecting several write targets, however, is done independently with each card's check, and they can be flashed in parallel.
- Some features depend on the role / firmware version (AP mode = fw ≥ v0.1.0, Kit amp display = a Kit deployed with firmware 1.0 or later).
- OLED brightness is changed in the UI tab's "UI settings (OLED / buttons)" (for ESP-NOW-only receivers, in "Display & power" of the ESP-NOW tab).

## Persistence

- **Device configuration** (Wi-Fi profiles / name / address / AP / OLED brightness / MQTT / sensor mapping) is stored in the device's **NVS** and kept across restarts.
- **Studio-side UI state** such as the selected section, input history, and test settings is stored in `localStorage` (per machine).
- Handles of the selected `.bin` and the streaming folder are stored in IndexedDB and used again next time.

---

## Related pages

- [Initial Setup](/en/docs/tools/studio/initial-setup/) — first setup after you get the device (the onboarding wizard)
- [Set Up MQTT Alerts](/en/docs/tools/studio/mqtt-alerts/) — building sensor → broker → Hapbeat
- [UI Overview](/en/docs/tools/studio/ui-overview/) — the overall picture and the shared header
- [Kit tab](/en/docs/tools/studio/kit-tab/) — creating and deploying Kits
