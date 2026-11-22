---
title: Manage tab
kind: reference
sidebar:
  order: 303
description: "Complete reference for Hapbeat Studio's Manage tab: device discovery, Wi-Fi, configuration, Kits, playback tests, firmware, OTA, and USB flashing."
---

The **Manage tab** (*Config*) is the device-management workspace. Discover and select devices in the **sidebar**, then configure, update, and test the selected device in the **detail pane**. Most LAN actions require [hapbeat-helper](/en/docs/tools/helper/getting-started/) and an online device.

## At a glance

![Manage tab overview. Labels: tabs, device selection, section selection, rescan, USB add.](@assets/studio/manage-tab-overview.png)

1. **Tabs** — Editor / Scene / Kit / UI / Manage.
2. **Device selection** — check or click a card.
3. **Sections** — Wi-Fi / Settings / Kit / Playback test / Firmware.
4. **Refresh** — asks Helper to rescan.
5. **USB add** — adds a directly connected USB device.

## Sidebar: device list

### LAN devices

LAN devices discovered through mDNS and UDP broadcast appear as cards.

- Green dot means online. A red **×** marks offline. A device that stays offline for about 10 seconds disappears from the list automatically (the **×** also hides it manually). Right after Studio opens, devices seen offline in the past are not shown at first. It returns automatically when the device reconnects.
- Check boxes allow multi-selection. Click selects one; Ctrl adds; Shift selects a range. Wi-Fi and OTA use the selected target set.
- Cards show role badges (RECEIVER / SENDER / BROKER / TRANSMITTER), a Hapbeat pill, an AP pill when applicable, IP / device address, and firmware version.
- OTA cards show `⚡ OTA [phase] N%`, then success or failure.

The first device is selected automatically and shown in the detail pane.

### USB Serial devices

USB devices work through Web Serial and do not need Helper.

- Use **+** to add a device; browser permission is requested only on first selection.
- Cards use `#number` because the browser cannot expose COM-port names. Use `↻ Identify` (`get_info`) to retrieve device name and firmware.
- The ⓘ in the header explains how to read the USB cards. With two or more devices, all / clear selects or clears them all (legend: "☑ = write target (applies to flashing and bulk settings)").
- **⚙ Settings**: turns the configuration connection on or off (one device only; the card with it on has a green frame, and turning on another card turns this one off).
- **↻ Identify**: retrieves name and firmware with `get_info`.
- **☑**: selects write targets (flashing and bulk settings write only to checked devices). Select multiple devices for parallel flashing in the Firmware section.
- Cards show waiting, writing, complete, or failed state.

Without Helper, the pane explains that LAN discovery, configuration, OTA, and Kit deployment are unavailable while USB Serial remains usable. With Helper connected but no device found, it displays discovery progress.

## Onboarding wizard

When no device is selected, the detail pane shows the three-step first-setup wizard:

1. **Choose a USB device** — connect USB, add the card with `+`, and check its ☑ (it moves to step 2 automatically). To only configure a device that already has firmware, connect with "⚙ Settings" and it goes to step 3 (ESP-NOW-only devices skip step 3 and go to the details).
2. **Flash firmware** — choose the type (DuoWL / BandWL / Peripheral) and Hardware Version, pick the firmware, and use Serial flash. Completion moves to step 3.
3. **Configure Wi-Fi** — press "Open Wi-Fi setup →" to open the Wi-Fi tab, then register the SSID and password.

## Detail header and section availability

The header shows name, selected state, role / AP badge, IP, firmware + build SHA, device address (`player_N/pos_xxx/group_N`), and offline state.

- When newer firmware is available, a "vXX available" chip appears next to `fw` (clicking it opens the Firmware tab).
- **Saved data**: the state of saved data reported by 1.x firmware (OK / version mismatch). On a version mismatch it can be erased with "Reset…" (with confirmation; it cannot be undone).
- **Read from device** calls `get_info`, Wi-Fi state, and profiles; receivers also read AP status.
- **Restart** calls `reboot`; some `set_*` changes take effect only after restart.

