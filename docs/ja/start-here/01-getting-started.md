---
title: Getting Started
kind: tutorial
sidebar:
  order: 1
description: Hapbeat を初めて使う人のための最短ガイド。Helper インストール → Studio オープン → Wi-Fi 設定 → サンプルのクリップ再生で動作確認。
---

:::tip[AI コーディングエージェントを使う方へ]
この手順で使う Studio と Helper を AI に把握させるには、下記プロンプトを入力してください。

```text
Hapbeat Studio と hapbeat-helper を使います。https://raw.githubusercontent.com/hapbeat/hapbeat-studio/master/AGENTS.md と https://raw.githubusercontent.com/hapbeat/hapbeat-helper/master/AGENTS.md を読んで従ってください。
```
:::

このページでは、**Studio + Wi-Fi UDP 経由で、無線版 Hapbeat (Duo WL / Band WL) から振動を出すまで** の流れを示します。

## Hapbeat SDK 構成

Hapbeat SDK には **設定・デザインフロー**（Studio + Helper）と、**ゲーム / アプリ実行フロー**（SDK 直結）の 2 系統があります。

![Hapbeat の構成図。左側が設定・デザインフロー（Studio → Helper → Hapbeat デバイス、PC 経由）、右側がゲーム / アプリ実行フロー（Unity SDK / Quest / PC / スマートフォン → Wi-Fi UDP → Hapbeat デバイス、直結）](@assets/architecture/hapbeat-sdk-architecture.svg)

### 設定・デザインフロー（このページ）

- **Hapbeat Studio**（ブラウザ + ローカルファイル）: 振動波形・ディスプレイ設定・Wi-Fi 設定・ファーム書込みを行う Web アプリ
- **hapbeat-helper**（CLI daemon）: `pipx install hapbeat-helper` で導入する PC daemon。Studio ↔ TCP / デバイス ↔ UDP / mDNS 自動検出を中継
- **Hapbeat**（Duo WL / Band WL）: ESP32 固定ランタイム。Kit ライブラリ・触覚出力・Wi-Fi SoftAP/STA・UDP 受信

### ゲーム / アプリ実行フロー

- **Unity SDK** 等の SDKによって、Quest / PC / スマートフォン等から Wi-Fi UDP で触覚イベントを Hapbeat に送信（既定は検出済みデバイスへの unicast。まだ 1 台も検出できていない間だけ broadcast にフォールバック）
- onClick / OnCollisionEnter などのイベントを触覚に紐づけるだけで動作
- ※Studio や Helper はアプリ実行時には **不要**

### 用意するもの

- **PC** (Windows / macOS)
- **Python 3.10 以上**（インストール済みか事前に確認してください。Windows で入れたくない場合は Step 1 のヒントを参照）
  - 無い場合は公式よりDL→ https://www.python.org/downloads/
- **Chrome または Edge ブラウザ** (Web Serial / File System Access が必要)
- **USB-C ケーブル** (データ通信対応 — 充電専用ケーブル不可)
- **2.4 GHz Wi-Fi LAN**（Hapbeat は 2.4 GHz のみ対応）
- **Hapbeat** (Duo WL / Band WL)

---

## Step 1 — Helper をインストール

