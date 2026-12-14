---
title: Set Up MQTT Alerts
kind: tutorial
description: Connect three nodes — sensor, broker, and Hapbeat receiver — over MQTT to build a facility alert that always gets noticed, in the shortest path. Written for people new to the Hapbeat SDK.
sidebar:
  order: 7
  label: MQTT Alert Setup
---

When a sensor detects a color (state), it triggers a Hapbeat (wearable device) over MQTT to vibrate and **loop until stopped with a button** — the shortest path to a setup for hospitals and care facilities where the wearer "must be notified."

This page is written for **people who are new to the Hapbeat SDK**, including non-engineers. No programming is required. The work is a one-time Helper install in a **PC terminal (PowerShell on Windows / Terminal on macOS)**; after that, everything is done in the browser with a USB cable.

## Architecture

You bring up and connect three nodes, one after another.

```mermaid
%%{init: {'flowchart': {'useMaxWidth': false, 'htmlLabels': true, 'nodeSpacing': 80, 'rankSpacing': 80}}}%%
flowchart LR
    S["🎨 Sensor<br/>M5 ATOM Lite"] -->|publish<br/>default-topic| B["📡 Broker<br/>M5 AtomS3"]
    B -->|subscribe<br/>default-topic| R["📳 Receiver<br/>Hapbeat"]
```

| Node | Hardware | Column name in the MQTT flow | Job |
|---|---|---|---|
| <span style="white-space:nowrap">🎨 Sensor</span> | M5 ATOM Lite + color sensor | `SENDER` | Detects a color and publishes over MQTT |
| <span style="white-space:nowrap">📡 Broker</span> | M5 AtomS3 | `BROKER` | The MQTT server itself (relays between the 3 nodes); advertises itself via mDNS |
| <span style="white-space:nowrap">📳 Receiver</span> | Hapbeat (Band WL / Duo WL) | `RECEIVER` | Vibrates, shows the alert text on the OLED, and stops with a button |

## What You Need

- **Hapbeat receiver** (Band WL / Duo WL) × 1 or more
- **Broker** (M5 AtomS3) × 1
- **Sensor** (M5 ATOM Lite + color sensor) × 1
- **PC** (Windows / macOS, Chrome or Edge)
- **USB-C cable** (data-capable — charge-only cables do not work)
- **2.4 GHz Wi-Fi LAN** — all four parties, **including the PC used for setup** (3 nodes + PC), must be on the same LAN