| Role | Available sections |
| --- | --- |
| receiver (UDP) | Wi-Fi / Settings / Kit / Playback test / Firmware |
| receiver (MQTT) | Wi-Fi / Settings / MQTT / Kit / Playback test / Firmware |
| receiver (DuoWL v4, ESP-NOW stream only) | ESP-NOW / Audio / EQ / DSP / Firmware |
| ESP-NOW stream receiver | ESP-NOW / Firmware |
| sensor | Wi-Fi / Settings / MQTT / Sensor / Firmware |
| broker | Wi-Fi / Settings / MQTT / Firmware |
| transmitter | ESP-NOW / Firmware |

BandWL v5 (and firmware with the PWM build) gets a "PWM (experimental)" tab at the end.

- **Audio**: gain stage, A-V delay
- **EQ**: EQ
- **DSP**: DRC / 3D / beep / AGC

The Settings tab shows "Gain settings (DuoWL v4)" on DuoWL v4, and a haptic EQ section for software-EQ firmware.

The page switches to Wi-Fi automatically when it detects disconnected Wi-Fi; ESP-NOW receivers switch to ESP-NOW.

## Wi-Fi

The Wi-Fi section displays current connection state, SSID, IP, RSSI, and channel. `list_wifi_profiles` lists profiles with active mark, SSID, password indicator, Connect, password-only Edit, and Delete.

- Add a profile up to the device limit; refresh list or clear all (`clear_wifi`, confirmation required).
- Helper can scan the host OS for SSID candidates, ordered by signal strength. Opening Add automatically scans; `⟳ Scan` repeats it.
- Use `set_wifi` for add-and-connect or update-and-connect. With multiple checked USB Serial devices, **⚡ Write to the selected N devices (sequential)** applies the same Wi-Fi settings one device at a time (each device restarts after applying).
- Switch STA ⇄ AP, and set / clear an 8–63-character AP password. An open AP is unsuitable for public environments.
- AP mode needs firmware ≥ v0.1.0. Changing AP / normal mode asks for confirmation and restarts the device. In AP mode, if no client stays connected for 10 minutes, the device returns to STA mode automatically.

Restart the device after changing Wi-Fi.

## Settings

- **Name**: up to 32 characters through `set_name`; input history is offered.
- **Address**: `[prefix/]player_N/pos_xxx/group_N`; set optional prefix, player 1–99, position, and group 1–99 (default 1; it becomes the trailing `/group_N`), then apply with `set_address`.
- **UI Config**: choose `ui-config.json` and call `write_ui_config`. For visual editing, use the [UI tab](/en/docs/tools/studio/ui-tab/).
- **Debug information**: `get_debug_dump` shows battery, volume, ESP-NOW, Wi-Fi, application connection, audio, and firmware runtime / heap data.

## Kit

The Kit section manages Kits already installed on the device.

- Refresh with `kit_list`; each Kit expands to show version, event count, and Delete (`kit_delete`, confirmation).
- Click a `> FIRE` install-clip Event to test with `preview_event`; copy its Event ID for mappings.
- `♪ CLIP` stream-clips are display-only here because they play only through SDK streaming.
- The amp value is shown from the Kit manifest's `clip_gain`. `amp ?` appears for a Kit deployed before 1.0 or on firmware older than 1.0 (a warning appears above the Kit list). Update the firmware and deploy the Kit again.

## Playback test

### Streaming test (♪ CLIP)

The **Quick test ▶ 100 Hz · 1 s** streams a 100 Hz sine wave for one second without using a Kit or a sound folder. Browse a local WAV folder and stream it to selected LAN devices. The UI supports folder breadcrumbs, `📁 ..`, keyboard, double-click, and drag navigation; play / stop / pause / resume; seeking; and playback position. The **Gain** slider (0–100%) is a live CLIP multiplier and does not affect FIRE. Selecting only USB devices shows an unsupported warning.

