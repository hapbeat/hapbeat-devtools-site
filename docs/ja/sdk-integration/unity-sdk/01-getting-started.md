---
title: Getting Started
kind: tutorial
description: 新規 Unity プロジェクトに SDK をインストールして BasicExample で Hapbeat を鳴らすまでの最短手順。
sidebar:
  order: 1
---

<figure class="hb-yt-figure">
<div class="hb-yt"><a href="https://www.youtube.com/watch?v=O5J5WCvK-ek" data-hb-yt="O5J5WCvK-ek" aria-label="Hapbeat Unity SDK クイックスタート" target="_blank" rel="noopener noreferrer"><img class="bare" src="/videos/sdk-quickstart/unity.webp" alt="" width="960" height="540" decoding="async"><span class="hb-yt-play" aria-hidden="true"></span></a></div>
<figcaption>動画: Hapbeat Unity SDK クイックスタート（1:03、日本語の音声、日本語と英語の字幕付き）。ほかの SDK の動画は <a href="https://www.youtube.com/playlist?list=PLEfxwToD7mas" target="_blank" rel="noopener noreferrer">YouTube の再生リスト</a>にあります。</figcaption>
</figure>

:::tip[AI コーディングエージェントを使う方へ]
Hapbeat Unity SDK を AI に把握させるには、下記プロンプトを入力してください。

```text
Hapbeat Unity SDK を使います。https://raw.githubusercontent.com/hapbeat/hapbeat-unity-sdk/master/AGENTS.md を読んで、仕様とベストプラクティスに従ってください。
```
:::

このガイドでは、**新規 Unity プロジェクト** に SDK をインストールし、Basic Example サンプルを通して Hapbeat デバイスから振動が出るまでを最短で体験します。

既存プロジェクトへの組み込み方については [](/docs/sdk-integration/unity-sdk/integration/) を参照してください。

## 前提

- **Hapbeat** が Unity を実行する PC と同じ Wi-Fi LAN に接続されていること

## 0. Unity Editor をインストール

> 対応バージョンの Editor が既にインストール済みであれば、このステップはスキップできます。

**対応バージョン**: Unity 6000.0 以上（動作確認済み: 6000.3.12f1、6000.3.15f1、6000.0.59f2）。特にこだわりがなければ、Hapbeat のデモ制作で使っている 6000.3.12f1 がおすすめです。

