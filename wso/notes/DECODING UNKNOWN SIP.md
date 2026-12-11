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
-------


