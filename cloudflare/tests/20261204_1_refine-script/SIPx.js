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
export function SIPfeeds(getDc, createChannel) {
  const SIPopenBtn = document.getElementById("SIPopen");
  const SIPme = document.getElementById("SIPme");
  const SIPye = new Map();
  const SIPxxd = document.getElementById("SIPxxd");
  function makeFeed(label, parent, onClose) {
    const SIPdiv = document.createElement("div");
    const SIPid = document.createElement("span");
    const s1 = document.createElement("span");
    const min = document.createElement("button");
    const s2 = document.createElement("span");
    const close = document.createElement("button");
    const SIPpre = document.createElement("pre");
    SIPid.textContent = label;
    s1.textContent = "\u0020";
    min.textContent = "-";
    min.style.cursor = "pointer";
    min.onclick = () => {
      SIPpre.style.display = SIPpre.style.display === "none" ? "" : "none";
      min.textContent = SIPpre.style.display === "none" ? "+" : "-";
    };
    s2.textContent = "\u0020";
    close.textContent = "x";
    close.style.cursor = "pointer";
    close.onclick = () => {
      onClose();
      SIPdiv.remove();
    };
    SIPdiv.appendChild(SIPid);
    SIPdiv.appendChild(s1);
    SIPdiv.appendChild(min);
    SIPdiv.appendChild(s2);
    SIPdiv.appendChild(close);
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
    const buf = new Uint8Array(e.data);
    let x = SIPye.get(label);
    if (!x) {
      x = makeFeed(label, SIPxxd, () => SIPye.delete(label));
      SIPye.set(label, x);
    }
    x.SIPpre.textContent = xxd(buf);
  }
  SIPopenBtn.onclick = async () => {
    const handles = await showOpenFilePicker({ multiple: true });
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
        let buf;
        try { buf = new Uint8Array(await f.arrayBuffer()); }
        catch { return; }
        SIPpre.textContent = xxd(buf);
        if (chs) for (const ch of chs) {
          if (ch.readyState === "open") ch.send(buf.buffer);
        }
      }, 17);
    }
    SIPsort();
  };
  return data_in;
}
