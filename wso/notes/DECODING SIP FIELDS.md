# DECODING SIP FIELDS
- There is no official documentation from Polyphony Digital for Simulator Interface Protocol ver 0.0 (SIP)
- Decoding the SIP fields is a copyright minefield.
- Interpretation of factual data is a creative process and there are many licenced, copyrighted and restricted sources of information on this topic.
- Various parties are restricting usage of information in this specific area for various reasons.
- Tread extremely cautiously and don't get your legs blown off.

## Beware of the difference between a fact and a creative work.
For example:
- FACT: field x is a value that ranges between y and z
- FACT: field x is a measurement of distance travelled per second
- CREATIVE WORK: field x is called by the name 'ACC'


Legally there *IS NO* copyright allowed on facts.

Legally there *IS* copyright allowed on creative works.

This is real reason why every Bible version differs by 10%.

God's word is a cold hard fact and Christ said His word will never pass away.

But in order to sell a copy of God's word and not go to jail, you can't break copyright.

If we had PD docs on SIP we could all just source that. 

But we don't, so we need to source each other. 

But without cutting each other's lunch.

Or suck it up and derive the fields from scratch.

## Below is a list of potentially valid, non copyright sources for decoding SIP fields
### tarnheld
detailed table with byte positions, assumed data interpretations and so on

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13799643

### MGR
0x38 - Body Height (Meters)

0x54 - Oil Pressure (Bar)

0xB4 - Tire Radius (Meters) FL FR RL RR

0xF4 - Clutch pedal (0.0 - 1.0)

0xF8 - Clutch engagement (0.0 - 1.0)

0xFC - RPM transferred through clutch to gearbox

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13799749

### tarnheld
0xB4 Tire "speeds" 

### TheAdmiester
warning about fields overflowing 

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13799764

### NitrogenQL
0x58 is water temperature, 0x5C is oil temperature. Ideas about using various cars to decode

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/page-4#post-13799922

### tarnheld
0x48,0x58,0x5C

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13800254

## Bornhall
0x98, 0xA0, 0x94-0xA0

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13800472

## Hyurt
using graphs to figure out the decodes

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13801077

## Bornhall
current position (0x84) of total positions (0x86) doesn't seem to work in all cases

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13801084

I was wondering if bit 3 in the flags ("HasThrottleControlMaybe") is the "On Track" flag rather than bit 0. Bit 0 seems to be more of a "Entered race" flag.
Edit: Seeing as bit 3 changes to 0 when you enter the pits during a race.

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13801233

