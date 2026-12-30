---
title: Architecture Overview
description: The roles of Studio, Helper, SDK, Firmware, and Contracts in the Hapbeat SDK ecosystem — an overview of the design flow and runtime flow.
kind: explanation
sidebar:
  order: 1
---

This page explains the **design decisions and role boundaries** across the Hapbeat SDK ecosystem. Understanding "what each component does *not* do" will help you identify which tools to use for your use case.

## System Diagram

![Hapbeat system diagram. Left side shows the setup/design flow (Studio → Helper → Hapbeat device, via PC); right side shows the game/app runtime flow (Unity SDK / Quest / PC / smartphone → Wi-Fi UDP → Hapbeat device, direct connection).](@assets/architecture/hapbeat-sdk-architecture.svg)

Hapbeat has **two independent flows**:

- **Setup/design flow** — Design Kits and UI on a PC, then write them to the device (via Studio + Helper)
- **Runtime flow** — A game or app fires haptic events to Hapbeat (SDK direct; Helper is used only by the browser-based JS SDK)

**Studio is not needed at runtime, and Helper is normally not needed either** (only when using the JS SDK in a browser, because browsers cannot send UDP directly, so it goes through Helper). This is the fundamental design decision behind "no cloud dependency" and "offline capable."

## Components

| Component | Type | Role | Runtime Environment |
|---|---|---|---|
| **Hapbeat device** | Hardware | ESP32 fixed runtime. Wi-Fi STA/SoftAP / UDP receive / Kit local playback / OLED display | Self-contained |
| **hapbeat-device-firmware** | Firmware | Fixed runtime flashed onto the device. Users do not need to modify it (updated via OTA) | On-device |
| **hapbeat-contracts** | Specification | Single source of truth for protocol, Kit format, and addressing conventions | docs / spec |
| **Hapbeat Studio** | Web app | GUI for Kit design, UI configuration, Wi-Fi setup, and firmware flashing. Also supports waveform editing and checking sync against video (Editor / Scene, beta) | Browser (Chrome/Edge), or Windows app (Helper bundled) |
| **hapbeat-helper** | CLI daemon | Background daemon on the PC. Bridges Studio (browser) ↔ device via mDNS / UDP / TCP (USB Serial is handled by Studio directly from the browser) | PC (Mac/Win) |
| **hapbeat-unity-sdk** | UPM package | SDK for firing haptic events from Unity | Unity Editor / Runtime |
| **hapbeat-unreal-sdk** | UE5 plugin | SDK for firing haptic events from Unreal Engine 5 | Windows / UE5 |
| **hapbeat-python-sdk** | Python package | SDK for firing haptic events from Python (includes an OSC receiver) | PC / Raspberry Pi, etc. |
| **hapbeat-js-sdk** | npm package | SDK for firing haptic events from Node.js / React Native / the browser | Node.js / React Native / browser |
| **hapbeat-arduino** | Arduino library | SDK for firing haptic events from microcontrollers such as the ESP32 | ESP32 |

## Role Boundaries (What Components Don't Do)

Explicitly defining what components *don't* do keeps responsibilities focused.

- **Studio / Helper do not participate in the runtime** — Hapbeat works fine during gameplay even if Studio is closed
- **Devices receive Wi-Fi UDP directly** — no relay server or Bridge is used. ESP-NOW is a separate path: a transmitter broadcasts line-input audio over ESP-NOW straight to Hapbeat devices flashed with the ESP-NOW receiver firmware (upper-tier option)
- **SDKs do not define their own protocol** — everything follows hapbeat-contracts
- **Users do not modify the firmware** — content is swapped via Kit deployment (firmware updates are possible via OTA)
- **No cloud service dependency** — the design does not require App IDs, API keys, or a central server

## Dependency Graph

```
hapbeat-contracts (specification origin)
  ├─ hapbeat-device-firmware
  ├─ hapbeat-helper
  ├─ hapbeat-studio
  ├─ hapbeat-unity-sdk
  ├─ hapbeat-unreal-sdk
  ├─ hapbeat-python-sdk / hapbeat-js-sdk / hapbeat-arduino
```

Specification changes go into contracts first, then propagate to each implementation repo.

## SDK Developer Perspective

For the typical game developer using only the runtime flow:

```
Your game / app
   └─ Unity SDK (or Unreal / Python / JS / Arduino SDK)
       └─ Wi-Fi UDP (unicast by default)
           └─ Hapbeat device (pre-configured in Studio)
```

Simply connect your PC, smartphone, or Quest to the same Wi-Fi network as the pre-configured Hapbeat device, and the SDK can send haptic events. Studio does not need to be running, and neither does Helper (except for the JS SDK in a browser).

## See Also

- [Communication Model: Wi-Fi UDP / ESP-NOW](/en/docs/concepts/communication-model/) — Why Wi-Fi UDP unicast is the default
- [Event ID and Kit](/en/docs/concepts/event-id-and-kit/) — The unit of haptic assets
- [Gain Architecture](/en/docs/concepts/gain-architecture/) — Separation of responsibilities between Studio and SDK
