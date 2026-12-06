---
title: Getting Started
kind: tutorial
description: pip / pipx で入れて数行で Hapbeat を駆動する。起点（いつ鳴らすか）と触覚の編集（何を・どう鳴らすか）を分けて event id で結ぶ Python SDK。
sidebar:
  order: 1
  label: Getting Started
---

<figure class="hb-yt-figure">
<div class="hb-yt"><a href="https://www.youtube.com/watch?v=dFX_wiyPznY" data-hb-yt="dFX_wiyPznY" aria-label="Hapbeat Python SDK クイックスタート" target="_blank" rel="noopener noreferrer"><img class="bare" src="/videos/sdk-quickstart/python.webp" alt="" width="960" height="540" decoding="async"><span class="hb-yt-play" aria-hidden="true"></span></a></div>
<figcaption>動画: Hapbeat Python SDK クイックスタート（0:32、日本語の音声、日本語と英語の字幕付き）。ほかの SDK の動画は <a href="https://www.youtube.com/playlist?list=PLEfxwToD7mas" target="_blank" rel="noopener noreferrer">YouTube の再生リスト</a>にあります。</figcaption>
</figure>

:::tip[AI コーディングエージェントを使う方へ]
Hapbeat Python SDK を AI に把握させるには、下記プロンプトを入力してください。

```text
Hapbeat Python SDK を使います。https://raw.githubusercontent.com/hapbeat/hapbeat-python-sdk/master/AGENTS.md を読んで、その仕様とベストプラクティスに従ってください。
```
:::

Python から Hapbeat を Wi-Fi UDP で駆動する SDK です。研究（PsychoPy / Jupyter /
ROS）・メディアアート・プロトタイピング向け。**起点（いつ・どこで鳴らすか）と
触覚の編集（何を・どう鳴らすか）を分け**、event id だけで結びます。

## インストール

必要なもの: Python 3.10 以上（外部の依存パッケージはありません。標準ライブラリの socket だけで動きます）。

```bash
pip install hapbeat-python-sdk          # ライブラリ + CLI
pipx install hapbeat-python-sdk         # CLI / launchpad だけを隔離環境に
```

> `pipx` は CLI（`hapbeat scan` / `launchpad` など）を隔離環境に入れる用途向けです。
> 自分のスクリプトから `import hapbeat` する場合は、venv の中で `pip install` を
> 使ってください。

## kit なしで試す

kit も Studio も要らない最短手順です。PC から機器へ WAV を送ります。

```python
import time
import hapbeat

with hapbeat.connect(app_name="MyApp") as hb:
    hb.play_clip_file("hit_80hz.wav", gain=0.6)   # 自分の PCM16 WAV のパス
    time.sleep(1.0)                                # 送出が終わるまで接続を開いたままにする
```

`hit_80hz.wav`（80 Hz・0.25 秒のパルス）は pip のパッケージには入っていません。GitHub の `examples/` から取得するか、自分の PCM16 WAV のパスを指定してください。WAV は PC から機器へストリームされるので、機器に kit を書き込まなくても振動します（サンプルは `examples/quickstart_clip.py`）。

## 最初のイベント

```python
import hapbeat

hb = hapbeat.connect(app_name="MyApp")
hb.play("sample-kit.sine_100hz", gain=0.5)
hb.close()
```

- `connect()` が UDP ソケットを開き、keep-alive（5 秒間隔の PING + アプリ名の
  CONNECT_STATUS）を送ってデバイス OLED にアプリ名を表示します。送信は PING に
  応答したデバイスへの **unicast** が標準で、1 台も応答していない間だけ
  ブロードキャストになります（Wi-Fi の AP がブロードキャストを最大 1 ビーコン
  間隔＝100〜300 ms 保留するため）。
- `play(event_id, gain)` は再生指示を送ります。`gain` はアプリの倍率（0 以上、
  既定 1）で、後述の EventMap が持つ素材の強さ（kit の `clip_gain`）に掛かります。触覚ファイルでイベントごとの `gain` を決めていれば、それにも掛かります。送る値は
  `clamp(clip_gain × 触覚ファイルの gain × 呼ぶ時の gain, 0, 1)` です（触覚ファイルを使わないときは、`clamp(clip_gain × gain, 0, 1)`）。

`"sample-kit.sine_100hz"` は、**デバイスに配備した kit**（[Hapbeat Studio](https://studio.hapbeat.com/)
で書き込み）に含まれる event id である必要があります。SDK は*指示*を送るだけで、
波形はデバイス上の kit にあります（command モード。別経路の clip モードは
[](/docs/sdk-integration/python-sdk/command-vs-clip/) を参照）。

## デバイスを探す

```python
with hapbeat.connect() as hb:
    for d in hb.discover(timeout=1.5):
        print(d.ip, d.address, d.firmware_version)
```

## 起点と編集を分ける（EventMap）

強度などの「触覚の調整値」を発火コードに書かず、**触覚ファイル（kit manifest =
EventMap）**にまとめます。`play("id")` がそこから既定値を解決します。

```python
em = hapbeat.EventMap.from_manifest("kits/my-kit/my-kit-manifest.json")
with hapbeat.connect(event_map=em) as hb:
    hb.play("sample-kit.sine_100hz")     # kit manifest の clip_gain で発火
```

「いつ鳴らすか（コード）」と「どれくらいの強さか（kit）」を独立して差し替えられます。
詳しくは [](/docs/sdk-integration/python-sdk/event-map/) を参照。

## ターゲットを指定する

```python
hb.play("sample-kit.sine_100hz", target="player_1/pos_chest")  # 1 台
hb.play("sample-kit.sine_100hz", target="*/pos_chest")         # 胸の全台
hb.play("sample-kit.sine_100hz")                            # 全台
```

## AI コーディングエージェントに渡す

Claude / Cursor / Copilot などにこの SDK を使わせるなら、SDK に同梱の
**`AGENTS.md`** を渡してください。仕様・使い方・落とし穴を 1 ファイルにまとめてあり、
これだけで全体像を把握できます。

- 場所: SDK リポジトリ直下の <a href="https://github.com/hapbeat/hapbeat-python-sdk/blob/master/AGENTS.md" target="_blank" rel="noopener noreferrer">`AGENTS.md`</a>
- 渡し方の例（そのままエージェントへ）:

```text wrap
Hapbeat Python SDK を使います。AGENTS.md を読んで、その仕様とベストプラクティスに従ってください。
```

## 次に読む

- [](/docs/sdk-integration/python-sdk/command-vs-clip/) — command と clip の使い分け
- [](/docs/sdk-integration/python-sdk/project-structure/) — kit と触覚ファイルをプロジェクトに置く構成
- [](/docs/sdk-integration/python-sdk/examples/) — 動くサンプルの歩き方
- `hapbeat --help` — CLI（`scan` / `play` / `stop-all` / `osc-bridge` / `launchpad`）
