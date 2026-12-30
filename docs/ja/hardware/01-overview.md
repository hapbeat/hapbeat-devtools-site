---
title: Hapbeat 概要
kind: reference
description: Hapbeat ハードウェアの製品ラインナップ、Duo WL / Band WL 各モデルの特徴・ボタン操作・OLED 表示の意味・Wi-Fi 設定の入口。
sidebar:
  order: 1
---

Hapbeat は装着して使う **ワイヤレス触覚デバイス** です。ESP32 を内蔵し、Wi-Fi UDP 経由でゲーム / アプリ / Studio から触覚イベントを受け取って振動します。本ページではハードウェア各モデルの特徴と、デバイス側で完結する操作（ボタン・OLED・SoftAP 切替）をまとめます。

> Wi-Fi 接続やファーム書き込みの初期設定は [](/docs/tools/studio/initial-setup/) を参照してください。

## 製品ラインナップ

| モデル | 装着部位 | チャネル数 | 主用途 |
|---|---|---|---|
| **Duo WL** | 首掛け | 2 ch (左右独立) | VR / ゲームの空間触覚・全身に響かせたい場面 |
| **Band WL** | 腕・脚・体幹など | 1 ch | 腕や足など特定の部位へのフィードバック |

## Duo WL

![Duo WL の外観と各部名称 {.bg-white}](@assets/devices/device-duo-wl-feature.png)

### 特徴

- **首掛けの 2 チャネル独立駆動** で、左右に分離した触覚を伝えられる
- **Wi-Fi UDP 受信** で PC / Quest / スマートフォンと**直接通信** (中継サーバ・PC ペアリング不要)
- **OLED ディスプレイ** + **物理ボタン** でデバイス側から Wi-Fi 切替・Player / Group 番号変更が可能
- **USB-C 充電** + **バッテリー残量自動報告**
- ファームウェアは出荷時に書き込み済み。**ユーザーがソースコードを書く必要は無い**

### 装着のコツ

- ネックバンド部を **首の付け根** に乗せ、振動素子が **鎖骨の上** に当たる位置に調整する
- 振動が伝わりにくい場合は装着位置を微調整する
- 服の上から装着しても構わないが、**薄手の生地** の方が振動が伝わりやすい

## Band WL

![Band WL の外観と各部名称 {.bg-white}](@assets/devices/device-band-wl-feature.png)

リスト / アンクル装着の単チャネル版。スマートフォン / 軽量アプリと組み合わせて使う想定。

## ボタン操作

Hapbeat は本体ボタンだけで Wi-Fi 切替や Player / Group 番号の変更ができます。割当は Studio の UI タブ（ボタン設定）から変更できますが、出荷時のデフォルトは以下のとおりです。

### Duo WL (Necklace, 5 ボタン)

| 位置 | Studio ID | 短押し | Hold |
|---|---|---|---|
| 左上 | btn_1 | Player +1 | Prev Page |
| 左中 | btn_2 | VibMode Var/Fix | Wi-Fi select |
| 左下 | btn_3 | Player -1 | LED ON/OFF |
| 右上 | btn_4 | Group +1 | Next Page |
| 右下 | btn_5 | Group -1 | Display ON/OFF |

Volume 調整は本体側面の **ボリュームホイール** で行います。

### Band WL (3 ボタン)

| 位置 | Studio ID | 短押し | Hold |
|---|---|---|---|
| 左 | btn_l | Group -1 | Volume - |
| 中央 | btn_c | Toggle Page | Wi-Fi select |
| 右 | btn_r | Group +1 | Volume + |

左右は、画面の文字が読める向きで見た位置です。ボタンに VibMode Var/Fix を割り当てた場合は、Var（音量を変えられる）/ Fix（固定値）を切り替えられ、今のモードは OLED に表示できます。

