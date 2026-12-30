---
title: Live Streaming (openStream)
kind: reference
description: openStream で永続ストリームを開き、ゲームループから毎フレーム PCM を流し込んで連続変調する触覚（方向トーンなど）の作り方。
sidebar:
  order: 6
  label: Live Streaming
---

`openStream()` は、**1 本のストリームを開きっぱなしにして**、呼び出し側が
PCM チャンクを ~リアルタイムで流し込み続ける API です。毎フレーム値が変わる連続
触覚（弾の方向を示す `~100Hz` のトーン、締まっていくランブルなど）に使います。

clip / `streamPcm` が「短い波形を投げて終わり」なのに対し、`openStream` は
「セッションを保持したまま書き続ける」点が違います。

## なぜ openStream が要るのか

discrete な clip や `streamPcm` を毎フレーム呼ぶと、その都度
`STREAM_BEGIN…DATA…END` のセッションが立っては畳まれます。この **per-chunk teardown** がデバイス側リングバッファの再バッファ
を招き、チャンク境界で「ガタガタ」した途切れになります。

`openStream` は session の開始（`STREAM_BEGIN`）を **一度だけ**宣言し、以降は `write()` で
STREAM_DATA を継ぎ足し、`close()` で初めて `STREAM_END` を送ります。セッションを
畳まないので、リングバッファが連続的に満たされ続け、信号が滑らかにつながります。

```ts
const live = hb.openStream({ channels: 2, sampleRate: 16000, gain: 1 });
function frame(pcm /* Uint8Array: 合成した PCM16 チャンク */) {
  live.write(pcm); // session の開始は最初の 1 回だけ。以降はチャンクを継ぎ足す
}
// …終了時
live.close();
```

## API

```ts
openStream(opts?: {
  sampleRate?: number;  // 既定 16000
  channels?: number;    // 1 = mono / 2 = stereo（L/R で方向を出す）
  gain?: number;        // アプリの倍率（0 以上、既定 1.0）。PCM に clamp(gain, 0, 1) を掛ける
  pan?: number;         // -1（左）〜 +1（右）、既定 0
  target?: string;      // device-addressing。"" = 見つかっている全機器（機器ごとに unicast。stream はブロードキャストしない）
}): LiveStreamHandle
```

返り値の `LiveStreamHandle` は `StreamPlayback`（`gain` / `pan` / `loop` / `status` / `stop()`）を継ぎます。

```ts
interface LiveStreamHandle extends StreamPlayback {
  write(pcm: Uint8Array): boolean; // フレーム境界に揃えた PCM16 チャンクを送る。close 後は no-op
  close(): void;                   // STREAM_END を送る。冪等
  readonly closed: boolean;        // close 済みかどうか
}
```

- `write(pcm)` の `pcm` は **PCM16**（`channels: 2` ならインターリーブ L/R）。16 kHz 以外は
  SDK が resample します（触覚は 16 kHz なので、素材は 16 kHz にそろえておくと劣化がありません）。
- `write()` は boolean を返します。false は、機器が未解決か、約 256 ms のキューが満杯で、その入力は
  捨てられたことを表します。`close` は fire-and-forget で、await は不要です。

## ペーシングは呼び出し側の責任

ここが clip / `streamPcm` との最大の違いです。

- **clip / `streamPcm`**: SDK が `streamSendAheadSec`（< 0.256）に沿って**ペーシング
  （送出のレート制御）して**くれます。波形を 1 回渡せば、あとは SDK が間引いて流します。
- **`openStream`**: SDK は **ペーシングしません**。`write()` を STREAM_DATA として
  そのまま転送するだけです。

デバイス側のリングバッファは **約 256 ms** ぶんしか持ちません。呼び出し側が
~リアルタイムのレートで `write()` し続けないと、リングが **underrun（枯渇）**して
音切れ・途切れになります。逆に速く流し込みすぎると、超過分が捨てられます。

