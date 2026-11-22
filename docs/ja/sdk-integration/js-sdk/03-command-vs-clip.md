---
title: Command vs Clip
kind: explanation
description: play(id) が kit manifest の bucket で command（デバイス内蔵 clip）と clip（SDK が WAV をストリーム）を自動分岐。判断基準・clip 解決・gain の扱い。
sidebar:
  order: 3
  label: Command vs Clip
---

**同じ `play(id)` 呼び出しが、kit manifest の bucket に応じて 2 つの再生モードに
自動で分かれます**。呼ぶ側のコードはどちらでも 1 行で、モードを意識しません。

分岐は [EventMap（触覚ファイル = kit manifest）](/docs/sdk-integration/js-sdk/event-map/)
の情報で決まります。考え方の共通解説は [](/docs/concepts/fire-vs-clip/) も参照してください。

## 2 つのモード

| manifest の bucket | モード | 何が起きるか | 事前 deploy |
|---|---|---|---|
| `events` | **command** | SDK は `PLAY` を送り、**デバイス**が内蔵 clip を再生 | 必要（Studio で kit 書込） |
| `stream_events` | **clip** | SDK が WAV を読み込み（`clipBase` + `clipLoader`）**UDP ストリーム** | 不要 |

```ts
import { connect, EventMap } from "@hapbeat/sdk";

const manifest = await fetch("/my-kit/my-kit-manifest.json").then((r) => r.json());
const hb = await connect({
  eventMap: EventMap.fromManifest(manifest),
  clipBase: "/my-kit/stream-clips/", // clip モードの WAV 置き場
});

hb.play("sample-kit.sine_100hz"); // command → デバイスが内蔵 clip を再生
hb.play("rain.loop");  // clip    → SDK が WAV をストリーム
hb.stop("rain.loop");  // clip は再生中のストリームを終了
```

`eventMap` を渡していなければ、SDK は bucket の情報を持たないため**すべて command
として送られます**（このとき `clip_gain` は `1.0` として扱います）。

## どちらを選ぶか

| | command | clip |
|---|---|---|
| 推奨 | 量産・本番運用の短い one-shot | 試作・長尺・差し替えの多い段階 |
| 遅延 | 小・安定 | やや大きめ・環境依存 |
| 事前 deploy | 要（Studio で kit 書込） | 不要（WAV を置くだけ） |
| 触覚の差し替え | kit を再 deploy | WAV を置き換えるだけ |

迷ったら **試作は clip、固まったら command** が基本です。command はデバイス内蔵の
clip を呼ぶだけなので最も軽量で安定し、clip は WAV をその場で流せるので配備の手間
なくイテレーションできます。

## clip の解決（clipBase + clipLoader）

clip モードでは、SDK が manifest の `clip` ファイル名を `clipBase` に連結し、
`clipLoader` で WAV を読み込んでからストリームします。既定の loader は環境ごとに
切り替わります。

| 環境 | `clipBase` | 既定 `clipLoader` |
|---|---|---|
| Node | ディレクトリパス | `fs.readFile` |
| Browser | URL プレフィックス | `fetch` |
| React Native | URL プレフィックス（http(s)） | `fetch` |

```ts
// Browser: 静的アセットとして配信した kit を URL で解決
const hb = await connect({
  eventMap: EventMap.fromManifest(manifest),
  clipBase: "/my-kit/stream-clips/",
});

// Node: ディレクトリパスで解決
const hb = await connect({
  eventMap: EventMap.fromManifest(manifest),
  clipBase: "./kits/my-kit/stream-clips/",
});
```

バンドルや IndexedDB から読み込みたい場合は `clipLoader` を上書きします。

```ts
const hb = await connect({
  eventMap: EventMap.fromManifest(manifest),
  clipLoader: async (ref) => loadFromBundle(ref), // ArrayBuffer | Uint8Array を返す
});
```

`clipBase` / `clipLoader` を設定していない clip イベントを `play` すると、SDK は
WAV を読めず警告を出して何も鳴らしません。command モードのイベントには不要です。

## gain は素材の強さに掛ける

`play` の `gain` は **kit manifest の `clip_gain`（素材の強さ）に掛ける倍率**です
（置き換えません）。送る値は `clamp(clip_gain × gain, 0, 1)` で、command では PLAY の
`gain` として送り、clip モードでは SDK が source の PCM に掛けてから送ります
（STREAM_BEGIN の `gain` は 1.0）。どちらも強さは一度だけ掛かります。

```ts
hb.play("rain.loop");              // clip_gain（kit の値）どおりに発火
hb.play("rain.loop", { gain: 0.3 }); // clip_gain × 0.3 で発火
```

`gain` は 0 以上（1 = 素材どおり）で、1 を超えてもかまいません。0〜1 で頭打ちになるのは最後の積だけです。再生中の強さ・左右は、`playStream(id)`（clip）や
`streamPcm()` が返す `StreamPlayback` の `gain` / `pan` を書き換えて変えられます。

## clip WAV の制約

- clip WAV は PCM16（非圧縮）のモノかステレオで用意してください。SDK が 16 kHz
  ステレオに揃えて（16 kHz 以外は線形補間で resample して）混ぜます。素材を 16 kHz に
  そろえておくと劣化がありません。
- 複数の clip・`streamPcm`・`openStream` を同時に流せます。同じ機器へ向かうものは
  1 本の session に混ぜ、`StreamPlayback.stop()` はその 1 本だけを止めます。
- 同じ id を `events` と `stream_events` の両方に書いた場合（Studio の BOTH）は、
  manifest 読み込み時に `stream_events` が後勝ちで上書きするため **clip 側が優先**
  されます。

## Browser の制約

command モードの `target` も clip モードの `target` も、Node・Browser のどちらでも
機器ごとに絞れます。ブラウザ（helper WS 経由）の制約は `targetTimeUs` だけで、
helper 経由では**無視**され、常に即時再生になります。

ターゲット構文の詳細は [](/docs/concepts/group-player-addressing/) を参照してください。
