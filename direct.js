// The direct way to the other device, with WebRTC. Its keys go through the encrypted
// way, so nobody in between can put in others. Each channel carries one request, like
// a connection does. The other side is in hop-core/src/direct.rs.

const STUN = [{ urls: ["stun:stun.cloudflare.com:3478", "stun:stun.l.google.com:19302"] }];
const MESSAGE = 64 * 1024;
/// Given to the browser, and on the way without an answer.
const MOST_BUFFERED = 1024 * 1024, MOST_SENT = 8 * 1024 * 1024;
/// Browsers cannot hold back what arrives, so files come in parts, a few at once.
const PART = 4 * 1024 * 1024, AT_ONCE = 4;
const FIND = 2500, MEET = 12e3, STALL = 25e3;

const late = ms => new Promise((_, no) => setTimeout(() => no(new Error("late")), ms));

class Line {
  constructor(pc) {
    this.pc = pc; this.pieces = []; this.sent = this.taken = 0; this.over = false; this.waiting = [];
    const it = this.channel = pc.createDataChannel("");
    it.binaryType = "arraybuffer";
    it.bufferedAmountLowThreshold = MOST_BUFFERED / 2;
    it.onmessage = ({ data }) => {
      if (typeof data !== "string") this.pieces.push(new Uint8Array(data));
      else if (data === "end") this.over = true;
      else this.taken = +data;
      this.wake();
    };
    it.onopen = it.onbufferedamountlow = () => this.wake();
    it.onclose = it.onerror = () => { this.over = true; this.wake(); };
  }
  wake() { for (const go of this.waiting.splice(0)) go(); }
  async until(ready) {
    const end = Date.now() + STALL;
    while (!ready()) {
      if (this.channel.readyState === "closed" || ["closed", "failed"].includes(this.pc.connectionState)) throw new Error("gone");
      if (Date.now() > end) throw new Error("late");
      await Promise.race([new Promise(go => this.waiting.push(go)), new Promise(go => setTimeout(go, 2000))]);
    }
  }
  /// False if the other side wants no more.
  async write(bytes) {
    for (let from = 0; from < bytes.length; from += MESSAGE) {
      const piece = bytes.subarray(from, from + MESSAGE);
      await this.until(() => this.over || this.pieces.length || this.channel.readyState === "open" && this.channel.bufferedAmount < MOST_BUFFERED && this.sent - this.taken < MOST_SENT);
      if (this.over || this.pieces.length) return false;
      this.channel.send(piece);
      this.sent += piece.length;
    }
    return true;
  }
  async read() {
    await this.until(() => this.pieces.length || this.over);
    const piece = this.pieces.shift();
    if (!piece) throw new Error("cut off");
    return piece;
  }
  async answer() {
    let head = new Uint8Array(), end;
    const text = new TextDecoder("latin1");
    do {
      const piece = await this.read(), all = new Uint8Array(head.length + piece.length);
      all.set(head); all.set(piece, head.length); head = all;
      end = text.decode(head.subarray(0, 16384)).indexOf("\r\n\r\n");
      if (end < 0 && head.length > 16384) throw new Error("too long");
    } while (end < 0);
    const lines = text.decode(head.subarray(0, end)).split("\r\n"), line = this;
    let early = head.subarray(end + 4);
    return {
      status: +lines[0].split(" ")[1],
      left: +lines.find(l => l.startsWith("Content-Length: ")).slice(16),
      async next() {
        if (!this.left) return;
        const piece = early.length ? early : await line.read();
        early = [];
        this.left -= piece.length;
        return piece;
      },
      free: () => line.channel.close(),
    };
  }
}

export class Direct {
  static async open(door) {
    const pc = new RTCPeerConnection({ iceServers: STUN });
    try {
      // The offer is only about channels if there is one.
      pc.createDataChannel("").onopen = e => e.target.close();
      const met = new Promise((yes, no) => {
        pc.onconnectionstatechange = () => { if (pc.connectionState === "connected") yes(); else if (["failed", "closed"].includes(pc.connectionState)) no(new Error("no way")); };
      });
      met.catch(() => {});
      const found = new Promise(done => { pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === "complete") done(); }; });
      await pc.setLocalDescription();
      await Promise.race([found, late(FIND).catch(() => {})]);
      const { type, sdp } = pc.localDescription;
      const answer = await Promise.race([door.post("direct", JSON.stringify({ type, sdp })), late(MEET)]);
      if (answer.status !== 200) throw new Error("no way");
      const parts = [];
      for (let piece; (piece = await answer.next());) parts.push(piece);
      await pc.setRemoteDescription(JSON.parse(await new Blob(parts).text()));
      await Promise.race([met, late(MEET)]);
      return Object.assign(new Direct(), { pc, secret: door.secret });
    } catch (error) { pc.close(); throw error; }
  }
  get works() { return this.pc.connectionState === "connected"; }
  close() { this.pc.close(); }

  async start(method, path, more = "") {
    const line = new Line(this.pc);
    await line.write(new TextEncoder().encode(`${method} /${this.secret}/${path} HTTP/1.1\r\n${more}\r\n`));
    return line;
  }
  async post(path, body) {
    const bytes = new TextEncoder().encode(body), line = await this.start("POST", path, `Content-Length: ${bytes.length}\r\n`);
    await line.write(bytes);
    // Someone has to answer first.
    for (const end = Date.now() + 130e3; Date.now() < end && !line.pieces.length && !line.over;) await line.until(() => line.pieces.length || line.over).catch(() => {});
    return line.answer();
  }
  async put(id, size) {
    const line = await this.start("PUT", "put/" + id, `Content-Length: ${size}\r\n`);
    return { write: piece => line.write(piece), end: async () => { const answer = await line.answer(); answer.free(); return answer.status; } };
  }
  /// One part of a file, whole.
  async part(path, from, to) {
    const line = await this.start("GET", path, `Range: bytes=${from}-${to - 1}\r\n`);
    try {
      const answer = await line.answer();
      if (answer.status !== 206 || answer.left !== to - from) return null;
      const all = new Uint8Array(to - from);
      let have = 0;
      for (let piece; (piece = await answer.next()); have += piece.length) all.set(piece, have);
      return all;
    } finally { line.channel.close(); }
  }
  /// The rest of a file. Gives null if it is not what it was.
  async *parts(path, from, whole) {
    const coming = [];
    try {
      while (from < whole || coming.length) {
        while (from < whole && coming.length < AT_ONCE) {
          const to = Math.min(from + PART, whole), part = this.part(path, from, to);
          part.catch(() => {});
          coming.push(part);
          from = to;
        }
        yield await coming.shift();
      }
    } finally { /* What still comes is not read. */ }
  }
}
