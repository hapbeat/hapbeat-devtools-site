---
title: CLI リファレンス
kind: reference
sidebar:
  order: 300
---

`hapbeat-helper` コマンドの一覧と用例。バージョン 1.0.0 時点。

すべてのコマンドは `hapbeat-helper <subcommand> [options]` の形式。
オプションなしで実行すると help が表示される。

## クイックリファレンス

| コマンド | 用途 |
|---|---|
| [`start`](#start) | フォアグラウンド起動（ログがそのまま流れる） |
| [`stop`](#stop) | 起動中の helper を停止 |
| [`status`](#status) | 7703 ポートで応答するか確認 |
| [`version`](#version) | バージョン表示 |
| [`logs`](#logs) | 自動起動 helper のログファイルを表示・追跡 |
| [`install-service`](#install-service) | OS のログイン時自動起動に登録（実行直後から起動） |
| [`uninstall-service`](#uninstall-service) | 自動起動を解除 |
| [`service-status`](#service-status) | 自動起動の登録状態を確認 |
| [`config show`](#config-show) | 設定ファイルのパス・内容を表示 |
| [`ota`](#ota) | デバイスへファームウェアを OTA 書き込み |
| [`mcp`](#mcp) | AI エージェント向け MCP サーバーを起動 |
| [`materials`](#materials--scene--cues) | 素材の出典・ライセンス台帳 |
| [`scene` / `cues`](#materials--scene--cues) | ゲームの記録・cue 表の検証と生成 |

`--verbose` / `-v` はトップレベル・`start` 両方で使える（DEBUG ログ）。
`start` / `version` は `--no-update-check`（環境変数 `HAPBEAT_NO_UPDATE_CHECK=1` と同じ）で、新しい版の確認を無効にできる。

---

## コマンド詳細

### `start`

helper をフォアグラウンドで起動。ログはそのターミナルに直接流れる。`Ctrl+C` で停止。

```powershell
hapbeat-helper start
hapbeat-helper start --port 7703    # ポート指定（既定 7703）
hapbeat-helper start --verbose      # DEBUG ログ
hapbeat-helper start --no-update-check   # 新しい版の確認をしない
```

出力例:
```
hapbeat-helper 1.0.0 starting on ws://localhost:7703
Press Ctrl+C to stop.
20:48:09 INFO hapbeat_helper.udp_listener: UDP listener started on 0.0.0.0:7700
20:48:09 INFO hapbeat_helper.mdns_scanner: mDNS browsing started for _hapbeat._udp.local.
20:48:09 INFO websockets.server: server listening on 127.0.0.1:7703
```

> **注意**: 自動起動された background helper が同じポートで動いている場合は先に `stop` してから起動してください（衝突します）。

---

### `stop`

起動中の helper を停止します。OS によって動作が異なります。

```powershell
hapbeat-helper stop
```

| OS | 動作 |
|---|---|
| **Windows** | `hapbeat-helper` プロセスを taskkill。自動起動・フォアグラウンド起動の両方が対象 |
| **macOS（自動起動あり）** | `launchctl bootout` でジョブをアンロード。プロセスが即停止し、respawn もしない。plist は残るため**次回ログイン時に自動起動**。今すぐ再起動したい場合は `install-service` を実行 |
| **macOS（自動起動なし）** | `pkill -f hapbeat-helper` でフォアグラウンドプロセスを kill |

> `start` で立ち上げたフォアグラウンドプロセスを止めたい場合は、元のターミナルで `Ctrl+C` が最も確実です。

---

### `status`

`localhost:7703` に TCP 接続できるかだけを確認するチープな疎通テスト。

```powershell
hapbeat-helper status
hapbeat-helper status --port 7703
```

出力例:
```
hapbeat-helper: reachable on ws://localhost:7703
```
あるいは
```
hapbeat-helper: not running (no listener on 7703)
```

---

### `version`

```powershell
hapbeat-helper version
# → hapbeat-helper 1.0.0
```

新しい版があるときは、続けて 1 行で知らせます。`--no-update-check`（または環境変数 `HAPBEAT_NO_UPDATE_CHECK=1`）で無効にできます。

---

### `logs`

**自動起動** された helper の stdout/stderr が書き出される log file を表示。Foreground の `start` セッションには無関係（あちらは画面に直接流れる）。

```powershell
hapbeat-helper logs              # 末尾 50 行
hapbeat-helper logs -n 200       # 末尾 200 行
hapbeat-helper logs -f           # 末尾を follow（Ctrl+C で停止）
hapbeat-helper logs -n 200 -f    # 末尾 200 行を出してから follow
```

ログファイルの場所:

| OS | パス |
|---|---|
| Windows | `%LOCALAPPDATA%\hapbeat-helper\hapbeat-helper.log` |
| macOS | `~/Library/Logs/hapbeat-helper.log` |

---

### `install-service`

OS のログイン時自動起動に登録し、**実行直後から** Helper を起動します（再ログイン不要）。

| OS | 仕組み |
|---|---|
| Windows | Task Scheduler に `HapbeatHelper` タスクを登録（`powershell.exe -WindowStyle Hidden` アクション）。VBScript 不使用のため Windows 11 24H2+ でも動作 |
| macOS | `~/Library/LaunchAgents/com.hapbeat.helper.plist`（launchd、`KeepAlive=true`） |

```powershell
hapbeat-helper install-service
```

実行後の出力例（Windows）:
```
hapbeat-helper auto-start installed (Task Scheduler).
  task: HapbeatHelper
  exe:  C:\pipx\bin\hapbeat-helper.exe
  log:  C:\Users\<you>\AppData\Local\hapbeat-helper\hapbeat-helper.log
  Helper is starting now. No need to log out and back in.
```

> ⚠️ `pipx uninstall hapbeat-helper` する **前に必ず** `uninstall-service` を実行してください。エントリだけ残ると次回ログイン時にコマンド未検出エラーが出ます。

---

### `uninstall-service`

自動起動の登録を解除し、動いていれば停止します。helper のバイナリ自体は消しません（pipx で別途 uninstall）。

```powershell
hapbeat-helper uninstall-service
```

---

### `service-status`

自動起動の登録状態を確認。

```powershell
hapbeat-helper service-status
```

出力例（戻り値も状態に対応）:
| 表示 | 戻り値 | 意味 |
|---|---|---|
| `hapbeat-helper service: not registered` | 1 | install-service していない |
| `hapbeat-helper service: registered, stopped` | 1 | 登録済みだが現在は止まっている |
| `hapbeat-helper service: registered, running` | 0 | 登録済みかつ動作中 |

---

### `config show`

設定ファイルの場所と内容を表示。現バージョンでは設定ファイルが存在しない場合 `(no config file yet — defaults are in use)` と表示されます。

```powershell
hapbeat-helper config show
```

設定ディレクトリ:
| OS | パス |
|---|---|
| Windows | `%APPDATA%\hapbeat-helper\config.toml` |
| macOS | `~/.config/hapbeat-helper/config.toml` |

設定ファイルは任意で、`config.toml` に次のキーを書けます（無ければ既定）。`materials_dir`＝素材台帳の保存先（既定 `~/HapbeatMaterials`）、`materials_watch_downloads = true`＝ダウンロード フォルダ（`~/Downloads`）の音声を自動で台帳に取り込む（既定はオフ）。ファイルが無いときは `(no config file yet — defaults are in use)` と表示されます。

---

### `ota`

デバイスへファームウェアを OTA 書き込みします。宛先は IP またはデバイス名、bin は app-only の `.bin`（`firmware_app_ota.bin`）です。

```powershell
hapbeat-helper ota <IP またはデバイス名> <firmware_app_ota.bin>
```

| 終了コード | 意味 |
|---|---|
| 0 | 成功 |
| 1 | OTA 失敗 |
| 2 | 引数・宛先の誤り |

> デバイス名で指定する場合は、名前の解決に daemon（Helper）が動いている必要があります。

---

### `mcp`

AI エージェント向けの MCP サーバーを起動します。`pipx install "hapbeat-helper[mcp]"` で入れた場合だけ使えます。

```powershell
hapbeat-helper mcp
claude mcp add hapbeat -s user -- hapbeat-helper mcp   # Claude Code への登録例
```

---

### `materials` / `scene` / `cues`

ゲーム・アプリ側の制作を支えるコマンド群です。

| コマンド | 用途 |
|---|---|
| `materials` | 素材の出典・ライセンス台帳（`ingest` / `derive` / `list` / `show` / `set-license` / `credits` / `where`） |
| `scene` | ゲームの記録の生成・検証（`build` / `session` / `check` / `guide` / `template`） |
| `cues` | cue 表の検証と生成（`validate` / `scan` / `init`） |

詳細な引数は、各コマンドの `--help` と [hapbeat-helper の README](https://github.com/hapbeat/hapbeat-helper) を参照してください。

---

## よく使う組み合わせ

### A. 初回セットアップ（自動起動 + 確認）

```powershell
pipx install hapbeat-helper
hapbeat-helper install-service     # 実行直後から起動（再ログイン不要）
hapbeat-helper service-status      # → hapbeat-helper service: registered, running
hapbeat-helper status              # → reachable
```

### B. アップデート

```powershell
hapbeat-helper stop                # 走っていれば止める
pipx upgrade hapbeat-helper        # または: pipx install --force hapbeat-helper
hapbeat-helper version             # 上がっているか確認
hapbeat-helper install-service     # 自動起動を使っている場合: 新バージョンで即起動
# または: hapbeat-helper start    # フォアグラウンドで起動して確認したい場合
```

> **macOS**: `stop` は bootout でジョブをアンロードして即停止します。plist は残るので、止めたまま使うなら `uninstall-service` で自動起動を解除してください。

### C. OTA / 通信トラブル時のデバッグ

```powershell
# 1. 自動起動を一旦止めて衝突を避ける
hapbeat-helper stop
# Windows でプロセスが残る場合:
tasklist | findstr python          # PID を確認
# taskkill /F /PID <番号>

# 2. foreground で起動 → ログがそのまま流れる
hapbeat-helper start

# 3. 別ターミナルや Studio から OTA を実行 → ログを観察
#    OTA streaming 中は 5% ごとに以下が出る:
#      INFO OTA <ip>: sent=N% device=M% (X/Y bytes)
#    詰まれば 8s 以内に
#      ERROR ... phase=stall: chunk 送信開始から 8s 経つが device は 0% のまま
```

### D. 自動起動 helper のログだけ追いたい

```powershell
hapbeat-helper logs -f
```

### E. 完全アンインストール

```powershell
hapbeat-helper uninstall-service   # 必ず先に
pipx uninstall hapbeat-helper
```

---

## トラブルシュート

| 症状 | 確認 |
|---|---|
| `start` が起動直後に終わる | `status` で 7703 が他プロセスに使われていないか / 自動起動 helper がすでに動いていないか |
| `status` が unreachable | `service-status` で running か / Windows なら `netstat -ano \| findstr :7703` で listening を確認 |
| `logs` が "log file does not exist" | 自動起動が起動していない（`service-status` 確認）/ Windows でフォアグラウンド `start` した後の出力は `logs` には残らない（標準出力だけ） |
| Studio 右上の「Helper」の丸が緑にならない | helper が動いていない or ポート 7703 を Firewall がブロック |
| macOS で `stop` した後に Helper が戻らない | 自動起動の登録は残っているので、次回ログイン時に起動する。今すぐなら `install-service` |

詳細は [Getting Started](/docs/tools/helper/getting-started/) も参照。
