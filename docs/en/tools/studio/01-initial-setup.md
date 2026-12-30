---
title: Initial Setup
kind: howto
description: One-time setup after receiving your Hapbeat — USB Serial connection → firmware flash (if needed) → Wi-Fi configuration, all in one flow.
sidebar:
  order: 1
---

:::tip[For those using an AI coding agent]
To have an AI understand Hapbeat Studio, enter the prompt below.

```text
I am using Hapbeat Studio. Read https://raw.githubusercontent.com/hapbeat/hapbeat-studio/master/AGENTS.md and follow its specification and best practices.
```
:::

This page covers everything you need to do to get Hapbeat working for the first time. **The onboarding wizard displayed on the right side of Studio's Manage tab** will guide you through each step. Once connected to Wi-Fi, you won't need a USB cable again.

> 💡 Flash the firmware over USB and configure Wi-Fi once. From then on, simply power on the device and it will appear in Studio automatically via LAN/Wi-Fi.

## What You Need

- **Hapbeat device** (DuoWL / BandWL)
- **USB cable** (USB-C cable capable of data transfer — charge-only cables will not work)
- **PC** (Windows / macOS / Linux, Chrome or Edge browser)
- **Wi-Fi network** (2.4 GHz required; SSID and password)
- **`hapbeat-helper`** installed and running (`pipx install hapbeat-helper`) (on Windows, the [desktop app](/en/docs/tools/studio/desktop-app/) also works)

## Overall Workflow

```mermaid
flowchart TD
    A([Receive Hapbeat]) --> B
    B["Step 1 — Select device"]
    B -->|Firmware present / configure only| D
    B -->|New device etc. / firmware flash needed| C
    C["Step 2 — Flash firmware"]
    C --> E["Power OFF → ON → connect with ⚙ Settings"]
    E --> D
    D["Step 3 — Wi-Fi setup"]
    D --> F([Done — device appears in Studio sidebar])
```

## Step 0: Open Studio and Start Helper