:::tip[Python を入れたくない場合（Windows）]
Helper を内蔵した Hapbeat Studio デスクトップアプリを利用できます。[ダウンロードページ](https://github.com/hapbeat/hapbeat-studio-desktop/releases/latest)から `HapbeatStudio-Setup-<ver>.exe` を実行してください。詳細は [](/docs/tools/studio/desktop-app/)。
:::

コマンドプロンプト / PowerShell（Windows）またはターミナル（macOS）を開き、以下を実行します。**実行するディレクトリはどこでも構いません。**

**Windows:**
```bash
py -m pip install --user pipx && py -m pipx ensurepath
pipx install hapbeat-helper
```

**macOS:**
```bash
brew install pipx && pipx ensurepath
pipx install hapbeat-helper
```

`pipx ensurepath` を実行したら、ターミナルを開き直してから `pipx install hapbeat-helper` を実行してください（開き直すと PATH が反映されます）。


インストール後、以下のコマンドで Helper を起動します:

```bash
hapbeat-helper start
```

OS 別の詳細手順やトラブルシューティングは **[](/docs/tools/helper/getting-started/)** を参照してください。

:::tip[自動起動（常駐）]
毎回コマンドを打たずに PC 起動時に Helper を自動起動させることもできます。
詳細は [](/docs/tools/helper/getting-started/) を参照してください。
:::

---

## Step 2 — Studio を開く

ブラウザで [https://studio.hapbeat.com/](https://studio.hapbeat.com/) を開きます。

画面右上の **「Helper」** の丸が緑になっていることを確認してください（灰色の丸のときは、押すとセットアップ方法が開きます）。緑にならない場合は Helper が起動していないか、ポート 7703 が塞がれています（[](/docs/tools/helper/getting-started/#トラブルシューティング)）。

:::note[Chrome / Edge のみ対応]
Safari や Firefox では Web Serial / File System Access API が使えないため、デバイスへの書き込みができません。Chrome または Edge をお使いください。
:::

---

## Step 3 — Hapbeat の Wi-Fi 設定と UI 書込み

Hapbeat を PC と同じ Wi-Fi に接続し、ディスプレイ UI を書き込みます。

1. **USB-C ケーブルで PC と Hapbeat を接続します。**

2. **Studio の Manage タブを開き、画面の指示に従います。**
   左の「USB Serial」欄の「＋」で Hapbeat を追加し（COM ポートの選択ダイアログが開きます）、ファームウェアが書き込み済みなら、そのカードの「⚙ 設定」を押してシリアル接続します。続けて Wi-Fi 設定の画面で、Studio を開いている PC と同じ Wi-Fi ネットワークの SSID とパスワードを登録してください。

   <small>※ シリアル接続しても応答がない場合は、先に [](/docs/tools/studio/initial-setup/) でファームウェアを書き込んでください。</small>

3. **UI タブを開き、デバイスを選択して「デバイスに書込」を押します。**
   これでディスプレイ UI が Hapbeat に書き込まれます。※USB 接続のままの書込みは、対応したファームウェアのときだけ可能です（Manage タブでそのカードの「設定」を ON にします）。対応していない場合は Wi-Fi 接続後に書き込んでください。

![左: Manage タブの初期セットアップ。① USB Serial 欄の「＋」でデバイスを追加。右: UI タブ。② デバイスに書込](@assets/getting-started/gs-step3.png)

:::note
以後、基本的に USB ケーブルは不要になります。SDK 各種は Wi-Fi に接続されている状態での使用を前提としており、USB ケーブルは Wi-Fi 接続のために使用します。
:::

---

## Step 4 — サンプルのクリップを再生して動作確認

Studio から Wi-Fi UDP 経由で Hapbeat に振動が出ることを確認します。Kit の作成や Deploy はこの段階では不要です。

1. **作業フォルダを選択**（初回のみ）
   Kit タブを開くと画面の中央に「まず作業フォルダを選んでください」と表示されます。「作業フォルダを選ぶ」を押し、PC 内のフォルダ（新しい空のフォルダがおすすめ）を指定します。サンプルの振動クリップがコピーされ、後で Kit を作成・保存する場所にもなります。

2. **左パネル「Clips」の template フォルダ（分類別のサブフォルダに分かれています）を開き、サンプル波形から 1 つ選びます。**
   組み込み済みのサンプル波形が一覧表示されます。

3. **再生して Hapbeat が振動することを確認します。**

**Hapbeat が振動すれば動作確認完了です。** このまま Unity SDK に進められます。

![gs-step4](@assets/getting-started/gs-step4.jpg)


:::note
Studio が読み書きするのは、ここで指定したワーキングディレクトリ配下のファイルだけです。それ以外のファイル・ディレクトリは一切触りません（ブラウザの File System Access API により、許可していないパスは技術的にもアクセスできない仕組みです）。
:::

:::caution[再生から振動するまで明らかな遅延が生じる場合]
波形を再生してから振動するまでの遅延は数ミリ秒程度で、 **クリックとほぼ同時に振動する** のが正常です。

「ボタンを押してから明らかに 0.5〜数秒遅れて振動が来る」「振動が来ないことがある」場合は **正常ではありません**。helper を起動した状態で、PC スリープ復帰後など、特定の状況下でこの症状が起きる場合があります。原因は調査中ですが、以下の手順で復旧できます。

1. `hapbeat-helper stop` で Helper を止める（Studio デスクトップアプリなら、右上の「接続」を押して「Helper を再起動」）
2. 再起動する（`hapbeat-helper start`。自動起動を使っている場合は `hapbeat-helper install-service`）
3. Studio をブラウザでリロード
:::


---

## 次のステップ — SDK からアプリに組み込む

ここまでで Hapbeat 単体での再生環境が整っています。次は SDK 経由でアプリケーション（ゲーム / VR / インスタレーション）から振動を発火させます。

:::tip[➡ Unity SDK で始める]
**[](/docs/sdk-integration/unity-sdk/getting-started/)**

新規 Unity プロジェクトに SDK をインストールし、サンプルシーンから振動を出すまでの最短ガイドです。
:::

Unreal Engine を使う場合は [](/docs/sdk-integration/unreal-sdk/getting-started/) を参照してください。Creative Kit 等は [](/docs/support/coming-soon/) を参照してください。

## 次に読むページ

設計を深く理解したい人向け:

- [](/docs/concepts/architecture/) — Studio / Helper / SDK / Firmware の役割分担
- [](/docs/concepts/communication-model/) — Wi-Fi UDP unicast と ESP-NOW
- [](/docs/concepts/gain-architecture/) — Studio と SDK の責務分離

リファレンス・トラブル対応:

- [](/docs/concepts/contracts/overview/) — プロトコル詳細
- [](/docs/support/faq/)
