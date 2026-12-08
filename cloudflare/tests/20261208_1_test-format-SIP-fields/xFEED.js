import { SIPdecrypt, SIPdecode } from './SIPx.js';
export function SIPfeeds(getDc, createChannel) {
  const SIPopenBt = document.getElementById("SIPopen");
  const SIPme     = document.getElementById("SIPme");
  const world     = document.getElementById("world");
  const SIPye     = new Map();
  function makeSIPfeed(label, parent, onClose) {
    const SFdiv = document.createElement("div");
    const SIPid = document.createElement("button");
    const close = document.createElement("button");
    SIPid.textContent = label + " " + "<";
    SIPid.style.textAlign = "left";
    close.textContent     = "x";
    // layout
    const SIPcontent = document.createElement("div");
    SIPcontent.style.display    = "none";
    SIPcontent.style.flexBasis  = "100%";
    SIPcontent.style.flexWrap   = "wrap";
    SIPcontent.style.alignItems = "baseline";
    SIPcontent.style.gap        = "0 1ch";
    // SIP_raw
    const rawBtn = document.createElement("button");
    rawBtn.textContent     = "raw <";
    rawBtn.style.textAlign = "left";
    const SIPraw = document.createElement("pre");
    SIPraw.style.display = "none";
    // SIP_plaintext
    const ptBtn = document.createElement("button");
    ptBtn.textContent     = "plaintext <";
    ptBtn.style.textAlign = "left";
    const SIPplaintext = document.createElement("pre");
    SIPplaintext.style.display = "none";
    // SIP_fields (scrollable)
    const flBtn = document.createElement("button");
    flBtn.textContent     = "fields <";
    flBtn.style.textAlign = "left";
    const SIPfields = document.createElement("pre");
    SIPfields.style.display   = "none";
    SIPfields.style.overflowY = "auto";
    // wire up toggles
    function toggleBtn(label, show) {
      return label + " " + (show ? ">" : "<");
    }
    rawBtn.onclick = () => {
      const show = SIPraw.style.display === "none";
      SIPraw.style.display = show ? "" : "none";
      rawBtn.textContent = toggleBtn("raw", show);
    };
    ptBtn.onclick = () => {
      const show = SIPplaintext.style.display === "none";
      SIPplaintext.style.display = show ? "" : "none";
      ptBtn.textContent = toggleBtn("plaintext", show);
    };
    flBtn.onclick = () => {
      const show = SIPfields.style.display === "none";
      SIPfields.style.display = show ? "" : "none";
      flBtn.textContent = toggleBtn("fields", show);
    };
    SIPid.onclick = () => {
      const show = SIPcontent.style.display === "none";
      SIPcontent.style.display = show ? "flex" : "none";
      SIPid.textContent = toggleBtn(label, show);
    };
    close.onclick = () => {
      onClose();
      SFdiv.remove();
    };
    // assemble
    SFdiv.appendChild(close);
    SFdiv.appendChild(SIPid);
    SFdiv.appendChild(SIPcontent);
    /* old
    SIPcontent.appendChild(rawBtn);
    SIPcontent.appendChild(SIPraw);
    SIPcontent.appendChild(ptBtn);
    SIPcontent.appendChild(SIPplaintext);
    SIPcontent.appendChild(flBtn);
    SIPcontent.appendChild(SIPfields);
    */
    // new
    const topRow = document.createElement("div");
    topRow.style.display = "flex";
    topRow.style.gap = "0 1ch";
    topRow.appendChild(rawBtn);
    topRow.appendChild(ptBtn);
    topRow.appendChild(flBtn);
    SIPcontent.appendChild(topRow);
    SIPcontent.appendChild(SIPraw);
    SIPcontent.appendChild(SIPplaintext);
    SIPcontent.appendChild(SIPfields);   
    // new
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
