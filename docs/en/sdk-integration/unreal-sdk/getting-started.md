---
kind: tutorial
sidebar:
  order: 1
  label: Getting Started
---

# Getting Started

<figure class="hb-yt-figure">
<div class="hb-yt"><a href="https://www.youtube.com/watch?v=Q2jFOKirSUs" data-hb-yt="Q2jFOKirSUs" aria-label="Hapbeat Unreal Engine SDK Quick Start" target="_blank" rel="noopener noreferrer"><img class="bare" src="/videos/sdk-quickstart/unreal.webp" alt="" width="960" height="540" decoding="async"><span class="hb-yt-play" aria-hidden="true"></span></a></div>
<figcaption>Video: Hapbeat Unreal Engine SDK Quick Start (1:11). The narration is in Japanese; English subtitles are turned on. Videos for the other SDKs are in the <a href="https://www.youtube.com/playlist?list=PLEfxwToD7mas" target="_blank" rel="noopener noreferrer">YouTube playlist</a>.</figcaption>
</figure>

This page walks you through creating a new empty project, installing the SDK, and playing Hapbeat once from the included `BasicExample`. If you are adding the SDK to an existing project, skip step 1 and start from step 2. Creating Event Maps, implementing Blueprint / C++, and sending to multiple devices are covered on the following pages.

:::tip[Tip: delegate the initial setup to an AI]

An AI that can work with files and run an Unreal build can be given the following request. Replace `<ProjectRoot>` with the absolute path to the target project.

```text
Add Hapbeat Unreal SDK to the Unreal Engine project at <ProjectRoot>.
From https://github.com/hapbeat/hapbeat-unreal-sdk/releases/latest, download the HapbeatSDK-<version>-UE<engine version>.zip that matches the EngineAssociation in the .uproject of <ProjectRoot>, and extract its contents into <ProjectRoot>/Plugins/HapbeatSDK/ (so that Plugins/HapbeatSDK/HapbeatSDK.uplugin exists).
Only if there is no matching ZIP, clone https://github.com/hapbeat/hapbeat-unreal-sdk.git into <ProjectRoot>/Plugins/HapbeatSDK, regenerate project files, and build the Editor target.
Do not start PIE, Test Play, or send haptics to a physical device.
```

:::

## System requirements

- Unreal Engine 5.3 or later is expected to work (verified on 5.6.1 and 5.4). Unless you have a preference, 5.6.1, which Hapbeat uses for its demo development, is recommended.
- On Windows, the prebuilt ZIP (UE 5.4 / 5.5 / 5.6) can be used in the editor as is. Visual Studio is not required, and it also works with Blueprint-only projects.
- A C++ build environment (Visual Studio 2022 on Windows) is required when installing from source (Mac, or a version without a ZIP) and when packaging the game (the plugin is built from `Source/`).

## 1. Create a new project

1. In the Epic Games Launcher, under **Unreal Engine → Library**, press **Launch** for the Unreal Engine version you will use (for example 5.6).
2. In the Unreal Project Browser, select **GAMES → Blank**.
3. Set the Project Defaults on the right as follows:
   - Select **Blueprint** (not C++). It can be created without Visual Studio.
   - Turn **Starter Content** off (it is not used).
4. Enter the destination folder in **Project Location** and an alphanumeric name (for example `HapbeatTest`) in **Project Name**, then press **Create**.
5. When the editor opens, close it once with **File → Exit**. Install the SDK while the editor is closed.

## 2. Install the SDK

