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
  const SIP_LUT = [
    {offset: 0x00, type: "str", len: 4, name: "07SG"},
  ];
  const SIP_metadata = {
    "07SG": { shortname: "07SG",
              longname: "07SG",
              unit: "" },
  };
  let out = "";
  for (const f of SIP_LUT) {
    let val;
    switch (f.type) {
      case "f32": val = dv.getFloat32(
        f.offset, true); break;
      case "i32": val = dv.getInt32(
        f.offset, true); break;
      case "u32": val = dv.getUint32(
        f.offset, true); break;
      case "i16": val = dv.getInt16(
        f.offset, true); break;
      case "u16": val = dv.getUint16(
        f.offset, true); break;
      case "i8":  val = dv.getInt8(f.offset); break;
      case "u8":  val = dv.getUint8(f.offset); break;
      case "str": val = new TextDecoder().decode(
        SIP_plaintext.subarray(
        f.offset, f.offset + f.len)); break;
      default: continue;
    }
    const m = SIP_metadata[f.name] ?? {};
    out += (m.shortname ?? f.name)
      + "\t" + val + "\t" + (m.unit ?? "") + "\n";
  }
  return out;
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
