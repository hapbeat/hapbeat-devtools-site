---
title: 画面構成（概要）
kind: reference
sidebar:
  order: 300
description: Hapbeat Studio の全体レイアウトと共通ヘッダー・タブ（Editor / Scene / Kit / UI / Manage）の早見表。各タブの網羅リファレンスへの入口。
---

このページは Studio の **全体像** と **どのタブにも共通する UI（ヘッダー・ログ・トースト）** を扱います。各タブに何があるか・各コントロールが何をするかは、タブごとの専用リファレンスに分けています。

| タブ | 副題 | ひとことで | 詳細ページ |
|------|------|-----------|-----------|
| **Editor**（BETA） | Waveform | 波形の編集・イベントへの素材割当て・AI 提案 | [波形エディターとシーン確認](/docs/tools/studio/editor-scene-beta/) |
| **Scene**（BETA） | シーン確認 | ゲームの記録や動画に合わせてイベントの触覚を確認・編集（動画に触覚を付けるプロジェクトも作れる） | 同上 |
| **Kit** | Vibration Clips | WAV 素材を Kit にまとめてデバイスへ配布 | [Kit タブ](/docs/tools/studio/kit-tab/) |
| **UI** | Display etc. | OLED 表示・ボタン・LED・Volume・Hold の見た目/挙動を設計 | [UI タブ](/docs/tools/studio/ui-tab/) |
| **Manage** | Config | デバイス検出・Wi-Fi・ファーム OTA・各種設定・再生テスト | [Manage タブ](/docs/tools/studio/manage-tab/) |

---

## 全体レイアウト

Studio の画面は 3 段構成です。

1. **ヘッダー**（常時表示）: 左からアプリ名 + バージョン切替、中央にタブ（Editor / Scene / Kit / UI / Manage。Editor と Scene は BETA 表示。デスクトップアプリの既定のレイアウトでは Scene / Kit / UI / Manage の 4 つで、Editor は右上の「接続」から開くパネルで「すべての機能を表示する」をオンにすると出ます）、右に Docs リンク・言語切替（JA / EN）・Helper ステータス pill。タブ行の左端の ▴ / ▾ でヘッダーを畳めます（畳むと波形エディターなどの高さを広く使えます。畳んでいる間はタブ・Docs・言語切替・Helper の pill が隠れ、細いバーにアプリ名と今のタブ名だけが残ります。▾ で元に戻り、畳んだ状態は保存されます）
2. **タブ本体**: 選択中タブの内容
3. **下部共通**: ログドロワー（LogDrawer）と操作結果のトースト通知

### タブの切り替えと状態保持

- 上部のタブ（**Editor** / **Scene** / **Kit** / **UI** / **Manage**）はクリックで切り替わります。選択中タブは URL の末尾（`#kit` など）にも入り、そのリンクを開いたり再読み込みしたりすると同じタブで始まります。URL にタブが無ければ前回のタブ（`localStorage` の `hapbeat-studio-tab`）、それも無ければ Kit で始まります。
- 各タブは **一度開くと以後もマウントされたまま**（非表示は `display:none`）保持されます。Kit タブの Library 読み込み結果・スクロール位置・選択中 Kit などがタブを行き来しても失われません（初回訪問時のみ読み込みコストがかかります）。

---

## ヘッダー共通部

### アプリ名 + バージョン切替