実装としては「ゲームループで毎フレーム 1 チャンク（フレーム周期ぶんの長さ）を
`write()`」が理想です。チャンク長をフレーム周期に合わせ、`sin` の位相をチャンク間で
持ち越せば、境界クリックの無い連続トーンになります。

## 他の source との混合

他の clip・`streamPcm`・別の `openStream` と同じ機器に向かう場合は、SDK が混ぜて送ります。ライブ source は `close()` か `stop()` で止めた分だけが終わります。

## ワーク例：ゲームループで方向トーンを連続提示

FPS デモ（[](/docs/sdk-integration/js-sdk/examples/) の触覚 FPS「連続モード」）は、
最接近の敵弾の **方位を L/R バランス**で、**距離を振幅**で `~100Hz` トーンに連続変調
しています。毎フレーム stereo PCM を `write()` する構造です。

```ts
let contStream: LiveStreamHandle | null = null;
let phase = 0; // sin の位相をチャンク間で持ち越す（境界クリック回避）

function updateContinuousHaptic() {
  const threat = nearestBullet();
  if (!threat) {                        // 脅威が無ければストリームを畳む
    contStream?.close();
    contStream = null;
    phase = 0;
    return;
  }

  // 方位 → L/R バランス、距離 → 振幅（closer = stronger）
  const { panL, panR, amp } = directionAndDistance(threat);

  // まだ開いていなければ（または閉じていたら）開く
  if (!contStream || contStream.closed) {
    contStream = hb.openStream({ channels: 2, sampleRate: 16000, gain: 1 });
    phase = 0;
  }

  // フレーム周期ぶんの stereo トーンを 1 チャンク書き込む
  contStream.write(stereoTone(panL * amp, panR * amp, { freq: 100, phase }));
  phase = nextPhase(phase, 100); // 位相を継ぎ足して seamless に
}
// …ゲーム終了時
contStream?.close();
```

ポイント:

- `stereoTone(...)` は L/R 別振幅のインターリーブ PCM16（`Uint8Array`）を返す自前の
  合成関数です。SDK は波形を作らないので、合成は呼び出し側で行います。
- 毎フレーム `write()` するので、フレームレートがそのままペーシングになります。
- 脅威が消えたら `close()`、再び現れたら `openStream()` で開き直す、を繰り返します。

## streamPcm / openStream / clip の使い分け

| | clip（`play(streamEventId)`） | `streamPcm(pcm, opts)` | `openStream(opts) → handle` |
|---|---|---|---|
| 用途 | kit の WAV をストリーム再生 | 一発の合成 PCM を投げる | 連続変調（毎フレーム書く） |
| 波形 | kit の WAV（PCM16 のモノ／ステレオ） | 任意の PCM16 バッファ | 任意の PCM16 チャンク列 |
| 送出 | `STREAM_BEGIN…DATA…END`（1 回） | `STREAM_BEGIN…DATA…END`（1 回） | session 開始 1 回 → `write()` 多数 → `close()` |
| ペーシング | SDK が行う | SDK が行う | **呼び出し側が行う**（~リアルタイム） |
| underrun リスク | 低い | 低い | 供給が遅いと **あり**（リング ≈256ms） |
| stereo（方向） | `pan`（WAV がステレオならその L/R） | `channels: 2` で L/R | `channels: 2` で L/R |
| 典型 | 既定の触覚クリップを鳴らす | 一発の方向キュー | ゲームの「レーダー」連続触覚 |

迷ったら：単発なら `streamPcm`、毎フレーム値が変わるなら `openStream`、kit に
仕込んだ波形を鳴らすだけなら clip（`play`）です。

## 関連ページ

- [](/docs/sdk-integration/js-sdk/streaming-clips/) — clip モードのストリーム再生
- [](/docs/sdk-integration/js-sdk/command-vs-clip/) — command と clip の使い分け
- [](/docs/sdk-integration/js-sdk/examples/) — 触覚 FPS（連続モード）など動くサンプル
- [](/docs/concepts/fire-vs-clip/) — fire と clip の概念
