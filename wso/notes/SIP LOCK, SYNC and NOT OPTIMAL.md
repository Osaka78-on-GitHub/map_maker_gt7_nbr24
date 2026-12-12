# SIP LOCK, SYNC and NOT OPTIMAL

I think there is a strong case to make where a lot can be derived from a 'Lock', 'LOCK', 'LOCKS', in the Simulator Interface Packet GT7 ver 0.0.

A 'LOCK' is defined here as

Some SIP field that is identical every time when in x scenario

## Examples of LOCK in Gran Turismo:
LOCK
In the menu, 65535 shows up a lot (not verified)

LOCK
At NBR 24 layout, spawn is always x relative to North (not verified)

This page is a place to record these LOCKS

Others I can know of the top of my head
- Once track is known GPS is known
- Pit exit entry same for every car
- Start grid, pit box same for every start position
- Diff Lock, Wheel Lock, Wheel Spin derived from wheelSpeedFL (0x0A4) and wheelRadiusFL (0x0B4)
- A simple LOCK is carID

## Guesses
- inMenu can be known based off 65535

Having an automated way to register these LOCKS gives the application a way to know the state or lay of the land or current scenario or situation.

Almost all useful conditional logic to do with SIP can benifit from knowing about these LOCKS.

Then the next step is SYNC.

## Examples of SYNC in Gran Turismo:

LOCK A timeanddate.com v LOCK B timeOfTheDay (0x080)

SYNC when you create the room at the precise second LOCK A and LOCK B matches 

Same with weather SYNC

Same with GPS SYNC

## ASK BRAVE examples of SYNC (theoretical)

Here are more, framed in your LOCK A / LOCK B / SYNC moment pattern:

