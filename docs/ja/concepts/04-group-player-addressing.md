---
title: Address の仕組み
kind: explanation
description: 複数 Hapbeat を 1 つのネットワークで同時に動かすための address 設計と、Group / Player の役割。
sidebar:
  order: 4
---

Hapbeat の通信は UDP で、送信側がどの配送手段（unicast / broadcast）を使うかに関わらず、**再生するかどうかはデバイス側が判断します**。複数のデバイスを同じネットワークに混在させたとき、**どのパケットを誰が再生するか** を決めるのが address です。このページは address 文字列の組み立て方と、その背景にある設計判断を説明します。

仕様の正式定義は [Contracts: device-addressing](https://github.com/Hapbeat/hapbeat-contracts/blob/master/specs/device-addressing.md) を参照。

## address の形式

```
[prefix/] player_{N} / {position} / group_{M}
```

デバイスのアドレスは常に `group_{M}` まで持つ正準形です（未設定なら `group_1`）。送信側のターゲットは前方一致なので、`group_{M}` を省略できます。

- `prefix` — 任意 (0 段以上)。チーム / アプリ識別など自由文字列 (例: `red/alpha`)
- `player_{N}` — **必須**。`N` は 1..99
- `{position}` — **必須**。装着部位を示す定義済み語彙（`pos_neck` / `pos_chest` / `pos_abd` / `pos_l_arm` / `pos_r_arm` / `pos_l_wrist` / `pos_r_wrist` / `pos_hip` / `pos_l_thigh` / `pos_r_thigh` / `pos_l_ankle` / `pos_r_ankle`）
- `group_{M}` — デバイス側は常に付く（未設定は `group_1`）。送信側のターゲットでは任意 (0 または 1 段)。**`{position}` の直後** に置く。`M` は 1..99

セグメント区切りは `/` (スラッシュ)、使用可能文字は `[a-zA-Z0-9_-]`、address 全体の最大長は 64 bytes (null 終端含む) です。

### address 例

| 構成 | address |
|---|---|
| シンプル (1 人 1 台) | `player_1/pos_chest` |
| マルチプレイヤー | `player_1/pos_chest`, `player_2/pos_l_arm` |
| チーム制 | `red/player_1/pos_chest` |
| チーム + 小隊 | `red/alpha/player_3/pos_chest` |
| グループ分離 | `player_1/pos_chest/group_1`, `player_1/pos_chest/group_2` |

送信側のターゲットで `group_{M}` を省略すると、全グループのデバイスに届きます。1 人で使うときは省略して構いません。

## Player と Group の役割

| 概念 | 用途 | 値域 |
|---|---|---|
| **Player 番号** | 同じ "プレイヤー" に属する複数デバイスをまとめる単位。1 人が首掛けと腰の 2 台を装着する場合、両方に同じ player 番号を割り当てる | 1..99 |
| **Group ID** | プレイヤー同士を分離する単位。同じ Wi-Fi 上の別グループ (別ブース・別チーム) が混信しないようにする | 1..99 |

OLED 表示 (`Gr:01..99` / `P:01..99`) と整合させるため、Player / Group とも **`1..99` 固定** です (DEC-030)。技術的には `uint8_t` で 255 まで保持できるため、将来必要になれば拡張可能です。

## なぜデバイス側フィルタにしたか

| 設計判断 | 理由 |
|---|---|
| **デバイス IP を管理しない** | DHCP で IP が変わってもアドレス指定の更新は不要 |
| **1 台でも複数台でも送信コードが同じ** | 宛先テーブルを書き換えずに送り分けられる（配送手段は SDK が選ぶ） |
| **PC / Quest / スマホで同一の動作** | 各プラットフォームの UDP socket API だけで完結 |
| **Bridge / 中継サーバ不要** | アプリ起動だけで触覚が出る、オフラインでも動く |

このため Hapbeat は「中央サーバが存在しない / クラウド不要」設計が成立しています。配送手段そのもの（既定が unicast である理由・台数と同時性）は [通信モデル](/docs/concepts/communication-model/) を参照。

## 接続シナリオでの使い分け

| シナリオ | Player | Group |
|---|---|---|
| 単独プレイヤー LAN | 1 | 既定のまま (`group_1`。送信側は省略すると全グループに届く) |
| マルチプレイヤー LAN | プレイヤー毎に固有 | プレイヤー毎に固有 |
| Hapbeat SoftAP (HMD など) | 1 | 既定のまま (`group_1`) |
| 展示ブース隔離 | 1 | ブース毎に固有 |

「**他人と混信させないために Group を使う**」「**1 人の複数装着を区別するために `{position}` を使う**」と覚えれば運用は単純です。

## 歴史的経緯

過去には address とは別に `target_group` (uint8) フィールドが wire protocol 上に存在していました。これは 2026-05-09 の DEC-030 で廃止され、**Group は address 末尾の `/group_{M}` suffix に統合** されました。1 つの文字列で完結することで spec が単純化し、firmware / SDK / Studio の 3 リポでの整合性も取りやすくなりました。

その後 DEC-048 で、デバイス側のアドレスは常に group を含む正準形になりました（起動時・`set_address` 時に group を補う）。

## 関連リンク

- [アーキテクチャ全体像](/docs/concepts/architecture/)
- [通信モデル](/docs/concepts/communication-model/)
- [](/docs/concepts/contracts/overview/) / [device-addressing 仕様](https://github.com/Hapbeat/hapbeat-contracts/blob/master/specs/device-addressing.md)
