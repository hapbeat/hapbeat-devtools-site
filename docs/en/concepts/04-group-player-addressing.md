---
title: Address System
kind: explanation
description: Address design for running multiple Hapbeat devices on the same network simultaneously, and the roles of Group and Player.
sidebar:
  order: 4
---

Hapbeat communication runs over UDP, and **the device decides whether to play**, regardless of how the sender delivers the packet (unicast or broadcast). When multiple devices share the same network, the **address** determines which packets each device plays. This page explains how address strings are constructed and the design decisions behind them.

For the formal specification, see [Contracts: device-addressing](https://github.com/Hapbeat/hapbeat-contracts/blob/master/specs/device-addressing.md).

## Address Format

```
[prefix/] player_{N} / {position} / group_{M}
```

A device's address is always in the canonical form that includes `group_{M}` (`group_1` if unset). Sender targets use prefix matching, so `group_{M}` can be omitted there.

- `prefix` — optional (zero or more segments). Free-form string for team/app identification (e.g., `red/alpha`)
- `player_{N}` — **required**. `N` is 1..99
- `{position}` — **required**. Predefined vocabulary indicating the worn position (`pos_neck` / `pos_chest` / `pos_abd` / `pos_l_arm` / `pos_r_arm` / `pos_l_wrist` / `pos_r_wrist` / `pos_hip` / `pos_l_thigh` / `pos_r_thigh` / `pos_l_ankle` / `pos_r_ankle`)
- `group_{M}` — always present on the device side (`group_1` if unset). Optional in a sender's target (zero or one segment). Must appear **immediately after `{position}`**. `M` is 1..99

Segments are separated by `/` (slash). Allowed characters are `[a-zA-Z0-9_-]`. The maximum address length is 64 bytes (including null terminator).

### Address Examples

| Configuration | Address |
|---|---|
| Simple (1 player, 1 device) | `player_1/pos_chest` |
| Multi-player | `player_1/pos_chest`, `player_2/pos_l_arm` |
| Team-based | `red/player_1/pos_chest` |
| Team + squad | `red/alpha/player_3/pos_chest` |
| Group isolation | `player_1/pos_chest/group_1`, `player_1/pos_chest/group_2` |

If a sender's target omits `group_{M}`, it reaches the devices of all groups. You can omit it when only one player is present.

## Roles of Player and Group

| Concept | Purpose | Range |
|---|---|---|
| **Player number** | Groups multiple devices belonging to the same "player." If one person wears both a neck-worn and waist device, both get the same player number. | 1..99 |
| **Group ID** | Separates players from one another. Prevents interference between different groups (different booths, different teams) on the same Wi-Fi network. | 1..99 |

To align with the OLED display (`Gr:01..99` / `P:01..99`), both Player and Group are fixed at **1..99** (DEC-030). Internally, `uint8_t` can hold up to 255, so the range can be expanded in the future if needed.

## Why Device-Side Filtering?

| Design decision | Reason |
|---|---|
| **No device IP management** | No need to update address assignments when DHCP reassigns IPs |
| **Same send code for one or many devices** | Routing changes without rewriting destination tables (the SDK picks the delivery method) |
| **Identical behavior on PC / Quest / smartphone** | Only a standard UDP socket API is needed per platform |
| **No Bridge or relay server** | Haptic output works immediately on app launch, works offline |

This is why Hapbeat achieves a "no central server / no cloud" design. For the delivery method itself (why unicast is the default, device count vs. simultaneity), see [Communication Model](/en/docs/concepts/communication-model/).

## Choosing Addresses for Connection Scenarios

| Scenario | Player | Group |
|---|---|---|
| Single-player LAN | 1 | Leave at default (`group_1`; a sender that omits it reaches all groups) |
| Multi-player LAN | Unique per player | Unique per player |
| Hapbeat SoftAP (HMD, etc.) | 1 | Leave at default (`group_1`) |
| Isolated exhibition booth | 1 | Unique per booth |

A simple mental model: **use Group to prevent interference between people**, and **use `{position}` to distinguish multiple worn devices for one person**.

## Historical Background

In earlier versions, a separate `target_group` (uint8) field existed in the wire protocol alongside the address. This was deprecated in DEC-030 on 2026-05-09, and **Group was consolidated into the `/group_{M}` suffix at the end of the address**. A single string now covers everything, simplifying the spec and making it easier to keep firmware, SDK, and Studio in sync.

Later, DEC-048 made the device-side address always the canonical form that includes the group (the group is filled in at startup and on `set_address`).

## See Also

- [Architecture Overview](/en/docs/concepts/architecture/)
- [Communication Model](/en/docs/concepts/communication-model/)
- [](/en/docs/concepts/contracts/overview/) / [device-addressing specification](https://github.com/Hapbeat/hapbeat-contracts/blob/master/specs/device-addressing.md)
