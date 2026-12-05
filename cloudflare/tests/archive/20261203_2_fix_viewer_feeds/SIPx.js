export function xxd(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 16) {
    const hex = Array.from(bytes.slice(i, i + 16))
      .map(b => b.toString(16).padStart(2, "0")).join(" ");
    const ascii = Array.from(bytes.slice(i, i + 16))
      .map(b => b >= 0x20 && b < 0x7f ? String.fromCharCode(b) : ".").join("");
    s += i.toString(16).padStart(3, "0") + "  " + hex.padEnd(48) + "  " + ascii + "\n";
  }
  return s;
}

export function openSIPraw(getDc, createChannel) {
  const openSIPbtn = document.getElementById("open-SIP-raw");
  const feeds = document.getElementById("feeds");
  const xxdOut = document.getElementById("xxd-out");
  const panels = new Map(); // label → { wrapper, pre }

  function sortFeeds() {
    const divs = [...feeds.children];
    divs.sort((a, b) => a.querySelector("span").textContent.localeCompare(b.querySelector("span").textContent));
    divs.forEach(el => feeds.appendChild(el));
  }

  function data_in(e, label) {
    console.log(label, performance.now());
    const buf = new Uint8Array(e.data);
    let panel = panels.get(label);
    if (!panel) {
      const wrapper = document.createElement("div");
      const span = document.createElement("span");
      const space = document.createElement("span");
      const close = document.createElement("button");
      const pre = document.createElement("pre");
      span.textContent = label;
      space.textContent = "\u0020";
      close.textContent = "x";
      close.style.cursor = "pointer";
      close.onclick = () => {
        wrapper.remove();
        panels.delete(label);
      };
      wrapper.appendChild(span);
      wrapper.appendChild(space);
      wrapper.appendChild(close);
      wrapper.appendChild(pre);
      xxdOut.appendChild(wrapper);
      panel = { wrapper, pre };
      panels.set(label, panel);
    }
    panel.pre.textContent = xxd(buf);
  }

  openSIPbtn.onclick = async () => {
    const handles = await showOpenFilePicker({ multiple: true });
    for (const handle of handles) {
      const file = await handle.getFile();
      const valid_SIP_size = [296, 316, 344, 368];
      if (!valid_SIP_size.includes(file.size)) continue;
      if ([...feeds.children].some(d => d.querySelector("span").textContent === file.name)) continue;

      const chs = createChannel(file.name);

      const wrapper = document.createElement("div");
      const label = document.createElement("span");
      const space = document.createElement("span");
      label.textContent = file.name;
      const pre = document.createElement("pre");
      const close = document.createElement("button");
      space.textContent = "\u0020";
      close.textContent = "x";
      close.style.cursor = "pointer";
      close.onclick = () => {
        clearInterval(wrapper._id);
        if (chs) for (const ch of chs) ch.close();
        wrapper.remove();
      };
      wrapper.appendChild(label);
      wrapper.appendChild(space);
      wrapper.appendChild(close);
      wrapper.appendChild(pre);
      feeds.appendChild(wrapper);

      wrapper._id = setInterval(async () => {
        const f = await handle.getFile();
        if (f.size === 0) return;
        if (!valid_SIP_size.includes(f.size)) {
          clearInterval(wrapper._id);
          if (chs) for (const ch of chs) ch.close();
          wrapper.remove();
          return;
        }
        let buf;
        try { buf = new Uint8Array(await f.arrayBuffer()); }
        catch { return; }
        pre.textContent = xxd(buf);
        if (chs) for (const ch of chs) {
          if (ch.readyState === "open") ch.send(buf.buffer);
        }
      }, 17);
    }
    sortFeeds();
  };

  return data_in;
}   
