# UNDERSTANDING SIP FIELDS

## OSAKA says
yeah i know how blender works


im trying to understand what the values refer to ([Bornhall's table](https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14472539))


roadPlaneX	Float32	4	0x94	Road-surface unit normal, world X.
roadPlaneY	Float32	4	0x98	Road-surface unit normal, world Y (up); ≈ 1.0 on the flat.
roadPlaneZ	Float32	4	0x9C	Road-surface unit normal, world Z.
roadPlaneD	Float32	4	0xA0	Plane constant: A·x + B·y + C·z + D = 0, with (A, B, C) = roadPlaneX/Y/Z and (x, y, z) the car's position.
## BRAVE says
Each value is one number in the plane equation. That's all they are:

| Field | Value on flat ground | What it physically means |
|-------|---------------------|--------------------------|
| roadPlaneX (A) | 0.0 | "The road tilts this much sideways (X)" |
| roadPlaneY (B) | 1.0 | "The road tilts this much up (Y)" |
| roadPlaneZ (C) | 0.0 | "The road tilts this much fore/aft (Z)" |
| roadPlaneD (D) | e.g. -2.5 | "The road surface is 2.5 m below the origin" |

On perfectly flat ground the normal is straight up, so `(A, B, C) = (0, 1, 0)`. The road is flat, no banking, no hill. `D` just tells you where that flat surface sits vertically.

On a **10° banked corner**, the normal tilts sideways:
```
A ≈ 0.17   (sin 10° — road leans into the corner)
B ≈ 0.98   (cos 10° — still mostly up)
C ≈ 0.0
```

On a **5° uphill**:
```
A ≈ 0.0
B ≈ 0.996
C ≈ -0.087  (road faces slightly "backwards" because it's climbing)
```

So the three normal components are **one direction vector** split into three numbers. The fourth number (`D`) is **one distance**. That's the whole content: "the road here faces this direction, and it's this far from the origin."

Nothing more. No size, no edges, no curvature. Just direction + distance.

## OSAKA says
so basicly those are derived numbers based off normals at the intersection of the car posititon and track position

## ASK BRAVE says
Yes. The game's track mesh has a normal at every vertex. Every frame it looks up the triangle under the car, reads that triangle's normal, and packs it into those four `f32`s. The values are **derived from the track geometry at the car's current position** — not measured, not calculated from the car, just looked up from the mesh.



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

