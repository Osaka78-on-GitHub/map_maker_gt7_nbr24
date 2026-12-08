import { SIPdecrypt, SIPdecode } from './SIPx.js';
export function SIPfeeds(getDc, createChannel) {
  const SIPopenBt = document.getElementById("SIPopen");
  const SIPme     = document.getElementById("SIPme");
  const world     = document.getElementById("world");
  const SIPye     = new Map();
  function makeSIPfeed(label, parent, onClose) {
    const SFdiv  = document.createElement("div");
    const SIPid  = document.createElement("span");
    const s1     = document.createElement("span");
    const close  = document.createElement("button");
    const s2     = document.createElement("span");
    const more   = document.createElement("button");
    SIPid.textContent  = label;
    // omit "SIP_raw-" from start of label
    s1.textContent     = "\u0020";
    more.textContent   = "<";
    more.style.cursor  = "pointer";
    s2.textContent     = "\u0020";
    close.textContent  = "x";
    close.style.cursor = "pointer";
    
    // layout
    const SIPcontent = document.createElement("div");
    SIPcontent.style.display = "none";

    // SIP_raw
    const rawBtn = document.createElement("button");
    rawBtn.textContent = "SIP_raw <";
    rawBtn.style.cursor = "pointer";
    rawBtn.style.textAlign = "left";
    const SIPraw = document.createElement("pre");
    SIPraw.style.display = "none";

    // SIP_plaintext
    const ptBtn = document.createElement("button");
    ptBtn.textContent = "SIP_plaintext <";
    ptBtn.style.cursor = "pointer";
    ptBtn.style.textAlign = "left";
    const SIPplaintext = document.createElement("pre");
    SIPplaintext.style.display = "none";

    // SIP_fields (scrollable)
    const flBtn = document.createElement("button");
    flBtn.textContent = "SIP_fields <";
    flBtn.style.cursor = "pointer";
    flBtn.style.textAlign = "left";
    const SIPfields = document.createElement("div");
    SIPfields.style.display = "none";
    SIPfields.style.maxHeight = "200px";
    SIPfields.style.overflowY = "auto";
    
    
    // wire up toggles
    more.onclick = () => {
      const show = SIPcontent.style.display === "none";
      SIPcontent.style.display = show ? "" : "none";
      more.textContent = show ? ">" : "<";
    };
    rawBtn.onclick = () => {
      const show = SIPraw.style.display === "none";
      SIPraw.style.display = show ? "" : "none";
      rawBtn.textContent = "SIP_raw " + (show ? ">" : "<");
    };
    ptBtn.onclick = () => {
      const show = SIPplaintext.style.display === "none";
      SIPplaintext.style.display = show ? "" : "none";
      ptBtn.textContent = "SIP_plaintext " + (show ? ">" : "<");
    };
    flBtn.onclick = () => {
      const show = SIPfields.style.display === "none";
      SIPfields.style.display = show ? "" : "none";
      flBtn.textContent = "SIP_fields " + (show ? ">" : "<");
    };
    close.onclick = () => {
      onClose();
      SIPdiv.remove();
    };
    
    // assemble
    SFdiv.appendChild(SIPid);
    SFdiv.appendChild(s1);
    SFdiv.appendChild(close);
    SFdiv.appendChild(s2);
    SFdiv.appendChild(more);
    SFdiv.appendChild(SIPcontent);
    SIPcontent.appendChild(rawBtn);
    SIPcontent.appendChild(SIPraw);
    SIPcontent.appendChild(ptBtn);
    SIPcontent.appendChild(SIPplaintext);
    SIPcontent.appendChild(flBtn);
    SIPcontent.appendChild(SIPfields);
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
    x.SIPfields.textContent = SIPdecode(SIP_plaintext);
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
      x.SFdiv._id = setInterval(async () => {
        const f = await handle.getFile();
        if (f.size === 0) return;
        if (!SIPsize.includes(f.size)) {
          clearInterval(x.SFdiv._id);
          if (x.chs) for (
            const ch of x.chs) ch.close();
          SIPye.delete(file.name);
          x.SFdiv.remove();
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
