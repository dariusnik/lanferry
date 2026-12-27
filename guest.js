import init, { Door } from "./hop_guest.js?v=3141b11a7635";
import { Direct } from "./direct.js?v=3141b11a7635";

const at = id => document.getElementById(id);
const size = n => { let u = 0; while (n >= 1000 && u < 4) { n /= 1000; u++; } return (u ? n.toFixed(n < 10 ? 1 : 0) : n) + " " + ["bytes", "KB", "MB", "GB", "TB"][u]; };
const make = (tag, name, text) => { const e = document.createElement(tag); if (name) e.className = name; if (text) e.textContent = text; return e; };
const row = (parent, name, detail) => { const r = make("div", "row"), w = make("div", "what"), d = make("div", "size", detail); w.append(make("div", "name", name), d); r.append(w); parent.append(r); return { r, d, w }; };
const wait = ms => new Promise(done => setTimeout(done, ms));
const soon = (work, ms) => Promise.race([work, wait(ms).then(() => { throw new Error("late"); })]);

const CLOSED = "This page is closed, or the other device is offline. Ask for a new link.";
/// Bigger files go through the disk, as a phone has too little memory for them.
const BIG = 64e6;
const PIECE = 256 * 1024;
const DAY = 864e5;

const RETRY = 30e3;

let door, direct, trying, tried = 0, busy = 0;
class Refused extends Error {}

/// The direct way if there is one. The other way is encrypted too, but slow.
function way() {
  if (direct?.works) return direct;
  if (!trying && Date.now() - tried > RETRY) {
    direct?.close();
    direct = null;
    trying = Direct.open(door).then(it => { direct = it; }, () => { tried = Date.now(); }).then(() => {
      trying = null;
      at("slow").hidden = !!direct;
    });
  }
  return trying ? trying.then(() => direct ?? door) : door;
}

const say = text => { at("who").textContent = text; };
addEventListener("beforeunload", e => { if (busy) e.preventDefault(); });
addEventListener("hashchange", () => location.reload());

async function text(answer) {
  const parts = [];
  for (let piece; (piece = await answer.next());) parts.push(piece);
  return new Blob(parts).text();
}

/// The bytes of a file, going on where it stopped when the connection breaks.
async function* bytes(number, whole) {
  for (let have = 0, tries = 0; ;) {
    let answer;
    try {
      const by = await way();
      if (by !== door && whole) {
        for await (const part of by.parts("get/" + number, have, whole)) {
          if (!part) throw new Refused();
          have += part.length; tries = 0;
          yield part;
        }
        return;
      }
      answer = await door.get("get/" + number, have);
      if (answer.status !== 200 && answer.status !== 206) throw new Refused();
      if (answer.left + have !== whole) throw new Refused();
      for (let piece; (piece = await answer.next());) { have += piece.length; tries = 0; yield piece; }
      return;
    } catch (error) {
      if (error instanceof Refused || ++tries > 5) throw error;
      await wait(1000 * tries);
    } finally { answer?.free(); }
  }
}

/// Files of an earlier visit, which the browser has saved elsewhere by now.
async function tidy() {
  const store = await navigator.storage?.getDirectory?.();
  if (!store?.keys) return;
  for await (const name of store.keys()) if (Date.now() - parseInt(name) > DAY) await store.removeEntry(name).catch(() => {});
}

/// Somewhere to collect a file, which gives it back whole.
async function shelf(whole) {
  if (whole > BIG) try {
    const store = await navigator.storage.getDirectory();
    const file = await store.getFileHandle(Date.now() + "-" + crypto.randomUUID(), { create: true });
    const out = await file.createWritable();
    return { add: piece => out.write(piece), end: async () => { await out.close(); return file.getFile(); }, drop: () => store.removeEntry(file.name).catch(() => {}) };
  } catch { /* Not in this browser, or not in a private window. */ }
  let parts = [];
  return { add: piece => { parts.push(piece); }, end: async () => new Blob(parts), drop: () => { parts = []; } };
}

