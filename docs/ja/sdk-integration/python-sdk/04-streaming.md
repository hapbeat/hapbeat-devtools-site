---
title: clip ストリーミングの詳細
kind: reference
description: WAV（16kHz PCM16）の読み込み、ストリーミングのペーシング、stream_pcm によるアドホック送出、停止、現状の制限。
sidebar:
  order: 4
  label: ストリーミング詳細
---

clip モードの動作と、マニフェストを介さない PCM 送出の使い方です。

## WAV の要件

- PCM16（非圧縮）のモノ／ステレオを受け付けます。16 kHz 以外は SDK が 16 kHz に
  線形補間で resample します（`read_wav_pcm16` は 16 kHz 以外で警告を出します）。
  素材は 16 kHz にそろえておくと補間の劣化がありません。
- 読み込みは stdlib の `wave` ベース（`hapbeat.read_wav_pcm16`）。

## ペーシング（256 ms リング）

デバイスのリングバッファは約 256 ms（16 kHz で 4096 frame）しか持てないので、clip
全体を一度に送らず、**フレーム整列したチャンクを再生時刻の少し手前（既定
`stream_send_ahead=0.15` 秒）に送る**ことでバッファ溢れを防ぎます。送出は
`STREAM_BEGIN → STREAM_DATA×N → STREAM_END` で、END はクリップが再生し切ってから
送られます。専用のデーモンスレッドで進行します。複数の source を同時に流せ、同じ機器へ向かう
ものは 1 本に混ぜて送ります。

```python
hb = hapbeat.connect(app_name="MyApp", kit="kits/my-kit", stream_send_ahead=0.15)
hb.play("rain.loop")     # clip イベント → ストリーム開始
hb.stop("rain.loop")     # ストリーム終了（STREAM_END）
```

## アドホック PCM 送出（manifest 不要）

合成した PCM をそのまま流せます。方向の手がかりは `play(id, pan=…)`（-1 = 左、0 = 中央、+1 = 右）でも付けられます。`stream_pcm` で
合成した PCM では、ステレオ（`channels=2`）の左右の振幅差でも表現できます。ただし、モーターが 1 個の機器（能力申告の `haptic_channels` が 1）では左右の差を出せないので、`pan` もステレオの左右差も方向の手がかりにはなりません（clip では SDK が `pan` を適用せずに混合し、ステレオは左右を平均して 1 つにして鳴らします）。

```python
import struct
sr = 16000
frames = bytearray()
for i in range(int(sr * 0.3)):
    env = 1.0 - i / (sr * 0.3)
    frames += struct.pack("<hh", int(2000 * env), int(8000 * env))  # 右寄り
hb.stream_pcm(bytes(frames), sample_rate=sr, channels=2)
```

任意の WAV ファイルを直接流すこともできます:

```python
hb.play_clip_file("assets/oneshot.wav", gain=0.6)
```

## キャッシュとプリロード

clip WAV は初回再生時に読み込まれ、以後はキャッシュされます。最初の再生の読み込み
遅延を避けたいときは事前にプリロードします:

```python
hb.preload_clips()       # clip モード全 event の WAV を先に読む
```

## gain は一度だけ掛ける

SDK は `clamp(clip_gain × 触覚ファイルの gain × 呼ぶ時の gain, 0, 1)` を **source の PCM に一度だけ**掛けてから送り、STREAM_BEGIN の `gain` は 1.0 を送ります。`clip_gain` は kit manifest の素材の強さ、触覚ファイルの `gain` はイベントごとの倍率（無ければ 1）、呼ぶ時の `gain` はアプリの倍率（省略時 1）です。`StreamPlayback.gain` は呼ぶ時の `gain` だけで、再生中に変えても `clip_gain` と触覚ファイルの `gain` は残ります。

## 再生ハンドル

`play_clip()` / `play_clip_file()` / `stream_pcm()` は、source ごとに `StreamPlayback` を返します。`play()` は clip イベントのときだけ `StreamPlayback` を返し、command イベントでは送信できたかを `bool` で返します（`play_clip()` / `play_clip_file()` は、WAV を読めないときも `False` を返します）。

```python
pb = hb.play_clip_file("assets/oneshot.wav", gain=0.6)
pb.gain = 0.3      # 再生中に変更できる
pb.stop()          # この 1 本だけ停止
```

| 属性・メソッド | 内容 |
|---|---|
| `status` | `Deferred`（待機）/ `Active`（送出中）/ `Stopped`（停止） |
| `deferred_reason` | 待機の理由。`NoResolvedEndpoint` / `UnknownClass` / `LeaseUnavailable` / `Superseded` |
| `gain` / `pan` / `loop` | 再生中に変更できる |
| `stop()` | その 1 本だけ停止 |

接続先の状況は `stream_endpoints()` で確認できます。他のアプリが同じ機器へ stream して保留になったときは、`reacquire_stream_ownership()` で取り戻せます。

## 現状の制限

- 実装済み: ファイルの clip、アドホック PCM、複数 source の混合、再生中の gain / pan 変更、loop、複数機器への配信。
- 未対応: マイク等のライブ取り込み（自分で PCM を `stream_pcm` に渡す）。
