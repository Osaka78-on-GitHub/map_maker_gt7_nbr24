# Deriving GPS from Simulator Interface Packet GT7 ver 0.0


OK, so just using 0x28.

I think this is going to be a very good hypothesis to derive GPS.

The scenario this works for is when the one where:
- multiplayer lobby
- car is 'on track'
- car has not moved from first position yet

This scenario needs a name.

It is seen prior to Daily Races as well, in the 'Warm Up'.

This won't work in every scenario, but in the scenario it does work for I bet it's 100%.


To derive GPS from SIP, the thing you need to know is what track you are on.


But I bet that when the car is parked in the pits just after it has been in the garage, before driving onto the track.


I bet that every track in GT7 has a unique 'relative to north' (0x28) reading that is always the same, even the fantasy ones.

```  
                      
| g1 | g2 | g3 |...  

------------------------------------
| p1 | p2 | p3 |...

------------------------------------
pit lane

------------------------------------
```
*Diagram - g1: Garage 1, p1: Position 1*

`p1` `p2` `p3` will all be the identical 'relative to north', regardless of lat lon or xyz, and I bet that is true for every track, and I bet it's unique for every track as well.

If this ends up being true every time, then it will also be true for every pit exit, entry.

Pit exit, entry are another example of locked positions in GT7.

The same will be true for every starting grid postion, and pit box. They will be locked and identical every time.


There will be more of these locked positions, they will reveal themselves naturally.


I'm guessing there will also be times you need to ask for location. Like select what track, to actually know for sure, but even then the person could just pick the wrong track...

END
