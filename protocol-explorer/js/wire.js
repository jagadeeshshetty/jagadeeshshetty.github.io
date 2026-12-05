// Byte-level builders (R writes fields and bytes) and the RTMP lesson, whose packets are built from real bytes; the toolbar icons.
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

class R {
  constructor(t, s) {
    ((this.id = t), (this.name = s), (this.bytes = []), (this.fields = []));
  }
  get length() {
    return this.bytes.length;
  }
  u8(t) {
    return (this.bytes.push(t & 255), this);
  }
  u16(t) {
    return (this.bytes.push((t >>> 8) & 255, t & 255), this);
  }
  u24(t) {
    return (this.bytes.push((t >>> 16) & 255, (t >>> 8) & 255, t & 255), this);
  }
  u32(t) {
    return (this.bytes.push((t >>> 24) & 255, (t >>> 16) & 255, (t >>> 8) & 255, t & 255), this);
  }
  u16le(t) {
    return (this.bytes.push(t & 255, (t >>> 8) & 255), this);
  }
  u32le(t) {
    return (this.bytes.push(t & 255, (t >>> 8) & 255, (t >>> 16) & 255, (t >>> 24) & 255), this);
  }
  u64le(t) {
    return this.u32le(t % 2 ** 32).u32le(Math.floor(t / 2 ** 32));
  }
  u64(t) {
    return this.u32(Math.floor(t / 2 ** 32)).u32(t % 2 ** 32);
  }
  append(t) {
    const s = this.length;
    for (const n of t.bytes) this.bytes.push(n);
    for (const n of t.fields) this.fields.push({ ...n, from: n.from + s, to: n.to + s });
    return this;
  }
  raw(t) {
    for (const s of t) this.bytes.push(s);
    return this;
  }
  ascii(t) {
    for (const s of new TextEncoder().encode(t)) this.bytes.push(s);
    return this;
  }
  unknown(t) {
    for (let s = 0; s < t; s++) this.bytes.push(null);
    return this;
  }
  field(t, s, n = () => {}, o = {}) {
    const a = this.length;
    return (n(), this.fields.push({ name: t, value: String(s), from: a, to: this.length, ...o }), this);
  }
}

const xe = (e) => e.split(".").map(Number),
  ts = (e) => e.split(":").map((t) => parseInt(t, 16));

function es(e) {
  const [t, s] = e.split("::"),
    n = t ? t.split(":") : [],
    o = s !== void 0 && s ? s.split(":") : [];
  return [...n, ...Array(8 - n.length - o.length).fill("0"), ...o].flatMap((r) => [
    parseInt(r, 16) >> 8,
    parseInt(r, 16) & 255,
  ]);
}

const _ = (e, t = 4) => `0x${e.toString(16).padStart(t, "0")}`;

function un(e) {
  let t = 0;
  for (let s = 0; s < e.length; s += 2) {
    const n = e[s],
      o = s + 1 < e.length ? e[s + 1] : 0;
    if (n === null || o === null) return null;
    t += (n << 8) | o;
  }
  for (; t > 65535;) t = (t & 65535) + (t >>> 16);
  return ~t & 65535;
}

function Dr(e) {
  const t = [],
    s = [],
    n = [];
  for (const o of e) {
    const a = t.length;
    n.push({ id: o.id, name: o.name, from: a, to: a + o.length, summary: o.summary });
    for (const r of o.fields) s.push({ ...r, layer: o.id, from: r.from + a, to: r.to + a });
    t.push(...o.bytes);
  }
  return { bytes: t, fields: s, layers: n };
}

const ih = {
  1: "Set Chunk Size",
  3: "Acknowledgement",
  5: "Window Acknowledgement Size",
  6: "Set Peer Bandwidth",
  8: "Audio Data",
  9: "Video Data",
  18: "AMF0 Data",
  20: "AMF0 Command",
};

