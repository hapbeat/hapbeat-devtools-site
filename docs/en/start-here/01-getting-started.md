---
title: Getting Started
kind: tutorial
sidebar:
  order: 1
description: The fastest path to your first haptic output with Hapbeat. Install Helper → open Studio → configure Wi-Fi → play a sample clip to verify it works.
---

:::tip[If you use an AI coding agent]
To have your AI understand the Studio and Helper used in this procedure, enter the prompt below.

```text
I am using Hapbeat Studio and hapbeat-helper. Read and follow https://raw.githubusercontent.com/hapbeat/hapbeat-studio/master/AGENTS.md and https://raw.githubusercontent.com/hapbeat/hapbeat-helper/master/AGENTS.md.
```
:::

This page walks you through **playing vibration from a wireless Hapbeat (Duo WL / Band WL) via Studio over Wi-Fi UDP**.

## Hapbeat SDK Overview

The Hapbeat SDK has two flows: the **Setup & Design flow** (Studio + Helper) and the **Game / App Runtime flow** (direct SDK connection).

![Hapbeat architecture diagram. Left side: Setup & Design flow (Studio → Helper → Hapbeat device, via PC). Right side: Game / App Runtime flow (Unity SDK / Quest / PC / smartphone → Wi-Fi UDP → Hapbeat device, direct).](@assets/architecture/hapbeat-sdk-architecture.svg)

### Setup & Design Flow (this page)

- **Hapbeat Studio** (browser + local files): A web app for designing vibration waveforms, display settings, Wi-Fi configuration, and firmware flashing.
- **hapbeat-helper** (CLI daemon): A PC daemon installed via `pipx install hapbeat-helper`. Relays communication between Studio ↔ TCP, device ↔ UDP, and handles mDNS discovery.
- **Hapbeat** (Duo WL / Band WL): ESP32 fixed runtime. Manages the Kit library, haptic output, Wi-Fi SoftAP/STA, and UDP reception.

### Game / App Runtime Flow

- SDKs such as the **Unity SDK** send haptic events from Quest / PC / smartphone to Hapbeat over Wi-Fi UDP (unicast to discovered devices by default; it falls back to broadcast only while no device has been discovered yet).
- Haptics work simply by binding events such as `onClick` or `OnCollisionEnter` to them.
- Studio and Helper are **not required** during app execution.

### What You Need

- **PC** (Windows / macOS)
- **Python 3.10 or later** (verify it is installed before proceeding; on Windows without Python, see the tip in Step 1)
  - If not installed, download from: https://www.python.org/downloads/
- **Chrome or Edge browser** (Web Serial / File System Access APIs required)
- **USB-C cable** (data-capable — charging-only cables will not work)
- **2.4 GHz Wi-Fi LAN** (Hapbeat supports 2.4 GHz only)
- **Hapbeat** (Duo WL / Band WL)

---

## Step 1 — Install Helper

