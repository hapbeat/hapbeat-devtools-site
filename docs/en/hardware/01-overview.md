---
title: Hapbeat Overview
kind: reference
description: Hapbeat hardware product lineup, features of each Duo WL / Band WL model, button operations, OLED display indicators, and entry point for Wi-Fi configuration.
sidebar:
  order: 1
---

Hapbeat is a **wireless haptic device** you wear on your body. It contains an ESP32 and receives haptic events from games, apps, or Studio via Wi-Fi UDP, then plays them back as vibration. This page covers the features of each hardware model and operations that can be performed directly on the device (buttons, OLED, SoftAP switching).

> For initial Wi-Fi setup and firmware flashing, see [](/en/docs/tools/studio/initial-setup/).

## Product Lineup

| Model | Worn On | Channels | Primary Use |
|---|---|---|---|
| **Duo WL** | Neck | 2 ch (left/right independent) | VR / games requiring spatial haptics or full-body sensation |
| **Band WL** | Arm, leg, torso, etc. | 1 ch | Localized feedback to a specific body part such as arm or leg |

## Duo WL

![Duo WL exterior and part names {.bg-white}](@assets/devices/device-duo-wl-feature.png)

### Features

- **Neck-worn, 2-channel independent drive** — delivers separate haptic feedback to left and right
- **Wi-Fi UDP reception** for **direct communication** with PC / Quest / smartphones (no relay server or PC pairing required)
- **OLED display** + **physical buttons** to switch Wi-Fi, change Player / Group numbers directly on the device
- **USB-C charging** + **automatic battery level reporting**
- Firmware is pre-flashed at the factory — **users do not need to write any source code**

### Wearing Tips

- Rest the neckband on the **base of your neck** and adjust so the vibration elements sit **above your collarbone**
- If vibration feels weak, fine-tune the position
- Wearing it over clothing is fine, but **thin fabric** transmits vibration more effectively

## Band WL

![Band WL exterior and part names {.bg-white}](@assets/devices/device-band-wl-feature.png)

A single-channel variant worn on the wrist or ankle. Intended for use with smartphones or lightweight apps.

## Button Operations

Hapbeat lets you switch Wi-Fi and change the Player / Group number using the physical buttons alone. Assignments can be changed in the UI tab (button settings) in Studio; the factory defaults are as follows.

### Duo WL (Necklace, 5 buttons)

| Position | Studio ID | Short press | Hold |
|---|---|---|---|
| Top-left | btn_1 | Player +1 | Prev Page |
| Middle-left | btn_2 | VibMode Var/Fix | Wi-Fi select |
| Bottom-left | btn_3 | Player -1 | LED ON/OFF |
| Top-right | btn_4 | Group +1 | Next Page |
| Bottom-right | btn_5 | Group -1 | Display ON/OFF |

Volume is adjusted with the **volume wheel** on the side of the device.

### Band WL (3 buttons)

| Position | Studio ID | Short press | Hold |
|---|---|---|---|
| Left | btn_l | Group -1 | Volume - |
| Center | btn_c | Toggle Page | Wi-Fi select |
| Right | btn_r | Group +1 | Volume + |

Left and right are as seen with the on-screen text readable. If you assign VibMode Var/Fix to a button, you can switch between Var (volume adjustable) and Fix (fixed value), and the current mode can be shown on the OLED.

> Each button supports separate actions for short press and Hold. For details, see the [UI tab](/en/docs/tools/studio/ui-tab/#button-settings).

## OLED / LED Indicators

### Status LED (Studio factory defaults)

| Indicator | State |
|---|---|
| Solid green | Wi-Fi connected, app not connected |
| Solid blue | App connected |
| Blinking yellow | Wi-Fi not connected |
| Solid purple | Volume 0 (no vibration) |
| Slow blinking orange | Low battery (10% or less) |
| Fast blinking red | Battery almost empty (5% or less) |

Colors and blink patterns can be changed in the LED settings of Studio's UI tab.

### Charge LED (charging)

| Indicator | State |
|---|---|
| Solid red | Charging |
| Solid green | Fully charged |

### Key OLED Elements

| Display | Meaning |
|---|---|
| `P:NN` | Player number |
| `Gr:NN` | Group number (used in multiplayer LAN) |
| `vol:NN` | Current volume step (0 to number of steps − 1; the number of steps is set in the Volume settings of the UI tab) |
| `Var` / `Fix` | Volume mode (Var = adjustable with the wheel / buttons, Fix = fixed value) |
| Wearing position | Abbreviation from the `pos_` vocabulary (e.g. `r_wr`) |
| App name | Name of the connected app (sent by Unity SDK, etc.) |
| `NN%`, or `BAT` + bar | Battery level (the bar has 5 steps) |

For details on the mapping between OLED layout and sender-side addresses, see [](/en/docs/concepts/group-player-addressing/).

## Switching SoftAP Mode

To use Hapbeat as a Wi-Fi access point (SoftAP) in environments without a router — for example, connecting directly to a VR HMD — you can switch modes using the physical buttons.

| Model | Combo | Action |
|---|---|---|
| **Duo WL** | Hold top-left (`btn_1`) + bottom-right (`btn_5`) for **3 seconds** | Toggles between STA ↔ AP mode and reboots |
| **Band WL** | Hold center (`btn_c`) + one edge button for **3 seconds** (the left button `btn_l` in the factory screen orientation, or the right button `btn_r` if the screen orientation is not flipped) | Toggles between STA ↔ AP mode and reboots |

While holding, the OLED shows a countdown: `AP in 3...` / `STA in 3...`. Release early to cancel.

- **When AP mode activates**: starts an access point with SSID `Hapbeat-XXXXXX` (XXXXXX = last 6 digits of MAC). Connect your HMD or PC to this SSID. The AP password can be set in Studio's Manage tab → Wi-Fi, in the AP mode section, or by sending `{"cmd":"set_ap_pass","pass":"<8–63 characters>"}` over USB Serial (if not set, the AP is open).
- **When returning to STA mode**: automatically reconnects to registered Wi-Fi profiles.
- **If no client connects for 10 minutes**, AP mode times out and automatically returns to STA.

## Wi-Fi Setup

Initial Wi-Fi configuration and adding SSIDs is done through the **Studio onboarding wizard**. A USB Serial connection is required.

➡️ [](/en/docs/tools/studio/initial-setup/)

## Related Links

- [](/en/docs/tools/studio/initial-setup/) — Wi-Fi setup and firmware flashing after receiving the device
- [Specifications & Certifications](/en/docs/hardware/specifications/) — MCU / communication / battery / radio certification
- [Care Guide](/en/docs/hardware/care/) — charging, cleaning, handling precautions
- [Troubleshooting](/en/docs/hardware/troubleshooting/) — device won't start / no vibration / known issues
- [](/en/docs/concepts/architecture/) — Relationship between Hapbeat, Studio, and the SDK