function na(e, t, s, n, o) {
  if (s === null) return e.field(t, "null", () => e.u8(5), { depth: n, note: o });
  if (typeof s == "boolean")
    return e.field(t, s ? "true" : "false", () => e.u8(1).u8(s ? 1 : 0), { depth: n, note: o });
  if (typeof s == "number") {
    const i = new DataView(new ArrayBuffer(8));
    return (
      i.setFloat64(0, s),
      e.field(t, s.toLocaleString("en-US"), () => e.u8(0).raw(Array.from({ length: 8 }, (c, d) => i.getUint8(d))), {
        depth: n,
        note: o,
      })
    );
  }
  if (typeof s == "string") return e.field(t, `"${s}"`, () => e.u8(2).u16(s.length).ascii(s), { depth: n, note: o });
  const a = !!s.ecma,
    r = Object.entries(a ? s.ecma : s);
  e.field(
    t,
    a ? `array of ${r.length}` : `object, ${r.length} properties`,
    () => (a ? e.u8(8).u32(r.length) : e.u8(3)),
    { depth: n, note: o },
  );
  for (const [i, c] of r) {
    const d = e.length;
    e.u16(i.length).ascii(i);
    const p = e.fields.length;
    (na(e, i, c, n + 1), (e.fields[p].from = d));
  }
  return e.field("End of object", "00 00 09", () => e.u16(0).u8(9), { depth: n + 1 });
}

function Um(e) {
  const t = new R("body", ""),
    s = e.type;
  if (
    (s === 1 &&
      t.field("Chunk size", `${e.size.toLocaleString("en-US")} bytes`, () => t.u32(e.size), {
        depth: 1,
        note: "From now on this side cuts messages into chunks of up to this size (128 until it says otherwise).",
      }),
    s === 3 &&
      t.field("Received", `${e.size.toLocaleString("en-US")} bytes`, () => t.u32(e.size), {
        depth: 1,
        note: "How much has arrived so far: sent each time another window’s worth comes in.",
      }),
    s === 5 &&
      t.field("Window", `${e.size.toLocaleString("en-US")} bytes`, () => t.u32(e.size), {
        depth: 1,
        note: "The other side should hear back after every this many bytes it sends.",
      }),
    s === 6 &&
      t.field("Bandwidth, limit", `${e.size.toLocaleString("en-US")} bytes, dynamic`, () => t.u32(e.size).u8(2), {
        depth: 1,
        note: "How much the sender may have unacknowledged at once.",
      }),
    s === 20)
  ) {
    (na(t, "Command", e.name, 1), na(t, "Transaction ID", e.tx, 1, "Matches a reply to its request."));
    for (const [n, o, a] of e.args) na(t, n, o, 1, a);
  }
  if (s === 18) for (const [n, o, a] of e.args) na(t, n, o, 1, a);
  return (
    s === 9 &&
      (t.field(
        "Frame, codec",
        e.key ? "0x17 (key frame, H.264)" : "0x27 (inter frame, H.264)",
        () => t.u8(e.key ? 23 : 39),
        { depth: 1 },
      ),
      t.field("AVC packet type", e.config ? "0 (decoder settings)" : "1 (video)", () => t.u8(e.config ? 0 : 1), {
        depth: 1,
        note: e.config
          ? "The sequence header: the settings a decoder needs before the first frame."
          : "Compressed picture data.",
      }),
      t.field("Composition time", "0", () => t.u24(0), { depth: 1 }),
      t.field("Video", `${e.video.toLocaleString("en-US")} bytes`, () => t.unknown(e.video), {
        depth: 1,
        hidden: !0,
        note: e.config
          ? "The H.264 profile, level and parameter sets."
          : "The key frame: a whole picture. Every 4,096 bytes a 1-byte chunk header continues it.",
      })),
    s === 8 &&
      (t.field("Format", "0xaf (AAC)", () => t.u8(175), { depth: 1, note: "AAC; the other bits are fixed for AAC." }),
      t.field("AAC packet type", e.config ? "0 (decoder settings)" : "1 (audio)", () => t.u8(e.config ? 0 : 1), {
        depth: 1,
        note: e.config ? "Sample rate and channels, for the decoder." : void 0,
      }),
      t.field("Audio", `${e.audio.toLocaleString("en-US")} bytes`, () => t.unknown(e.audio), { depth: 1, hidden: !0 })),
    t
  );
}