タイトル「Hapbeat Studio」の右に、現在の版（例 `v1.0.0 ▾`）が並び、ブラウザ版ではプルダウンで版を切り替えられます（デスクトップアプリでは切り替えのない表示だけです）。選ぶとその版の固定 URL に移動します（[バージョンとロールバック](#バージョンとロールバック)）。

### Docs リンク

ヘッダー右の **Docs** リンクは、この開発者ポータルの 「Hapbeat を初期設定する」ページを新しいタブで開きます。

### Helper 接続ステータス pill

Studio は単体でも Kit 設計・UI 設計ができますが、**デバイスへの書き込み・OTA・実機再生テスト・ライブラリ/フォルダアクセスの一部**は [hapbeat-helper](/docs/tools/helper/getting-started/) 経由で行います。ヘッダー右端の pill が Helper の状態を表します。

| 表示 | 状態 | クリック時 |
|------|------|-----------|
| 緑の点 + **Helper** | 接続済み・バージョン OK | [Helper Manage モーダル](#helper-manage-モーダル)（バージョン・デバイス検出の再初期化・停止や自動起動解除のコマンド。デスクトップアプリではアプリのパネル） |
| 橙の点 + **Helper** | 接続済みだが 0.x の Helper が `0.5.0` 未満 | Helper Manage モーダル（`pipx upgrade hapbeat-helper` などの更新手順） |
| 灰色の点 + **Helper**（マウスを載せると赤） | 未接続 | Onboarding モーダル（インストール手順 + 自動起動コマンド） |

Helper が「要更新」のときは、ヘッダー直下に **dismissible な amber バナー**（`現在 vX / 必要 v0.5.0 以上`）も表示されます。この非表示はセッション単位で、永続化されません（古い Helper は毎回の起動で気付かせるべき問題のため）。

接続中はマウスを載せると hapbeat-helper のバージョンが出ます（デスクトップアプリではラベルが「接続」）。Helper 1.x は版ではなく対応する機能で判断し、足りない機能だけ Helper の更新を促します。Helper の世代が Studio より新しいときは「Studio の更新が必要です」のバナーが出るので、ページを再読み込みしてください。

### Helper Manage モーダル

緑・橙の点の pill をクリックで開きます。上部に Helper のバージョンを表示し、中身は次のとおりです。

- 更新の案内: 要更新のときは停止 → `pipx upgrade hapbeat-helper` → 再起動の手順を、新しい版が出ているだけのときは任意の更新手順を、コピーできる形で表示します。
- デバイス検出の再初期化: ファーム書き換え直後などにデバイス一覧へ戻らないとき、Helper の検出だけを再初期化します。
- 一時停止・自動起動の解除・アンインストールのコマンド
- Studio のバージョン切替とビルド情報

### Onboarding モーダル

灰色の点（未接続）の pill をクリックで開き、OS 別のインストール手順と自動起動コマンドを案内します。「再試行」で即時再接続を試みます。

---

## 下部共通

### ログドロワー（LogDrawer）

画面下部の折りたたみドロワー。Helper とのやり取りやデバイス応答のログを表示します（トラブルシューティング用）。

### トースト

デバイスへの書き込み（設定の反映）の成否、OTA の失敗、Helper のエラーを、画面隅のトーストで通知します。書き込みの成功・失敗は Helper からの実際の結果が届いた時点で出すので、送信しただけで「成功」と出ることはありません。Kit の Deploy の結果は Kit タブ側で通知します。

---

## バージョンとロールバック

Studio はリリースごとに **固定 URL のスナップショット** が残ります。新しい版で不具合が出ても、旧版に戻して作業を続けられます。

| URL | 内容 |
|---|---|
| `https://studio.hapbeat.com/` | 最新版（常に更新される） |
| `https://studio.hapbeat.com/v1.0/` 等 | 各マイナー版の **不変スナップショット**（凍結。永続的に残る） |

ブラウザ版では、ヘッダのタイトル横の **バージョン表記（`v1.0.0 ▾`）がプルダウン** になっており、選ぶとその版の固定 URL に移動します。直接 URL を開いても同じです。

---

## データ永続化（全体像）

Studio は **完全クライアントサイド** で、サーバーには何も保存されません。保存先はデータの種類ごとに分かれます。

| データ | 保存先 | 補足 |
|---|---|---|
| Library / Kit の WAV・`manifest.json` | ユーザー指定の **ローカルフォルダ**（作業フォルダ / Kit フォルダ） | disk が真実（disk-as-truth）。詳細は [Kit タブ](/docs/tools/studio/kit-tab/) |
| Library / Kit メタ・エンコード済み WAV キャッシュ | ブラウザの **IndexedDB** | 素材の再エンコード skip 等に利用 |
| UI（Display / LED / Volume / Hold）設定 | **localStorage** + IndexedDB。Deploy でデバイスの `ui-config.json` に書き込む | 詳細は [UI タブ](/docs/tools/studio/ui-tab/) |
| デバイス設定（Wi-Fi / 名前 / アドレス / AP 等） | デバイスの **NVS**（本体側） | Studio 側キャッシュは表示用。詳細は [Manage タブ](/docs/tools/studio/manage-tab/) |
| 並び順・view mode・入力履歴などの UI 状態 | **localStorage** | マシンごと |
| 波形エディターの記録・表示設定・作業途中のもの | 波形エディターで開いた **編集フォルダ**（`.hapbeat-editor/` など） | 詳細は [波形エディターとシーン確認](/docs/tools/studio/editor-scene-beta/) |
| cue 表・素材の WAV・シーン確認の UI 設定（`Saved/HapticViewer/studio-scene-ui.json`）・動画のプロジェクトのマーカーごとの変更（`viewer-edits.json`）と版（`Saved/HapticViewer/versions/`） | シーン確認で開いた **ゲームプロジェクト / 動画のプロジェクト** のフォルダ | 同上 |

別マシンへの移行は、Kit まわりなら作業フォルダ / Kit フォルダを共有するだけで済みます。波形エディター・シーン確認を使っている場合は、編集フォルダとゲームプロジェクトも一緒に移します。

---

## 関連ページ

- [Kit タブ](/docs/tools/studio/kit-tab/) — Library / Kit Editor / Deploy の網羅リファレンス
- [UI タブ](/docs/tools/studio/ui-tab/) — Display / ボタン / LED / Volume / Hold の網羅リファレンス
- [Manage タブ](/docs/tools/studio/manage-tab/) — デバイス管理・Wi-Fi・ファーム・テストの網羅リファレンス
- [ショートカット一覧](/docs/tools/studio/shortcuts/) — キーボード / マウス操作
- [Kit を作って配布する](/docs/tools/studio/kit-design/) — Kit 作成の作業手順（howto）
- [Hapbeat を初期設定する](/docs/tools/studio/initial-setup/) — 入手後の初回セットアップ
- [デスクトップアプリ版（Windows）](/docs/tools/studio/desktop-app/) — Web 版との違い（表示するタブ・右上の「接続」）
- [波形エディターとシーン確認](/docs/tools/studio/editor-scene-beta/) — Editor / Scene タブの詳細