[Unity Hub](https://unity.com/download) から対応バージョンをインストールします。

### 新規プロジェクトの作成

Unity Hub → **New project** → テンプレートは **任意**（例: `3D (Core)`）。
SDK は描画パイプライン非依存なので、URP / HDRP / Built-in どれでも動作します。

### git のインストール

UPM が Git URL でパッケージを取得するために **git** が必要です。
[git-scm.com](https://git-scm.com/) からインストールし、PATH が通っていることを確認してください（`git --version` がターミナルで通れば OK）。

## 1. SDK をインストールしてサンプルをインポート

1. Unity Editor: `Window → Package Manager`
2. 左上の **`+`** → **`Install package from git URL...`**
3. 次の URL を貼り付けて **Install**:

```
https://github.com/Hapbeat/hapbeat-unity-sdk.git
```

4. インポートが完了したら、Package Manager で **Hapbeat SDK** が選択された状態のまま右パネル → **Samples** タブで以下を **Import**:

| サンプル | 推奨度 | 内容 |
|---|---|---|
| **QuickStart (no Kit)** | まずここから（任意） | Kit も Studio での書き込みも不要。シーン A はコードなし（落ちる立方体に Collision Trigger）、シーン B は自分のスクリプトから `Fire()` 1 行。URP |
| **Basic Example** | **必須** | このチュートリアルで使う最小サンプル (キー操作で発火) |
| **Showcase** | **強く推奨**（任意） | SDK の触覚配線パターンを 1 シーン × 5 ゾーンで一覧できる実装カタログ。組み込み時の参考に必ず役立つので、Basic Example と一緒に Import しておくのがおすすめ |

サンプル一式（Scene / EventMap / Kit）が `Assets/Samples/Hapbeat SDK/<バージョン>/` 配下に展開され、**そのまま Play できる状態** で配置されます。インポート完了後、**`Hapbeat`** メニューがメニューバーに現れます。

バージョン固定・更新・トラブルシューティングの詳細は [](/docs/sdk-integration/unity-sdk/installation/) を参照。

## 2. Play して振動を確認（Stream）

`Assets/Samples/Hapbeat SDK/<バージョン>/BasicExample/BasicExample.unity` を開いて **Play** します（シーン・EventMap・Kit はサンプル同梱なので、追加の生成作業は不要です）。

画面にキー操作ガイドが表示されます:

| キー | 動作 |
|---|---|
| Space | CLIP (Stream) 1-shot — 100 Hz 正弦波 1 秒 |
| R | CLIP (Stream) loop — 100 Hz 正弦波 ループ |
| **F** | FIRE (Command) — 200 Hz 正弦波（**Kit が必要**、後述） |
| S | Stop all |
| C | Ping |

**Space** を押してデバイスが振動すれば、SDK ↔ デバイスの通信は確立しています。

> UI に `Pong: RTT=...ms` が表示されていれば通信 OK。表示されない場合はデバイスのオンライン状態を確認してください。

Stream モード（Space / R）は PCM データをリアルタイムでデバイスに送るため、デバイス側に Kit は不要です。

**F キーを押しても反応なし** — これは正常です。Command モードはデバイスに Kit がインストールされていないと動作しません。次のステップで解決します。

## 3. EventMap を確認する

メニューバー → **`Hapbeat → Open Event Map`** を開きます。

EventMap は SDK が発火する触覚イベントの一覧と設定を管理するウィンドウです。BasicExample には 3 エントリが登録されています:

| Event ID | Mode | 対応キー |
|---|---|---|
| basic-exam-kit.sine_100hz_1s | StreamClip | Space |
| basic-exam-kit.sine_100hz_1s_loop | StreamClip | R |
| basic-exam-kit.sine_200hz_1s | Fire (Command) | F |

各エントリ右端の **▶ ボタン（Test Play）** を押すと、Unity の Play モードに入らなくてもエディタ上から直接デバイスに発火できます。

:::tip
**`[0] demo_stream_sine_100hz`** エントリで以下を試してみましょう。設定を変えたら ▶ Test Play で確認できます。

**gain を調整する**
gain を下げると振動が弱くなります。初期値 `1.0` はやや強めなので、`0.3` 程度から試すのがおすすめです。

**player / group でターゲットを絞り込む**
player / group に **1〜99** を設定すると、Hapbeat 本体の OLED に表示されている番号と一致したデバイスだけが振動します。**−1**（デフォルト）はワイルドカードで、番号を無視してすべてに振動します。
:::

EventMap の詳細: [](/docs/sdk-integration/unity-sdk/event-map/)

## 4. Studio で Kit をデプロイして FIRE を有効化

Command モード（F キー）を動かすには、デバイスに `basic-exam-kit` をインストールします。Studio からのデプロイには **hapbeat-helper** が必要です（[](/docs/tools/studio/initial-setup/) 参照）。

1. **Hapbeat Studio** を開く（`https://studio.hapbeat.com/`）
2. **Kit タブ（右側）** → フォルダ選択（「フォルダを開く」）で Unity の `Assets/Samples/Hapbeat SDK/<バージョン>/BasicExample/Kit/` を指定
3. `basic-exam-kit` が一覧に表示されたら選択
4. デバイスが選択されていることを確認（ページ内右上）→ **Deploy** を実行

デプロイ完了後、Unity の Play モードに戻って **F キー**を押すとデバイスが振動します（200 Hz 正弦波）。

:::tip
ここまでで **Clip（Stream）** と **Fire（Command）** の両モードを体験できました。

**Clip** はデバイスへのデプロイ不要で手軽に使えますが、音声データを無線でストリーミングするため、環境によって不安定になったり停止に若干の遅れが出ることがあります。長い音声を鳴らしたい場合はこちらが唯一の選択肢です。

**Fire** はデプロイが必要ですが、デバイスは本体に保存した音声を再生するだけで、無線では短いコマンドを受け取るのみです。遅延が少なく安定しているため、即時性が求められる効果音では本番環境での使用を推奨します。

詳しい使い分けは [](/docs/sdk-integration/unity-sdk/fire-vs-clip/) を参照してください。

また、Hapbeat SDK の **gain は乗算構造**になっています。Studio で Kit を設計する際に manifest に記録した素材の強さ（`clip_gain`）が「1.0 倍時の振動の強さ」となり、SDK 側の gain や EventMap の gain（アプリの倍率 `app_gain`）はそれに対する倍率として機能します（送る値は 1 で頭打ち）。Kit の設計方法と gain の考え方は [](/docs/tools/studio/kit-design/) で解説しています。
:::

## 音と触覚のタイミングを合わせる

音声出力の遅延は、PC・スピーカー・ヘッドホンの組み合わせごとに異なります。Hapbeat は UDP で直接届くため、環境によっては**触覚が音より先に感じられる**ことがあります。これは想定内です。

1. Play モードにして `Hapbeat → Open Settings` を開く
2. **Sound / Haptics Offset** の **Offset (ms)** を `0` から少しずつ上げる（+ = 触覚を遅らせる、− = アプリの音を遅らせる）
3. 音と触覚が揃う値で止める

この値は端末ごとに保存され（`HapbeatAvSync.OffsetMs`）、Trigger / EventMap 経由の発火に加わる共通の遅延になります。アプリではプレイヤーが自分で合わせられるよう、メニューなどにスライダーを置いてください。個別のイベントだけを微調整したいときは、EventMap entry の **Delay Offset** を使います。次の発火から新しい値が使われ、調整前に待機していた発火は取り消されます。

## 次のステップ

- [](/docs/sdk-integration/unity-sdk/integration/) — 自分のシーンへの追加手順と Showcase サンプル紹介
- [](/docs/sdk-integration/unity-sdk/scripting/) — 自分の C# スクリプトから触覚を再生する
- [](/docs/sdk-integration/unity-sdk/triggers/) — Collision / Sequence / UnityEvent / TickEmitter / StateBehaviour
- [](/docs/sdk-integration/unity-sdk/event-map/) — Event ID と波形の対応を GUI 管理
- [](/docs/sdk-integration/unity-sdk/parameter-binding/) — ゲーム状態を gain / pan に動的マッピング
