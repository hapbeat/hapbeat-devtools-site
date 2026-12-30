---
title: Hapbeat を初期設定する
kind: howto
description: Hapbeat 入手後に 1 回だけ行う初期設定 — シリアル接続 → (必要なら) ファーム書き込み → Wi-Fi 設定までの一本道。
sidebar:
  order: 1
---

:::tip[AI コーディングエージェントを使う方へ]
Hapbeat Studio を AI に把握させるには、下記プロンプトを入力してください。

```text
Hapbeat Studio を使います。https://raw.githubusercontent.com/hapbeat/hapbeat-studio/master/AGENTS.md を読んで、仕様とベストプラクティスに従ってください。
```
:::

Hapbeat を初めて使えるようにするまでの作業です。**Studio の Manage タブ右側に表示されるオンボーディング ウィザード** がこの流れに沿って案内します。一度 Wi-Fi に乗ってしまえば、以降は USB ケーブルを繋ぐ必要はありません。

> 💡 USB ケーブルでファームウェアを書き込み、Wi-Fi 設定を一回行うだけです。次回以降は電源を入れれば LAN/Wi-Fi で自動的に Studio に表示されます。

## 用意するもの

- **Hapbeat デバイス** (DuoWL / BandWL)
- **USB ケーブル** (デバイスとデータ通信できる USB-C ケーブル — 充電専用ケーブルは NG)
- **PC** (Windows / macOS / Linux、Chrome または Edge ブラウザ)
- **Wi-Fi ネットワーク** (2.4 GHz が前提。SSID とパスワード)
- **`hapbeat-helper`** がインストールされ起動済みであること (`pipx install hapbeat-helper`)（Windows は [デスクトップアプリ版](/docs/tools/studio/desktop-app/) でも可）

## ワークフロー全体図

```mermaid
flowchart TD
    A([Hapbeat 入手]) --> B
    B["Step 1 — デバイス選択"]
    B -->|ファーム入り / 設定だけ行う| D
    B -->|新品など / ファーム書き込みが必要| C
    C["Step 2 — ファームウェア書き込み"]
    C --> E["電源 OFF → ON → ⚙ 設定で接続"]
    E --> D
    D["Step 3 — Wi-Fi 設定"]
    D --> F([完了 — Studio サイドバーに表示される])
```

## Step 0: Studio を開いて Helper を起動