:::note[Shipping state]
All devices **ship with firmware already flashed**. You do not need to flash firmware over USB Serial before checking operation (see [Re-flash the firmware](#re-flash-the-firmware)).
:::

## Overall Flow

Follow this page from top to bottom and you go from a clean environment straight through to a working check.

1. **[Step A](#step-a-connect-the-hapbeat-receiver-to-wi-fi)** — Connect the Hapbeat receiver to Wi-Fi (separate page: Getting Started Steps 1–4)
2. **[Step B](#step-b-prepare-the-hapbeat-receiver-for-mqtt)** — Replace the Hapbeat's display for MQTT and deploy a Kit
3. **[Step C](#step-c-prepare-the-broker)** — Connect the broker to Wi-Fi
4. **[Step D](#step-d-prepare-the-sensor)** — Put the sensor on Wi-Fi and map color → event
5. **[Step E](#step-e-verify-operation)** — Check that all 3 nodes are connected → hold up a color and confirm vibration

---

## Step A: Connect the Hapbeat receiver to Wi-Fi

First, confirm that the Hapbeat vibrates on its own. For this part, follow the **common setup guide**.

➡ **Go through Step 1 to Step 4 of <a href="/en/docs/start-here/getting-started/" target="_blank" rel="noopener noreferrer">Getting Started</a>** (it opens in a new tab; when you finish, come back to this tab and go to Step B).

There you do the following:

1. **Step 1** — Install `hapbeat-helper` on the PC (`pipx install hapbeat-helper`)
2. **Step 2** — Open Hapbeat Studio in the browser ([https://studio.hapbeat.com/](https://studio.hapbeat.com/))
3. **Step 3** — Connect the Hapbeat over USB and connect it to Wi-Fi (follow the instructions on the Studio screen)
4. **Step 4** — Play a library waveform and confirm that the Hapbeat vibrates

:::tip[How you know you're done]
You are done when the Hapbeat itself vibrates. Come back to this page with the Hapbeat shown as **online** in Studio's left sidebar.

When you are back, go on to **[Step B](#step-b-prepare-the-hapbeat-receiver-for-mqtt)**. You may unplug the USB cable (from here on you work over Wi-Fi).
:::

---

## Step B: Prepare the Hapbeat receiver for MQTT

The Hapbeat now vibrates after Getting Started, so next you put **alert-specific visuals (OLED display) and a Kit (vibration waveforms)** on it.

### B-1. Replace the OLED display with the MQTT alert layout

The default display written in Getting Started does not include the MQTT connection status. Replace it with the MQTT alert sample JSON.

1. Click <a href="/samples/mqtt-alert/ui-config-band-v2.json" download><code>ui-config-band-v2.json</code></a> to download it (for Band WL)
2. Open Studio's **UI tab** (the `UI / Display etc.` tab at the top of the screen)
3. Press the **Load** button in the control bar and select the JSON you just downloaded
4. When **"Layout loaded."** appears for about 2 seconds right next to the control bar's **Write to device** button, the import is done (if you miss it, the import worked if the preview has changed to the JSON's layout)
5. Confirm that the device name to the left of the control bar's **Write to device** button is this Hapbeat (if not, click it and choose)
6. Click **Write to device**
7. The right end of the first line of the Hapbeat's OLED shows **`[NG]`** (NG because the broker is not connected yet; it changes to **`[OK]`** later). The left side shows the receive restriction state (initially **play all**).

In this sample, the Hapbeat's buttons are assigned the following behavior:

- **Left button**: short press = toggle the OLED display ON/OFF / while held, the ON/OFF state is inverted (returns when released)
- **Center button**: unassigned
- **Right button**: short press = toggle restricted-receive mode ⇄ receive all colors / long press = LED ON/OFF
- **While an alert is sounding**: release any button once, then **hold it for about 1 second** to stop (ack)

### B-2. Create an alert Kit and deploy it to the Hapbeat

The vibration waveforms the Hapbeat plays are stored on the device in units called **Kits**. Here you create one small Kit and put it on the device.

1. Open the **Kit tab** (the `Kit / Vibration Clips` tab at the top of the screen)
2. First, **choose a work folder** (a guide appears; an empty folder to hold the clip WAVs and Kit data is fine). Once chosen, the **template** folder is open in the Clips panel on the left, with the category folders (sine-tones, impact, hand-ui, etc.) closed inside it. For details, see the work-folder section of the [Kit tab](/en/docs/tools/studio/kit-tab/) page
3. Enter a Kit name in the input at the top of the right pane (Kit panel) (e.g. `alert-kit`) → press the **Create** button
4. In the left pane (Clips panel), open the **sine-tones** folder under **template**, choose **80 Hz** and **160 Hz**, and add each to the Kit with the clip's **+ Kit** button
   - Rename the clips on the Kit side: **80 Hz → `urgent`** / **160 Hz → `calm`** (lower frequencies feel stronger, so urgent = 80 Hz / calm = 160 Hz is recommended)
5. Start with the **Amp slider at around 50%**

:::caution[Start with modest intensity]
Strong low-frequency vibration draws a large current on battery power, which can trigger the protection circuit and **power the device off** (it recovers on USB power). Start with **80 Hz / 160 Hz at Amp 50%** and raise it a little at a time if it is not enough. The battery level indicator is only a guide (see the [Q&A cases](/en/docs/support/faq/)).
:::

6. Click the **Deploy** button at the bottom of the Kit panel → it is written to the Hapbeat through Helper

:::note[Save Folder and Deploy]
Deploy does "save locally + send to the device" at the same time. To write only to a local folder, use the **Save Folder** button. For details, see <a href="/en/docs/tools/studio/kit-design/" target="_blank" rel="noopener noreferrer">Create and distribute a Kit</a>.
:::

### B-3. Confirm the Kit is installed and note the Event ID

Confirm that the Hapbeat vibrates and check the Event ID you will use to fire it.

1. Open the **Manage tab** (the `Manage / Config` tab at the top of the screen)
2. Select the target Hapbeat in the left sidebar
3. Click the **Kit sub-tab** in the right pane
4. Press the **⟳ Load list** button at the top
5. After a few seconds the Kit card appears (you should see the `alert-kit` you deployed in Step B-2)
6. Click an Event row in the card → if the **Hapbeat vibrates**, it works
7. **Note the Event ID of each Event row** (e.g. `alert-kit.urgent`), or copy it to the clipboard with the **⎘ (Copy Event ID)** button to the right of the row

:::tip[You paste the Event ID into the sensor in Step D]
You will paste the Event ID you noted into the sensor in **Step D-2 (color → event mapping)**. The format is `<kit-name>.<clip-name>`. Examples: `alert-kit.urgent` / `alert-kit.calm`.
:::

At this point the Hapbeat on its own is ready.

---

## Step C: Prepare the broker

The broker (M5 AtomS3) is the MQTT server. It works with **just the Wi-Fi setting**.

1. Connect the broker (AtomS3) to the PC over USB
2. Switch to Studio's **Manage tab**
3. In the left sidebar's **USB Serial** section, press **＋** to add the AtomS3 (in the browser's COM port selection dialog, choose the AtomS3's port)
4. Press the card's **⚙ Settings** to open a configuration connection (do not check the ☑; checking it moves on to the firmware flashing steps). The firmware is installed at shipment, so you do not need to choose the broker type
5. Press **"Open Wi-Fi setup →"**, then add the SSID and password in the **Wi-Fi** tab and connect (you can pick from the ⟳ Scan candidates)
6. The AtomS3's LCD shows its running status (connected client count, last publish)

:::note[No special MQTT settings are needed on the broker]
Once connected to Wi-Fi, the broker automatically starts as an MQTT server and begins advertising itself via mDNS (`_mqtt._tcp`). If you need to adjust the host name or port, see [Adjust broker host and port](#adjust-broker-host-and-port).
:::

※ If you want to free the PC's port, you may unplug the broker's USB connection from the PC and move it to another USB adapter or power strip.

---

## Step D: Prepare the sensor

### D-1. Connect the sensor to Wi-Fi

1. Connect the sensor (ATOM Lite) to the PC over USB
2. In Studio's **Manage tab** → left sidebar **USB Serial** section → press **＋** to add it
3. Press the card's **⚙ Settings** to open a configuration connection (do not check the ☑; the sensor transmitter type is also set by the shipped firmware)
4. Press **"Open Wi-Fi setup →"**, then connect to the same SSID in the **Wi-Fi** tab
5. After a short wait, the sensor appears as **online** in the left sidebar (Wi-Fi section)

### D-2. Map color → event

1. Select the sensor in the left sidebar
2. Open the **Sensor tab** in the right pane
3. By default, **3 color templates (`red` / `blue` / `yellow`)** are listed. Click each color's card to expand it and edit the following
   - **Key**: the color label (change it if needed)
   - **Event**: paste the **Event ID you noted in Step B-3** (e.g. `alert-kit.urgent`)
   - **Gain**: intensity (slider, 0–100%)
   - **Receiver display**: text shown on the receiver's OLED (`\n` for a line break; e.g. `<red> alert \n occured`)
4. **Tune the thresholds** — hold the object whose color you want to detect against the sensor and, while watching the live values, adjust each color's **Color thresholds** (min / max). Pressing **Capture current value** fills in the current value ± the "Capture ±" range (default 20)
5. Press the **Save to device** button at the bottom → it is written to the sensor

:::note[If the templates do not appear]
If the 3-color templates do not appear, for example on a unit that previously saved a different mapping, you can import a two-color setup (red and blue) from the sample JSON. It does not include yellow, so add it with **+ Add detected color** if you need it. Download <a href="/samples/mqtt-alert/sensor-mapping.json" download><code>sensor-mapping.json</code></a>, import it with the **⤒ Load JSON** button at the bottom of the Sensor tab (on the same row as **⤓ Save JSON** and **Save to device**), and then press **Save to device**.
:::

---

## Step E: Verify operation

### E-1. Check that the 3 nodes are connected in the MQTT flow

1. Make sure all 3 nodes are connected to Wi-Fi and powered on
2. In Studio's **Manage tab**, select any node → open the **MQTT sub-tab**
3. In the 3 columns of the **MQTT flow** (SENDER / BROKER / RECEIVER), confirm that the devices sit in solid frames and no gray dashed frame remains (a red broker frame means it is stopped)
4. If the top right of the Hapbeat's OLED has changed to **`[OK]`**, the receiver has connected to the broker correctly

### E-2. Hold up a color and confirm vibration

1. Hold a **red object** against the sensor
2. Expected behavior:
   - The sensor detects `red` → publishes over MQTT
   - The publish count on the broker's LCD increases
   - **The receiver (Hapbeat) vibrates** + text appears on the OLED + it loops
3. To stop it, **release the Hapbeat's button once, then hold it for about 1 second** (to prevent accidental presses, it is "release → hold ~1 s", not an immediate ack)

🎉 If it works up to here, the minimum MQTT alert setup is complete.

---

## Additional Settings (Optional)

These are items to adjust only when you need them, after the basic operation check.

### Name the device

When you run several Hapbeats, giving each a name makes them easy to tell apart.

- Manage tab → select the target device → **Settings sub-tab** → **Device identity** → edit the name → **Change**

### Use different topics

By default, one topic (`default-topic`) is shared, but if you use a separate topic per floor or department, only specific Hapbeats can be made to sound the alert.

- **Sensor side**: register a topic in the sensor transmitter's **MQTT tab** → choose it in the **Sensor tab** under **Send topic** (for the whole sensor). To vary it per color, check "Send to individual topic(s)" on that color's card
- **Receiver side**: target Hapbeat's **MQTT sub-tab** → check the topics to subscribe to under **Receive topic**

### Change how the alert sounds

- Hapbeat's **MQTT sub-tab** → **Alert behavior**
  - **Behavior**: "Loop (hold button to stop)" (default) / "Once"
  - **Stop hold time**: default 1000 ms (long, to prevent accidental stops)

### Restricted-receive mode (react only to important colors)

You can switch to a mode in which only colors flagged "critical" sound.

- If you assign the `limit_toggle` action to a Hapbeat button, you can switch **restricted ⇄ all** with the device button
- Only colors with **Critical** turned ON in the sensor's rows sound when the receiver is in restricted mode

### Adjust broker host and port

Normally unnecessary, but if you want to avoid host conflicts, for example when several brokers coexist:

- Broker's **MQTT sub-tab** → **Fixed host octet** (default `10`) / **Port** (default `1883`) → **Update** (a port change takes effect after a restart)

### Re-flash the firmware

The firmware is flashed at shipment, but if you want a different version or a different board, you can flash it over USB Serial.

- **Manage tab** → in the left sidebar's **USB Serial** section, tick ☑ the device to flash → **Firmware sub-tab**
- Type tab (DuoWL / BandWL / Peripheral) → Hardware Version → choose the firmware and version → **Write to the N selected devices** button (when 0 devices are ticked, the button stays as "Serial write", cannot be pressed, and "⚠ No flash target selected" is shown)
- For details, see the <a href="/en/docs/tools/studio/initial-setup/" target="_blank" rel="noopener noreferrer">initial setup page</a>

---

## Sample Config Files

Ready-to-try templates are distributed. Click to download.

- **Sensor mapping**: <a href="/samples/mqtt-alert/sensor-mapping.json" download><code>sensor-mapping.json</code></a> (a two-color example: `red`=urgent/critical, `blue`=calm)
  → Import it with **⤒ Load JSON** in the Sensor tab, then fine-tune the RGB thresholds while watching the live values. Change `event_id` to match your receiver's Kit
- **Receiver display layout (for Band WL)**: <a href="/samples/mqtt-alert/ui-config.json" download><code>ui-config.json</code></a> (an example showing name, app connection state, battery, and restricted-mode indicator)
  → **UI tab → Load → Write to device**
- **Band WL example (with MQTT status)**: <a href="/samples/mqtt-alert/ui-config-band-v2.json" download><code>ui-config-band-v2.json</code></a> (for Band WL; an example showing the MQTT connection status `[OK]` / `[NG]`)
  → **UI tab → Load → Write to device**

> ⚠️ The samples are in a format Studio 1.0 can load. `event_id` is not tied to the distribution, so replace it with your own Kit's event names.

## Troubleshooting

| Symptom | Fix |
|---|---|
| The top right of the Hapbeat's OLED never shows `[OK]` | Are all 3 nodes on the same Wi-Fi? / Is the broker running and advertising via mDNS (check on the AtomS3 LCD)? / Is "Auto-discover broker" ON in the receiver's **MQTT sub-tab** (or enter the host and port manually)? |
| Holding up the sensor does not fire the receiver | Do the sensor's **Send topic** and the receiver's **subscribe topic** match (both default to `default-topic`)? / Does `event_id` exist in the receiver's Kit (is it the value you checked in Step B-3)? / Is the **Target** of each color's card empty (empty = all receivers)? |
| The receiver stops too quickly / never stops | Is Alert behavior set to "Loop"? / The stop hold time / Hold the button **after releasing it once** |
| Some colors don't play in restricted mode | Is that color's **Critical** ON? Colors that are not critical do not play in restricted mode |
| The same color fires too often | Lengthen that color's **Resend interval** (while the color continues, the same event is resent at this interval; default 4000 ms) |

Implementation note: The sensor/receiver/broker config UI is `src/components/devices/NodeConfigSections.tsx` (`MqttConfigSection` / `SensorMappingSection` / `BrokerConfigSection`). For command specs, see the contracts `specs/serial-config.md` (`set_broker_host` / `set_recv_topics` / `set_alert_mode` / `set_sensor_mapping`) and `specs/mqtt-transport.md` (broker discovery, payload, alert lifecycle).
