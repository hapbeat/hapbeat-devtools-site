---
title: 合成 sine ストリーミング
kind: howto
description: playSine の一発再生と、playSineSource / tick による連続・表現的な sine ストリーミングの使い方。途切れ対策も。
sidebar:
  order: 3
  label: Sine streaming
---

MCU 上で 16 kHz の sine（mono）を合成し、機器ごとに 16 kHz stereo PCM16 に混ぜて Hapbeat に流します。保存音源は不要で、
強さ・左右を再生中に変えられます。

## 一発再生（one-shot）

```cpp
hb.playSine(160.0f, 0.7f, 400);   // 160Hz・強さ0.7・400ms
```

`playSine` は `durationMs` の間ブロックします。短い触覚フィードバックに向きます。

## 連続再生（hold / ライブ制御）

押している間ずっと振動させたい、センサ値で強さを動かしたい、といった用途では
**`playSineSource()`** を使います。返り値のハンドルを持ち、`loop()` から毎回 `tick()` を呼んで、
デバイスのリングバッファを満たし続けます。

```cpp
HapbeatPlayback tone;

void onPressDown() {
  tone = hb.playSineSource(160.0f, 0.8f);   // durationMs 0 = 止めるまで続く
}

void loop() {
  // ... 入力処理 ...
  hb.tick();                                // 毎ループ呼ぶ（途切れ防止）
}

void onPressUp() {
  tone.stop();                              // 停止
}
```

- 強さ・左右は `tone.setGain(0.5f)` / `tone.setPan(-1.0f)` で再生中に変えられます。周波数を変えたいときは
  `stop()` して新しい値で `playSineSource()` し直します。
- `tick()` は 1 回の呼び出しで送る量に**上限**があるので、約 160 ms 以上 `loop()` を止めなければ自動で
  ペース調整されます（3 秒以上止めると新しい世代で始め直します）。
- 同時に鳴らせる source は 8 本まで（`MAX_STREAM_SOURCES`）です。`HapbeatPlayback` は move-only で、
  `Hapbeat` より長く持たないでください。

## 途切れ（choppiness）を減らす

合成 sine は UDP で送るため、Wi-Fi の状況で途切れることがあります。対策:

- **`WiFi.setSleep(false)`** を WiFi 接続後に呼ぶ（ESP32 の modem-sleep ジッタを排除）。
- **デバイスを見つけておく**: stream は `discover()` / `ping()` で PONG が返った機器にだけ unicast で送られます（MAC ACK + 再送が効きます）。1 台も見つかっていないと送られず、見つかるまで `Deferred` のまま待ちます
  （[](/docs/sdk-integration/arduino-sdk/discovery/) 参照）。`loop()` から数秒おきに
  `ping()` を呼んでください。
- **`tick()` を `loop()` で頻繁に呼ぶ**。重い処理で `loop()` が長く止まると、
  デバイス側のリング（約 256ms）が枯渇して途切れます。

:::note
送信側は約 160ms 先読みでバッファし、デバイス側の約 256ms リングと合わせて Wi-Fi の
ゆらぎ（jitter）を吸収します。unicast では再送がゆらぎに変換され、このバッファが吸収する
ため滑らかになります。
:::
