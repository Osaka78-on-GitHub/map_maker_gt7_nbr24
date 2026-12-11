# DECODING UNKNOWN SIP FIELDS

## Guesses
Yellow flag blue flag, available on Fanatec ITM

## OSAKA78 says
with these what type would you bet they are??
## ASK BRAVE SAYS

My best guess, based on what's **missing** from the rest of the packet:

| Offset | Bet | Why |
|--------|-----|-----|
| 0xD4–0xDF | **G-forces** (lat, long, vert) + 1 | 3 f32s for acceleration, the 4th maybe vertical G or a derived value. A motion rig *needs* this and it's not derivable from the other fields. |
| 0xE0–0xEB | **Individual brake pressures** (FL, FR, RL, RR) | 4 f32s. You have the pedal (`brake` at 0x92) but not the per-wheel hydraulic pressure. Essential for ABS/differential analysis. |
| 0xEC–0xF3 | **Suspension velocities** (FL, FR, RL, RR) | 4 f32s. You have suspension *height* (0xC4–0xD0) but not the *rate* of change. Height without rate is like position without velocity — you can't tell if it's compressing or rebounding. |

That's 12 f32s. The remaining 4 (0xD4–0xDF or spread around) could be:

- **Steering angle** (1 f32)
- **Engine torque** (1 f32)
- **Turbo pressure** (1 f32) — you have `turboBoost` at 0x50 but that might be a ratio, not absolute bar
- **Fuel flow rate** (1 f32)

**Confidence:** low. I'm working backwards from "what would a motion rig or data logger need that isn't already in the packet." The G-forces and suspension velocities are the strongest bets because they're *not derivable* from existing fields and are *expensive to compute* on the game side (would need to be calculated and sent). Brake pressures are also a strong bet for the same reason.

You'll confirm by driving: floor the brakes and watch which of the 0xD4–0xF3 values spike. Hit a crest and watch which one dips. Turn the steering wheel and see which one tracks it. Same "drive and correlate" approach as the position axes.


## 65535

i think this number shows up heavily in the SIP

> The number of streams negotiated during SCTP association setup SHOULD be 65535, which is the maximum number of streams that can be negotiated during the association setup.

https://datatracker.ietf.org/doc/html/rfc8831#name-sctp-association-management

## 0x13C APPS
EV2.3 Accelerator Pedal Position Sensor - APPS

https://sites.lafayette.edu/ece492-sp16/files/2016/12/2017-2018-Formula-SAE-Electric-Vehicle-Rules.pdf

## 0x13D BSE
EV2.4 Brake System Encoder - BSE

https://sites.lafayette.edu/ece492-sp16/files/2016/12/2017-2018-Formula-SAE-Electric-Vehicle-Rules.pdf

## Osaka says

based on that document 

https://sites.lafayette.edu/ece492-sp16/files/2016/12/2017-2018-Formula-SAE-Electric-Vehicle-Rules.pdf

what are your guesses for these fields

const SIP_T_LUT = [
  [ 0x13C, 1, "u08", "AcceleratorPPS"     ],
  [ 0x13D, 1, "u08", "BrakeSystemEncoder" ],
  [ 0x13E, 1, "u08", "WIP0x13E"           ],
  [ 0x13F, 1, "u08", "WIP0x13F"           ],
  [ 0x140, 4, "f32", "WIP0x140"           ],
  [ 0x144, 4, "f32", "WIP0x144"           ],
  [ 0x148, 4, "f32", "WIP0x148"           ],
  [ 0x14C, 4, "f32", "WIP0x14C"           ],
  [ 0x150, 4, "f32", "energyRecovery"     ],
  [ 0x154, 4, "f32", "motorTorque"        ],
];

## Brave says

Based on the SAE EV rules and what's already covered in SIP_A:

| Offset | Type | Guess | Reasoning |
|--------|------|-------|-----------|
| `0x13E` | u08 | `APPS2` | EV2.3.4 requires **two separate APPS sensors** with different transfer functions. The second channel would be right next to the first. |
| `0x13F` | u08 | `handbrake` or `parkBrake` | 0–255 range fits a switch/position. No other pedal-like input is left unaccounted for. |
| `0x140` | f32 | `batteryVoltage` | Tractive system voltage (V). The SAE doc is obsessed with this (EV1.1, EV4.4, EV4.8). Pairs with current for power. |
| `0x144` | f32 | `batteryCurrent` | Tractive system current (A). Voltage × current = power, which is how the energy meter works (EV4.9.4). |
| `0x148` | f32 | `batterySOC` | State of charge (% or 0–1). The AMS (EV3.6) continuously monitors cell voltage — SOC is the driver-facing summary. |
| `0x14C` | f32 | `motorTemp` or `batteryTemp` | Thermal management is critical for EVs (EV3.6.3 monitors cell temp). Could be either — you'd see which one spikes under sustained load vs. one lap of charging. |

**What I'd check first to confirm:**

- `0x13E`: Does it track `0x13C` (APPS) with a slight offset/different gradient? If yes → APPS2. If it's always 0 except when you pull the handbrake → parking brake.
- `0x140` / `0x144`: Do they multiply to roughly match `energyRecovery` + `motorTorque` × motor speed? If `0x140 × 0x144 ≈ kW` → voltage × current confirmed.
- `0x148`: Does it slowly decrease over a session and jump up after a pit stop? → SOC. Does it spike after hard braking? → temperature.