0 and 3 of 0x8E, I think you could use bit 0 and 3 to more or less start and stop logging (bit 0=1 and bit 3=0 seemingly means entered race, and is out on track). With some logic, you should be able to listen for bit 0 to change from 0 to 1, and first time bit 3 switches from 1 to 0 (don't take my word for this) it should mean car enters the track proper for first time after "enter track". When bit 3 switches to 1 it looks to me like it's in pit lane, so could possibly pause the logging and restart again when bit 3 switches back.

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13801512

### tarnheld
0x94 4 mystery floats plane equation? This would describe a plane in space

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13801864

### bornhall
0x98 0xA0 0x88 0x8A

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13802075

### Stoobert
0x48

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13802141

NBR24 in blender

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13802198

### BlazingDragon
bit 0 1 3 on track game paused in gear?

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13802398

### tarnheld
0x94 plane equation
bit 3

I noticed that the Bit 3 will change to 0 when shifting, but for detection of the race start it should be ok if you check that all three bits "in race, not paused and in gear" are set, and after that if you want to determine when the race has ended, you can check only for "not in race and not paused". Take this with a grain of salt, i haven't figured out all intricacies of these bits.

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13802460
### Skidude88
Position ln42 ln62 Suggest you rename the 2nd 'LAP_POSITION'

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13802473
### Stoobert
NBR24 blender

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13802574

### F1Bernardo
laptime from Lap variable

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13802993

### Bornhall
0x88 full bar 0x8A 

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13803149


### tarnheld
0x100 0x44 0x48 0x94

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13803645

### Stoobert
beautiful layout for data troll

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13804158
### tarnheld
tire spin rpm lateral angular acceleration suspension tire wear

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13805463

### TR1TON
0xC4 Suspension travel 0xD4

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13805594

### TheAdmiester
lap counter automate db creation list carmakes names ids

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13805662

### tarnheld
0x44 fuel

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13805963

### Bornhall
0x48 EV

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13806047

### tarnheld
fuel algo

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13806068

### Bornhall
0x48 Kart fuel

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13806077

0x44 EV weird

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13806105

### tarnheld 
0xA4 Wheel Speed, 0xB4 tire radius, 0x4C car speed

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13807013

### vthinsel

extremely detailed table with complete values for SIP

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13808762

### tarnheld

deriving acceleration formula??

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13809477

### Bornhall

Neutral reverse gears

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13809510


### tarnheld
gears neutral -1 15 all four bits on

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13809522

### sminat

unknown 0x94, 0x98, 0x9c, 0xA0

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13809540

### tarnheld

reply to sminat 0x94, 0x98, 0x9c, 0xA0

This is a description of the plane of the road below the car tires

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13809550

### Stoobert

Lap times various methods

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13810300

## tarnheld

accurate lap timer based on magic packet

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13810797

### tarnheld

quarternion equations 0x1C to 0x28

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13823560

### nokazito
local velocity simple equation

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13824067

### tarnheld
detailed python script covering rendition of rotation vector math used by SIP

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-13829730

### vthinsel
accurate g-forces


https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-14053647

### GeekyDeaks

using 60hz as delta rather than arrival time

use world then rotate the maths off that

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-14053650


### Skinny McLean

disagreement on wxyz v xyzw

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-14054003


### brujito84
QGIS
Spa SIP on aerial imagery

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-14073266

Github repo Spa Bathurst

detailed breadcrumbs to diy it

https://www.gtplanet.net/forum/threads/gt7-is-compatible-with-motion-rig.410728/post-14075778

### Skinny McLean
GT Sport C++

Potentially official names

// List of Gran Turismo Sport MoTeC i2 telemetry channels

// Format: "long name", "short name", "[unit]"

```
Code:
Simulator Interface Packet ver 0.0
{
    \"engineRPS\":%f,
    \"maxEngineRPS\":%f,
    \"fuelPressure\":%f,
    \"fuelLiters\":%f,
    \"fuelCapacityLiters\":%f,
    \"engineWaterTemp\":%f,
    \"engineOilTemp\":%f,
    \"engineOilPressure\":%f,
    \"carSpeed\":%f,
    \"numberOfLaps\":%ld,
    \"completedLaps\":%ld,
    \"lapTimeBest\":%f,
    \"lapTimePrevious\":%f,
    \"lapTimeCurrent\":%f,
    \"position\":%ld,
    \"numCars\":%ld,
    \"gear\":%ld,
    \"tireTemp\":[ [%f, %f, %f], [%f, %f, %f], [%f, %f, %f], [%f, %f, %f]],
    \"numPenalties\":%ld,
    \"carCGLoc\":[%f, %f, %f],
    \"carOri\":[%f, %f, %f],
    \"localAcceleration\":[%f, %f, %f],
    \"bodyHeight\":%f
}

Apparently exporting telemetry from replays was also possible:
Code:
// List of Gran Turismo Sport MoTeC i2 telemetry channels
// Format: "long name", "short name", "[unit]"

"Vehicle Speed", "VehSpd", "[km/h]"
"G Force Long", "G Long", "[G]"
"G Force Lat", "G Lat", "[G]"
"G Force Vert", "G Vert", "[G]"
"Throttle Pos", "TPD", "[angle%]"
"Brake Press", "Brake P", "[bar]"
"Gear", "Gear", "[]"
"Engine RPM", "RPM", "[rpm]" 
"Wheel Speed FL", "WSpd FL", "[km/h]"
"Wheel Speed FR", "WSpd FR", "[km/h]"
"Wheel Speed RL", "WSpd RL", "[km/h]"
"Wheel Speed RR", "WSpd RR", "[km/h]"
"Susp Pos FL", "SPosHFL", "[mm]"
"Susp Pos FR", "SPosHFR", "[mm]"
"Susp Pos RL", "SPosHRL", "[mm]"
"Susp Pos RR", "SPosHRR", "[mm]"
"Wheel Load FL", "WH L FL", "[N]"
"Wheel Load FR", "WH L FR", "[N]"
"Wheel Load RL", "WH L RL", "[N]"
"Wheel Load RR", "WH L RR", "[N]"
"Contact Press FL", "CT P FL", "[kPa]"
"Contact Press FR", "CT P FR", "[kPa]"
"Contact Press RL", "CT P RL", "[kPa]"
"Contact Press RR", "CT P RR", "[kPa]"
"Tire Tread Temp FL", "T T FL", "[C]"
"Tire Tread Temp FR", "T T FR", "[C]"
"Tire Tread Temp RL", "T T RL", "[C]"
"Tire Tread Temp RR", "T T RR", "[C]"
"Tire Contact Temp FL", "CT T FL", "[C]"
"Tire Contact Temp FR", "CT T FR", "[C]"
"Tire Contact Temp RL", "CT T RL", "[C]"
"Tire Contact Temp RR", "CT T RR", "[C]"
"Steered Angle", "StAngBK", "[deg]"
"Yaw", "Yaw", "[deg/s]"
"Pitch", "Pitch", "[deg/s]"
"Roll", "Roll", "[deg/s]"
"GPS Longitude", "GPSLong", "[deg]"
"GPS Latitude", "GPSLat", "[deg]"
"GPS Altitude", "GPS Alt", "[m]"
"GPS Heading", "GPS Head", "[deg]"
```

https://www.gtplanet.net/forum/threads/gran-turismo-7-telemetry-udp-support.405879/post-13740121

### MoTec i2 GT6
https://www.gtplanet.net/motec-i2-data-analysis-gt6/

### Stoobert
using 255.255.255.255 to heartbeat GT

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14044980

### GeekyDeaks
description of SIP splitter

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14050105

### Stoobert
method to figure on track off track

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14050263


logic using flag bits

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14055213


### Origin3k
beautiful image of Lovely Dashboard working on GT7 with Simhub

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14178078

### jonoholland29
information about automatically discovering PlayStation on LAN

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14185402


### Heppler

SIP key comparison

GT7 GTS

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14248041

### snc

Guessing how coach dave does tyre temps. Makes sense, Dave Perrell is race driver he would actually know

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14325574


### Telemetry
another extremely detailed table with almost every value for every variable

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14472506

### Bornhall
another extremly detailed table with a ton of data on the SIP

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/page-9




### Telemetry
mixing data packets using multiple devices

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14478149

### kevinschaich
description of lateral g meter

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14487911

### gti_sdn
detailed description of mapmaking using sim to motec

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14507258

### funpolice2

sector map making

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14512678


### FluxWildly
interesting feature requests: ignore in out laps, remove unwanted laps, decimal place for fuel, filter, sort laps by car, tyre, category, percentage tyre wear
https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14534076



### MacManley

reports new packet type C

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14579990

### gbech_pl
using pitbox as fingerprint for track id

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14629851

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14629933

### Lord Grey
discussing pit lane for track id

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14629924


### Bornhall
gives excellent method to determine track id

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14630123

### Lord Grey
decoding packet C

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14632529

### Green RC
decoding packet C

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14637201

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14641185

### Mumster

extremely detailed analysis of packet c unknown variable from dev/gearhead pov

https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14642044


https://www.gtplanet.net/forum/threads/overview-of-gt7-telemetry-software.418011/post-14653905


### Skinny McLean
braking anomalies on replay

https://www.gtplanet.net/forum/threads/accurate-braking-distance-gr3-nissan-gtr.414721/post-13903992

### meekrab
noticing the G force precedes the brake trace on replays

https://www.gtplanet.net/forum/threads/accurate-braking-distance-gr3-nissan-gtr.414721/post-13904027









