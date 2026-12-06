---
title: Getting Started
kind: tutorial
description: Install with pip / pipx and drive Hapbeat in a few lines. A Python SDK that separates the fire side (when to play) from the tuning side (what and how to play), linked by event id.
sidebar:
  order: 1
  label: Getting Started
---

<figure class="hb-yt-figure">
<div class="hb-yt"><a href="https://www.youtube.com/watch?v=dFX_wiyPznY" data-hb-yt="dFX_wiyPznY" aria-label="Hapbeat Python SDK Quick Start" target="_blank" rel="noopener noreferrer"><img class="bare" src="/videos/sdk-quickstart/python.webp" alt="" width="960" height="540" decoding="async"><span class="hb-yt-play" aria-hidden="true"></span></a></div>
<figcaption>Video: Hapbeat Python SDK Quick Start (0:32). The narration is in Japanese; English subtitles are turned on. Videos for the other SDKs are in the <a href="https://www.youtube.com/playlist?list=PLEfxwToD7mas" target="_blank" rel="noopener noreferrer">YouTube playlist</a>.</figcaption>
</figure>

:::tip[For AI coding agents]
To have an AI understand the Hapbeat Python SDK, enter the prompt below.

```text
Use the Hapbeat Python SDK. Read https://raw.githubusercontent.com/hapbeat/hapbeat-python-sdk/master/AGENTS.md and follow its specification and best practices.
```
:::

A Python SDK to drive Hapbeat over Wi-Fi UDP. For research (PsychoPy / Jupyter /
ROS), media art, and prototyping. It **separates the fire side (when / where to
play) from the tuning side (what / how to play)**, linking them only by event id.

## Install

Requirements: Python 3.10 or later (no external dependencies; it runs on the standard library's socket alone).

```bash
pip install hapbeat-python-sdk          # library + CLI
pipx install hapbeat-python-sdk         # CLI / launchpad only, in an isolated environment
```

> `pipx` is for installing the CLI (`hapbeat scan` / `launchpad`, etc.) in an
> isolated environment. To `import hapbeat` from your own scripts, use
> `pip install` inside a venv.

## Try it without a kit

The shortest path, needing neither a kit nor Studio: send a WAV from the PC to the device.

```python
import time
import hapbeat

with hapbeat.connect(app_name="MyApp") as hb:
    hb.play_clip_file("hit_80hz.wav", gain=0.6)   # path to your own PCM16 WAV
    time.sleep(1.0)                                # keep the connection open until sending finishes
```

`hit_80hz.wav` (an 80 Hz, 0.25 s pulse) is not included in the pip package. Get it from `examples/` on GitHub, or pass the path to your own PCM16 WAV. The WAV is streamed from the PC to the device, so it vibrates even if no kit has been flashed to the device (sample: `examples/quickstart_clip.py`).

## Your first event

```python
import hapbeat

hb = hapbeat.connect(app_name="MyApp")
hb.play("sample-kit.sine_100hz", gain=0.5)
hb.close()
```

- `connect()` opens a UDP socket and sends a keep-alive (a PING every 5 s, plus
  CONNECT_STATUS with the app name) so the app name appears on the device OLED.
  Sending is **unicast** to devices that answered a PING, and broadcast only
  while none has replied yet (APs hold broadcast frames up to one beacon
  interval — 100–300 ms).
- `play(event_id, gain)` sends a play instruction. `gain` is the app gain (0 or
  more, default 1) and multiplies the material strength held by the EventMap described
  below (the kit's `clip_gain`). If a haptic file sets a per-event `gain`, it multiplies that too. The value sent is
  `clamp(clip_gain × haptic-file gain × call gain, 0, 1)` (without a haptic file, `clamp(clip_gain × gain, 0, 1)`).

`"sample-kit.sine_100hz"` must be an event id present in the **kit deployed to the
device** (flashed via [Hapbeat Studio](https://studio.hapbeat.com/en/)). The SDK
sends only the *instruction*; the waveform lives in the kit on the device
(command mode; for the separate clip mode, see
[](/en/docs/sdk-integration/python-sdk/command-vs-clip/)).

## Find devices

```python
with hapbeat.connect() as hb:
    for d in hb.discover(timeout=1.5):
        print(d.ip, d.address, d.firmware_version)
```

## Separating the fire side from the tuning side (EventMap)

Instead of writing "haptic tuning values" such as strength into your firing code,
collect them in a **haptic file (kit manifest = EventMap)**. `play("id")` resolves
the defaults from there.

```python
em = hapbeat.EventMap.from_manifest("kits/my-kit/my-kit-manifest.json")
with hapbeat.connect(event_map=em) as hb:
    hb.play("sample-kit.sine_100hz")     # fires at the kit manifest's clip_gain
```

This lets you swap "when to play (code)" and "how strong (kit)" independently.
For details, see [](/en/docs/sdk-integration/python-sdk/event-map/).

## Specify a target

```python
hb.play("sample-kit.sine_100hz", target="player_1/pos_chest")  # one device
hb.play("sample-kit.sine_100hz", target="*/pos_chest")         # all chest devices
hb.play("sample-kit.sine_100hz")                            # every device
```

## Hand it to an AI coding agent

To have Claude / Cursor / Copilot, etc. use this SDK, hand it the **`AGENTS.md`**
bundled with the SDK. It packs the specification, usage, and pitfalls into a
single file — enough on its own to grasp the whole picture.

- Location: <a href="https://github.com/hapbeat/hapbeat-python-sdk/blob/master/AGENTS.md" target="_blank" rel="noopener noreferrer">`AGENTS.md`</a> at the root of the SDK repository
- Example of what to hand over (paste as-is to the agent):

```text wrap
Use the Hapbeat Python SDK. Read AGENTS.md and follow its specification and best practices.
```

## What to read next

- [](/en/docs/sdk-integration/python-sdk/command-vs-clip/) — Choosing between command and clip
- [](/en/docs/sdk-integration/python-sdk/project-structure/) — Laying out the kit and haptic file in your project
- [](/en/docs/sdk-integration/python-sdk/examples/) — A walkthrough of the runnable samples
- `hapbeat --help` — CLI (`scan` / `play` / `stop-all` / `osc-bridge` / `launchpad`)
