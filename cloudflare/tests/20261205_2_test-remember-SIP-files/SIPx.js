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
export function SIPfeeds(getDc, createChannel) {
  const SIPopenBtn = document.getElementById("SIPopen");
  const SIPme = document.getElementById("SIPme");
  const SIPye = new Map();
  const SIPxxd = document.getElementById("SIPxxd");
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
    close.textContent = "x";
    close.style.cursor = "pointer";
    close.onclick = () => {
      onClose();
      SIPdiv.remove();
    };
    s2.textContent = "\u0020";
    more.textContent = ">";
    more.style.cursor = "pointer";
    more.onclick = () => {
      SIPpre.style.display = SIPpre.style.display === "none" ? "" : "none";
      more.textContent = SIPpre.style.display === "none" ? ">" : "<";
    };
    SIPpre.style.display = "none";
    SIPdiv.appendChild(SIPid);
    SIPdiv.appendChild(s1);
    SIPdiv.appendChild(close);
    SIPdiv.appendChild(s2);
    SIPdiv.appendChild(more);
    SIPdiv.appendChild(SIPpre);
    parent.appendChild(SIPdiv);
    return { SIPdiv, SIPpre };
  }
  function SIPsort() {
    const divs = [...SIPme.children];
    divs.sort((a, b) => a.querySelector("span")
      .textContent
      .localeCompare(b.querySelector("span")
      .textContent));
    divs.forEach(el => SIPme.appendChild(el));
  }
  function data_in(e, label) {
    const SIP_raw = new Uint8Array(e.data);
    let x = SIPye.get(label);
    if (!x) { 
      x = makeFeed(
        label, SIPxxd, () => SIPye.delete(label));
      SIPye.set(label, x);
    }
    x.SIPpre.textContent = xxd(SIP_raw);
  }
  function SIPdb(handles) {
    return new Promise((res, rej) => {
      const req = indexedDB.open("SIPx", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("handles");
      req.onsuccess = () => {
        const tx = req.result.transaction("handles", "readwrite");
        for (const h of handles)
          tx.objectStore("handles").put(h, h.name);
        tx.oncomplete = res;
        tx.onerror = () => rej(tx.error);
      };
      req.onerror = () => rej(req.error);
    });
  function SIPload() {
  return new Promise((res, rej) => {
    const req = indexedDB.open("SIPx", 1);
    req.onsuccess = () => {
      const tx = req.result.transaction("handles").objectStore("handles").getAll();
      tx.onsuccess = () => res(tx.result);
      tx.onerror = () => rej(tx.error);
    };
    req.onerror = () => rej(req.error);
  });
}
}
  SIPopenBtn.onclick = async () => {
    const handles = await showOpenFilePicker({ multiple: true });
    await SIPdb(handles)
    for (const handle of handles) {
      const file = await handle.getFile();
      const SIPsize = [296, 316, 344, 368];
      if (!SIPsize.includes(file.size)) continue;
      if ([...SIPme.children].some(d => d.querySelector("span").textContent === file.name)) continue;

      const chs = createChannel(file.name);
      const { SIPdiv, SIPpre } = makeFeed(file.name, SIPme, () => {
        clearInterval(SIPdiv._id);
        if (chs) for (const ch of chs) ch.close();
      });
      SIPdiv._id = setInterval(async () => {
        const f = await handle.getFile();
        if (f.size === 0) return;
        if (!SIPsize.includes(f.size)) {
          clearInterval(SIPdiv._id);
          if (chs) for (const ch of chs) ch.close();
          SIPdiv.remove();
          return;
        }
        let SIP_raw;
        try { SIP_raw = new Uint8Array(await f.arrayBuffer()); }
        catch { return; }
        SIPpre.textContent = xxd(SIP_raw);
        if (chs) for (const ch of chs) {
          if (ch.readyState === "open")
            ch.send(SIP_raw.buffer);
        }
      }, 17);
    }
    SIPsort();
  };
  return { data_in, load: SIPload() };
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