1. From the Assets of the [latest release](https://github.com/hapbeat/hapbeat-unreal-sdk/releases/latest), download the ZIP that matches the Unreal Engine launched in step 1 (for example, `HapbeatSDK-1.0.0-UE5.6.zip` for UE 5.6). You can also check the Unreal Engine version in the editor under **Help → About Unreal Editor**.
2. In the project folder (the folder that contains `HapbeatTest.uproject`), create a `Plugins` folder, and create a `HapbeatSDK` folder inside it.
3. Extract the **contents** of the ZIP into `Plugins/HapbeatSDK/`. Explorer's "Extract All" tries to create a folder with the same name as the ZIP, so change the destination to `Plugins\HapbeatSDK`. If `Plugins/HapbeatSDK/HapbeatSDK.uplugin` exists, the layout is correct.
4. In the Epic Games Launcher, under **Unreal Engine → Library**, select `HapbeatTest` in **My Projects** and open it (double-clicking the `.uproject` may fail on some PCs because the file association is missing). The ZIP contains prebuilt binaries, so no build is needed. If you are asked "Would you like to rebuild the modules?", see [Troubleshooting](#troubleshooting).

**Update**: Close Unreal Editor and run the following in the folder that contains the `.uproject`. It downloads the latest ZIP, verifies its SHA256, moves the old folder to `Saved/HapbeatSDK-backup-<version>-<date and time>/`, and replaces it (use `-Version vX.Y.Z` to specify a version and `-WhatIf` for a dry run only).

```
powershell -ExecutionPolicy Bypass -File Plugins/HapbeatSDK/Scripts/Update-HapbeatSDK.ps1
```

<details>
<summary>Note: installing from source (git clone) and multiple projects</summary>

- **Installing from source** (UE 5.3 or later versions without a ZIP, source-built engines, SDK development): in the folder that contains the `.uproject`, run `git clone https://github.com/hapbeat/hapbeat-unreal-sdk.git Plugins/HapbeatSDK`, regenerate project files, and build **Development Editor / Win64**. [Build steps](./unreal-build.md)
- **Cloning to a specified path**: enclose the path in `"..."` if it contains spaces. Without quotes it fails with `Too many arguments`.
- **Updating a source install**: run `git pull` in `Plugins/HapbeatSDK` (or `git checkout vX.Y.Z` to pin a release) and build again. The update script does not support git clones.
- **Multiple projects**: install it in each project. If you manage the project with Git, `git submodule add` also works.
- **Do not share one plugin folder among multiple projects through a link.** Build products are created inside the plugin folder, so DLLs are overwritten between projects.

</details>

## 3. Check the plugin

1. In Unreal Editor, confirm that `Hapbeat SDK` is enabled under **Edit → Plugins** (if it is disabled, enable it and restart the editor).
2. Open **Tools → Hapbeat → Hapbeat Settings**. Under **Plugins → Hapbeat** in Project Settings, set `Connection > Port` to the UDP port used by Hapbeat on the same network. The default is `7700`.

:::note[Audio and haptics timing]

Audio-output latency differs by environment, so haptics can be felt before the corresponding sound. Add a small amount of `Haptic Delay Seconds` to align their timing.

:::

## 4. Play BasicExample

1. In the Content Browser, enable **Show Plugin Content** from Settings.
2. Open `Plugins/HapbeatSDK/Content/HapbeatSamples/BasicExample/Maps/BasicExample`.
3. Start PIE and press `Space`.

When the 100 Hz StreamClip plays, installation and network delivery are working. This path does not require a Kit deployment to the device.

### Try Fire (Command)

1. In Hapbeat Studio, open the Kit at `Plugins/HapbeatSDK/Content/HapbeatSamples/BasicExample/Kit/basic-exam-kit/`.
2. Select the connected Hapbeat and use **Deploy** to deploy `basic-exam-kit` to the Hapbeat. This installs `install-clips/sine_200hz_1s.wav` from the Kit on the device.
3. Return to BasicExample in PIE and press `F`.

`F` plays `basic-exam-kit.sine_200hz_1s` as a Fire (Command). Confirm Stream playback with `Space` first, then verify the installed clip included in the Kit.

If it does not respond, check Hapbeat power, that it is on the same network, the UDP port, and whether the OS firewall allows Unreal Editor UDP traffic. You can check PONG messages and errors under `LogHapbeat` in the **Output Log**.

## Troubleshooting

- **"Would you like to rebuild the modules?" or "could not be compiled" appears**: The ZIP does not match the engine version. Compare the version under Help → About Unreal Editor (5.4 / 5.5 / 5.6) with the name of the ZIP, and install a matching ZIP. The ZIPs are built with the Epic Games Launcher engine (UE 5.4.4 / 5.5.4 / 5.6.1). They cannot be used with a source-built engine, so install from source instead (see the [note in step 2](#2-install-the-sdk)).
- **`Plugins/HapbeatSDK/HapbeatSDK.uplugin` does not exist**: The ZIP was extracted one level too deep (for example, `Plugins/HapbeatSDK/HapbeatSDK-1.0.0-UE5.6/HapbeatSDK.uplugin`). Move the files inside directly under `Plugins/HapbeatSDK/`.
- **There is no vibration when you press Space**: Check the last paragraph of step 4 (power, same network, UDP port, firewall).

## Included samples

| Level | What it demonstrates |
| --- | --- |
| [BasicExample](./basic-example.md) | Minimal Stream / Fire (Command) playback |
| [Showcase](./showcase-unreal.md) | Z1–Z5 examples that connect in-game events to haptic playback |
| [VR Config Example](./vr-config-example.md) | Address Override configuration and test playback with VR controllers |

## Read next

- [Event Maps and playback](./event-map-and-playback.md) — create Event Maps and play them from Blueprint / C++
- [C++ API](./cpp-api.md) — call Event Map playback and direct delivery from C++
- [Blueprint nodes](./blueprint-nodes.md) — reference for all Blueprint nodes and components
- [Showcase](./showcase-unreal.md) — Z1–Z5 examples that connect in-game events to haptic playback
- [Targeting](./targeting-and-multi-hmd.md) — Target and Address Override
