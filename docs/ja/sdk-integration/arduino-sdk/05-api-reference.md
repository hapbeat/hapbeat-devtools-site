---
title: API リファレンス
kind: reference
description: Hapbeat.h の公開 API 一覧 — begin / play / playSine / playSineSource / tick / discover など。
sidebar:
  order: 5
  label: API reference
---

`Hapbeat` クラス（`src/Hapbeat.h`）の公開メソッド一覧です。正本はコードです。

## 接続

| メソッド | 説明 |
|---|---|
| `bool begin(uint16_t port = 7700, const char* appName = "")` | UDP ソケットを開く。`appName`（16 文字以内）は接続中 Hapbeat の OLED に表示。Wi-Fi 接続後に呼ぶ |
| `void end()` | アプリ離脱を通知（OLED の app 名をクリア） |
| `void setGroup(uint8_t group)` | CONNECT_STATUS に載るグループ id（level-1 既定 0） |

## command（fire）

| メソッド | 説明 |
|---|---|
| `void play(const char* eventId, float gain = 1.0f, const char* target = "", float pan = 0.0f)` | kit イベントを再生。`eventId` は `<kit 名>.<ファイル名>`。PLAY に載るのは `clamp(gain, 0, 1)`（NaN・無限は 0）。`pan` は -1（左）〜 +1（右） |
| `void stop(const char* eventId, const char* target = "")` | 指定イベントを停止 |
| `void stopAll(const char* target = "")` | 全停止 |
| `void ping()` | キープアライブ / RTT プローブ |

## 合成 sine

| メソッド | 説明 |
|---|---|
| `void playSine(float freqHz, float intensity, uint32_t durationMs, const char* target = "")` | 一発の合成 sine（`durationMs` の間ブロック）。`intensity` 0..1 |
| `Playback playSineSource(float freqHz, float intensity, uint32_t durationMs = 0, const char* target = "", float pan = 0.0f, bool loop = false)` | 連続 sine を登録して move-only の `Playback` を返す（`durationMs` 0 = 止めるまで続く） |
| `void tick()` | 登録した source を混ぜて送る（`loop()` から毎回呼ぶ） |

`Hapbeat::Playback`（= `HapbeatPlayback`）のメンバー:

| メンバー | 説明 |
|---|---|
| `valid()` | 不正な値を渡して得た無効なハンドルなら false |
| `id()` | ハンドルの id |
| `isActive()` / `isStopped()` | 再生中か、停止済みか |
| `status()` / `deferredReason()` | 状態（`Deferred` / `Active` / `Stopped`）と、待機の理由。`deferredReason()` は `NoResolvedEndpoint`（ターゲットに合う機器が未検出）/ `UnknownClass`（lease の PING にまだ返事が無い）/ `LeaseUnavailable`（Gen 2 機で lease が使えない）/ `Superseded`（別のアプリに取られた。`reacquireStreamOwnership()` で取り戻す） |
| `gain()` / `pan()` / `loop()` | 現在の値 |
| `setGain()` / `setPan()` / `setLoop()` | 再生中に変更 |
| `stop()` | その 1 本だけ停止 |

## 検出 / アドレッシング

| メソッド | 説明 |
|---|---|
| `bool discover(uint32_t timeoutMs = 1500)` | ブロードキャスト PING → 応答した全デバイスを宛先表に登録（タイムアウトまでブロック）。以降の command は unicast になり、stream（sine）はここで見つけた機器にだけ送られる |
| `void poll()` | 届いた PONG を取り込む（送信時にも自動で行うため任意） |
| `uint8_t deviceCount()` | 生存している既知デバイス数（0 なら command はブロードキャストで送り、stream は送らない） |
| `IPAddress deviceIp()` | 最初の既知デバイス IP |
| `void setDeviceIp(IPAddress ip)` | command の宛先に IP を直接指定（期限切れしない。stream の宛先にはならない）。`0.0.0.0` で解除 |
| `void setDeviceTimeout(uint32_t ms)` | 生存判定の窓（既定 15000） |
| `void setBroadcastOnly(bool on)` | command を常にブロードキャストで送る（stream には効かない） |
| `deviceIps(out, max)` | 既知デバイスの IP を取得 |
| `streamClass(ip)` / `streamEndpoints(out, max)` | stream の世代（Gen 1 / Gen 2）と接続先の情報 |
| `void reacquireStreamOwnership()` | 他のアプリに取られた stream の権利を取り戻す |
| `void setWarningHandler(fn)` | 警告の通知先を設定 |

`target`: `""`（全機）/ `"player_1/pos_neck"` / `"*/pos_neck"` / `"*/*/group_2"`。
照合は**位置ベース**なので、`"group_2"` 単独は player スロットと比較され一致しません。
`*` はセグメント全体のときだけワイルドカードです（`"pos_*"` は不一致）。

## level-1 の注意

このバージョンには **EventMap クラスはありません**。loop などは Hapbeat 側の kit に持たせます。
Kit の manifest は読まないので、素材の強さ（`clip_gain`）は掛かりません（1 として扱い、強さは
`play()` の `gain` で決めます。本体も `clip_gain` を読みません）。保存 WAV / クリップのストリーミング、ESP-NOW transport も
未対応です（[](/docs/sdk-integration/arduino-sdk/command-vs-sine/) 参照）。

ワイヤフォーマット（バイト仕様）は repo の `docs/wire-format.md` と `src/HapbeatProtocol.h`
を参照してください。`hapbeat-contracts` および Python / Unity / JS SDK とバイト互換です。
