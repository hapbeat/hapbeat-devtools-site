---
title: Examples
kind: tutorial
description: リポジトリ同梱の動くサンプル（node-minimal → browser-minimal → React Native → games アーケード）の歩き方と、EventMap / kit-manifest / router パターンの実例。
sidebar:
  order: 8
  label: Examples
---

`@hapbeat/sdk` リポジトリの [`examples/`](https://github.com/hapbeat/hapbeat-js-sdk/tree/master/examples) には、小さいものから順に動くサンプルが入っています。コピーして自分のプロジェクトに持ち込むための土台です。

## サンプルの入手方法

:::note
`examples/` は **npm パッケージには同梱されていません**（npm の `@hapbeat/sdk` には `dist` / README / LICENSE のみが含まれます）。サンプルは GitHub リポジトリを clone して入手してください。

```bash
git clone https://github.com/hapbeat/hapbeat-js-sdk
cd hapbeat-js-sdk/examples/<name>
```

（リポジトリの tarball ダウンロードや `degit` でも構いません。）
:::

## 読む順

最小の発火から始めて、ブラウザ経路、最後に実アプリ規模のアーケードへ、と段階的に読むのがおすすめです。

1. <a href="https://github.com/hapbeat/hapbeat-js-sdk/blob/master/examples/quickstart-clip-node.mjs" target="_blank" rel="noopener noreferrer">`examples/quickstart-clip-node.mjs`</a> — kit 不要。同梱の `hit_80hz.wav` を Node から `streamPcm` / `playClipFile` で流す最短の例（start here）。
2. <a href="https://github.com/hapbeat/hapbeat-js-sdk/blob/master/examples/quickstart-clip-browser.html" target="_blank" rel="noopener noreferrer">`examples/quickstart-clip-browser.html`</a> — kit 不要。同じ WAV をブラウザから `playClipUrl` で流す。
3. <a href="https://github.com/hapbeat/hapbeat-js-sdk/tree/master/examples/quickstart-clip-app" target="_blank" rel="noopener noreferrer">`examples/quickstart-clip-app/`</a> — kit 不要。ブラウザ向けのアプリ形クイックスタート。`npm install @hapbeat/sdk` したフォルダに置いて使う。
4. <a href="https://github.com/hapbeat/hapbeat-js-sdk/blob/master/examples/node-minimal.mjs" target="_blank" rel="noopener noreferrer">`examples/node-minimal.mjs`</a> — Node から `connect()` → `play(id)` → `close()` を UDP で一往復。SDK の最小ループを把握する。
5. <a href="https://github.com/hapbeat/hapbeat-js-sdk/blob/master/examples/browser-minimal.html" target="_blank" rel="noopener noreferrer">`examples/browser-minimal.html`</a> — まったく同じ呼び出しを、ブラウザから helper の WebSocket 経由で送る。Node とブラウザで API が同一であることを確認する。
6. <a href="https://github.com/hapbeat/hapbeat-js-sdk/tree/master/examples/react-native" target="_blank" rel="noopener noreferrer">`examples/react-native/`</a> — ボタンタップで command（play）と 1 秒の合成ストリーミングバッファを送る最小の Android デモ。スマホはブラウザのようにサンドボックスされないため、`react-native-udp` で **直接 UDP**（既知の機器へは unicast）を送れる（helper 不要）。
7. [`examples/games/`](#arcade)（Hapbeat Arcade） — EventMap + kit manifest +「ファイル優先 / 合成フォールバック」ルーターまで含む、実アプリ規模の構成。

transport の違い（Node = UDP 直送 / React Native = `react-native-udp` で UDP 直送 / Browser = helper WS）は [](/docs/sdk-integration/js-sdk/transports/) を参照。

## サンプル表

| サンプル | 対象 | 何を示すか | kit 要否 |
|---|---|---|---|
| `quickstart-clip-node.mjs` | Node | kit なしで WAV を `streamPcm` / `playClipFile` で流す | 不要（同梱の `hit_80hz.wav`） |
| `quickstart-clip-browser.html` | Browser | kit なしで WAV を `playClipUrl` で流す | `hapbeat-helper` 起動 + HTTP 配信 |
| `quickstart-clip-app/` | Browser | kit なしのアプリ形クイックスタート（`npm install @hapbeat/sdk` したフォルダに置いて使う） | kit 不要（同梱の `hit_80hz.wav`）。`hapbeat-helper` 起動 + HTTP 配信 |
| `node-minimal.mjs` | Node | `connect()` → `play(id)` → `close()` を UDP で | 触覚を鳴らすなら LAN 上の Hapbeat + 配備済み kit |
| `browser-minimal.html` | Browser | 同じ呼び出しを helper WebSocket 経由で | `hapbeat-helper` 起動 + HTTP 配信 |
| `react-native/` | React Native (Android) | ボタンタップで command（play）+ 1 秒の合成ストリーミングを UDP 直送（helper 不要）。Android（RN 0.86）で検証済み | LAN 上の Hapbeat + 配備済み kit。`react-native-udp` + `fast-text-encoding` polyfill が必要（例の README / [](/docs/sdk-integration/js-sdk/transports/) を参照） |
| `games/`（Hapbeat Arcade） | Browser | EventMap + kit manifest + file/synth ルーターの実例（FPS + ミニゲーム） | HTTP 配信。触覚は helper + demo-kit |

最小 2 本は「LAN 上にデバイスが無くても起動はする」設計です（command モードの event を送るが、デバイスが居なければ無視されるだけ）。アーケードはデバイス／helper が無くても音と映像だけで試遊できます。

## 動かす（最小 2 本）

```bash
# 最初に一度（clone 直後）
npm install

# Node — ビルドしてから実行
npm run build
node examples/node-minimal.mjs

# Browser — リポジトリルートから HTTP 配信（ビルドも行う。後述）
npm run dev
# → http://localhost:8170/examples/browser-minimal.html を開く
```

ブラウザ経路は **helper が必要**です（`pip install hapbeat-helper` → `hapbeat-helper` で `ws://localhost:7703` 待受）。詳細は [](/docs/sdk-integration/js-sdk/transports/) を参照。

## Hapbeat Arcade（`examples/games/`） {#arcade}

`examples/games/` は browser transport + helper で動く触覚デモアーケードです。展示会で 1〜2 分ずつ遊べるミニゲームを収録し、いずれも**触覚があることで体験が成立／変化する**ことを狙っています（気づけるか / 宝探し / 反応速度）。別ページとして触覚 FPS と触覚ボクシング（Haptic Boxing）も収録しています。各ゲームに音・映像・触覚を個別 ON/OFF できるモダリティスイッチがあり、「触覚だけ」での A/B 比較ができます。

### 構成

```
ブラウザ (このデモ)
   │  @hapbeat/sdk  →  ws://localhost:7703
   ▼
hapbeat-helper (pip install hapbeat-helper)
   │  UDP 7700（送り方は helper が決める）
   ▼
Hapbeat デバイス（demo-kit を配備済み）
```

`examples/games/demo-kit/` の `fps-kit/`（`fps-kit-manifest.json` + `install-clips/`・`stream-clips/`）と `shell-kit/`（`shell-kit-manifest.json`）が、デバイス側に配備する Kit です。**Hapbeat Studio** から対象デバイスへ Deploy しておくと、ゲームが送る event id（例 `fps-kit.block`）に対応する触覚が鳴ります。配備しなくてもゲームは動き、触覚だけが鳴りません（デバイス側に event が無いので無視される）。

### 動かし方

```bash
# 1. helper を起動（初回のみ install）
pip install hapbeat-helper
hapbeat-helper start           # ws://localhost:7703 で待受

# 2. デモを HTTP で配信（リポジトリルートから）
npm run dev                    # dist/ ビルド + tsc --watch + 静的配信 + 自動リロード
# → http://localhost:8170/examples/games/ を開く
#   （ポート変更は PORT=8080 npm run dev）
```

`src/*.ts` を編集すると `dist/` が再ビルドされてブラウザが自動リロードします。`npm run serve` はビルド済み `dist/` の静的配信のみ（watch なし）です。

### EventMap / manifest / router パターンの実例

アーケードは、このドキュメントで説明している考え方を実コードに落とした参照実装です。

- **kit manifest** を読んで per-event の素材の強さ（clip_gain）を解決する（[](/docs/sdk-integration/js-sdk/event-map/)）。`demo-kit/fps-kit/fps-kit-manifest.json` が schema 2.0.0 の kit manifest。
- **command vs clip ルーター** — manifest の bucket（`events` = command / `stream_events` = clip）でモードが分かれ、ゲームコード側は `play(id)` を呼ぶだけで変わらない（[](/docs/sdk-integration/js-sdk/command-vs-clip/)）。
- **file-first / synth-fallback** — `shared/event-content.js` に各 event の触覚（合成 PCM）+ 音を 1 ファイルでまとめ、kit/WAV が無くても合成でフォールバックする。チューニングの起点（source of truth）はここ。

各イベントの clip / 素材の強さ（clip_gain）は studio の `showcase-kit` から流用した**仮置き**で、最終調整はユーザーが行う前提です（対応表は <a href="https://github.com/hapbeat/hapbeat-js-sdk/blob/master/examples/games/TUNING.md" target="_blank" rel="noopener noreferrer">`TUNING.md`</a>）。

## 落とし穴

- **`file://` では動かない** — ES Modules + import map + WAV fetch はファイルシステムから読めません。必ず HTTP で配信してください（`npm run dev` / `npx serve .`）。ブランクページやモジュールエラーが出たら、まずこれを疑う。
- **ブラウザ経路は helper を起動する** — helper が無いと `connect()` が `ws://localhost:7703` に届かず reject します。アーケードは helper 無しでも音と映像だけで試遊できますが、触覚は出ません。
- **マルチホーム（複数 NIC）PC** — Node の SDK は探索をローカルの各サブネットへ送り、PONG が返ったサブネットを自動で選びます（ブラウザ経路では helper が送信します）。それでもデバイスが見つからないときは、Hapbeat と同じ LAN に NIC があるか、AP / クライアント分離が有効になっていないかを確認してください。
- **音と映像は出るのに触覚が鳴らない** — event id が配備済み kit に無いのが最頻原因。`discover()` でデバイスが見えるか、event 名が manifest と一致するかを確認する（[](/docs/sdk-integration/js-sdk/getting-started/)）。

## 関連

- [](/docs/sdk-integration/js-sdk/event-map/) — kit manifest から素材の強さ（clip_gain）を解決する
- [](/docs/sdk-integration/js-sdk/command-vs-clip/) — command と clip の使い分け
- [](/docs/sdk-integration/js-sdk/streaming-clips/) — clip ストリーミング
- [](/docs/sdk-integration/js-sdk/streaming-live/) — 連続ストリーム（`openStream`）
