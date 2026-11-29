# SIPxGT7 Help Documentation
## SIPxGT7
SIPxGT7 takes raw 'Simulator Interface Packet GT7 ver 0.0' (SIP) and writes it to file.

## config.py
User configuration for SIPxGT7 is at `config.py`.

### PlayStations
The `PlayStations` list in `config.py` is to specify the `Name` and `IP Address` of the PlayStations you want SIP from.

#### Example:
```
PlayStations = [ 
  ("PlayStation", "192.168.0.01"),
  ("PlayStation", "192.168.0.02"),
  ]
```

`<PlayStation IP Address>` is placeholder.

PlayStation nicknames are allowed.

Your PlayStation IP Address can be found at: 
- PS4 > Settings > System > System Information > IP Address.
- PS5 > Settings > System > System Software > Console Information > IPv4 address.


Note: default config.py uses '#' comments for examples. See below FYI for `#`.

## `#` Comments
`#` <-- '#' as first character of a line is a Python comment.

`#` <-- add # to comment.

`#` <-- delete # to uncomment.

Python docs for Comments: https://docs.python.org/3/reference/lexical_analysis.html#comments

## Troubleshooting
### config.py
The name `PlayStations` is a variable name in SIPxGT7:
```
PlayStations = [...]  ✅
Play Stations = [...] ❌ SyntaxError 
```
But inside the PlayStation name, spaces are fine:
```
  ("PlayStation 5", "192.168.0.01") ✅ name has a space   
```
`""` vs `''` — identical:
```
  ("PlayStation", "192.168.0.02"), ✅ same as:
  ('PlayStation', '192.168.0.02'), ✅
```
IP addresses — always strings, never numbers:
```
  ("PlayStation", "192.168.0.01") ✅ string
  ("PlayStation", 192.168.0.01)   ❌ SyntaxError   
```
Common mistakes:
```
PlayStations = [
  ("PlayStation", "192.168.0.01") ❌ missing comma between entries
  ("PlayStation", "192.168.0.02")
  ]
```
```
PlayStations = [
  ("PlayStation", "192.168.0.01"), ✅
  ("PlayStation", "192.168.0.02")  ✅ trailing comma optional on last item
  ]
```