### Command test (> FIRE)

Enter an Event ID (last five inputs are remembered), then send **PLAY** (`preview_event`, gain 1.0; the device does not read the manifest's `clip_gain`, so it plays the device's WAV as it is), **STOP**, or **PING**. For broadcast tests, enter Target such as `player_1`, `*/chest`, or empty for all devices and use PLAY ALL / STOP ALL.

## Firmware

Choose a source, type, Hardware Version, firmware, and transport, then write firmware over LAN or USB.

- **Firmware library**: production uses GitHub Releases; development uses `.pio` builds. Narrow down by type tab (DuoWL / BandWL / Peripheral) → **Hardware Version** (v3 / v4, etc.) → the grid of firmware that fits that board, then select the current or an archived version. Version, role, transport, board, release date, and artifact sizes are shown. ESP-NOW firmware is collapsed by default; open "ESP-NOW firmware" only for a device you have decided to use with ESP-NOW (it is open from the start for a device already running on ESP-NOW). The version picker shows only the three newest versions and opens the rest with "N more ▾". Writing an archived (non-latest) version shows a confirmation dialog. If the firmware series (the leading number) differs from the device's current series, a "The firmware series will change" notice appears; if the app's SDK and Helper series are at least the firmware series, every feature works. Close it with "Confirmed".
- **Local `.bin`**: choose any binary; its handle is retained in IndexedDB. A merged image is automatically sliced to its application section.
- **Wi-Fi OTA**: writes selected firmware over LAN and restarts automatically. Multiple LAN devices are written sequentially. A stalled progress line after 3 seconds offers Cancel to drain the TCP session.
- **USB Serial**: writes directly without Wi-Fi. Multiple selected ports write in parallel. Erase-before-write and Flash erase warn because Wi-Fi profiles and names are removed. Re-select COM port to change target.

Studio validates board mismatch before write. OTA validates chip ID and image form before upload.

## ESP-NOW, MQTT, and Sensor

- **ESP-NOW**: configure channel **1 / 6 / 11** consistently across transmitter and every receiver. Receivers set default Gain 0–1; transmitters set input level 0–100; press **Update** to apply. Receivers also have "Display / power settings" (OLED brightness, auto turn-off, wake source, status LED, low-battery display) and a reception status view, and transmitters have "SOLID48 transmit tuning" (Opus complexity, playback buffer).
- **MQTT**: broker host / port, client list and connection status, topic registry, message metrics, and connection flow. See [MQTT alerts](/en/docs/tools/studio/mqtt-alerts/).
- **Sensor**: live sensor values and input-to-Event-ID mapping with a live adjustment view.

## Dependencies and persistence

- Without Helper, LAN discovery, configuration, OTA, and Kit deployment cannot run. Some operations fail if the Helper version is below 0.5.0 (the header pill shows "needs update").
- Offline devices disable `get_*` / `set_*` calls. Serial configuration opens one master connection at a time, while checked cards can flash in parallel.
- Some features depend on role and firmware: AP mode requires ≥ v0.1.0, and Kit amp display needs a Kit deployed with firmware 1.0 or later.
- OLED brightness is changed in the UI tab's "UI settings (OLED / buttons)" (for ESP-NOW-only receivers, in "Display / power settings" of the ESP-NOW tab).

Device configuration—Wi-Fi profiles, name, address, AP, OLED brightness, MQTT, and sensor mapping—persists in device **NVS**. Studio UI state and input history persist per machine in `localStorage`; selected `.bin` and streaming-folder handles use IndexedDB.

## Related pages

- [Set up Hapbeat](/en/docs/tools/studio/initial-setup/)
- [MQTT alerts](/en/docs/tools/studio/mqtt-alerts/)
- [Studio overview](/en/docs/tools/studio/ui-overview/)
- [Kit tab](/en/docs/tools/studio/kit-tab/)
