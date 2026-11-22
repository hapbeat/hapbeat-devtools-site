---
title: Glossary
kind: reference
description: Definitions of terms used in the Hapbeat SDK — Event ID, Kit, Group, Player, clip_gain, app_gain, Fire, Clip, and more.
sidebar:
  order: 99
---

Each term used throughout the documentation is defined in one to two lines. For the **formal specification, see [](/en/docs/concepts/contracts/overview/)**.

## Core Concepts

**Hapbeat**
: The haptic device hardware. Current models are **Duo WL** (neck-worn wireless) and **Band WL** (wrist/ankle worn), both with an embedded ESP32 that receives and plays haptic events over Wi-Fi UDP.

**Kit**
: The unit of haptic assets — a folder. Composed of `<kit-name>-manifest.json` + WAV files. Created in Studio and transferred to the Hapbeat device via Helper. Details: [Event ID and Kit](/en/docs/concepts/event-id-and-kit/)

**Event ID**
: A string that identifies a haptic event. Canonical form is `<kit-name>.<file-name>` (e.g. `sample-kit.sine_100hz`) — the Kit name plus the clip filename with its extension stripped, joined by a single `.`. Studio auto-generates it. Details: [Event ID and Kit](/en/docs/concepts/event-id-and-kit/)

**address**
: The destination string for a packet. The device address format is `[prefix/] player_{N} / {position} / group_{M}`. Details: [Address System](/en/docs/concepts/group-player-addressing/)

**Player number**
: The unit that groups multiple devices belonging to the same player together. Range: 1..99.

**Group ID**
: The unit that separates players or booths from one another. Used to prevent interference between different groups on the same Wi-Fi network. Range: 1..99 (the device default is `group_1`; a sender that omits it in the target reaches all groups).

## Strength and Modes

**clip_gain (clip gain)**
: The material strength defined at Kit authoring time. Paired with the WAV, it forms the "clip (material)". Recorded as 0.0–1.0 in `events[<id>].parameters.clip_gain` / `stream_events[<id>].parameters.clip_gain` in the manifest (absent = 1). The sender (SDK / Studio) multiplies it with the app gain (`app_gain`); the sent value is `clamp(clip_gain × app_gain, 0, 1)`. The device does not read `clip_gain`.

**app_gain (app gain)**
: The product of the multipliers the playing app applies: the EventMap entry's `gain`, the ParameterBinding output, the `gain` argument at call time, and so on. 0 or more (1 = as authored). The output is `clip × app_gain × device_volume` (`clip = WAV × clip_gain`).

**gain**
: A multiplier held by an SDK API or an EventMap entry (a part of `app_gain`). It multiplies `clip_gain` rather than replacing it. It is 0 or more and may exceed 1; `gain = 1.0` means "play at the material strength the Kit author defined." The sent value is capped at 1.

**Fire**
: Common name for one haptic delivery method. Triggers an Event stored in the manifest's `events` bucket by its Event ID, and the device plays back the pre-installed waveform from its storage. Low latency, stable — suited for production. Details: [Fire vs. Clip](/en/docs/concepts/fire-vs-clip/)

**Clip**
: Common name for the other haptic delivery method. The SDK converts an Event stored in the manifest's `stream_events` bucket to PCM data and streams it via `STREAM_BEGIN` / `STREAM_DATA` / `STREAM_END`. Suited for prototyping, long-form content, and dynamic modulation.

**BOTH mode**
: A configuration where the same Event ID is placed in both the `events` and `stream_events` buckets. Allows firing as either Fire or Clip as needed. Set by switching an event's Playback mode to `>♪ BOTH` in Studio's Kit tab.

**bucket (manifest)**
: The Event storage category in the manifest introduced in schema 2.0.0 (DEC-031). Two types: `events` (for Fire / device-baked) and `stream_events` (for Clip / host streaming). **Which bucket an Event is in determines its delivery method** (the legacy `mode` field has been removed).

## Tools

**Hapbeat Studio**
: A web-based Kit design and device management tool. Runs as a SPA at `studio.hapbeat.com/en/`.

**hapbeat-helper**
: A CLI daemon that bridges Studio and Hapbeat devices. Installed via `pipx install hapbeat-helper`. Bridges the WebSocket at `localhost:7703` with mDNS / UDP / TCP (USB Serial is handled by Studio directly from the browser). Not required at app runtime.

**Contracts (hapbeat-contracts)**
: A repo that centralizes the normative protocol specifications shared across all repos. The single source of truth for Kit format, message protocol, display layout, device addressing, and more.

**device firmware**
: The ESP32 fixed runtime flashed onto Hapbeat hardware. Users do not need to modify it (updated via OTA).

## Networking

**Wi-Fi UDP**
: The standard communication path. By default the SDK unicasts to discovered devices (falling back to broadcast when none are known yet); each Hapbeat self-filters by address. No relay server required.

**ESP-NOW**
: The upper-tier optional communication path. A transmitter broadcasts line-input audio over ESP-NOW, and Hapbeat devices running the ESP-NOW receiver firmware play it. No AP required. For venue-wide broadcast or Wi-Fi-free environments.

**SoftAP / STA**
: **SoftAP** — Hapbeat acts as a Wi-Fi access point. **STA** — Hapbeat connects to an existing router as a station. In router-less environments such as VR HMD setups, Hapbeat itself becomes the SoftAP.

**target_time**
: Specifies the time at which playback starts (in microseconds, against the devices' synchronized clock; 0 means immediately). Carried in PLAY (Fire). If you send a time slightly in the future to every device, they all play at the same moment regardless of arrival order or network jitter. The SDK-side name is `targetTimeUs` (Unity / JS) / `target_time_us` (Python).

## Kit and Manifest

**install-clips/**
: Kit subdirectory containing WAV files for Fire (`events` bucket). The name reflects that these files are **installed and remain resident** on the device.

**stream-clips/**
: Kit subdirectory containing WAV files for Clip (`stream_events` bucket). These are **streamed on demand** at runtime and are not deployed to the device.

**target_device**
: An optional field in `manifest.json`. Records the board the Kit targets (e.g., `duo_wl_v3` / `neck_wl_v2`) and the lower bound of the supported firmware major version (`firmware_version_min`).

**device_wiper**
: The wiper value (0..127) for the MCP4018 digital potentiometer in the Hapbeat device. Stored in the manifest as **reference information** to reproduce the volume setting used during authoring.

## See Also

- [Architecture Overview](/en/docs/concepts/architecture/) — Component roles and boundaries
- [](/en/docs/concepts/contracts/overview/) — Formal specification
- [](/en/docs/sdk-integration/unity-sdk/script-api/) — Unity SDK script API (see each SDK's page for other SDKs)
