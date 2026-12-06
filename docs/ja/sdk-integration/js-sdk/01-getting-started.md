---
title: Getting Started
kind: tutorial
description: npm で入れて数行で Hapbeat を駆動する。Node と React Native は UDP 直送、Browser は helper 経由。起点（いつ鳴らすか）と触覚の編集（何を・どう鳴らすか）を分けて event id で結ぶ JS/TS SDK。
sidebar:
  order: 1
  label: Getting Started
---

<figure class="hb-yt-figure">
<div class="hb-yt"><a href="https://www.youtube.com/watch?v=2h_joJabC1Q" data-hb-yt="2h_joJabC1Q" aria-label="Hapbeat JavaScript SDK クイックスタート" target="_blank" rel="noopener noreferrer"><img class="bare" src="/videos/sdk-quickstart/js.webp" alt="" width="960" height="540" decoding="async"><span class="hb-yt-play" aria-hidden="true"></span></a></div>
<figcaption>動画: Hapbeat JavaScript SDK クイックスタート（0:34、日本語の音声、日本語と英語の字幕付き）。ほかの SDK の動画は <a href="https://www.youtube.com/playlist?list=PLEfxwToD7mas" target="_blank" rel="noopener noreferrer">YouTube の再生リスト</a>にあります。</figcaption>
</figure>

:::tip[AI コーディングエージェントを使う方へ]
Hapbeat JS/TS SDK を AI に把握させるには、下記プロンプトを入力してください。

```text
Hapbeat JS/TS SDK を使います。https://raw.githubusercontent.com/hapbeat/hapbeat-js-sdk/master/AGENTS.md を読んで、その仕様とベストプラクティスに従ってください。
```
:::

JavaScript / TypeScript から Hapbeat を駆動する SDK です（npm `@hapbeat/sdk`）。
WebXR・three.js / Babylon.js・p5.js・jsPsych 実験・Electron・Node サーバーなど向け。
**起点（いつ・どこで鳴らすか）と触覚の編集（何を・どう鳴らすか）を分け**、event id
だけで結びます。

## 1 つの API、3 つのトランスポート

`connect()` は 1 つですが、実行環境に応じてトランスポートが自動で切り替わります
（パッケージの `exports` マップで判定）。

- **Node**（Electron / サーバー / CLI / クリエイティブコーディング）→ Wi-Fi **UDP**
  を直接送ります。
- **React Native**（Android / iOS のモバイルアプリ）→ スマホはブラウザのように
  サンドボックス化されていないため、実 UDP ソケットを開けます。`react-native-udp`
  経由で Wi-Fi **UDP** を直接送り、**hapbeat-helper は不要**です。