const Km = ["", "First", "Second", "Third", "Fourth", "Fifth"];

function Bm(e) {
  const t = new R("rtmp", `RTMP handshake · ${e}`),
    s = (o, a, r, i) => {
      (t.field(o, a),
        t.field("Time", "0", () => t.u32(0), {
          depth: 1,
          note: r === "random" ? "A timestamp; zero is allowed." : "The timestamp from the block it echoes.",
        }),
        t.field(r === "random" ? "Zero" : "Time read", "0", () => t.u32(0), { depth: 1, example: r !== "random" }),
        t.field(r === "random" ? "Random data" : "Echo", "1,528 bytes", () => t.unknown(1528), {
          depth: 1,
          hidden: !0,
          note: i,
        }));
    },
    n = (o) => t.field(o, "3", () => t.u8(3), { note: "RTMP version 3, the only one in use." });
  return (
    e === "C0+C1" && (n("C0: version"), s("C1", "1,536 bytes", "random", "Random bytes the server must send back.")),
    e === "S0+S1+S2" &&
      (n("S0: version"),
      s("S1", "1,536 bytes", "random", "Random bytes the client must send back."),
      s("S2", "1,536 bytes: C1 back", "echo", "C1’s random bytes, sent back unchanged.")),
    e === "C2" && s("C2", "1,536 bytes: S1 back", "echo", "S1’s random bytes, sent back unchanged."),
    t
  );
}

function wu(e) {
  if (e.handshake) return Bm(e.handshake);
  const t = new R("rtmp", e.messages.length > 1 ? `RTMP · ${e.messages.length} messages` : "RTMP");
  let s = e.chunk;
  return (
    e.messages.forEach((n, o) => {
      const a = Um(n),
        r = n.type === 20 ? `${n.name}()` : n.type === 18 ? `${n.args[0][1]}()` : ih[n.type];
      (t.field(e.messages.length > 1 ? `${Km[o + 1]} message` : "Message", r),
        t.field("Chunk header", `type 0, chunk stream ${n.csid}`, () => t.u8(n.csid), {
          depth: 1,
          note: "A full header follows: this chunk starts a message.",
          example: !0,
        }),
        t.field("Timestamp", `${n.ts ?? 0} ms`, () => t.u24(n.ts ?? 0), { depth: 1 }),
        t.field("Message length", `${a.length.toLocaleString("en-US")} bytes`, () => t.u24(a.length), { depth: 1 }),
        t.field("Message type", `${n.type} (${ih[n.type]})`, () => t.u8(n.type), { depth: 1 }),
        t.field("Message stream", n.stream ?? 0, () => t.u32le(n.stream ?? 0), {
          depth: 1,
          note: n.stream
            ? "Stream 1, the one createStream made."
            : "Stream 0: the connection itself. (This number alone is little-endian.)",
        }));
      const i = t.length,
        c = (d, p) => d + Math.floor((p ? d - 1 : d) / s);
      for (let d = 0; d < a.length; d++) {
        if (d > 0 && d % s === 0) {
          if (n.type !== 8 && n.type !== 9) throw new Error(`RTMP: ${r} crosses a chunk boundary`);
          t.u8(192 | n.csid);
        }
        t.bytes.push(a.bytes[d]);
      }
      for (const d of a.fields)
        t.fields.push({ ...d, from: i + c(d.from), to: d.to > d.from ? i + c(d.to, !0) : i + c(d.from) });
      n.type === 1 && (s = n.size);
    }),
    t
  );
}