**Ambient temperature**
- LOCK A: weather API temp for the track's real-world location
- LOCK B: all 4 `tireTemp` values at cold start (they're equal = ambient)
- SYNC: first packet after session start. `ambient = tireTemp[0]`. Now you know the thermal baseline for tire modeling.

**Gravity**
- LOCK A: 9.81 m/s² (physical constant)
- LOCK B: `localAcceleration[1]` (Y) when stationary on flat ground in the pit
- SYNC: the moment the car is at rest. If the game uses a different constant (e.g. 9.8 or 9.80665), you detect it here. One-time calibration of the G-scale.

**Speed scale**
- LOCK A: phone GPS speed (m/s)
- LOCK B: `carSpeed` from SIP
- SYNC: on any straight where both are stable. `scale = gpsSpeed / sipSpeed`. Should be 1.0, but if it's 0.97 or 1.02, you've found a unit mismatch or game quirk.

**Day progression**
- LOCK A: real time of day (UTC or local)
- LOCK B: `dayProgression` field at 0x80 (ms into the game's day cycle)
- SYNC: at session start. `offset = realTime - dayProgression`. Now you can map any in-game time to wall-clock time for logging.

**Ride height zero**
- LOCK A: known car spec (e.g. "ground clearance 120 mm")
- LOCK B: `bodyHeight` at rest in the pit
- SYNC: the moment the car parks. `rideHeightZero = bodyHeight`. All subsequent suspension travel is relative to this.

**Wheel radius**
- LOCK A: tire spec (e.g. 245/40 R18 → 0.318 m)
- LOCK B: `tyreRadius` from SIP (0xB4–0xC0)
- SYNC: first packet. Should match. If it doesn't, the game is using a different tire model than what's displayed.

**Track length**
- LOCK A: published track length (e.g. Suzuka = 5.807 km)
- LOCK B: `∫ carSpeed dt` over one completed lap (detected by `completedLaps` increment)
- SYNC: at lap completion. `speedScale = publishedLength / integratedDistance`. Catches any systematic speed error over the whole lap, not just a straight.

**Fuel capacity**
- LOCK A: known car spec (e.g. 60 L)
- LOCK B: `fuelCapacityLiters` from SIP
- SYNC: first packet. Should match. If it doesn't, the game is using a different fuel model than the spec sheet.

**Pit lane speed**
- LOCK A: known pit speed limit (e.g. 60 km/h = 16.67 m/s)
- LOCK B: `carSpeed` while driving the pit lane at constant speed
- SYNC: any stretch of pit lane. Validates that the game enforces the limit, and gives you a known-speed reference point for cross-checking GPS.

**Engine redline**
- LOCK A: known car spec (e.g. 9000 RPM)
- LOCK B: `maxEngineRPS` from SIP
- SYNC: first packet. One-time verification. If they disagree, your RPM-based calculations (gear shift points, power band) are off.

The pattern is always the same: **two independent sources of the same quantity, aligned at a moment where both are known.** The LOCK is the invariant that tells you *when* to do the alignment. The SYNC is the one-time (or periodic) offset/scale computation. After that, you run open-loop with bounded drift.

## Osaka78 thoughts on LOCK SYNC OPTIMAL

I think the underlying logic of this is a stuggle with the limitations of cpu time, ram size etc


You cant realistically afford to run a loop all the time to detect if you are at Suzuka or Le Mans


But if you check state every once in a while, and fire off whatever for SYNC you can get a close approximation to perfect knowledge

## ASK BRAVE says
Exactly. You don't poll for the track at 60Hz. You check the LOCK on a **state transition**:

- `carSpeed` crosses below threshold (car stopped)
- `completedLaps` increments
- `inMenu` flag toggles

One comparison, fired only when the world actually changed. Cost: one float compare, ~0 cycles amortized. The SYNC (filling the GPS LUT, re-anchoring origin) is a one-shot event, not a loop.

The tradeoff you're describing is the same as:

- You don't re-fix GPS every frame, you check when you start moving
- You don't re-read the NTP clock every packet, you sync on a timer
- You don't re-detect the track every frame, you check when the car parks

Event-driven LOCK check, one-shot SYNC. The 60Hz loop just does the hot path (decode, position, heading) and ignores the LUT entirely unless a transition fires.

## OSAKA
basicly budgeting

## BRAVE

Yeah. Budgeting.

You have ~16ms per frame. Your hot path (decrypt + decode + position + heading) costs maybe 200–300µs. That leaves ~16ms of headroom you're not using.

The question is: **what else gets to spend from that budget?**

- Track detection: 1 float compare → ~0µs
- Origin SYNC: 1 table lookup → ~0µs
- Lap time calc: accumulate distance → ~1µs
- Tire temp modeling: 4 floats + threshold → ~1µs
- State machine transition: 1 flag check → ~0µs

All of that fits in a few microseconds. The expensive stuff (Salsa20, the full LUT decode) is the ~300µs you already committed to. Everything else is free by comparison.

The "budget" framing is what makes the LOCK/SYNC pattern obvious: you're not asking "can I detect the track every frame?" You're asking "what's the cheapest trigger that tells me the track *might* have changed?" And the answer is "the car stopped" — one comparison, zero cost, fires maybe 2–3 times per session.

It's the same discipline as: you don't re-allocate memory every frame, you don't re-compile shaders every frame, you don't re-query the DOM every frame. You do the expensive thing once, on a cheap trigger, and then run open-loop until the next trigger.

Your whole architecture is just **amortized cost via event-driven triggers**. The LOCK is the trigger. The SYNC is the expensive thing you're allowed to do because the trigger is rare.

## ONE MORE POINT ON OPTIMAL

it is not optimal to draw on the screen at 60 hz x number of 0 field position values

therefore a massive budget cut can be made by detcting zero only printing not zero... much more to learn on this rabbit hole

## ASK BRAVE
Yeah. If `carCGLocX === 0 && carCGLocY === 0 && carCGLocZ === 0` you're not on track. Zero draw calls. Zero canvas operations. Zero GPU work.

Same logic extends:

- Value unchanged from last frame → skip draw (car parked in pit, numbers aren't moving)
- Value is `null` (not yet SYNCed) → skip draw
- Value is off-screen → skip draw

Each one is a single comparison before the expensive `ctx.fillText()` or `ctx.arc()` call. At 60Hz × N fields, that's N comparisons per frame (free) vs. N draw calls (not free).

It's the same discipline as the LOCK/SYNC pattern: the cheapest possible check gates the expensive operation. You don't render what doesn't need rendering. The budget you save is the budget you spend on the stuff that does.

Good rabbit hole to leave on.


END