- **Browser**（WebXR / three.js / p5.js / React / jsPsych）→ ブラウザは生の UDP
  ソケットを開けないため、ローカルで動く [hapbeat-helper](https://github.com/hapbeat/hapbeat-helper)
  に **WebSocket**（`ws://localhost:7703`）で中継します。

どれでもコードは同じ（`connect()` → `play(id)`）です。トランスポートの違いと制約は
[](/docs/sdk-integration/js-sdk/transports/) を参照してください。

## インストール

```bash
npm install @hapbeat/sdk
```

ESM 専用（`"type": "module"`）で、Node 18 以上が必要です。**Browser パスを使う場合は
helper デーモンが必要**です。

```bash
pip install hapbeat-helper   # 一度入れて
hapbeat-helper start         # 起動しておく
```

### 更新の確認

SDK 本体は npm の標準的な方法で確認・更新します。ライブラリの `import` 時に外部へ
問い合わせることはありません（CI やオフライン環境での副作用を避けるため）。

```bash
npm outdated @hapbeat/sdk    # 新しい版が出ているか確認
npm install @hapbeat/sdk@latest
```

全ツールの最新版は [](/docs/support/changelog/) にまとまっています。

## 最初のイベント（Node）

```ts
import { connect } from "@hapbeat/sdk";

const hb = await connect({ appName: "MyApp" }); // UDP ソケット + keep-alive
hb.play("sample-kit.sine_100hz", { gain: 0.3 });           // event id で発火（gain はアプリの倍率、0 以上）
hb.play("sample-kit.sine_100hz");                          // gain 省略 → 1（kit の clip_gain どおり）
hb.stopAll();
await hb.close();
```

- `connect()` が UDP ソケットを開き、keep-alive（5 秒間隔の PING + アプリ名の
  CONNECT_STATUS）を送ってデバイス OLED にアプリ名（`appName`、最大 16 文字）を
  表示します。コマンドの送信は PING に応答したデバイスへの **unicast** が標準で、1 台も応答
  していない間だけブロードキャストになります（ストリームはブロードキャストせず、応答した
  機器にだけ送ります。詳細は
  [](/docs/sdk-integration/js-sdk/transports/)）。
- `play(eventId, opts)` は再生指示を送る fire-and-forget な呼び出しです。`gain` は
  アプリの倍率（0 以上、既定 1）で、後述の EventMap が持つ素材の強さ（kit の
  `clip_gain`）に掛かります。送る値は `clamp(clip_gain × gain, 0, 1)` です。
- 終了時は必ず `await hb.close()`。アプリが離れたことをデバイスに伝え、再生中の
  ストリームをキャンセルします。

`"sample-kit.sine_100hz"` は、**デバイスに配備した kit**（[Hapbeat Studio](https://studio.hapbeat.com/)
で書き込み）に含まれる event id である必要があります。SDK は*指示*を送るだけで、
波形はデバイス上の kit にあります（command モード。波形を SDK から送る clip モードは
[](/docs/sdk-integration/js-sdk/command-vs-clip/) を参照）。

## 最初のイベント（Browser）

ブラウザでもコードは同じです。ただし **helper が起動している必要があります**
（`connect()` は `ws://localhost:7703` に届かないと reject します）。

```ts
import { connect } from "@hapbeat/sdk";

const hb = await connect({ appName: "MyWebXR" }); // → ws://localhost:7703 (helper)
hb.play("sample-kit.sine_100hz", { gain: 0.5 });
```

バンドラーが browser ビルドを自動で選び、UDP 送信は helper が代わりに
行います。helper が落ちたときに反応するには `onConnectionLost` を渡します。ブラウザ
固有の制約（`targetTimeUs` は無視され、常に即時再生）は
[](/docs/sdk-integration/js-sdk/transports/) にまとめてあります。

React でも同じです。`connect()` を 1 回だけ呼び（effect やモジュールの singleton で）、
あとはイベントハンドラから `hb.play(...)` を呼ぶだけです。

## 最初のイベント（React Native）

Android / iOS のモバイルアプリでもコードは同じで、`react-native-udp` 経由で
**helper なしに UDP を直送**します（Android 実機・RN 0.86 / Hermes で検証済み。iOS も同じ transport で動く想定ですが、実機では検証していません）。

```ts
const hb = await connect({ appName: "MyApp" });
hb.play("sample-kit.sine_100hz", { gain: 0.5 });
```

セットアップ（`react-native-udp` / `fast-text-encoding` の導入、metro.config.js の
resolver、Android / iOS の権限）は
[](/docs/sdk-integration/js-sdk/transports/) を参照してください。

## kit なしで試す

kit の書き込みは不要です。手元の PCM16 の WAV（リポジトリの `examples/hit_80hz.wav` など。npm パッケージには入っていません）を、PC やスマホから機器へストリームします。

```ts
// Node（ファイルのパス）
await hb.playClipFile("hit_80hz.wav", { gain: 0.6 });

// ブラウザ（ページからの相対 URL）
await hb.playClipUrl("./hit_80hz.wav", { gain: 0.6 });

// React Native（WAV を配信している場所の http(s) の URL）
await hb.playClipUrl("https://example.com/hit_80hz.wav", { gain: 0.6 });
```

## デバイスを探す

```ts
for (const d of await hb.discover(1500)) {
  console.log(d.ip, d.address, d.firmwareVersion);
}
```

`discover(timeoutMs = 1500)` はブロードキャスト PING / PONG でデバイスを集めます
（mDNS ではありません）。

## 起点と編集を分ける（EventMap）

強度などの「触覚の調整値」を発火コードに書かず、**kit manifest（= EventMap）**に
まとめます。`play("id")` がそこから既定値を解決します。

```ts
import { connect, EventMap } from "@hapbeat/sdk";

const manifest = await fetch("/my-kit/my-kit-manifest.json").then((r) => r.json());
const hb = await connect({ eventMap: EventMap.fromManifest(manifest) });
hb.play("sample-kit.sine_100hz"); // kit manifest の clip_gain で発火
```

「いつ鳴らすか（コード）」と「どれくらいの強さか（kit）」を独立して差し替えられます。
詳しくは [](/docs/sdk-integration/js-sdk/event-map/) を参照。

## ターゲットを指定する

```ts
hb.play("sample-kit.sine_100hz", { target: "player_1/pos_neck" }); // 1 台
hb.play("sample-kit.sine_100hz", { target: "*/pos_neck" });        // 同じ位置の全台
hb.play("sample-kit.sine_100hz", { target: "*/*/group_2" });       // group 2
hb.play("sample-kit.sine_100hz", { target: "" });                  // 全台（既定）
```

ターゲットの解決順は「呼び出し時の `target`」→「`connect()` の `defaultTarget`」。
`""` は全台です。照合は**位置ベース**なので、group だけを指定するときは
`"*/*/group_2"` のように前のスロットを `*` で埋めます（`"group_2"` 単独は player
スロットと比較され一致しません）。詳細は
[](/docs/concepts/group-player-addressing/) を参照。

## 次に読む

- [](/docs/sdk-integration/js-sdk/transports/) — Node（UDP）と Browser（helper WS）の違い・制約
- [](/docs/sdk-integration/js-sdk/command-vs-clip/) — command と clip の使い分け（[](/docs/concepts/fire-vs-clip/)）
- [](/docs/sdk-integration/js-sdk/event-map/) — kit manifest から素材の強さ（clip_gain）を解決する（[](/docs/concepts/event-id-and-kit/)）
- [](/docs/sdk-integration/js-sdk/project-structure/) — kit と clip をプロジェクトに置く構成
- [](/docs/sdk-integration/js-sdk/examples/) — 動くサンプルの歩き方