function save(blob, name) {
  // Not as what it says it is, or a browser may open it here.
  const link = make("a");
  link.href = URL.createObjectURL(new Blob([blob], { type: "application/octet-stream" }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60e3);
}

async function get(file, number, { d, w }, button) {
  button.disabled = true;
  busy++;
  const bar = make("progress"); bar.max = file.size || 1; bar.value = 0; w.append(bar);
  let place;
  try {
    place = await shelf(file.size);
    let have = 0, shown = 0;
    for await (const piece of bytes(number, file.size)) {
      await place.add(piece);
      have += piece.length;
      if (performance.now() - shown > 100) { shown = performance.now(); bar.value = have; d.textContent = size(have) + " of " + size(file.size); }
    }
    const blob = await place.end();
    save(blob, file.name);
    d.textContent = size(file.size) + ", in your downloads";
    button.textContent = "Save again";
    button.onclick = () => save(blob, file.name);
  } catch (error) {
    place?.drop();
    d.textContent = error?.name === "QuotaExceededError" ? "This browser has too little space for it" : error instanceof Refused ? "It is not there any more" : "The connection was lost. Try again.";
  }
  bar.remove();
  button.disabled = false;
  busy--;
}

async function put(file, id, { d, w }) {
  const bar = make("progress"); bar.max = file.size || 1; bar.value = 0; w.append(bar);
  try {
    const upload = await (await way()).put(id, file.size);
    for (let from = 0; from < file.size; from += PIECE) {
      const piece = new Uint8Array(await file.slice(from, from + PIECE).arrayBuffer());
      if (!await upload.write(piece)) break;
      bar.value = from + piece.length;
      d.textContent = size(from + piece.length) + " of " + size(file.size);
    }
    const status = await upload.end();
    d.textContent = status === 200 ? "Sent, " + size(file.size) : status === 507 ? "Not enough space on the other device" : "It did not arrive. Try again.";
  } catch { d.textContent = "The connection was lost. Try again."; }
  bar.remove();
}

async function send(files) {
  if (!files.length) return;
  at("pick").disabled = true;
  busy++;
  const rows = files.map(f => row(at("sent"), f.name, "Waiting for a yes on the other device"));
  const all = text => rows.forEach(r => { r.d.textContent = text; });
  try {
    const answer = await (await way()).post("ask", JSON.stringify(files.map(f => ({ name: f.name, size: f.size }))));
    if (answer.status === 403) all("The other device said no");
    else if (answer.status === 429) all("Someone else is asking right now. Try again in a moment.");
    else if (answer.status === 507) all("Not enough space on the other device");
    else if (answer.status !== 200) all(CLOSED);
    else {
      const ids = JSON.parse(await text(answer));
      for (let n = 0; n < files.length; n++) await put(files[n], ids[n], rows[n]);
    }
  } catch { all("The connection was lost. Try again."); }
  at("pick").disabled = false;
  busy--;
}

async function begin() {
  // Another page could lay itself over this one.
  if (window.top !== window) return say("Open this link on its own page.");
  const code = location.hash.slice(1);
  if (!code) return say("Lanferry sends files between your devices. This page opens with a link or a code that someone shows you.");
  if (typeof WebAssembly !== "object") return say("This browser is too old for this page. Try another one.");
  tidy().catch(() => {});
  let list;
  try {
    await init({ module_or_path: new URL("./hop_guest_bg.wasm?v=3141b11a7635", import.meta.url) });
  } catch { return say("This page could not load. Check your internet and try again."); }
  try { door = await Door.open(code); } catch { return say("This link is not complete. Scan the code again, or ask for a new link."); }
  try {
    const answer = await soon(door.get("list", 0), 30e3);
    if (answer.status !== 200) throw new Refused();
    list = JSON.parse(await text(answer));
  } catch { return say(CLOSED); }
  way();
  say("Shared by " + list.name);
  document.title = list.name + " - Lanferry";
  at("files").hidden = !list.files.length;
  list.files.forEach((file, n) => {
    const it = row(at("list"), file.name, size(file.size)), button = make("button", "small", "Get");
    button.setAttribute("aria-label", "Get " + file.name);
    button.onclick = () => get(file, n, it, button);
    it.r.append(button);
  });
  at("pick").onclick = () => at("input").click();
  at("input").onchange = () => { const files = [...at("input").files]; at("input").value = ""; send(files); };
  at("here").hidden = at("lock").hidden = false;
}

begin();