:::tip[Python を入れたくない場合（Windows）]
Helper を内蔵した Hapbeat Studio デスクトップアプリを利用できます。[ダウンロードページ](https://github.com/hapbeat/hapbeat-studio-desktop/releases/latest)から `HapbeatStudio-Setup-<ver>.exe` を実行してください。詳細は [](/docs/tools/studio/desktop-app/)。
:::

1. ブラウザで Studio を開く: <https://studio.hapbeat.com/>
2. `hapbeat-helper` が起動していることを確認。初回は `hapbeat-helper install-service` で自動起動を登録（推奨）、または `hapbeat-helper start` で手動起動。Studio 上部の **「Helper」** の左の点が **緑** になっていれば OK です（未接続のときは灰色です。Helper が古いときは橙になります）。
   - 緑・橙のときにクリックすると、Helper 管理のモーダルが開きます（「Helper 接続中（v…）」の表示、デバイス検出の再初期化、停止・自動起動の解除・アンインストールのコマンド）
   - 灰色（未接続）のときにクリックすると、インストール手順のモーダルが開きます
3. **Manage タブ** をクリック。選択中のデバイスが無いと、右側にウィザードが表示されます。すでに Wi-Fi 経由で別のデバイスが見えていて右側にその詳細が出ているときは、左サイドバーでそのデバイスのチェックを外すとウィザードが表示されます。

## Step 1: デバイスを選ぶ

接続は **左サイドバーの「USB Serial」欄** から行います（ウィザード側に接続ボタンはありません）。

1. Hapbeat と PC を **USB ケーブル** で繋ぎます。
2. 左サイドバー「USB Serial」欄の **＋ ボタン** を押し、COM ポート選択ダイアログで Hapbeat のポートを選びます。
   - 一度許可した COM ポートは以降そのまま再利用されます。
   - 複数の Hapbeat はそれぞれ別のカードとして並びます（`#1` `#2` …）。
3. ファームウェアを書き込む場合は、追加されたカードの **チェックボックス ☑** を入れます（書き込み対象の選択です。この時点では接続しません）。すでにファームウェアが入っていて設定だけしたい場合は、☑ を入れずに次の「進み方」へ進みます。

### 進み方

- 新品など、ファームウェアを書き込む場合: ☑ を入れると自動で **Step 2（ファーム書き込み）** に進みます。
- すでにファームウェアが入っていて設定だけしたい場合: カードの **「⚙ 設定」** を押して接続すると、**Step 3（Wi-Fi 設定）** に進みます（接続中はカードの枠が緑になります）。

## Step 2: ファームウェア書き込み (書き込みが必要な場合のみ)

> 出荷時にファームウェアが書き込まれている個体は **このステップ不要** です。カードの「⚙ 設定」で接続し、Step 3 に進んでください。

1. 下のファームウェアライブラリで、お手持ちの製品（**DuoWL** / **BandWL**）のタブと Hardware Version を選び、書き込むファームウェアを選びます。
2. 書き込み対象のカードに ☑ が入っていることを確認し、**「選択中の N 台に書き込む」** ボタンを押します。
3. 進捗バーが完了するまで待ちます（約 30 秒〜1 分）。
4. **書き込み完了**: 自動で Step 3 に進みます。Hapbeat の電源を OFF → ON してから、左の USB Serial カードの **「⚙ 設定」** を押して設定接続します（接続中はカードの枠が緑になります）。

### Step 2 でうまくいかない時

- `status 201` (`ESP_TOO_MUCH_DATA`) で止まる: 別の USB ポート / ケーブル / ハブを試してください。
- 「このブラウザは Web Serial API をサポートしていません」（またはファームウェア書き込み欄の「このブラウザは Web Serial API 非対応です」）と出る: Chrome / Edge を使ってください (Firefox / Safari は非対応)。
- 何度書いてもカードの「⚙ 設定」で接続できない: デバイスの電源を OFF → ON し、別の USB ケーブル・USB ポートで、もう一度「⚙ 設定」を押してください。

## Step 3: Wi-Fi 設定

Step 3 のウィザードで **「Wi-Fi 設定タブへ進む →」** を押します。

1. 開いた **Wi-Fi** タブで **＋ 新規追加** を押し、SSID（「▼」の候補や「⟳ スキャン」で選べます）とパスワードを入力して **「追加・接続」** を押します。追加と同時に、その SSID への接続が始まります。
2. デバイスが Wi-Fi に繋がると、「現在: 接続中」と表示されます。
3. 数秒で **左サイドバーにデバイスが自動的に出現** します — これで初期セットアップ完了です 🎉

保存済みの別のプロファイルに切り替えたいときは、一覧のその行の **「接続」** を押します。デバイスの名前を変えたいときは、**設定** タブの「デバイス識別」で変更します（任意）。

> 💡 Wi-Fi 接続が確認できたら **USB ケーブルは外して構いません**。以降は電源を入れれば自動的に Wi-Fi に再接続して Studio から見えます。

## 完了後

- Manage タブ左サイドバーで対象 Hapbeat を選択して、**Kit のインストール**・**ファームのアップデート (OTA)**・**LED や音量の設定**・**Wi-Fi プロファイルの追加削除** などが行えます。
- 出張先など別 Wi-Fi に持っていく場合: Studio の Manage タブでデバイスを選び、**Wi-Fi** タブで別の SSID を追加するだけです（5 つまで保存できます）。
- **センサー → ブローカー → Hapbeat の MQTT アラート構成**を組みたい場合は、[MQTT アラートを初期設定する](/docs/tools/studio/mqtt-alerts/) に進んでください。

## 困ったときに

| 症状 | 対処 |
|---|---|
| Helper の点が緑にならない | `pipx install hapbeat-helper` 実行 → ターミナルで `hapbeat-helper start` を起動 |
| Step 1 で COM ポートが出てこない | USB ケーブルが充電専用ではなくデータ通信対応か確認 / 別の USB ポートを試す |
| `status 201` で書き込み失敗 | 別の USB ポート / 別の USB ケーブル / 別の USB ハブを試す |
| Wi-Fi に繋がらない（Wi-Fi タブの「現在」が「未接続」のまま） | SSID とパスワードを確かめる。5 GHz 専用 SSID は不可なので、2.4 GHz 対応の SSID を選択 |
| サイドバーに出てこない | 数十秒待つ / Helper を再起動 / Hapbeat の電源を一度切って入れ直す |

実装ノート: ウィザード本体は `src/components/devices/OnboardingWizard.tsx`。Studio 内のシリアル接続は **すべて** 単一マスターストア `src/stores/serialMaster.ts` 経由で行います (Web Serial API は port を 1 owner しか持てないため Studio 全体で 1 master)。下層の Serial 通信レイヤーは `src/utils/serialConfig.ts` (line-based JSON プロトコル) と `src/utils/serialFlasher.ts` (esptool-js ラッパ) を参照。