:::tip[If you would rather not install Python (Windows)]
Use the Hapbeat Studio desktop app, which has the Helper built in: run `HapbeatStudio-Setup-<ver>.exe` from the [download page](https://github.com/hapbeat/hapbeat-studio-desktop/releases/latest). Details: [](/en/docs/tools/studio/desktop-app/).
:::

1. Open Studio in your browser: <https://studio.hapbeat.com/en/>
2. Confirm that `hapbeat-helper` is running. For first-time setup, register it for auto-start with `hapbeat-helper install-service` (recommended), or start it manually with `hapbeat-helper start`. If the dot to the left of **"Helper"** at the top of Studio is **green**, it is running (gray means not connected; orange means the Helper is outdated).
   - Clicking it while green or orange opens the Helper management modal (the "Helper connected (v…)" display, a button to reset device discovery, and the commands to stop, remove auto-start, and uninstall).
   - Clicking it while gray (not connected) opens the installation instructions modal.
3. Click the **Manage tab**. If no device is selected, the onboarding wizard appears on the right. If another device is already visible over Wi-Fi and its details are shown on the right, uncheck that device in the left sidebar to show the wizard.

## Step 1: Select the Device

Connections are made from the **"USB Serial" section in the left sidebar** (there is no connect button in the wizard itself).

1. Connect Hapbeat to your PC with a **USB cable**.
2. Press the **＋ button** in the left sidebar's "USB Serial" section and select the Hapbeat port in the COM port dialog.
   - An approved COM port will be reused automatically in subsequent sessions.
   - Multiple Hapbeat devices each appear as a separate card (`#1`, `#2`, …).
3. If you are flashing firmware, check the **checkbox ☑** on the added card (this selects it as a flash target; it does not connect at this point). If the firmware is already installed and you only want to configure the device, leave ☑ unchecked and go straight to "What Happens Next" below.

### What Happens Next

- For a new device or any device that needs firmware: checking ☑ advances automatically to **Step 2 (flash firmware)**.
- If the device already has firmware and you only want to configure it: press **"⚙ Settings"** on the card to connect, and the wizard advances to **Step 3 (Wi-Fi setup)** (the card's border turns green while connected).

## Step 2: Flash Firmware (Only If Flashing Is Needed)

> Devices that already have firmware from the factory **do not need this step**. Connect with "⚙ Settings" on the card and go to Step 3.

1. In the firmware library below, select the tab for your product (**DuoWL** / **BandWL**) and the Hardware Version, then choose the firmware to flash.
2. Confirm that ☑ is checked on the card(s) to flash, then click the **"Write to N selected devices"** button.
3. Wait for the progress bar to complete (approximately 30 seconds to 1 minute).
4. **Once flashing is complete**, the wizard advances to Step 3 automatically. Power Hapbeat OFF and then ON, then press **"⚙ Settings"** on the USB Serial card in the left sidebar to connect for configuration (the card's border turns green while connected).

### Troubleshooting Step 2

- Stuck at `status 201` (`ESP_TOO_MUCH_DATA`): Try a different USB port, cable, or hub.
- "This browser does not support the Web Serial API" (also shown in the firmware flashing section): Use Chrome or Edge (Firefox and Safari are not supported).
- Still cannot connect with the card's "⚙ Settings" after multiple flashing attempts: Turn the device power OFF then ON, use a different USB cable and USB port, and press "⚙ Settings" again.

## Step 3: Wi-Fi Setup

In the Step 3 wizard, click **"Open Wi-Fi setup →"**.

1. In the **Wi-Fi** tab that opens, click **＋ Add profile**, enter the SSID (you can pick one with "▼" or "⟳ Scan") and the password, then click **Add & connect**. The device starts connecting to that SSID as soon as it is added.
2. Once the device connects to Wi-Fi, the status shows "Current: Connected".
3. Within a few seconds, **the device automatically appears in the left sidebar** — initial setup is complete 🎉

To switch to a different saved profile, click **"Connect"** on its row in the list. To rename the device (optional), use "Device identity" in the **Settings** tab.

> 💡 Once Wi-Fi connectivity is confirmed, **you can unplug the USB cable**. From this point on, the device will automatically reconnect to Wi-Fi on power-up and appear in Studio.

## After Setup

- Select your Hapbeat in the Manage tab's left sidebar to **install Kits**, **update firmware (OTA)**, **configure LED and volume settings**, and **add or remove Wi-Fi profiles**.
- Traveling to a location with a different Wi-Fi network: in Studio's Manage tab, select the device and simply add another SSID in the **Wi-Fi** tab (up to 5 profiles can be saved).
- To build a **sensor → broker → Hapbeat MQTT alert** setup, continue to [Set Up MQTT Alerts](/en/docs/tools/studio/mqtt-alerts/).

## Troubleshooting

| Symptom | Fix |
|---|---|
| The Helper dot does not turn green | Run `pipx install hapbeat-helper`, then start `hapbeat-helper start` from a terminal |
| No COM port listed in Step 1 | Verify that the USB cable supports data transfer (not charge-only) / try a different USB port |
| Flash fails with `status 201` | Try a different USB port / USB cable / USB hub |
| Wi-Fi does not connect ("Current" in the Wi-Fi tab stays "Disconnected") | Check the SSID and password. 5 GHz-only SSIDs are not supported; select a 2.4 GHz SSID |
| Device does not appear in sidebar | Wait a few tens of seconds / restart Helper / power cycle Hapbeat |

Implementation note: The wizard component is `src/components/devices/OnboardingWizard.tsx`. All serial connections within Studio go through the single master store `src/stores/serialMaster.ts` (the Web Serial API allows only one owner per port, so Studio uses a single master globally). The underlying Serial communication layer is in `src/utils/serialConfig.ts` (line-based JSON protocol) and `src/utils/serialFlasher.ts` (esptool-js wrapper).
