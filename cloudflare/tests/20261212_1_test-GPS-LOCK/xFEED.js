import { SIPdecrypt, SIPdecode } from './SIPx.js';
//test
import { LOCKdga } from './xTEST.js';
//test
export function SIPfeeds(getDc, createChannel) {
  const SIPopen = document.getElementById("SIPopen");
  const SIPme   = document.getElementById("SIPme");
  const world   = document.getElementById("world");
  const SIPye   = new Map();
  function makeSIPfeed(label, parent, onClose) {
    const SFdiv = document.createElement("div");
    SFdiv.id = "SFdiv";
    const SIPid = document.createElement("button");
    const xBttn = document.createElement("button");
    SIPid.textContent = label + " " + "<";
    SIPid.style.textAlign = "left";
    xBttn.textContent     = "x";
    // layout
    const SFxyz = document.createElement("div");
    SFxyz.id = "SFxyz";
    SFxyz.style.display = "none";
    // SIP_raw
    const rawBn = document.createElement("button");
    rawBn.textContent     = "raw <";
    rawBn.style.textAlign = "left";
    const SIPraw = document.createElement("pre");
    SIPraw.style.display = "none";
    // SIP_plaintext
    const ptxBn = document.createElement("button");
    ptxBn.textContent     = "plaintext <";
    ptxBn.style.textAlign = "left";
    const SIPplaintext = document.createElement("pre");
    SIPplaintext.style.display = "none";
    // SIP_fields (scrollable)
    const fldBn = document.createElement("button");
    fldBn.textContent     = "fields <";
    fldBn.style.textAlign = "left";
    const SIPfields = document.createElement("pre");
    SIPfields.style.display   = "none";
    SIPfields.style.overflowY = "auto";
    // wire up toggles
    function toggleBtn(label, show) {
      return label + " " + (show ? ">" : "<");
    }
    rawBn.onclick = () => {
      const show = SIPraw.style.display === "none";
      SIPraw.style.display = show ? "" : "none";
      rawBn.textContent = toggleBtn("raw", show);
    };
    ptxBn.onclick = () => {
      const show = SIPplaintext.style.display === "none";
      SIPplaintext.style.display = show ? "" : "none";
      ptxBn.textContent = toggleBtn("plaintext", show);
    };
    fldBn.onclick = () => {
      const show = SIPfields.style.display === "none";
      SIPfields.className = "SIPfields";
      SIPfields.style.display = show ? "" : "none";
      fldBn.textContent = toggleBtn("fields", show);
    };
    SIPid.onclick = () => {
      const show = SFxyz.style.display === "none";
      SFxyz.style.display = show ? "flex" : "none";
      SIPid.textContent = toggleBtn(label, show);
    };
    xBttn.onclick = () => {
      onClose();
      SFdiv.remove();
    };
    // assemble
    SFdiv.appendChild(xBttn);
    SFdiv.appendChild(SIPid);
    SFdiv.appendChild(SFxyz);
    SFxyz.appendChild(rawBn);
    SFxyz.appendChild(SIPraw);
    SFxyz.appendChild(ptxBn);
    SFxyz.appendChild(SIPplaintext);
    SFxyz.appendChild(fldBn);
    SFxyz.appendChild(SIPfields);
    parent.appendChild(SFdiv);
    return { SFdiv, SIPraw, SIPplaintext, SIPfields };
  }
  function SIPshow(label, SIP_raw, parent) {
    let x = SIPye.get(label);
    if (!x) {
      x = makeSIPfeed(label, parent, () => {
        if (x.SFdiv._id) clearInterval(x.SFdiv._id);
        if (x.chs) for (const ch of x.chs) ch.close();
        SIPye.delete(label);
      });
      SIPye.set(label, x);
    }
    const SIP_plaintext = SIPdecrypt(SIP_raw);
    x.SIPraw.textContent = xxd(SIP_raw);
    x.SIPplaintext.textContent = xxd(SIP_plaintext);
    const SIP_decoded = SIPdecode(SIP_plaintext)
    x.SIPfields.textContent = SIPtsv(SIP_decoded);
    //test
    LOCKdga(SIP_decoded, label);
    //test
  }
  function data_in(e, label) {
    SIPshow(label, new Uint8Array(e.data), world);
  }
  SIPopen.onclick = async () => {
    const handles = await showOpenFilePicker(
      { multiple: true });
    for (const handle of handles) {
      const file = await handle.getFile();
      const label = file.name.slice(
        file.name.indexOf("-") + 1);   
      const SIPsize = [296, 316, 344, 368];
      if (!SIPsize.includes(file.size)) continue;
      if (SIPye.has(label)) continue;
      const chs = createChannel(label);
      SIPshow(label, new Uint8Array(
        await file.arrayBuffer()), SIPme);
      const x = SIPye.get(label);
      x.chs = chs;
      x.SFdiv._id = setInterval(async () => {
        const f = await handle.getFile();
        if (f.size === 0) return;
        if (!SIPsize.includes(f.size)) {
          clearInterval(x.SFdiv._id);
          if (x.chs) for (
            const ch of x.chs) ch.close();
          SIPye.delete(label);
          x.SFdiv.remove();
          return;
        }
        let SIP_raw;
        try { SIP_raw = new Uint8Array(
          await f.arrayBuffer()); }
        catch { return; }
        SIPshow(label, SIP_raw, SIPme);
        if (chs) for (const ch of chs) {
          if (ch.readyState === "open")
            ch.send(SIP_raw.buffer);
        }
      }, 17);
    }
  };
  return data_in;
}
export function SIPtsv(SIP_decoded) {
  return Object.entries(SIP_decoded)
    .map(([key, value]) => `${key}\t${value}`)
    .join("\n");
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
