# UNDERSTANDING SIP FIELDS

## OSAKA says

what are these calculations? ([Bornhall's table](https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14472539))

tyreSpeedFL	Float32	4	0xA4	Angular speed of the tyre in radians/second, sign opposite to vehicle speed.
tyreSpeedFR	Float32	4	0xA8	Angular speed of the tyre in radians/second, sign opposite to vehicle speed.
tyreSpeedRL	Float32	4	0xAC	Angular speed of the tyre in radians/second, sign opposite to vehicle speed.
tyreSpeedRR	Float32	4	0xB0	Angular speed of the tyre in radians/second, sign opposite to vehicle speed.
tyreRadiusFL	Float32	4	0xB4	Tyre radius in metres, multiply by angular speed to get tyre speed in metres/second.
tyreRadiusFR	Float32	4	0xB8	Tyre radius in metres, multiply by angular speed to get tyre speed in metres/second.
tyreRadiusRL	Float32	4	0xBC	Tyre radius in metres, multiply by angular speed to get tyre speed in metres/second.
tyreRadiusRR	Float32	4	0xC0	Tyre radius in metres, multiply by angular speed to get tyre speed in metres/second.

## ASK BRAVE says

It's the relationship between **rotational speed** and **linear speed** at the tyre's outer edge:

```
v = ω × r
```

| Symbol | SIP field | Units |
|--------|-----------|-------|
| ω (omega) | tyreSpeedFL etc. | rad/s |
| r | tyreRadiusFL etc. | m |
| v | (your calculation) | m/s |

So:

```js
const tyreSpeedFL = dv.getFloat32(0xA4, true) * dv.getFloat32(0xB4, true);
// = angular speed × radius = linear speed at the tyre's outer edge (m/s)
```

**Why Kaz sent both instead of just the speed:**

If he sent `tyreSpeed = ω × r` as one number, you couldn't tell if a change was due to the wheel spinning faster or the tyre getting bigger (pressure loss, load, temperature). By sending both, you can:

- Compare `ω × r` across all four wheels → detect slip / differential lock
- Watch `r` change over a lap → tyre pressure / temperature effects on rolling radius
- Compare `ω × r` vs `speed` (at `0x4C`) → detect wheelspin or lockup

**"Sign opposite to vehicle speed":**

If the car moves forward (`speed > 0`), the wheel's angular velocity is **negative**. This is because by the right-hand rule, a wheel rolling forward has its rotation vector pointing *backwards* relative to the car's forward axis. So:

```
car forward → ω is negative
car reversing → ω is positive
```

It's a convention choice, not a physics error. Just means you'd flip the sign if you want "positive = forward" for your display.


## OSAKA says
to work out tyre spin

## ASK BRAVE says
Compare the tyre's linear speed to the car's actual speed:

```js
const speed = dv.getFloat32(0x4C, true);          // car speed (m/s)
const omega = dv.getFloat32(0xA4, true);          // tyre angular speed (rad/s)
const r     = dv.getFloat32(0xB4, true);          // tyre radius (m)

const tyreLinSpeed = Math.abs(omega) * r;         // m/s at the tyre edge

const slip = tyreLinSpeed - Math.abs(speed);      // > 0 = wheelspin
```

| `slip` value | Meaning |
|---|---|
| ≈ 0 | tyre is rolling, no slip |
| > 0 | **wheelspin** — tyre spinning faster than car is moving |
| < 0 | tyre locked / braking — car moving faster than tyre is spinning |

You can do this per wheel (FL/FR/RL/RR) to see which one is spinning, or average all four for a "total slip" number.

**Practical thresholds** (rough):

```js
if (slip > 0.5)    // ~1 km/h of slip → mild wheelspin
if (slip > 2.0)    // ~7 km/h → hard launch / powerslide
if (slip < -0.5)   // braking / lockup
```

The sign convention ("opposite to vehicle speed") means you need `Math.abs()` on both sides before comparing, otherwise the signs cancel and you get a nonsense number.



## OSAKA says 

makes total sense

so those 8 values give you wheel spin/lock for four tires

## ASK BRAVE says

Yes. Four `ω` + four `r` = four independent slip values, one per wheel. That's the whole point of sending all eight instead of just a single "tyre speed" number.

| | FL | FR | RL | RR |
|---|---|---|---|---|
| **ω** (rad/s) | 0xA4 | 0xA8 | 0xAC | 0xB0 |
| **r** (m) | 0xB4 | 0xB8 | 0xBC | 0xC0 |
| **slip** | ω×r − v | ω×r − v | ω×r − v | ω×r − v |

You can see:
- **Which** wheel is spinning (not just "the car is spinning")
- **How much** each one is slipping independently
- Differential behaviour (front vs rear, left vs right)
- Tyre radius changes over a lap (pressure, temp, load)

Eight floats, four wheels, full picture. 32 bytes for something that would take a lot more to describe in words.

