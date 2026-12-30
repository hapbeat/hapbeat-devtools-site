---
title: インストール要件
kind: reference
sidebar:
  order: 300
description: Hapbeat Unity SDK を Unity プロジェクトに導入する手順 (UPM 経由)。
---

Hapbeat Unity SDK は Unity Package Manager (UPM) 経由で **Git URL から直接インストール** できます。`.unitypackage` のダウンロードや手動コピーは不要です。

## 動作環境

- **Unity 6 (6000.0) 以上**（動作確認済み: 6000.3.12f1、6000.3.15f1、6000.0.59f2）。特にこだわりがなければ、デモ制作で使っている 6000.3.12f1 がおすすめです。
- **Git** が PC にインストール済み・PATH 通り済み (Unity が裏で `git clone` するため必須)
- デバイスと同一ネットワーク（同一サブネット）に接続できる環境
- Active Input Handling は **"Both"**（Unity 6 の既定）か "Input System Package" にしてください。サンプルのキー操作（Space / R / F など）と `HapbeatKeyDispatcher` は Input System パッケージ（`com.unity.inputsystem` 1.0.0 以上）で入力を読みます。パッケージが入っていないと、キー操作は反応しません

## インストール

### 1. Package Manager から Git URL で追加

1. Unity Editor で `Window` → `Package Manager`
2. 左上の **`+`** → **`Install package from git URL...`**
3. 次の URL を貼り付けて **Add**:

```
https://github.com/Hapbeat/hapbeat-unity-sdk.git
```