> 各ボタンには短押しと Hold で別の動作を割り当てられます。詳細は [UI タブ](/docs/tools/studio/ui-tab/#ボタン設定) を参照してください。

## OLED / LED 表示

### ステータス LED（Studio の出荷時設定）

| 表示 | 状態 |
|---|---|
| 緑 点灯 | Wi-Fi 接続済み・アプリ未接続 |
| 青 点灯 | アプリ接続中 |
| 黄 点滅 | Wi-Fi 未接続 |
| 紫 点灯 | 音量 0（振動しない） |
| 橙 ゆっくり点滅 | バッテリー低下（残量 10% 以下） |
| 赤 速い点滅 | バッテリー残量わずか（5% 以下） |

色と点滅は Studio の UI タブの LED 設定で変えられます。

### Charge LED（充電）

| 表示 | 状態 |
|---|---|
| 赤点灯 | 充電中 |
| 緑点灯 | 充電完了 |

### OLED 主要要素

| 表示 | 意味 |
|---|---|
| `P:NN` | Player 番号 |
| `Gr:NN` | Group 番号（マルチプレイヤー LAN で使用） |
| `vol:NN` | 今の音量の段（0 〜 段数 − 1。段数は UI タブの Volume 設定で決める） |
| `Var` / `Fix` | 音量のモード（Var = ホイール・ボタンで変えられる / Fix = 固定値） |
| 装着位置 | `pos_` の語彙の略（例 `r_wr`） |
| アプリ名 | 接続中のアプリ名 (Unity SDK 等が送信) |
| `NN%`、または `BAT` + バー | バッテリー残量（バーは 5 段階） |

OLED のレイアウトと送信側 address の対応は [](/docs/concepts/group-player-addressing/) に詳細があります。

## SoftAP モードの切替

ルーターが使えない環境（VR HMD と直接接続するなど）で、Hapbeat 本体を Wi-Fi アクセスポイント (SoftAP) に切り替えるには、本体ボタンで操作できます。

| モデル | コンボ | 動作 |
|---|---|---|
| **Duo WL** | 左上ボタン (`btn_1`) + 右下ボタン (`btn_5`) を **3 秒長押し** | STA ↔ AP モードを切り替えて再起動 |
| **Band WL** | 中央ボタン (`btn_c`) + 端のボタン 1 つを **3 秒長押し**（出荷時の画面の向きでは左ボタン `btn_l`、画面の向きを反転していない場合は右ボタン `btn_r`） | STA ↔ AP モードを切り替えて再起動 |

長押し中は OLED に `AP in 3...` / `STA in 3...` のカウントダウンが表示されます。途中で離せばキャンセル可能です。

- **AP モードに入ると**: SSID `Hapbeat-XXXXXX` (XXXXXX は MAC 末尾) でアクセスポイントを起動。HMD / PC からこの SSID に接続して使用します。AP パスワードは Studio の Manage タブ → Wi-Fi の AP モードの欄、または USB Serial で `{"cmd":"set_ap_pass","pass":"<8〜63 文字>"}` を送って設定します（未設定時は開放 AP）
- **STA モードに戻すと**: 登録済み Wi-Fi プロファイルに自動で再接続
- **クライアントが 10 分間接続されない** と AP モードはタイムアウトして自動的に STA に戻ります

## Wi-Fi 設定

初期 Wi-Fi 設定と SSID の追加は **Studio のオンボーディングウィザード** で行います。USB Serial 接続が必要です。

➡️ [](/docs/tools/studio/initial-setup/)

## 関連リンク

- [](/docs/tools/studio/initial-setup/) — 入手後の Wi-Fi 設定とファーム書き込み手順
- [仕様と認証](/docs/hardware/specifications/) — MCU / 通信 / バッテリー / 技適番号
- [運用ガイド](/docs/hardware/care/) — 充電・お手入れ・取扱注意
- [トラブルを解決する](/docs/hardware/troubleshooting/) — 起動しない / 振動が出ない時 / 既知問題
- [](/docs/concepts/architecture/) — Hapbeat と Studio / SDK の関係
