import { salsa20 } from 'https://esm.sh/@noble/ciphers/salsa';
export function SIPdecrypt(SIP_raw) {
  let x = SIP_raw
  const key = new TextEncoder().encode(
    "Simulator Interface Packet GT7 ver 0.0"
    .slice(0, 32) );
  if (![296, 316, 344, 368]
    .includes(x.length)) { return null; }
  const iv1 = new DataView(x.buffer, x.byteOffset)
    .getUint32(0x40, true);
  let mask;
  if (x.length === 296) mask = 0xDEADBEAF;
  if (x.length === 316) mask = 0xDEADBEEF;
  if (x.length === 344) mask = 0x55FABB4F;
  if (x.length === 368) mask = 0xDEADBEEF;
  const iv2 = iv1 ^ mask;
  const nonce = new Uint8Array(8);
  const y = new DataView(nonce.buffer);
  y.setUint32(0, iv2, true);
  y.setUint32(4, iv1, true);
  const SIP_plaintext = salsa20(key, nonce, x);
  const z = new DataView(
    SIP_plaintext.buffer,
    SIP_plaintext.byteOffset );
  if (z.getUint32(0, true) !== 0x47375330) return null;
  return SIP_plaintext;
}
export function xxd(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 16) {
    const raw = Array
      .from(bytes.slice(i, i + 16))
      .map(b => b.toString(16)
      .padStart(2, "0")).join(" ");
    const ascii = Array
      .from(bytes.slice(i, i + 16))
      .map(b => b >= 0x20 && b < 0x7f ? String
      .fromCharCode(b) : ".").join("");
    s += i.toString(16)
      .padStart(3, "0") + "  " + raw
      .padEnd(48) + "  " + ascii + "\n";
  }
  return s;
}
export function SIPdecode(SIP_plaintext) {
  const dv = new DataView(
    SIP_plaintext.buffer, SIP_plaintext.byteOffset);
  const SIP_A_LUT = [
  {pos: 0x0, type: "str", name: "07SG", len: 4},
  {pos: 0x4, type: "f32", name: "carCGLocX"},
  {pos: 0x8, type: "f32", name: "carCGLocY"},
  {pos: 0xC, type: "f32", name: "carCGLocZ"},
  {pos: 0x10, type: "f32", name: "localAccelerationX"},
  {pos: 0x14, type: "f32", name: "localAccelerationY"},
  {pos: 0x18, type: "f32", name: "localAccelerationZ"},
  {pos: 0x1C, type: "f32", name: "carOriX"},
  {pos: 0x20, type: "f32", name: "carOriY"},
  {pos: 0x24, type: "f32", name: "carOriZ"},
  {pos: 0x28, type: "f32", name: "carOriN"},
  {pos: 0x2C, type: "f32", name: "carOriP"},
  {pos: 0x30, type: "f32", name: "carOriR"},
  {pos: 0x34, type: "f32", name: "carOriY"},
  {pos: 0x38, type: "f32", name: "bodyHeight"},
  {pos: 0x3C, type: "f32", name: "engineRPM"},
  {pos: 0x40, type: "u32", name: "iv1"},
  {pos: 0x44, type: "f32", name: "fuelLiters"},
  {pos: 0x48, type: "f32", name: "fuelCapacityLiters"},
  {pos: 0x4C, type: "f32", name: "carSpeed"},
  {pos: 0x50, type: "f32", name: "turboBoost"},
  {pos: 0x54, type: "f32", name: "engineOilPressure"},
  {pos: 0x58, type: "f32", name: "engineWaterTemp"},
  {pos: 0x5C, type: "f32", name: "engineOilTemp"},
  {pos: 0x60, type: "f32", name: "tireTempFL"},
  {pos: 0x64, type: "f32", name: "tireTempFR"},
  {pos: 0x68, type: "f32", name: "tireTempRL"},
  {pos: 0x6C, type: "f32", name: "tireTempRR"},
  {pos: 0x70, type: "u32", name: "SIP_number"},
  {pos: 0x74, type: "u16", name: "completedLaps"},
  {pos: 0x76, type: "u16", name: "numberOfLaps"},
  {pos: 0x78, type: "u32", name: "lapTimeBest"},
  {pos: 0x7C, type: "u32", name: "lapTimePrevious"},
  {pos: 0x80, type: "f32", name: "timestamp"},
  {pos: 0x84, type: "u16", name: "position"},
  {pos: 0x86, type: "u16", name: "numCars"},
  {pos: 0x88, type: "u16", name: "engineRPS"},
  {pos: 0x8A, type: "u16", name: "maxEngineRPS"},
  {pos: 0x8E, type: "u16", name: "flags"},
  {pos: 0x90, type: "u8",  name: "gear"},
  {pos: 0x91, type: "u8",  name: "throttlePos"},
  {pos: 0x92, type: "u8",  name: "brakePressure"},
  {pos: 0x93, type: "u8",  name: "WIP0x93"},
  {pos: 0x94, type: "f32", name: "trackPlaneX"},
  {pos: 0x98, type: "f32", name: "trackPlaneY"},
  {pos: 0x9C, type: "f32", name: "trackPlaneZ"},
  {pos: 0xA0, type: "f32", name: "trackPlaneD"},
  {pos: 0xA4, type: "f32", name: "wheelSpeedFL"},
  {pos: 0xA8, type: "f32", name: "wheelSpeedFR"},
  {pos: 0xAC, type: "f32", name: "wheelSpeedRL"},
  {pos: 0xB0, type: "f32", name: "wheelSpeedRR"},
  {pos: 0xB4, type: "f32", name: "wheelRadiusFL"},
  {pos: 0xB8, type: "f32", name: "wheelRadiusFR"},
  {pos: 0xBC, type: "f32", name: "wheelRadiusRL"},
  {pos: 0xC0, type: "f32", name: "wheelRadiusRR"},
  {pos: 0xC4, type: "f32", name: "suspPosFL"},
  {pos: 0xC8, type: "f32", name: "suspPosFR"},
  {pos: 0xCC, type: "f32", name: "suspPosRL"},
  {pos: 0xD0, type: "f32", name: "suspPosRR"},
  {pos: 0xD4, type: "f32", name: "WIP0xD4"},
  {pos: 0xD8, type: "f32", name: "WIP0xD8"},
  {pos: 0xDC, type: "f32", name: "WIP0xDC"},
  {pos: 0xE0, type: "f32", name: "WIP0xE0"},
  {pos: 0xE4, type: "f32", name: "WIP0xE4"},
  {pos: 0xE8, type: "f32", name: "WIP0xE8"},
  {pos: 0xEC, type: "f32", name: "WIP0xEC"},
  {pos: 0xF0, type: "f32", name: "WIP0xF0"},
  {pos: 0xF4, type: "f32", name: "clutch"},
  {pos: 0xF8, type: "f32", name: "clutchEng"},
  {pos: 0xFC, type: "f32", name: "RPMafterClutch"},
  {pos: 0x100, type: "f32", name: "topGear"},
  {pos: 0x104, type: "f32", name: "gearRatio1"},
  {pos: 0x108, type: "f32", name: "gearRatio2"},
  {pos: 0x10C, type: "f32", name: "gearRatio3"},
  {pos: 0x110, type: "f32", name: "gearRatio4"},
  {pos: 0x114, type: "f32", name: "gearRatio5"},
  {pos: 0x118, type: "f32", name: "gearRatio6"},
  {pos: 0x11C, type: "f32", name: "gearRatio7"},
  {pos: 0x120, type: "f32", name: "gearRatio8"},
  {pos: 0x124, type: "u32", name: "carID"},
  ];
  const SIP_B_LUT = [
  {pos: 0x128, type: "f32", name: "steeredAngle"},
  {pos: 0x12C, type: "f32", name: "steeredSpeed"},
  {pos: 0x130, type: "f32", name: "sway"},
  {pos: 0x134, type: "f32", name: "heave"},
  {pos: 0x138, type: "f32", name: "surge"},
  ];
  const SIP_T_LUT = [
  {pos: 0x13C, type: "u8", name: "trottleRaw"},
  {pos: 0x13D, type: "u8", name: "brakeRaw"},
  {pos: 0x13E, type: "u8", name: "WIP0x13E"},
  {pos: 0x13F, type: "u8", name: "WIP0x13F"},
  {pos: 0x140, type: "f32", name: "WIP0x140"},
  {pos: 0x144, type: "f32", name: "WIP0x144"},
  {pos: 0x148, type: "f32", name: "WIP0x148"},
  {pos: 0x14C, type: "f32", name: "WIP0x14C"},
  {pos: 0x150, type: "f32", name: "energyRecovery"},
  {pos: 0x154, type: "f32", name: "torque"},
  ];
  const SIP_C_LUT = [
  {pos: 0x158, type: "str", name: "terrain"},
  {pos: 0x15C, type: "u32", name: "lapTimeCurrent"},
  {pos: 0x160, type: "f32", name: "steeredAngleFL"},
  {pos: 0x164, type: "f32", name: "steeredAngleFR"},
  {pos: 0x168, type: "f32", name: "wheelBase"},
  {pos: 0x16C, type: "str", name: "carClass"},
  ];
  const flagBits = [
    [ 0x1,    "onTrack"   ],
    [ 0x2,    "inMenu"    ],
    [ 0x4,    "loading"   ],
    [ 0x8,    "inGear"    ],
    [ 0x10,   "turbo"     ],
    [ 0x20,   "revLimit"  ],
    [ 0x40,   "handbrake" ],
    [ 0x80,   "lights"    ],
    [ 0x100,  "hiBeam"    ],
    [ 0x200,  "loBeam"    ],
    [ 0x400,  "ASM"       ],
    [ 0x800,  "TCS"       ],
    [ 0x1000, "WIP0x1000" ],
    [ 0x2000, "WIP0x2000" ],
    [ 0x4000, "WIP0x4000" ],
    [ 0x8000, "WIP0x8000" ],
  ];
  let output = "";
  const x = SIP_plaintext
  const SIP_LUT = [...SIP_A_LUT];
  if (x.length === 316) SIP_LUT.push(...SIP_B_LUT);
  if (x.length === 344) SIP_LUT.push(...SIP_T_LUT);
  if (x.length === 368) SIP_LUT.push(...SIP_C_LUT);
  for (const f of SIP_LUT) {
    let x;
    switch (f.type) {
      case "f32": x = dv.getFloat32(f.pos,true); break;
      case "i32": x = dv.getInt32(  f.pos,true); break;
      case "u32": x = dv.getUint32( f.pos,true); break;
      case "i16": x = dv.getInt16(  f.pos,true); break;
      case "i8":  x = dv.getInt8( f.pos); break;
      case "u8":  x = dv.getUint8(f.pos); break;
      case "str": x = new TextDecoder()
        .decode(SIP_plaintext.subarray(
        f.pos, f.pos + f.len)); break;
      case "u16": x = dv.getUint16( f.pos,true); break;
      case "u16": x = dv.getUint16(f.pos, true);
        if (f.name === "flags") {
          for (const [mask, name] of flagBits) {
            output += name 
              + "\t" + ((x & mask) !== 0) + "\n";
            }
          } 
          else {
            output += f.name + "\t" + x + "\n";
          }
      break;
      default: continue;
    }
    output += f.name + "\t" + x + "\n";
  }
  return output;
}
export function SIPfeeds(getDc, createChannel) {
  const SIPopenBt = document.getElementById("SIPopen");
  const SIPme = document.getElementById("SIPme");
  const world = document.getElementById("world");
  const SIPye = new Map();
  function makeFeed(label, parent, onClose) {
    const SIPdiv = document.createElement("div");
    const SIPid = document.createElement("span");
    const s1 = document.createElement("span");
    const more = document.createElement("button");
    const s2 = document.createElement("span");
    const close = document.createElement("button");
    const SIPpre = document.createElement("pre");
    SIPid.textContent = label;
    s1.textContent = "\u0020";
    more.textContent = "<";
    more.style.cursor = "pointer";
    more.onclick = () => {
      SIPpre.style.display = SIPpre.style.display === "none" ? "" : "none";
      more.textContent = SIPpre.style.display === "none" ? "<" : ">";
    };
    SIPpre.style.display = "none";
    s2.textContent = "\u0020";
    close.textContent = "x";
    close.style.cursor = "pointer";
    close.onclick = () => {
      onClose();
      SIPdiv.remove();
    };
    SIPdiv.appendChild(SIPid);
    SIPdiv.appendChild(s1);
    SIPdiv.appendChild(close);
    SIPdiv.appendChild(s2);
    SIPdiv.appendChild(more);
    SIPdiv.appendChild(SIPpre);
    parent.appendChild(SIPdiv);
    return { SIPdiv, SIPpre };
  }
  function SIPshow(label, SIP_raw, parent) {
    let x = SIPye.get(label);
    if (!x) {
      x = makeFeed(label, parent, () => {
        if (x.SIPdiv._id) clearInterval(x.SIPdiv._id);
        if (x.chs) for (const ch of x.chs) ch.close();
        SIPye.delete(label);
      });
      SIPye.set(label, x);
    }
    const SIP_plaintext = SIPdecrypt(SIP_raw);
    x.SIPpre.textContent = xxd(SIP_plaintext)
    + "\n" + SIPdecode(SIP_plaintext);
  }
  function data_in(e, label) {
    SIPshow(label, new Uint8Array(e.data), world);
  }
  SIPopenBt.onclick = async () => {
    const handles = await showOpenFilePicker(
      { multiple: true });
    for (const handle of handles) {
      const file = await handle.getFile();
      const SIPsize = [296, 316, 344, 368];
      if (!SIPsize.includes(file.size)) continue;
      if (SIPye.has(file.name)) continue;
      const chs = createChannel(file.name);
      SIPshow(file.name, new Uint8Array(
        await file.arrayBuffer()), SIPme);
      const x = SIPye.get(file.name);
      x.chs = chs;
      x.SIPdiv._id = setInterval(async () => {
        const f = await handle.getFile();
        if (f.size === 0) return;
        if (!SIPsize.includes(f.size)) {
          clearInterval(x.SIPdiv._id);
          if (x.chs) for (
            const ch of x.chs) ch.close();
          SIPye.delete(file.name);
          x.SIPdiv.remove();
          return;
        }
        let SIP_raw;
        try { SIP_raw = new Uint8Array(
          await f.arrayBuffer()); }
        catch { return; }
        SIPshow(file.name, SIP_raw, SIPme);
        if (chs) for (const ch of chs) {
          if (ch.readyState === "open")
            ch.send(SIP_raw.buffer);
        }
      }, 17);
    }
  };
  return data_in;
}