特定バージョンを固定する場合は末尾にタグを付けます。指定できるタグは [Releases](https://github.com/Hapbeat/hapbeat-unity-sdk/releases) を参照してください:

```
https://github.com/Hapbeat/hapbeat-unity-sdk.git#v1.0.1
```

### 2. 更新

- Package Manager → Hapbeat SDK を選択 → 右ペインに **Update** が出ていればクリック
- Tag 固定 URL の場合は `Packages/manifest.json` の `#vX.Y.Z` を書き換えて保存 → Unity が自動 reimport

新しい版が出ると、Editor 起動時に Console へ 1 行だけお知らせが出ます。表示は **Editor セッションごとに 1 回**で、スクリプト再コンパイル（domain reload）では重複しません。

- いま最新かどうかを確かめる: `Hapbeat` → `Diagnostics` → `Check for SDK Updates`
- 自動確認を止める: `Hapbeat` → `Diagnostics` → `Check for SDK Updates on Startup`

タグ固定の URL は Package Manager が更新を検出できないため、この自動確認が実質的な唯一の気付き手段になります。

### 3. SDK フォルダを作成 (任意・初回のみ便利)

`Hapbeat → Create HapbeatSDK Folder` を実行すると以下が生成されます:

```
Assets/HapbeatSDK/
  Kits/        ← 触覚波形と manifest.json (Studio 連携先)
  Scenes/      ← 生成シーン
  EventMaps/   ← EventMap.asset
```

`Hapbeat → Initial Scene Setup` を実行する場合は内部で自動生成されるので、明示的に呼ぶ必要はありません。

## サンプル

Package Manager で Hapbeat SDK を選択 → 右パネル **Samples** タブから **Import**:

| サンプル | 内容 | 動作要件 |
|---|---|---|
| **QuickStart (no Kit)** | Kit も Studio での書き込みも不要。シーン A はコードなし（落ちる立方体に Collision Trigger）、シーン B は自分のスクリプトから `Fire()` 1 行。URP | 同じ Wi-Fi の Hapbeat（Helper・Studio は不要） |
| **BasicExample** | Trigger × 3 + Helper + Dispatcher + StatusOverlay の最小組合せ。Space/R/F/S/C キーで動作確認 | 同じ Wi-Fi の Hapbeat（再生に Helper・Studio は不要。F キーの Kit の再生だけ、先に Studio で Kit の書き込みが必要） |
| **Showcase** | 5 ゾーン構成の SDK 全機能ショーケース (Bowling / Door / Fishing / Stream Console / Target Range)。キーマウスで完結、XR 不要 | 同上 |
| **XR Helpers** | XR Interaction Toolkit 連携コンポーネント (HapbeatXRGrabFilter / HapbeatXRSocketFilter / 左右の手で UnityEvent を振り分ける HapbeatXRHandSideRouter) | XRI パッケージが入っているプロジェクトのみ |
| **XRI Hand Demo (haptics add-on)** | XRI の Hands Interaction Demo に haptics を追加する EventMap + Kit。シーンは非同梱で、Editor コマンドで配線を適用 → [](/docs/sdk-integration/unity-sdk/xri-handdemo-quickstart/) | XRI + XR Helpers + ハンドトラッキング HMD |
| **VR Config Example** | VR 実機での確認用の最小シーン。override の設定とテスト発火のみ。XRI 非依存 → [](/docs/sdk-integration/unity-sdk/targeting/) | Quest 等の VR 実機 |

Sample は `Assets/Samples/Hapbeat SDK/<version>/<sample>/` に展開されます。Import 直後にシーンを開いて Play すれば動作確認できます — 追加のビルド手順は不要です。BasicExample / Showcase のシーンはサンプル直下 (`BasicExample.unity` / `Showcase.unity`)、VR Config Example は `Scenes/VRConfigExample.unity` にあります。

## 動作確認

1. Hapbeat デバイスの電源を入れ、Unity を実行する PC と同じ Wi-Fi に接続する（オンラインかどうかは Hapbeat Studio で確かめられます。Unity からの再生そのものに Studio / Helper の起動は不要です）
2. Unity で `Assets/Samples/Hapbeat SDK/<version>/BasicExample/BasicExample.unity` を開く
3. Play モード突入
4. **Space** キーで Stream 1-shot が再生され、デバイスから振動が出れば成功（**R** = Stream loop, **S** = Stop all, **C** = Ping）。**F** キー（Command (Fire)）は、デバイスに入っている Kit の clip を鳴らします。試すときは、先に Hapbeat Studio からサンプルの `Kit/basic-exam-kit` をデバイスに書き込んでください（書き込みには Helper の起動が必要です）

UI に `Pong: RTT=...ms` が表示されれば SDK ↔ デバイスの通信は確立しています。

## ビルド時の注意

- **iOS**: UDP socket は使えますが、次の点に注意してください。
  - **SDK 1.0.1 以降**を使ってください。v0.5.0〜v1.0.0 は、iOS で StreamClip を再生中に機体が見つかるとアプリが落ちます（Kit の再生（`Play`）は落ちません）。
  - iOS はローカルネットワークの許可を求めます。許可ダイアログの説明文（Info.plist の `NSLocalNetworkUsageDescription`）は、ビルド後処理で自分のプロジェクトに入れてください。書き方は iOS 動作確認プロジェクトの `Assets/Editor/HbCheckBuild.cs` の `AddLocalNetworkUsage` をそのまま使えます。
  - iOS の動作確認プロジェクト: [hapbeat-unity-ios-sample](https://github.com/hapbeat/hapbeat-unity-ios-sample)（StreamClip と Kit の再生をボタンで試せます）。確認した環境は、iPhone 17 Pro Max（iOS 26.6.2）、Xcode 26.6、Unity 6000.0.59f2、SDK 1.0.1 と同じコード、機器のファームウェアは v1.0.0 の開発版（1.0.0d49）、署名は無料の Apple ID です。この環境で、機器の発見・StreamClip・Kit の再生が、落ちずに振動することを確かめています。
  - 確かめていないこと: TestFlight・App Store 用の署名（multicast の entitlement が要るかどうか）、公開版のファームウェア（1.0.0 と 0.5.0）での iPhone からの再生、ほかの iPhone と iOS の版、長時間使用時の発熱と電池の消費。
- **Android**: 標準で動作 (UDP socket 利用可)
- **Quest (Android)**: マニフェストに `INTERNET` 権限が自動付与される
- **WebGL**: UDP socket 不可。WebGL ビルドでは Hapbeat 通信は動作しません

## トラブルシューティング

| 症状 | 対処 |
|---|---|
| `Package Manager` で URL を貼っても進まない | Git が PATH に通っているか確認 (`git --version` がコマンドラインで通る必要あり) |
| サンプルのシーンが見つからない | Package Manager → Hapbeat SDK → **Samples** タブから該当サンプルを Import 済みか確認。古い Sample を再 Import すると最新のシーン・Editor スクリプトが反映される |
| Play しても触覚が来ない | デバイスの電源が入り、PC と同じ Wi-Fi にいるか（オンラインかどうかは Studio で確かめられます）/ EventMap のターゲット、または Override Addressing の設定がデバイス側のアドレスと一致するか（[](/docs/sdk-integration/unity-sdk/targeting/)） |
| Space / R / F キーに反応しない | `Edit → Project Settings → Player → Active Input Handling` が `Input Manager (Old)` のみになっていないか確認。`Both` または `Input System Package` に変更（Unity 6 のデフォルトは `Both`） |
| `'InputSystem' does not exist` 等のコンパイルエラー | 古い import が残っている可能性。`Assets/Samples/Hapbeat SDK/` 配下の該当 Sample を削除して再 Import |

## 次のステップ

- [](/docs/sdk-integration/unity-sdk/getting-started/) — BasicExample で最短で振動させる
- [](/docs/sdk-integration/unity-sdk/integration/) — 自分のシーンへの追加手順
- [](/docs/sdk-integration/unity-sdk/triggers/) — Collision / Sequence / UnityEvent / TickEmitter / StateBehaviour
- [](/docs/sdk-integration/unity-sdk/event-map/) — Event ID と波形の対応を GUI 管理
- [](/docs/sdk-integration/unity-sdk/streaming/) — StreamClip 用バッファの調整
- [](/docs/sdk-integration/unity-sdk/ai-assisted-workflow/) — Claude Code 等で既存シーンに触覚を後付けする実践フロー
- [](/docs/sdk-integration/unity-sdk/editor-menus/) — Hapbeat メニュー全項目の使い方逆引き
- [](/docs/sdk-integration/unity-sdk/targeting/) — どのデバイスを鳴らすかの決め方 (構成に応じた player / position / group の分け方)