const _m = (e) => wu(e).length,
  Sa = "203.0.113.10",
  lh = "rtmp://live.example.com/live",
  gu = "live_29481_xk3Qe7",
  Gm = q(h, 52630, Sa, 1935),
  Wm = ae + re + ie,
  Su = (e, t, s, n) => {
    const o = _m(n),
      a = rt(o);
    return {
      time: x(e),
      src: t,
      dst: t === h ? Sa : h,
      proto: "RTMP",
      info: a > 1 ? `${s}, ${a} segments` : s,
      len: a > 1 ? it(o + a * Wm, a) : `${j(o)} B`,
      wire: P(Gm, t, "PA", { rtmp: n }),
    };
  },
  qs = (e, t, s) => Su(e, h, t, s),
  Uo = (e, t, s) => Su(e, Sa, t, s),
  hs = ["Command object", null, "Nothing: AMF0 null."],
  dr = ["Stream key", gu, "Which channel this is. It works like a password, and here it travels unencrypted."],
  ch = (e, t) => ["Information", { level: "status", code: e, description: t }],
  Vm = {
    id: "rtmp",
    name: "RTMP",
    title: "Live Streaming Upload",
    layer: 7,
    nodes: ["client", "router", "internet", "web"],
    latency: { "client-web": 0.017 },
    labels: { web: ["Ingest Server", Sa] },
    legend: [
      ["green", "TCP"],
      ["slate", "RTMP handshake"],
      ["amber", "Commands"],
      ["violet", "Replies"],
      ["blue", "Video and audio"],
    ],
    overview: {
      full: "Real-Time Messaging Protocol",
      description:
        "RTMP is how most streamers send live video to a platform: OBS and other apps push it to an ingest server, which turns it into streams for viewers. Made for Flash, it outlived Flash as the way to upload. Everything shares one TCP connection: commands, audio and video, cut into chunks.",
      facts: [
        ["Layer", "Application (Layer 7)"],
        ["Port", "TCP 1935"],
        ["Carries", "H.264 video, AAC audio"],
        ["Commands", "Encoded in AMF0"],
        ["Secure version", "RTMPS, over TLS"],
        ["Defined In", "Adobe specification (2012)"],
      ],
    },
    outro: {
      title: "Live",
      desc: "Connected, published, streamed",
      text: "OBS shook hands with the ingest server, connected to its live app, got stream 1 and published to it with the stream key. The video and audio then flowed in chunks over the same TCP connection until the streamer stopped. Press REPLAY to watch it again.",
      facts: [
        ["Connection", "One TCP, port 1935"],
        ["Stream", "ID 1"],
        ["Chunks", "Up to 4,096 bytes"],
        ["Encryption", "None: RTMPS adds TLS"],
      ],
    },
    start: { nodes: ["client"], frame: "client" },
    steps: [
      {
        title: "Handshake",
        desc: "TCP, then RTMP’s own",
        detail:
          "The streamer clicks Start Streaming. OBS connects to the ingest server on TCP port 1935, then RTMP has its own handshake: version 3 and 1,536 random bytes each way, which each side sends back. It shows both ends speak RTMP; it encrypts nothing.",
        facts: [
          ["Port", "TCP 1935"],
          ["Version", "3"],
          ["Each side", "Sends 3,073 bytes"],
        ],
        events: [
          { type: "show", nodes: ["router", "internet", "web"], frame: "path" },
          ...he({ to: "web", dst: Sa, sport: 52630, dport: 1935, t: [0, 0.017, 0.034] }),
          l(
            "client",
            "web",
            "slate",
            "C0+C1",
            ["version 3", "1,536 random bytes"],
            qs(0.034, "Handshake C0+C1", { handshake: "C0+C1" }),
          ),
          l(
            "web",
            "client",
            "slate",
            "S0+S1+S2",
            ["version 3, its own bytes", "and C1 sent back"],
            Uo(0.052, "Handshake S0+S1+S2", { handshake: "S0+S1+S2" }),
          ),
          l("client", "web", "slate", "C2", ["S1 sent back"], qs(0.07, "Handshake C2", { handshake: "C2" })),
        ],
      },
      {
        title: "Connect",
        desc: "To the server’s live app",
        detail:
          "OBS raises its chunk size to 4,096 bytes and sends connect for the app called live, in AMF0, a compact binary format from Flash. The server sets its own window, bandwidth and chunk size, and answers _result: NetConnection.Connect.Success.",
        facts: [
          ["App", "live"],
          ["Encoding", "AMF0"],
          ["Chunks", "Up to 4,096 bytes"],
        ],
        events: [
          l(
            "client",
            "web",
            "amber",
            "CONNECT",
            ["app: live", "chunk size 4,096"],
            qs(0.071, "Set Chunk Size 4096|connect('live')", {
              chunk: 128,
              messages: [
                { type: 1, csid: 2, size: 4096 },
                {
                  type: 20,
                  csid: 3,
                  name: "connect",
                  tx: 1,
                  args: [
                    [
                      "Command object",
                      {
                        app: "live",
                        type: "nonprivate",
                        flashVer: "FMLE/3.0 (compatible; FMSc/1.0)",
                        swfUrl: lh,
                        tcUrl: lh,
                      },
                      "Which app on the server, and the address OBS was given.",
                    ],
                  ],
                },
              ],
            }),
          ),
          l(
            "web",
            "client",
            "violet",
            "_RESULT",
            ["Connect.Success", "window, bandwidth, chunks"],
            Uo(0.089, "Window Ack Size|Set Peer Bandwidth|Set Chunk Size|_result()", {
              chunk: 128,
              messages: [
                { type: 5, csid: 2, size: 5e6 },
                { type: 6, csid: 2, size: 5e6 },
                { type: 1, csid: 2, size: 4096 },
                {
                  type: 20,
                  csid: 3,
                  name: "_result",
                  tx: 1,
                  args: [
                    ["Properties", { fmsVer: "FMS/3,0,1,123", capabilities: 31 }],
                    [
                      "Information",
                      {
                        level: "status",
                        code: "NetConnection.Connect.Success",
                        description: "Connection succeeded.",
                        objectEncoding: 0,
                      },
                    ],
                  ],
                },
              ],
            }),
          ),
        ],
      },
      {
        title: "Make a Stream",
        desc: "createStream returns stream 1",
        detail:
          "Every message names a message stream; 0 is the connection itself. OBS releases and announces its stream key, then asks createStream for a stream to send on, all three commands in one packet. The server answers with stream ID 1.",
        facts: [
          ["Commands", "3 in one packet"],
          ["Asks", "createStream"],
          ["Gets", "Stream ID 1"],
        ],
        events: [
          l(
            "client",
            "web",
            "amber",
            "CREATESTREAM",
            ["releaseStream, FCPublish", "createStream"],
            qs(0.107, "releaseStream()|FCPublish()|createStream()", {
              chunk: 4096,
              messages: [
                { type: 20, csid: 3, name: "releaseStream", tx: 2, args: [hs, dr] },
                { type: 20, csid: 3, name: "FCPublish", tx: 3, args: [hs, dr] },
                { type: 20, csid: 3, name: "createStream", tx: 4, args: [hs] },
              ],
            }),
          ),
          l(
            "web",
            "client",
            "violet",
            "_RESULT",
            ["stream ID 1"],
            Uo(0.125, "_result()", {
              chunk: 4096,
              messages: [
                {
                  type: 20,
                  csid: 3,
                  name: "_result",
                  tx: 4,
                  args: [hs, ["Stream ID", 1, "The new stream: video and audio will go on it."]],
                },
              ],
            }),
          ),
        ],
      },
      {
        title: "Publish",
        desc: "The stream key goes live",
        detail:
          "publish names the stream key, the secret that says whose channel this is. RTMP has no encryption, so the key crosses in plain text; platforms prefer RTMPS, the same over TLS. The server checks the key and answers NetStream.Publish.Start.",
        facts: [
          ["Sends", "The stream key"],
          ["Encryption", "None (RTMPS adds TLS)"],
          ["Answer", "Publish.Start"],
        ],
        events: [
          l(
            "client",
            "web",
            "amber",
            "PUBLISH",
            ["on stream 1", "stream key, live"],
            qs(0.143, `publish('${gu}')`, {
              chunk: 4096,
              messages: [
                {
                  type: 20,
                  csid: 4,
                  stream: 1,
                  name: "publish",
                  tx: 5,
                  args: [hs, dr, ["Publishing type", "live", "Live: not recorded by this request."]],
                },
              ],
            }),
          ),
          l(
            "web",
            "client",
            "violet",
            "ONSTATUS",
            ["Publish.Start"],
            Uo(0.161, "onStatus('NetStream.Publish.Start')", {
              chunk: 4096,
              messages: [
                {
                  type: 20,
                  csid: 5,
                  stream: 1,
                  name: "onStatus",
                  tx: 0,
                  args: [hs, ch("NetStream.Publish.Start", "Start publishing")],
                },
              ],
            }),
          ),
        ],
      },
      {
        title: "Video and Sound",
        desc: "Metadata, settings, then frames",
        detail:
          "OBS describes the stream: 1920×1080 at 30 frames a second, H.264 video, AAC audio. It sends the decoders’ settings, then a key frame, about 30 KB cut into 4,096-byte chunks. Frames follow non-stop, on the same TCP connection.",
        facts: [
          ["Video", "H.264, 1920×1080, 30 fps"],
          ["Audio", "AAC, 48 kHz stereo"],
          ["Key frame", "30 KB in 8 chunks"],
        ],
        events: [
          l(
            "client",
            "web",
            "blue",
            "METADATA",
            ["1920×1080, 30 fps", "H.264 + AAC settings"],
            qs(0.179, "@setDataFrame()|Video Data|Audio Data", {
              chunk: 4096,
              messages: [
                {
                  type: 18,
                  csid: 4,
                  stream: 1,
                  args: [
                    ["Handler", "@setDataFrame"],
                    ["Event", "onMetaData"],
                    [
                      "Metadata",
                      {
                        ecma: {
                          duration: 0,
                          fileSize: 0,
                          width: 1920,
                          height: 1080,
                          videocodecid: 7,
                          videodatarate: 6e3,
                          framerate: 30,
                          audiocodecid: 10,
                          audiodatarate: 160,
                          audiosamplerate: 48e3,
                          audiosamplesize: 16,
                          audiochannels: 2,
                          stereo: !0,
                          encoder: "obs-output module (libobs version 30.2.3)",
                        },
                      },
                      "Codec IDs as in Flash video files: 7 is H.264, 10 is AAC.",
                    ],
                  ],
                },
                { type: 9, csid: 6, stream: 1, key: !0, config: !0, video: 40 },
                { type: 8, csid: 4, stream: 1, config: !0, audio: 2 },
              ],
            }),
          ),
          l(
            "client",
            "web",
            "blue",
            "KEY FRAME",
            ["30 KB of H.264", "8 chunks"],
            qs(0.18, "Video Data", { chunk: 4096, messages: [{ type: 9, csid: 6, stream: 1, key: !0, video: 3e4 }] }),
          ),
        ],
      },
      {
        title: "Stop Streaming",
        desc: "FCUnpublish and deleteStream",
        detail:
          "When the streamer clicks Stop Streaming, OBS sends FCUnpublish and deleteStream for stream 1. The server answers NetStream.Unpublish.Success and ends the broadcast for viewers. Then OBS closes the TCP connection.",
        facts: [
          ["Commands", "FCUnpublish, deleteStream"],
          ["Answer", "Unpublish.Success"],
          ["Then", "TCP closes"],
        ],
        events: [
          l(
            "client",
            "web",
            "amber",
            "DELETESTREAM",
            ["FCUnpublish", "deleteStream 1"],
            qs(1834.62, "FCUnpublish()|deleteStream()", {
              chunk: 4096,
              messages: [
                { type: 20, csid: 3, name: "FCUnpublish", tx: 6, args: [hs, dr] },
                { type: 20, csid: 3, name: "deleteStream", tx: 7, args: [hs, ["Stream ID", 1]] },
              ],
            }),
          ),
          l(
            "web",
            "client",
            "violet",
            "ONSTATUS",
            ["Unpublish.Success"],
            Uo(1834.638, "onStatus('NetStream.Unpublish.Success')", {
              chunk: 4096,
              messages: [
                {
                  type: 20,
                  csid: 5,
                  stream: 1,
                  name: "onStatus",
                  tx: 0,
                  args: [hs, ch("NetStream.Unpublish.Success", "Stop publishing")],
                },
              ],
            }),
          ),
        ],
      },
    ],
  },
  Gs = {
    http: q0,
    https: H0,
    tcp: F0,
    udp: U0,
    ip: K0,
    dns: G0,
    dhcp: W0,
    icmp: j0,
    smtp: pf,
    pop3: ff,
    imap: vf,
    ftp: Af,
    ssh: Uf,
    tls: Wf,
    websocket: Yf,
    wifi: e1,
    wpa3: o1,
    portal: r1,
    proxy: c1,
    socks: d1,
    reverse: h1,
    wireguard: p1,
    ipsec: u1,
    quic: E1,
    ipv6: x1,
    ntp: $1,
    doh: O1,
    dnssec: G1,
    radius: z1,
    smb: Z1,
    modbus: tm,
    bgp: nm,
    webrtc: lm,
    ethernet: um,
    pppoe: wm,
    sip: xm,
    rtsp: Rm,
    igmp: Fm,
    rtmp: Vm,
  },
  Ts = [
    { id: "http", name: "HTTP", full: "Hypertext Transfer Protocol", group: "application" },
    { id: "https", name: "HTTPS", full: "HTTP Secure", group: "security" },
    { id: "websocket", name: "WebSocket", full: "Two-way web messaging", group: "application" },
    { id: "webrtc", name: "WebRTC", full: "Browser video calls", group: "application" },
    { id: "sip", name: "SIP", full: "Internet phone calls", group: "application" },
    { id: "rtsp", name: "RTSP", full: "IP camera streams", group: "application" },
    { id: "rtmp", name: "RTMP", full: "Live streaming upload", group: "application" },
    { id: "quic", name: "QUIC", full: "HTTP/3 over UDP", group: "core" },
    { id: "tcp", name: "TCP", full: "Transmission Control Protocol", group: "core" },
    { id: "udp", name: "UDP", full: "User Datagram Protocol", group: "core" },
    { id: "ip", name: "IP", full: "Internet Protocol", group: "core" },
    { id: "bgp", name: "BGP", full: "Routing between networks", group: "core" },
    { id: "ipv6", name: "IPv6", full: "Address setup, neighbour discovery", group: "core" },
    { id: "dns", name: "DNS", full: "Domain Name System", group: "application" },
    { id: "doh", name: "DNS over HTTPS", full: "Private DNS lookups", group: "security" },
    { id: "dnssec", name: "DNSSEC", full: "Signed DNS answers", group: "security" },
    { id: "dhcp", name: "DHCP", full: "Dynamic Host Configuration", group: "application" },
    { id: "icmp", name: "ICMP", full: "Internet Control Message", group: "core" },
    { id: "igmp", name: "IGMP", full: "Multicast and TV channels", group: "core" },
    { id: "ntp", name: "NTP", full: "Network Time Protocol", group: "application" },
    { id: "ethernet", name: "Ethernet", full: "Frames and switches", group: "core" },
    { id: "pppoe", name: "PPPoE", full: "Broadband logins", group: "core" },
    { id: "wifi", name: "Wi-Fi", full: "Joining a network (WPA2)", group: "core" },
    { id: "wpa3", name: "WPA3", full: "Wi-Fi Protected Access 3", group: "security" },
    { id: "radius", name: "RADIUS", full: "802.1X Enterprise Wi-Fi", group: "security" },
    { id: "portal", name: "Captive Portal", full: "Hotel and café Wi-Fi logins", group: "application" },
    { id: "smtp", name: "SMTP", full: "Simple Mail Transfer Protocol", group: "application" },
    { id: "pop3", name: "POP3", full: "Post Office Protocol v3", group: "application" },
    { id: "imap", name: "IMAP", full: "Internet Message Access", group: "application" },
    { id: "ftp", name: "FTP", full: "File Transfer Protocol", group: "application" },
    { id: "smb", name: "SMB", full: "Windows file sharing", group: "application" },
    { id: "ssh", name: "SSH", full: "Secure Shell", group: "security" },
    { id: "tls", name: "TLS/SSL", full: "Transport Layer Security", group: "security" },
    { id: "proxy", name: "HTTP Proxy", full: "Forward proxy and CONNECT", group: "application" },
    { id: "socks", name: "SOCKS5", full: "Socket Secure proxy", group: "application" },
    { id: "reverse", name: "Reverse Proxy", full: "TLS offloading", group: "application" },
    { id: "wireguard", name: "WireGuard", full: "A modern VPN", group: "security" },
    { id: "ipsec", name: "IPsec", full: "IKEv2 and ESP", group: "security" },
    { id: "modbus", name: "Modbus", full: "Industrial control (OT)", group: "application" },
  ],
  we = {
    menu: '<svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true"><path d="M1.5 2h15M1.5 7h15M1.5 12h15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    close:
      '<svg viewBox="0 0 14 14" width="13" height="13" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    chevron:
      '<svg viewBox="0 0 10 16" width="9" height="14" aria-hidden="true"><path d="M2 2l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    check:
      '<svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path d="M2.2 6.4l2.4 2.4 5.2-5.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    reset:
      '<svg viewBox="0 0 18 18" width="16" height="16" aria-hidden="true"><path d="M15 9a6 6 0 1 1-1.9-4.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M14.6 1.6v4.2h-4.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    back: '<svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path d="M7.5 2L3.5 6l4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    search:
      '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M10.4 10.4 L14 14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    keyboard:
      '<svg viewBox="0 0 20 14" width="19" height="14" aria-hidden="true"><rect x="1" y="1" width="18" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4.5 4.6h1.2 M8 4.6h1.2 M11.5 4.6h1.2 M15 4.6h.5 M4.5 7.4h1.2 M8 7.4h1.2 M11.5 7.4h1.2 M15 7.4h.5 M6 10.2h8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    list: '<svg viewBox="0 0 18 16" width="17" height="15" aria-hidden="true"><rect x="1" y="1" width="16" height="14" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/><rect class="list-col" x="1.8" y="1.8" width="4.6" height="12.4" fill="currentColor"/><path d="M6.6 1.4 V14.6" stroke="currentColor" stroke-width="1.5"/></svg>',
    layout:
      '<svg viewBox="0 0 18 16" width="17" height="15" aria-hidden="true"><rect x="1" y="1" width="16" height="14" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path class="layout-split" d="M12 1.4 V10 M1.4 10 H16.6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
    expand:
      '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2 6 V2 H6 M10 2 H14 V6 M14 10 V14 H10 M6 14 H2 V10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    collapse:
      '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M6 2 V6 H2 M14 6 H10 V2 M10 14 V10 H14 M2 10 H6 V14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    caret:
      '<svg viewBox="0 0 10 6" width="10" height="6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    globe:
      '<svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10" cy="10" r="8"/><ellipse cx="10" cy="10" rx="3.6" ry="8"/><path d="M2.4 7.2h15.2M2.4 12.8h15.2"/></g></svg>',
    sun: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><circle cx="10" cy="10" r="3.6" fill="currentColor"/><path d="M10 1.6v2.2M10 16.2v2.2M1.6 10h2.2M16.2 10h2.2M4.1 4.1l1.5 1.5M14.4 14.4l1.5 1.5M4.1 15.9l1.5-1.5M14.4 5.6l1.5-1.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    moon: '<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path d="M16.5 12.6A7 7 0 0 1 7.4 3.5a7 7 0 1 0 9.1 9.1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  },
  M = (e) => String(e).replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]),
  Tu = "protocol-explorer:progress:v1";