:::tip[If you would rather not install Python (Windows)]
Use the Hapbeat Studio desktop app, which has the Helper built in: run `HapbeatStudio-Setup-<ver>.exe` from the [download page](https://github.com/hapbeat/hapbeat-studio-desktop/releases/latest). Details: [](/en/docs/tools/studio/desktop-app/).
:::

Open Command Prompt / PowerShell (Windows) or Terminal (macOS) and run the commands below. **The working directory does not matter.**

**Windows:**
```bash
py -m pip install --user pipx && py -m pipx ensurepath
pipx install hapbeat-helper
```

**macOS:**
```bash
brew install pipx && pipx ensurepath
pipx install hapbeat-helper
```

After running `pipx ensurepath`, reopen your terminal before running `pipx install hapbeat-helper` (reopening applies the PATH change).

After installation, start Helper with:

```bash
hapbeat-helper start
```

For detailed OS-specific instructions and troubleshooting, see **[](/en/docs/tools/helper/getting-started/)**.

:::tip[Auto-start (run in background)]
You can configure Helper to start automatically when your PC starts, so you never need to run the command manually.
See [](/en/docs/tools/helper/getting-started/) for details.
:::

---

## Step 2 — Open Studio

Open [https://studio.hapbeat.com/en/](https://studio.hapbeat.com/en/) in your browser.

Confirm that the **"Helper"** dot at the top right of the screen is green (if it is a gray dot, click it to open the setup instructions). If it does not turn green, Helper is not running or port 7703 is blocked (see [](/en/docs/tools/helper/getting-started/#troubleshooting)).

:::note[Chrome / Edge only]
Safari and Firefox do not support the Web Serial or File System Access APIs, so device writing is not available. Please use Chrome or Edge.
:::

---

## Step 3 — Configure Wi-Fi and Write UI to Hapbeat

Connect Hapbeat to the same Wi-Fi network as your PC and write the display UI.

1. **Connect Hapbeat to your PC with a USB-C cable.**

2. **Open the Manage tab in Studio and follow the on-screen instructions.**
   In the "USB Serial" section on the left, click "+" to add Hapbeat (a COM port selection dialog opens). If the firmware is already flashed, click "⚙ Settings" on its card to establish a serial connection. Then, on the Wi-Fi settings screen, register the SSID and password of the same Wi-Fi network as the PC running Studio.

   <small>If there is no response after connecting via serial, flash the firmware first: [](/en/docs/tools/studio/initial-setup/)</small>

3. **Open the UI tab, select your device, and click "Write to device".**
   This writes the display UI to Hapbeat. Note: writing while connected over USB is only possible with supported firmware (turn on "Settings" for that card in the Manage tab). If it is not supported, write after connecting to Wi-Fi.

![Left: Manage tab initial setup. (1) Add a device with "+" in the USB Serial section. Right: UI tab. (2) Write to device](@assets/getting-started/gs-step3.png)

:::note
After this step, the USB cable is generally no longer needed. All SDKs assume Hapbeat is connected to Wi-Fi; USB is only used for the initial Wi-Fi setup.
:::

---

## Step 4 — Play a Sample Clip to Verify

Confirm that Studio can trigger vibration on Hapbeat over Wi-Fi UDP. You do not need to create or deploy a Kit at this stage.

1. **Choose a work folder** (first time only)
   Open the Kit tab; "First, choose a work folder" appears in the center of the screen. Click "Choose work folder" and select a folder on your PC (a new empty folder is recommended). The sample vibration clips are copied into it, and it is also where Kits are created and saved later.

2. **Open the template folder under "Clips" in the left panel (it is split into subfolders by category) and pick one of the sample waveforms.**
   A list of built-in sample waveforms will appear.

3. **Play it and confirm that Hapbeat vibrates.**

**If Hapbeat vibrates, setup is complete.** You can now proceed to the Unity SDK.

![gs-step4](@assets/getting-started/gs-step4.jpg)

:::note
Studio only reads from and writes to the working directory you selected here. No other files or directories are accessed (the browser's File System Access API physically prevents access to paths you have not granted permission to).
:::

:::caution[Noticeable delay between playback and vibration]
The delay between triggering a waveform and feeling the vibration should be a few milliseconds — **vibration should arrive almost simultaneously with the click**. This is the normal behavior.

If you experience a clear 0.5–several second delay, or vibration occasionally fails to arrive, **this is not normal**. This can happen in specific situations such as after the PC wakes from sleep while Helper is running. The cause is still under investigation, but you can recover with the steps below:

1. Stop Helper with `hapbeat-helper stop` (in the Studio desktop app, click "Connection" at the top right and choose "Restart Helper")
2. Restart it (`hapbeat-helper start`; if you use auto-start, `hapbeat-helper install-service`)
3. Reload Studio in your browser
:::

---

## Next Steps — Integrate with Your App via SDK

Your Hapbeat playback environment is ready. Next, trigger vibration from your application (game / VR / installation) through an SDK.

:::tip[➡ Get started with the Unity SDK]
**[](/en/docs/sdk-integration/unity-sdk/getting-started/)**

The fastest guide to installing the SDK in a new Unity project and playing vibration from a sample scene.
:::

If you use Unreal Engine, see [](/en/docs/sdk-integration/unreal-sdk/getting-started/). For Creative Kit and others, see [](/en/docs/support/coming-soon/).

## Further Reading

For a deeper understanding of the architecture:

- [](/en/docs/concepts/architecture/) — Roles of Studio / Helper / SDK / Firmware
- [](/en/docs/concepts/communication-model/) — Wi-Fi UDP unicast and ESP-NOW
- [](/en/docs/concepts/gain-architecture/) — Responsibility split between Studio and SDK

Reference & troubleshooting:

- [](/en/docs/concepts/contracts/overview/) — Protocol details
- [](/en/docs/support/faq/)
