---
title: Waveform editor and Scene tab (beta)
kind: reference
sidebar:
  order: 304
description: "How to use Hapbeat Studio's waveform editor (Events panel, AI proposals) and the Scene tab: assign sounds and haptics to game events and video scenes, check them against recorded scenes, and work with an AI agent."
---

:::caution[Beta]
The waveform editor's Events panel and AI proposals, and the Scene tab, are **beta features**. Their controls and file formats (the cue table, the editor folder layout) may change.
:::

This page outlines how to assign **sound and haptic materials** to game events (footsteps, roars, …) or video scenes, and check them against a recording of the game or a video. It also covers the steps and what an AI agent needs to know to make materials with you.

## Using it with an AI agent (quick start)

1. **Install the helper with MCP and start it**

   ```bash
   pipx install "hapbeat-helper[mcp]"
   hapbeat-helper start
   ```

   If it is already installed, use `pipx install --force "hapbeat-helper[mcp]"`. For the helper in general, see [](/en/docs/tools/helper/getting-started/).

2. **Register the MCP server with your agent**
   - Claude Code: `claude mcp add hapbeat -s user -- hapbeat-helper mcp`
   - Codex: add the following to `~/.codex/config.toml` (add `--port N` to `args` if the daemon is not on 7703)

     ```toml
     [mcp_servers.hapbeat]
     command = "hapbeat-helper"
     args = ["mcp"]
     ```

