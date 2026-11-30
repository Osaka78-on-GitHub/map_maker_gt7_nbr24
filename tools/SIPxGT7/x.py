import sys
from config import PlayStations
from notify import notify
def welcome():
  msg = "SIPxGT7 takes raw 'SIP' and writes it to file."
  notify.INFO(msg)
  msg = "SIP: 'Simulator Interface Packet GT7 ver 0.0'."
  notify.INFO(msg)
  msg = "Specify SIP PlayStations in config.py."
  notify.INFO(msg)
  msg = "Help docs at SIPxGT7/docs/README.md."
  notify.INFO(msg)
  shutdown()
def get_PlayStation():
  PS = check_config()
  validate_config(PS)
  PS_SRCH()
  return PS
def check_config():
  x = [ (name, ip) for name, ip in PlayStations ]
  if not x:
    welcome()
  PS_name, ip = x[0]
  return x
def validate_config(PlayStations):
  for name, ip in PlayStations:
    if not is_ip(ip):
      notify.FAIL(msg=f"{name} {ip}")
      welcome()
def is_ip(ip):
  octet = ip.split('.')
  return \
  len(octet) == 4 \
  and all(x.isdigit() \
  and 0 <= int(x) <= 255 for x in octet)
def get_socket(SIP_port):
  import socket
  s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
  s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
  s.bind(('0.0.0.0', SIP_port))
  s.settimeout(3)
  return s
def PS_SRCH():
  import socket
  x = []
  for port, ver in [(987, "00020020"), (9302, "00030010")]:
    SRCH = (f"SRCH * HTTP/1.1\ndevice-discovery-protocol-version:{ver}\n").encode()
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    s.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)
    s.settimeout(1)
    try:
      s.sendto(SRCH, ('255.255.255.255', port))
      while True:
        data, addr = s.recvfrom(512)
        x.append(PS_SRCH_parse(data, addr))
    except socket.timeout: pass
    finally: s.close()
  cfgn = {f"{name} {ip}" for name, ip in PlayStations}
  cfgi = {ip for name, ip in PlayStations}
  srch = {d['ip'] for d in x}   
  live = srch & set(cfgi )
  dead = set(cfgi ) - srch
  more = srch - set(cfgi )
  host = {f"{d['host-name']} {d['ip']}" for d in x}
  if not cfgi:
    notify.FAIL("check config.py"); shutdown()
  if cfgn: notify.CFGN(f"{cfgn}")
  if host: notify.NAME(f"{host}")
  if not srch: notify.FAIL("check GT7")
  if live: notify.LIVE(f"{live}")
  else: notify.FAIL("check GT7")
  if dead: notify.DEAD(f"{dead}")
  if more: notify.MORE(f"{more}")
def PS_SRCH_parse(data: bytes, addr: tuple) -> dict:
  ip, port = addr
  lines = data.decode().split('\n')
  # lines[0] = "HTTP/1.1 200 Ok", rest are key:value
  fields = {}
  for line in lines[1:]:
    if ':' in line:
      k, v = line.split(':', 1)
      fields[k.strip()] = v.strip()
  fields['ip'] = ip
  fields['port'] = port
  return fields
'''
Example parsed: data, addr
{'host-id': '00D9D100090B', 'host-type': 'PS4', 'host-name': 'PS4', 'host-request-port': '997', 'device-discovery-protocol-version': '00020020', 'system-version': '14020001', 'ip': '192.168.0.79', 'port': 57080}

# Print all of them
for d in x:
  print(d)

# Access one specific field
print(x[0]['host-type']) # 'PS4'
print(x[1]['host-id'])   # 'EC748CB7FDA3'

# Get all IPs
ips = [d['ip'] for d in x]
'''
def shutdown():
  sys.exit()
