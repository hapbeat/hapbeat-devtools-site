---
title: Streaming — clips & ad-hoc PCM
kind: reference
description: clip モードの内部動作（WAV 要件・ペーシング・事前 decode）と、即席 PCM を流す streamPcm の使い方をまとめたリファレンス。
sidebar:
  order: 5
  label: Streaming (clips)
---

clip モード（manifest の `stream_events` バケット）と `streamPcm()` は、どちらも
波形を **デバイス側に置かず SDK が UDP で流し込む** 経路です。command モードとの
使い分けは [](/docs/sdk-integration/js-sdk/command-vs-clip/) を参照。ここでは
clip ストリームの WAV 要件・ペーシング・事前 decode と、即席 PCM を流す
`streamPcm()` を扱います。連続して波形を変調し続ける用途は
[](/docs/sdk-integration/js-sdk/streaming-live/) を見てください。

## WAV 要件

clip モードの WAV は PCM16（非圧縮）のモノ／ステレオです。SDK は WAV ヘッダを
`parseWav()` で解析して PCM16 バイト列を取り出します。`parseWav()` はヘッダを解析するだけで、
サンプルレートの警告は出しません。16 kHz 以外の素材は、ストリームに混ぜるときに SDK が
線形補間で 16 kHz ステレオへ resample します（警告は出ません）。素材を 16 kHz に
そろえておくと補間の劣化がありません。

clip は Hapbeat Studio が `stream-clips/*.wav` として書き出すので、通常はこの形式に
なっています。`clipBase` + `clipLoader` の場所指定は
[](/docs/sdk-integration/js-sdk/project-structure/) を参照。

## ペーシング（送出のリズム）

デバイスのリングバッファは約 **256 ms 分**（16 kHz で 4096 フレーム）しか持てません。
そのため clip 全体を一度にバースト送信できず、SDK はフレーム境界で分割したチャンクを
**再生時刻の少し手前**で送り出します。この先読み量が `streamSendAheadSec`（既定
`0.15` 秒、上限は 0.256 秒未満）です。

wire 上の流れは次の 3 段階です。

| メッセージ | 役割 |
|---|---|
| `STREAM_BEGIN` | session の開始。sampleRate / channels / gain / target などのメタを宣言します。Stream Gen 2 の機器へは、取りこぼしに備えて同じ BEGIN を最初の 3 回の DATA の前と、以後 500 ms ごとに再送します |
| `STREAM_DATA` | チャンクごと。再生時刻の `streamSendAheadSec` 手前で送出 |
| `STREAM_END` | clip が**完全に再生され切る**まで遅延してから送出 |

`STREAM_END` を drain（再生し切り）まで遅らせるのは、firmware が END で drain する
実装でも flush する実装でも末尾が欠けないようにするためです。`streamPcm()` も同じ
ペーシングで送られます。

## preloadClips() で事前 decode

clip を初めて `play()` した時は、WAV のロードと decode が走るぶん最初の再生に
わずかな遅延が出ます。`preloadClips()` を呼ぶと、EventMap 上の clip モード
（`streaming: true`）イベントの WAV をすべて先に decode してキャッシュへ温めるので、
2 回目以降と同じく初回も遅延なく鳴らせます。

```ts
import { connect, EventMap } from "@hapbeat/sdk";

const manifest = await fetch("/my-kit/my-kit-manifest.json").then((r) => r.json());
const hb = await connect({
  eventMap: EventMap.fromManifest(manifest),
  clipBase: "/my-kit/stream-clips/",
});

await hb.preloadClips(); // 全 clip を事前 decode（読み込めなかったものは警告のみ）
hb.play("ambient.rumble"); // 初回から遅延なし
```

## streamPcm() で即席のステレオ方向 cue

合成した PCM16 バッファをその場で 1 回流すには `streamPcm()` を使います。clip と
同じくペーシングして送出されます。一発の合成 cue 向きです。

```ts
// 合成した PCM16（インターリーブ stereo）を渡す
hb.streamPcm(pcm, { channels: 2, sampleRate: 16000, gain: 0.6 });
```

`channels: 2` にすると L/R を別々に運べます。「右から来た」「左から来た」のような
方向 cue は、`play(id, { pan })` でも付けられます。合成 PCM では `channels: 2` の L/R でも
表現できます。`sampleRate` 既定は `16000`、`channels` 既定は `1` です。

## 複数 source のミックス

複数の clip の `play()`・`streamPcm()`・`openStream()` を同時に流せます。同じ機器へ
向かう source は 16 kHz ステレオに混ぜた 1 本の session で送り、機器が違えば別の
session で送ります。`stop()` はその 1 本だけを止めます。

## gain は 1 回だけ適用

clip / `streamPcm()` の `gain`（アプリの倍率）は、素材の強さ（clip の `clip_gain`、
`streamPcm()` では 1）と掛けて `clamp(clip_gain × gain, 0, 1)` にし、SDK が
**source の PCM に 1 回**掛けてから送ります（`STREAM_BEGIN` の `gain` は 1.0）。`StreamPlayback` の
`gain` / `pan` / `loop` は再生中に書き換えられます。

再生しながら強度や方向を**連続的に変調**したい場合は、ペーシングを行わず自分で
チャンクを書き込む永続ストリーム（`openStream()`）を使います。詳しくは
[](/docs/sdk-integration/js-sdk/streaming-live/) を参照。

## 再生ハンドル（StreamPlayback）

clip の再生や `streamPcm()` は、source ごとの `StreamPlayback` を返します。

| 項目 | 内容 |
|---|---|
| `status` | `Deferred`（待機）/ `Active`（送出中）/ `Stopped`（停止） |
| `deferredReason` | 待機の理由。`NoResolvedEndpoint` / `UnknownClass` / `LeaseUnavailable` / `Superseded` |
| `lostReason` | 止められた理由。機器が `STOP_ALL` した、別アプリが取った、など |
| `gain` / `pan` / `loop` | 再生中に変更できる |
| `stop()` | その 1 本だけ停止 |

`connect({ onStreamLost })` で、機器が `STOP_ALL` した・別アプリが取った、といった通知を受け取れます。他のアプリに取られた後は `hb.reacquireStreamOwnership()`（Node / React Native）で取り戻せます。接続先は `hb.devices()` / `hb.streamEndpoints()` で確認でき、変化は `onStreamEndpointChanged` で受け取れます。

## 次に読む

- [](/docs/sdk-integration/js-sdk/streaming-live/) — `openStream()` による連続変調ストリーム
- [](/docs/sdk-integration/js-sdk/command-vs-clip/) — command と clip の使い分け
- [](/docs/concepts/fire-vs-clip/) — command と clip の概念
- [](/docs/sdk-integration/js-sdk/project-structure/) — kit と clip をプロジェクトに置く構成
