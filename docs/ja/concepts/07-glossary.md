---
title: 用語集
kind: reference
description: Hapbeat SDK に登場する用語の定義集。Event ID / Kit / Group / Player / clip_gain / app_gain / Fire / Clip など。
sidebar:
  order: 99
---

各ドキュメントで使われる用語を 1〜2 行で定義します。**正式な仕様は [](/docs/concepts/contracts/overview/) を参照** してください。

## コアコンセプト

**Hapbeat**
: 触覚デバイス本体。現行モデルは **Duo WL** (首掛けワイヤレス) と **Band WL** (リスト / アンクル装着) の 2 種類。ESP32 を内蔵し、Wi-Fi UDP で触覚イベントを受信して再生する。

**Kit**
: 触覚資産のフォルダ単位。`<kit-name>-manifest.json` + WAV 群で構成。Studio で作成し、Helper 経由で Hapbeat デバイスに転送する。詳細: [Event ID と Kit](/docs/concepts/event-id-and-kit/)

**Event ID**
: 触覚イベントを識別する文字列。正準形式は `<kit-name>.<file-name>`（例: `sample-kit.sine_100hz`）— Kit 名 + 拡張子を除いた clip ファイル名を `.` 1 個で繋いだもの。Studio が自動合成する。詳細: [Event ID と Kit](/docs/concepts/event-id-and-kit/)

**address**
: パケットの宛先文字列。デバイスのアドレス形式は `[prefix/] player_{N} / {position} / group_{M}`。詳細: [Address の仕組み](/docs/concepts/group-player-addressing/)

**Player 番号**
: 同じプレイヤーに属する複数デバイスをまとめる単位。1..99。

**Group ID**
: プレイヤー / ブース同士を分離する単位。同じ Wi-Fi 上で混信させないために使う。1..99（デバイスの既定は `group_1`。送信側のターゲットで省略すると全グループに届く）。

## 強度・モード

**clip_gain（素材の強さ）**
: Kit 設計時に決める素材の強さ。WAV と 1 組で「クリップ（素材）」になる。manifest の `events[<id>].parameters.clip_gain` / `stream_events[<id>].parameters.clip_gain` に 0.0〜1.0 で記録する（省略 = 1）。送る側（SDK・Studio）がアプリの倍率（`app_gain`）と掛け、送る値は `clamp(clip_gain × app_gain, 0, 1)`。本体は `clip_gain` を読まない。

**app_gain（アプリの倍率）**
: 再生するアプリが掛ける倍率の積。EventMap のエントリの `gain`、ParameterBinding の出力、呼ぶ時の `gain` 引数などの積で、0 以上（1 = 素材どおり）。出力は `clip × app_gain × device_volume`（`clip = WAV × clip_gain`）。

**gain**
: SDK の API や EventMap の項目が持つ倍率（`app_gain` の部品）。`clip_gain` を置き換えず掛ける。0 以上で 1 を超えてよく、`gain = 1.0` で「Kit 設計者が決めた素材の強さどおり」を意味する。送る値は 1 で頭打ちになる。

**Fire**
: 触覚送信方式の通称。manifest の `events` bucket に格納された Event を Event ID 指定で発火し、デバイス側にプリインストールされた波形を再生する。低遅延・安定で本番向き。詳細: [Fire と Clip](/docs/concepts/fire-vs-clip/)

**Clip**
: 触覚送信方式の通称。manifest の `stream_events` bucket に格納された Event を SDK が PCM データに変換し、`STREAM_BEGIN`/`STREAM_DATA`/`STREAM_END` でストリーミングする。プロトタイピング・長尺・動的変調に向く。

**BOTH モード**
: 同一の Event ID を `events` と `stream_events` の両 bucket に置く構成。発火時に Fire / Clip を使い分けできる。Studio の Kit タブで、イベントごとの再生モードを `>♪ BOTH` にして設定する。

**bucket (manifest)**
: schema 2.0.0 (DEC-031) で導入された manifest 上の Event 格納区分。`events` (Fire 用 / device baked) と `stream_events` (Clip 用 / host streaming) の 2 種。Event が **どちらの bucket に入っているかで送信方式が決まる** (旧来の `mode` フィールドは廃止)。

## ツール

**Hapbeat Studio**
: Web ベースの Kit デザイン + デバイス管理ツール。`studio.hapbeat.com/` で動作する SPA。

**hapbeat-helper**
: Studio と Hapbeat デバイスを橋渡しする CLI daemon。`pipx install hapbeat-helper` で導入。`localhost:7703` の WebSocket と mDNS / UDP / TCP を中継する（USB Serial は Studio がブラウザから直接扱う）。アプリ実行時は不要。

**Contracts (hapbeat-contracts)**
: 各 repo 間の規範的プロトコル仕様を集めた repo。Kit format / message protocol / display layout / device addressing 等の "単一情報源"。

**device firmware**
: Hapbeat 本体に焼かれた ESP32 固定ランタイム。ユーザーは書き換え不要 (OTA で更新)。

## ネットワーク

**Wi-Fi UDP**
: 標準通信経路。SDK は既定で発見済みデバイスへ unicast 送信し（既知 0 台のときは broadcast にフォールバック）、各 Hapbeat が address で自己フィルタする。中継サーバ不要。

**ESP-NOW**
: 上位オプション通信経路。送信機がライン入力の音声を ESP-NOW で同報し、ESP-NOW 受信用ファームの Hapbeat が再生する。AP 不要。会場での同報・Wi-Fi 不在環境向け。

**SoftAP / STA**
: Hapbeat が **AP 機能を持つ場合 (SoftAP)** とルーターに **STA として接続する場合**。VR HMD などルーターなし環境では Hapbeat 自身が SoftAP になる。

**target_time**
: 再生を始める時刻の指定（マイクロ秒、デバイスの同期した時計に対する時刻。0 は即時）。PLAY（Fire）に載せる。少し先の時刻を全台に送ると、到着順やネットワークの揺らぎによらず同じ時刻に鳴る。SDK 側の名前は `targetTimeUs`（Unity・JS）/ `target_time_us`（Python）。

## Kit と manifest

**install-clips/**
: Fire (`events` bucket) 用 WAV を入れる Kit 内サブディレクトリ。デバイスに **install されて常駐** する意味。

**stream-clips/**
: Clip (`stream_events` bucket) 用 WAV を入れる Kit 内サブディレクトリ。実行時に **stream として都度送る**。デバイスにはデプロイされない。

**target_device**
: manifest.json の任意のフィールド。Kit が対象とする基板 (例: `duo_wl_v3` / `neck_wl_v2`) と、対応するファームの major の下限（`firmware_version_min`）を記録する。

**device_wiper**
: Hapbeat デバイスの MCP4018 デジタルポテンショメータの wiper 値 (0..127)。Kit / Event 調整時の音量設定を **再現性のための参照情報** として manifest に記録する。

## 関連リンク

- [アーキテクチャ全体像](/docs/concepts/architecture/) — 各コンポーネントの役割と境界
- [](/docs/concepts/contracts/overview/) — 仕様の正式定義
- [](/docs/sdk-integration/unity-sdk/script-api/) — Unity SDK のスクリプト API（他の SDK は各 SDK のページを参照）