3. **Open Studio**: open `https://studio.hapbeat.com` in Chrome or Edge and choose the **editor folder** with "Open work folder" in the waveform editor. If you choose a folder that is not yet an editor folder (it has no `haptic-knowledge/`), Studio asks "Make this folder the editor folder?"; answer "Use as editor folder" to set it up. Keep this tab open while the agent works.
4. **To use the Scene tab too**: open the **game project** folder with "Project" in the Scene tab. It needs a cue table and a recording (`Saved/HapticViewer/`, made by the project's recording script; see "Where the recording lives" below).
5. **What the agent does first**: `status` to check that the helper and Studio are connected, and `get_guide` to read the steps and formats. The authoritative format of a trial (AI proposal) is what `get_guide` returns (the items on this page are an outline).

Example request:

```text
hapbeat MCP を使って、ゲームプロジェクト my-game の footstep（足音）の触覚を作ってください。
まず status と get_guide を確認し、get_knowledge を読んでから、作り方の違う候補を 3〜4 個 submit_trial してください。
音はすでに決まっています。scene に cue を入れ、評価は wait_for_rating で受け取って次の候補に反映してください。
```

## Two folders

| Folder | Contents | Opened from |
|---|---|---|
| **Editor folder** | The waveform editor's workspace and records (below). One folder is shared by all projects; projects are kept apart by the clips' "project" name | "Open work folder" in the waveform editor |
| **Game project** | The cue table (each event's sound / haptic), the material WAVs, the recording (full replay and event marker times) | "Project" in the Scene tab |

- Do not open a game project in the waveform editor: the folder you open there is set up as an editor folder (`.hapbeat-editor/` and others are created).
- Decided assignments and materials (the cue table and WAVs) are written to the **game project**, because the game reads them at run time. The editor folder keeps work in progress and records only.

### Inside the editor folder

| Path | Contents |
|---|---|
| `adjust/<project>/<sound\|haptic>/` | Effect settings of adjusted materials, and the audio before adjusting |
| `scene-overrides/<project>.json` | Changes made in the Scene tab (reassigned markers, …; game projects only) |
| `haptic-knowledge/` | AI proposals and ratings (the knowledge base), shared by all projects |
| `hapbeat-agent/` | Exchanges with the AI agent (proposal requests, audio the agent made, requests from Studio) |
| `exports/` | Files you exported by hand |
| `.hapbeat-editor/` | Studio's internal cache and view settings. Do not read or write it (it is rebuilt when missing) |

### Where the recording lives

The recording is made in the game project's `Saved/HapticViewer/` (Unreal Engine): the full replay (`full_replay.mp4`), marker times and levels (`viewer-data.json`), and where the cue table and WAVs are (`viewer-lib.json`). There is no video per event; Studio builds each moment as a stretch of the full replay from the marker times.

- It is made by replaying the game at a fixed frame rate (the project's recording script). Recording again gives the same result, so it is not version-controlled (`Saved/` holds Unreal Engine's generated files and is normally excluded from Git).
- **Video projects** are handled with the same layout (`Saved/HapticViewer/`): footage you want to add haptics to, such as a sports broadcast or a VR demo screen capture, without a game recording. Here `viewer-data.json` is not recording output but an original: people and AI write it, and Studio also writes the markers you add by hand (`kind` in `viewer-lib.json` is `"video"`; `viewer-edits.json`, the per-marker changes, and `versions/` also appear in `Saved/HapticViewer/`; see "Adding haptics to a video" below). Put the JSON under version control and leave the footage out according to rights and size. If you write `chapters` (start, end, name) in `viewer-data.json`, the chapters are listed at the top of the "Moments and events" panel of the Scene tab, and clicking one or pressing keys 1–9 plays that range (it repeats when loop L is on). The footage's own sound plays with the "Volume" under "Haptic output" in the "Output / apply" panel while audio is on (M). The video panel also has a presentation view (fullscreen; Esc to leave).
- Studio writes the Scene tab's settings (such as the panel layout) to `studio-scene-ui.json` in the same `Saved/HapticViewer/` (the game does not read it; whether to put it under version control is up to you).
- The game does not read the recording. It sits in the game project so that the Scene tab reads and writes it from the same folder as the cue table and WAVs.

## Working with an AI agent (MCP)

Register `hapbeat-helper mcp` from [hapbeat-helper](/en/docs/tools/helper/getting-started/) as an MCP server. The agent then works with Studio like this:

1. `status` — check the connection; `get_guide` — read the steps and formats (the same as `hapbeat-agent/GUIDE.md` in the editor folder)
2. `get_knowledge` — read past ratings
3. `submit_trial` — submit candidates (an AI proposal)
4. The user rates them in Studio and **saves** (saving is the signal; there is no separate "send"). Only the user writes ratings
5. `wait_for_rating` — receive the rating and make the next candidates

Requests from Studio to the agent (request a sound, remake, go to haptics, reassign a firing) are written to `hapbeat-agent/outbox/` in the editor folder.

### Proposal format (key points for agents)

`get_guide` is authoritative. The main items used when making materials for a scene:

| Item | Meaning |
|---|---|
| `target` | `"sound"` (sound effect) or `"haptic"` (default). Decide each event's sound first, then make its haptic to match that sound |
| `scene.project` / `scene.cues` | The game project's name and the cues (a variant is allowed, as in `"footstep:approach"`). The first cue is the event the candidate is adopted into |
| `scene.context` | Cues that sound around the target in the game (e.g. loops that start with it). Auditions play their decided materials together with the candidate. Events grouped as firing at the same moment play without being listed |
| Candidate `sound` | The sound a haptic candidate was made to go with (the name of one of the cue's starred sounds, without `.wav`). Auditions play that sound with it |
| Candidate `intensity` | The starting value of the strength slider in the rating form (0 < x ≤ 1, absent = 1). Keep the WAV full scale; do not render it quieter |
| Candidate `method` | How the haptic is made (`synth` / `sfx` / `envelope` / `layered` / `onset` / `bandsplit`). The knowledge base counts results per method |

## AI proposals and ratings

- Give each candidate stars (1–5) and a comment, and comment on the proposal as a whole. Comments are the main information.
- For events with a scene, the representative stretch of the full replay plays at the event's marker times. The editor's "Scene video" panel shows the game footage of that moment (open it with "▶ Video" in an AI proposal or in the properties; it can also open in a separate window). The first time, choose the game project folder with "▶ Link the folder (first time only)" (after that, "▶ Allow folder access" is needed once per session). The audition start (how many seconds before the mark) and end (how many seconds after the sound effect ends) can also be set in this panel. The footage is silent; Studio plays the sound from the cue table's materials. The `scene.context` cues and the events firing at the same moment play along ("Play the events around it" switches this).
- The list can be filtered by **project** and **target (sound / haptic)** at the top of the panel. The choice is remembered, so when the proposals of a new project do not show up, check these filters first.
- "Save and next" confirms. Candidates rated ★4+ are added automatically to the event's **unstarred candidates** (alternates), and are starred only when the event has no starred material yet. ★3 go to the **reserves**. What you type is saved as a draft automatically.

## Events panel

Manage each cue's sound and haptic materials.

- **Starred (played) materials and unstarred candidates**: the game and Studio play only starred materials (`sfx.sounds` / route `clips` in the cue table). The first starred one is the **representative**, used for editor auditions and one-off moments. With several starred, one plays each time (footsteps, …). Unstarred candidates (cue table `alternates`) stay in the event but never play. Click a row's ★ to toggle it. The last ★ can also be taken off, but then a ▲ appears in the list and the event does not play in the game (it is not a decision). To decide that nothing plays, press "Set to none".
- **Group or each variant**: for an event with variants (soft / hard, situations, …), the panel shows, per sound and per haptics, whether the parent event (the group) or the variant holds the materials. The side that does not hold them shows no state or buttons, only a faint "Set by the group" / "Set per variant". Switch with "Shared / Separate" in the parent's sound and haptic headings: "Separate" copies the parent's current starred materials to every variant and takes them off the parent (unstarred ones stay in its reserves); "Shared" gathers the variants' materials on the parent (the first variant's starred ones play, the rest stay unstarred). For a situational override (the parent and some variants both hold them), a variant's "Back to (parent)" returns just that variant to the parent's.
- **Reserves**: editor-side materials not in the cue table (★3 AI candidates, and materials taken off when the event is set to "Undecided"). They can be put back into the event.
- **Status**: each sound and haptic shows **Undecided / None tentative / None ✓ / Tentative / OK** (shortened in the list, for example "TBD" and "none?"). "None ✓" means approved with no material. A sound or haptic for which a request was sent to the agent shows "asked" until the proposal arrives. An assigned material starts tentative; approve it once checked. Every cue table change is saved automatically. Edits in the Scene tab are saved automatically too, and edits that could not be saved before closing are restored and saved again the next time the project is opened (if the same item also changed in the file, Studio's edit wins and the item name is shown in a notice).
- **Events firing together**: events the recording fires at the same moment (within 0.2 s) are shown together (display only; the cue table is unchanged). Fix them by hand with "Put in a group" / "Take out of its group" in the ⋯ menu. Auditioning one also plays the others. Auditions use "Play the group" (default), which plays every marker of the same group (the cue and its variants) in the representative stretch with each one's representative sound and haptic (the strength is each material's clip_gain; the app multiplier is not applied). With "This row only", the other markers play sound only.
- **Adjust**: adjust the shape of a material in place with effects (LPF, …). Changes go straight to the event's WAV; the original audio and the effects stay in `adjust/` of the editor folder. Even without adjusting, you can change the strength with the slider at the top of the waveform panel (see "Three layers of strength" below).
- **Waveform panel**: by default it shows the material file once. Turn on "Place at the markers" to draw the audition at the scene timing (auditions play at the scene timing either way). Sound is drawn in blue, haptics in orange.
- **Sync point**: the position where sound and haptics are aligned (ms from the start of the file). Drag the dashed line on the waveform or enter a value (1 ms steps); it is saved per material as `syncMs` in the cue table and applies to every event that uses that material (double-click or "Back to auto" returns it to automatic; it is not saved for AI candidates). If unspecified, it is detected automatically (the first position where the amplitude exceeds 1/10 of the peak); it is not written to the cue table until you press "Save auto values", and the game treats it as 0 (the start of the file).
- Haptic auditions go only to devices at the cue's body positions (neck, wrists, …).
- **This PC's offset**: corrects the time difference between the sound played on this PC and the haptics on the device, in ms (a positive value delays the haptics, a negative value delays the sound). It is in the heading of the audio lane of the waveform panel and in the "Output / apply" panel of the Scene tab. "Adjust…" → "Start" makes the PC click and the selected device give a short vibration every second; move the slider to where they feel simultaneous. It is used only for auditions in Studio and is saved only in this browser; it does not go into the project, the cue table, or the game.

## Effects: clean-up

Effects for preparing found or generated audio ("Clean-up" in the add-effect menu). AI agents can use them in a trial's `effects` too.

- **Spectral denoise**: finds, per frequency, the level that is always there (the noise floor) and lowers only what stays near it. Unlike a low-pass, a hit keeps its highs; only steady hiss goes down. `thresholdK` (bins at or below this × the noise floor are lowered, default 2), `floorDb` (how far, default −24 dB), `percentile` (the low percentile used as the noise floor, default 20 %).
- **Isolate hit**: keeps only the loudest hit — cut where its tail has fallen `endDb` below the peak (default −50 dB) or just before a second attack (`riseDb` within 20 ms, default +9 dB), with a `fadeMs` fade-out (default 25 ms). Use it when one contact should sound once.

## Scene tab

Check every marker of each cue against the recording.

- **Strength** panel: the per-event faders for haptics change that event's multiplier (the cue table's route gain, 0–2, default 1). The M / S mute and solo apply to the current session only and are not saved. "Overall (this PC)" is a multiplier (0–2, default 1) applied to all haptics this PC's playback sends; it is saved only in this PC's browser and not written to the project. Change the strength and time of a single marker by selecting a bar on the timeline and using the "Marker (selected bars)" panel, or by dragging the bar (up / down for strength, left / right for time). In a video project these changes are written to the project's `viewer-edits.json` (the recorded `viewer-data.json` stays as it is, and "Back to recorded" restores it), and you can use "Undo" / "Redo" (Ctrl+Z / Ctrl+Shift+Z) and the "Versions" menu, which keeps states you can go back to. In a game project, moving a bar up or down changes the multiplier of that event (situation) in the cue table, and every bar with the same name moves (the time is decided by the game, so it does not move; to change just one, use "Split situation…"). The line under the "Marker" panel splits the selected bar's strength into the material (clip_gain), the event's multiplier, the marker's value, and the sent value. The material's strength is not changed here.
- The Scene tab is made of the "Video", "Timeline", "Strength", "Marker (selected bars)", "Moments and events", "Event (which haptic)" and "Output / apply" panels. Edit **variation** (how materials are picked; strength / pitch / rate jitter) and **variants** (per-situation versions) in the "Event (which haptic)" panel. For an event with variants, "Shared / Separate" in sound and haptics chooses, for each, whether materials are shared with the parent or held per variant (see the Events panel). The side that inherits materials from the parent has "Sound multiplier" and "Haptic multiplier" (0–2, default 1) as "This situation's multipliers", and can also **change gradually** over a run of markers (shape: linear, late, early, S curve, steep S curve; or **set one by one**).
- **Distance falloff** (`distanceFalloff`): weakens sound and haptics by the distance to the player (×1 at near, the far gain at far). Markers without a recorded distance use ×1.
- **Pair sounds and haptics** (`paired`): when the sounds differ in length, the haptic with the picked sound's index plays.
- **Loop cue input → output** (`levelMap`): a function from the value the game gives the loop (the recorded level, e.g. feed speed) — the **input** — to a multiplier — the **output**. It joins (0, intercept) and the points in input order; choose the segment shape from linear, convex, concave, S curve and steep S curve (`linear` / `easeIn` / `easeOut` / `easeInOut` / `sigmoid`). Play to an input, set its output and press "Set point" (nothing is tied to time). Past the last point it continues with the last segment's slope; the output stays within 0–4. Input 0 (the loop is stopped) is always 0; without points the output is the input. The current input and the recording's maximum are shown. With "Output" you choose what the input decides: "Strength", "Balance" or "Pitch". Balance (`panMap`, −1 = left only, +1 = right only) and pitch (`rateMap`, 0.25–4, 1 = normal speed) are for advanced users. Balance works only on a Hapbeat with two motors (Duo etc.) and is not used on a Hapbeat with one motor (Band etc.). Pitch is the playback speed, so frequency and length change together (2 = double the frequency, half the length), and it has no effect when played by the Kit on the device (FIRE). The fixed balance and pitch of each body position are set in the event panel's "Balance & pitch".
- **Emitted by the game** (`emit`): the interval (s) and jitter (%) at which the game fires a one-shot cue by itself while a loop cue runs. This tab plays markers made by the same rule wherever the loop cue's input is above 0, not the recorded ones ("Draw again" remakes them).
- **Haptic path and output**: choose the haptic path in "Haptic output" of the "Output / apply" panel. "Stream from PC" has Studio mix the haptics and send them through the helper (no Kit needed). "Kit on device" plays the haptics of the Kit installed on the Hapbeat by Event ID (this lightens the PC load and the traffic; while any Hapbeat has no Kit, it streams from the PC). With "Kit on device", the Kit presence and version of each Hapbeat are shown, and you can use "Install" and "Check again". Playback of a Kit lags differently from streaming from the PC, so there is a separate "Kit-on-device offset" (ms, saved only in this browser) besides "This PC's offset". Turning on "All Hapbeats" makes all selected Hapbeats play all haptics regardless of body position (for example, one device per person at a demo event).
- **Reassigning a marker's event**: in a game project, "Change" on a row of the list on the left (or "Split situation…" in the "Marker (selected bars)" panel) sends the agent a request to make that marker another event / situation (the cue table holds no per-moment values; a new variant name creates a multipliers-only variant at once). A video project has no "Change"; reassign with "Event" in the "Marker (selected bars)" panel.
- **Keys**: click on the timeline to seek, Ctrl + click (Cmd + click on Mac) to switch to that event. F goes back to the full replay and continues; O opens the selected event in the editor. Click a haptic bar to select it (Shift / Ctrl to add or remove; drag on an empty area to select a range), Alt + scroll changes it by ±1 dB (Shift: ±3 dB), and Esc clears the selection. Ctrl + scroll zooms, and scroll (Shift + scroll) moves left and right. Ctrl+Z undoes and Ctrl+Shift+Z redoes. In a video project, A adds a marker, Delete removes the selected markers, and Ctrl+D duplicates them.

## Adding haptics to a video (video project)

This is a project that adds haptics to a video (mp4, m4v, mov, webm) without a game recording (`kind` in `viewer-lib.json` is `"video"`). Start from the screen of the Scene tab where nothing is open.

- **Open a sample…**: choose a sample folder you were given.
- **New from a video…** (dropping a video on that screen does the same): choose a video and the folder to make the project in, then press "Create". It makes `<folder>/<project name>/`, copies the video into it and opens it (the original video is not changed; the frame rate is read from the video).
- **Open folder…**: choose the folder of an existing project (including a game project).

After that, add haptics while playing, with the following operations (adding, deleting and duplicating markers are available only in video projects).

- **Add, delete and duplicate markers**: "+ Marker", the A key, or a double-click on an empty area of the timeline adds a marker at the current time (a marker of the selected event; if none is selected, the placeholder "Tap (placeholder)"). Delete the selected marker with Delete or the "Delete" button, and duplicate it 0.2 s later with Ctrl+D. Adding, deleting, duplicating and moving can be undone with Ctrl+Z and redone with Ctrl+Shift+Z. "Lock time" is off at first.
- **Event**: with "Event" in the "Marker (selected bars)" panel, move the selected marker to another event. "+ New event…" asks for a name, makes the event and moves the marker there. In the "Event (which haptic)" panel, change the display name with "Name", and "Delete event" removes the event and its markers together. Situations, sound and variation are folded into "More".
- **Choose a haptic**: in "Choose a haptic" of the "Event (which haptic)" panel, pick the event's haptic from the project's clips or Studio's sample collection (by category; a chosen one is copied into the project as `smp_<category>_<file name>`). Clicking a name lets you try it on the Hapbeat (nothing is added). "Add" makes it this event's haptic (the previous haptic stays in the list), "Use" in the list switches to the one that plays, and "Remove" takes one out of the list.
- **Adjust**: "Adjust" opens that haptic in the editor. Select the part of the waveform you want to keep and shorten it with "Edit" → "Trim to selection" and the like, and the project's haptic reflects it (the original file stays). Return with the "Scene" tab above. If the editor has no edit folder open, the project's `editor/` becomes the edit folder.
- **Versions**: the "Versions" menu of the Strength panel saves the per-marker changes (`viewer-edits.json`) and the cue table as a version in `Saved/HapticViewer/versions/`, and you can go back to an earlier version.

In a video project, Studio rewrites the `events` (markers) of `viewer-data.json` (it is an original, not recording output). Changes to each marker's strength and time are written separately to `viewer-edits.json`, and the recorded values remain.

## The cue table

The cue table (JSON) maps **events → sounds and haptics** and is read by the game at run time. Studio's Events panel and Scene tab edit it, and the game imports it when it is built. Changes made outside Studio (for example by an agent) are merged field by field.

- No key = undecided; `"sfx": null` / `"haptics": []` = none (decided). The game plays neither.
- Starred materials are `sfx.sounds` / route `clips`; unstarred candidates are `sfx.alternates` / route `alternates`.

## Three layers of strength

| Layer | Stored in | Edited in |
|---|---|---|
| **Shape** | The WAV (always full scale, peak about −0.5 dBFS) | Effects (Events panel "Adjust") |
| **Material strength** | Each material's `clip_gain` (0–1) | The strength slider ("Clip gain" at the top of the waveform panel); "Match other ★" copies it once to the other starred materials of the same event. For a haptic clip in the Kit, the Kit tab |
| **App multiplier** | Route gain (the event's multiplier) and sfx.volume (0–2, default 1), multiplied by the variant multiplier, distance falloff, input → output, and so on (`app_gain`) | The Scene tab (Strength panel, event panel) |

The final output is **WAV × clip_gain × app multiplier × device volume** (the sent value `clip_gain × app multiplier` is capped at 1). For loop cues, the input → output (levelMap) output is applied too. Editor auditions play WAV × clip_gain (no app multiplier); the Scene tab plays with the app multiplier too.

In a project with a Kit, the source of a haptic material's strength is the Kit manifest's `clip_gain`, and the cue table holds a copy (Studio aligns it when it saves the cue table). The strength slider of a haptic clip that is in the Kit is read-only: change the strength in the Kit tab and press **Save Folder**, which brings it to the Scene tab.

Kits and cue tables saved with Studio 0.8 or earlier hold the strength under the old key `intensity`. Convert them to `clip_gain` before opening them in Studio 1.0 (steps in the [changelog](/en/docs/support/changelog/)).
