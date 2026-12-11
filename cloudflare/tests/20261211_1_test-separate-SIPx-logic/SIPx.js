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
  const z = new DataView(SIP_plaintext.buffer,
    SIP_plaintext.byteOffset );
  if (z.getUint32(0, true) !== 0x47375330) return null;
  return SIP_plaintext;
}
function SIP_LUT(SIPplaintext) {
  let x = SIPplaintext;
  let LUT = [...SIP_A_LUT];
  if (x.length >= 316) LUT.push(...SIP_B_LUT);
  if (x.length >= 344) LUT.push(...SIP_T_LUT);
  if (x.length >= 368) LUT.push(...SIP_C_LUT);
  return LUT;
}
export function SIPdecode(SIP_plaintext) {
  const x   = SIP_plaintext;
  const dv  = new DataView(x.buffer, x.byteOffset);
  const LUT = SIP_LUT(x); 

  const SIP_fields = {};
  for (const [pos, len, type, name] of LUT) {
    let y;
    switch (type) {
      case "f32": y = dv.getFloat32(pos, true); break;
      case "u08": y = dv.getUint8(pos);         break;
      case "i16": y = dv.getInt16(pos, true);   break;
      case "i32": y = dv.getInt32(pos, true);   break;
      case "u32": y = dv.getUint32(pos, true);  break;
      case "u16": y = dv.getUint16(pos, true);
        if (name === "flags") {
          for (const [bitmask, flag] of flagBits) {
            SIP_fields[flag] = (y & bitmask) !== 0;
          }
        }
      break;
      case "str": y = new TextDecoder()
        .decode(x.subarray(pos, pos + len));
      break;
    }
    SIP_fields[name] = y;
  }
  return SIP_fields;
}
const SIP_A_LUT = [
  [ 0x000, 4, "str", "07SG"               ],
  [ 0x004, 4, "f32", "carCGLocX"          ],
  [ 0x008, 4, "f32", "carCGLocY"          ],
  [ 0x00C, 4, "f32", "carCGLocZ"          ],
  [ 0x010, 4, "f32", "localAccelerationX" ],
  [ 0x014, 4, "f32", "localAccelerationY" ],
  [ 0x018, 4, "f32", "localAccelerationZ" ],
  [ 0x01C, 4, "f32", "carOriP"            ],
  [ 0x020, 4, "f32", "carOriY"            ],
  [ 0x024, 4, "f32", "carOriR"            ],
  [ 0x028, 4, "f32", "carOriN"            ],
  [ 0x02C, 4, "f32", "carOriAVX"          ],
  [ 0x030, 4, "f32", "carOriAVY"          ],
  [ 0x034, 4, "f32", "carOriAVZ"          ],
  [ 0x038, 4, "f32", "bodyHeight"         ],
  [ 0x03C, 4, "f32", "engineRPM"          ],
  [ 0x040, 4, "u32", "iv1"                ],
  [ 0x044, 4, "f32", "fuelLiters"         ],
  [ 0x048, 4, "f32", "fuelCapacityLiters" ],
  [ 0x04C, 4, "f32", "carSpeed"           ],
  [ 0x050, 4, "f32", "turboBoost"         ],
  [ 0x054, 4, "f32", "engineOilPressure"  ],
  [ 0x058, 4, "f32", "engineWaterTemp"    ],
  [ 0x05C, 4, "f32", "engineOilTemp"      ],
  [ 0x060, 4, "f32", "tireTempFL"         ],
  [ 0x064, 4, "f32", "tireTempFR"         ],
  [ 0x068, 4, "f32", "tireTempRL"         ],
  [ 0x06C, 4, "f32", "tireTempRR"         ],
  [ 0x070, 4, "u32", "SIP_number"         ],
  [ 0x074, 2, "u16", "numberOfLaps"       ],
  [ 0x076, 2, "u16", "completedLaps"      ],
  [ 0x078, 4, "u32", "lapTimeBest"        ],
  [ 0x07C, 4, "u32", "lapTimePrevious"    ],
  [ 0x080, 4, "u32", "timeOfTheDay"       ],
  [ 0x084, 2, "u16", "position"           ],
  [ 0x086, 2, "u16", "numCars"            ],
  [ 0x088, 2, "u16", "engineRPS"          ],
  [ 0x08A, 2, "u16", "maxEngineRPS"       ],
  [ 0x08E, 2, "u16", "flags"              ],
  [ 0x090, 1, "u08", "gear"               ],
  [ 0x091, 1, "u08", "throttlePos"        ],
  [ 0x092, 1, "u08", "brakePressure"      ],
  [ 0x093, 1, "u08", "WIP0x093"           ],
  [ 0x094, 4, "f32", "trackPlaneX"        ],
  [ 0x098, 4, "f32", "trackPlaneY"        ],
  [ 0x09C, 4, "f32", "trackPlaneZ"        ],
  [ 0x0A0, 4, "f32", "trackPlaneD"        ],
  [ 0x0A4, 4, "f32", "wheelSpeedFL"       ],
  [ 0x0A8, 4, "f32", "wheelSpeedFR"       ],
  [ 0x0AC, 4, "f32", "wheelSpeedRL"       ],
  [ 0x0B0, 4, "f32", "wheelSpeedRR"       ],
  [ 0x0B4, 4, "f32", "wheelRadiusFL"      ],
  [ 0x0B8, 4, "f32", "wheelRadiusFR"      ],
  [ 0x0BC, 4, "f32", "wheelRadiusRL"      ],
  [ 0x0C0, 4, "f32", "wheelRadiusRR"      ],
  [ 0x0C4, 4, "f32", "suspPosFL"          ],
  [ 0x0C8, 4, "f32", "suspPosFR"          ],
  [ 0x0CC, 4, "f32", "suspPosRL"          ],
  [ 0x0D0, 4, "f32", "suspPosRR"          ],
  [ 0x0D4, 4, "f32", "WIP0x0D4"           ],
  [ 0x0D8, 4, "f32", "WIP0x0D8"           ],
  [ 0x0DC, 4, "f32", "WIP0x0DC"           ],
  [ 0x0E0, 4, "f32", "WIP0x0E0"           ],
  [ 0x0E4, 4, "f32", "WIP0x0E4"           ],
  [ 0x0E8, 4, "f32", "WIP0x0E8"           ],
  [ 0x0EC, 4, "f32", "WIP0x0EC"           ],
  [ 0x0F0, 4, "f32", "WIP0x0F0"           ],
  [ 0x0F4, 4, "f32", "clutch"             ],
  [ 0x0F8, 4, "f32", "clutchEng"          ],
  [ 0x0FC, 4, "f32", "RPMafterClutch"     ],
  [ 0x100, 4, "f32", "topGear"            ],
  [ 0x104, 4, "f32", "gearRatio1"         ],
  [ 0x108, 4, "f32", "gearRatio2"         ],
  [ 0x10C, 4, "f32", "gearRatio3"         ],
  [ 0x110, 4, "f32", "gearRatio4"         ],
  [ 0x114, 4, "f32", "gearRatio5"         ],
  [ 0x118, 4, "f32", "gearRatio6"         ],
  [ 0x11C, 4, "f32", "gearRatio7"         ],
  [ 0x120, 4, "f32", "gearRatio8"         ],
  [ 0x124, 4, "u32", "carID"              ],
];
const SIP_B_LUT = [
  [ 0x128, 4, "f32", "steeredAngle"       ],
  [ 0x12C, 4, "f32", "steeredSpeed"       ],
  [ 0x130, 4, "f32", "sway"               ],
  [ 0x134, 4, "f32", "heave"              ],
  [ 0x138, 4, "f32", "surge"              ],
];
const SIP_T_LUT = [
  [ 0x13C, 1, "u08", "acceleratorPPS"     ],
  [ 0x13D, 1, "u08", "brakeSystemEncoder" ],
  [ 0x13E, 1, "u08", "WIP0x13E"           ],
  [ 0x13F, 1, "u08", "WIP0x13F"           ],
  [ 0x140, 4, "f32", "WIP0x140"           ],
  [ 0x144, 4, "f32", "WIP0x144"           ],
  [ 0x148, 4, "f32", "WIP0x148"           ],
  [ 0x14C, 4, "f32", "WIP0x14C"           ],
  [ 0x150, 4, "f32", "energyRecovery"     ],
  [ 0x154, 4, "f32", "motorTorque"        ],
];
const SIP_C_LUT = [
  [ 0x158, 4, "str", "terrain"            ],
  [ 0x15C, 4, "u32", "lapTimeCurrent"     ],
  [ 0x160, 4, "f32", "steeredAngleFL"     ],
  [ 0x164, 4, "f32", "steeredAngleFR"     ],
  [ 0x168, 4, "f32", "wheelBase"          ],
  [ 0x16C, 4, "str", "carClass"           ],
];
const flagBits = [
  [ 0x0001, "onTrack"            ],
  [ 0x0002, "inMenu"             ],
  [ 0x0004, "isLoading"          ],
  [ 0x0008, "inGear"             ],
  [ 0x0010, "isTurbo"            ],
  [ 0x0020, "rpmLimit"           ],
  [ 0x0040, "handbrake"          ],
  [ 0x0080, "lights"             ],
  [ 0x0100, "highBeam"           ],
  [ 0x0200, "lowBeam"            ],
  [ 0x0400, "ASM"                ],
  [ 0x0800, "tractionControl"    ],
  [ 0x1000, "WIP0x1000"          ],
  [ 0x2000, "WIP0x2000"          ],
  [ 0x4000, "WIP0x4000"          ],
  [ 0x8000, "WIP0x8000"          ],
            "carClass"           ],
];
