// Packet decoders: one per protocol, turning a packet into named fields and bytes.
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

const jr = (e) =>
    e.steps.flatMap((t) => t.events).flatMap((t) => (t.type === "packet" ? [t] : t.type === "stream" ? t.packets : [])),
  Bu = "192.168.1.10",
  qr = "192.168.1.1",
  xh = "198.51.100.7",
  Jl = "198.51.100.1",
  ec = "8.8.8.8",
  pe = {
    laptop: "00:00:5e:00:53:10",
    lan: "00:00:5e:00:53:01",
    wan: "00:00:5e:00:53:02",
    server: "00:00:5e:00:53:20",
    isp: "00:00:5e:00:53:fe",
    all: "ff:ff:ff:ff:ff:ff",
  },
  Yw = "10.8.0.2",
  jw = "198.51.100.200",
  Di = {
    [Bu]: [pe.laptop, "The laptop’s network card.", "The laptop."],
    "0.0.0.0": [pe.laptop, "The laptop’s network card.", "The laptop."],
    [qr]: [pe.lan, "The router’s side facing the home network.", "The router itself."],
    "192.168.1.2": [pe.lan, "The access point’s wired port.", "The access point."],
    "192.168.1.20": [
      pe.server,
      "The server’s network card.",
      "The server. It is on the same network, so the frame goes straight to it, not through the router.",
    ],
    "192.168.1.30": ["00:00:5e:00:53:30", "The TV box’s network port.", "The TV box."],
    "192.168.1.64": [
      "00:00:5e:00:53:64",
      "The camera’s network port.",
      "The camera. It is on the same network, so the frame goes straight to it, not through the router.",
    ],
  },
  Ch = (e) => /^2(2[4-9]|3\d)\./.test(e),
  zw = (e) => {
    const [, t, s, n] = xe(e);
    return ["01", "00", "5e", t & 127, s, n]
      .map((o) => (typeof o == "number" ? o.toString(16).padStart(2, "0") : o))
      .join(":");
  },
  so = (e) => e.startsWith("192.168.1.") || e === "0.0.0.0" || e === "255.255.255.255",
  ra = (e) => e === Bu || e === "0.0.0.0" || e === Yw,
  fr = (e) => (ra(e) || e === ec ? 128 : e === Jl ? 255 : 64),
  Oi = (e) => (e === qr ? 0 : e === Jl ? 1 : e === ec ? 10 : 12),
  $h = 1460;

function Ar(e) {
  let t = 2166136261;
  for (const s of e) t = Math.imul(t ^ s.charCodeAt(0), 16777619);
  return t >>> 0;
}

const Qw = `\r
`,
  _u = (e) => JSON.stringify(e).slice(1, -1);

function Lh(e, t, s) {
  const n = new R(e, t);
  return (s.forEach((o, a) => n.field(a ? "" : "Text", `${_u(o)}␍␊`, () => n.ascii(o + Qw), { mono: !0 })), n);
}

function Ih(e, t) {
  const s = Xw(e, t);
  if (!t.take) return s;
  const [n, o] = t.take,
    a = new R(s.id, `${s.name} · bytes ${n + 1}–${o} of ${s.length.toLocaleString("en-US")}`);
  return (
    (a.bytes = s.bytes.slice(n, o)),
    (a.fields = s.fields
      .filter((r) => (r.from === r.to ? r.from >= n && r.from <= o : r.to > n && r.from < o))
      .map((r) => ({ ...r, from: Math.max(0, r.from - n), to: Math.min(o, r.to) - n }))),
    a
  );
}

function Xw(e, t) {
  if (t.ascii !== void 0) {
    const s = new R("app", t.name ?? Ki(e));
    return (
      s.field("Data", `"${t.ascii}" (${t.ascii.length} bytes)`, () => s.ascii(t.ascii), { mono: !0, note: t.note }),
      s
    );
  }
  if (t.text) {
    const s = Lh("app", t.name ?? Ki(e), t.text);
    return (t.body && s.field("Body", `"${t.body}" (${t.body.length} bytes)`, () => s.ascii(t.body), { mono: !0 }), s);
  }
  if (t.http) {
    const s = Lh("app", "HTTP", t.http.lines);
    return (
      t.http.body &&
        s.field("Body", `${t.http.body.toLocaleString("en-US")} bytes: ${t.http.what}`, () => s.unknown(t.http.body), {
          hidden: !0,
          note: "The page itself; its contents are not part of the lesson.",
        }),
      s
    );
  }
  if (t.opaque !== void 0) {
    const s = new R("app", t.name ?? Ki(e));
    return (
      s.field("Data", `${t.opaque.toLocaleString("en-US")} bytes: ${t.what}`, () => s.unknown(t.opaque), {
        hidden: !0,
        note: t.note,
      }),
      s
    );
  }
  if (t.tls) return Dg(t.tls);
  if (t.ssh) return Og(t.ssh);
  if (t.dns) return qg(t.dns);
  if (t.dhcp) return Fg(t.dhcp);
  if (t.rtp) return Ug(t.rtp);
  if (t.mpegts) return Kg(t.mpegts);
  if (t.rtmp) return wu(t.rtmp);
  if (t.ws) return bg(t.ws);
  if (t.socks) return vg(t.socks);
  if (t.wg) return kg(t.wg);
  if (t.ike) return Pg(t.ike);
  if (t.esp) return Ag(t.esp);
  if (t.quic) return Jw(t.quic);
  if (t.ntp) return sg(t.ntp);
  if (t.radius) return rg(t.radius);
  if (t.smb) return dg(t.smb);
  if (t.modbus) return ug(t.modbus);
  if (t.bgp) return mg(t.bgp);
  if (t.stun) return yg(t.stun);
  if (t.dtls) return wg(t.dtls);
  if (t.srtp) return gg(t.srtp);
  throw new Error(`unknown payload for ${e.info}`);
}

const Rh = { initial: [192, "Initial"], handshake: [224, "Handshake"] },
  Zw = {
    initial:
      "Encrypted with keys anyone can work out from the connection ID, so it stops accidents, not eavesdroppers: the Client Hello inside can be read on the way.",
    handshake: "Encrypted with keys from the key exchange so far.",
    "1rtt": "Encrypted with the session keys.",
  };

function Jw(e) {
  const t = e.packets.map((n) => (n.type === "1rtt" ? "1-RTT" : Rh[n.type][1])),
    s = new R("quic", e.packets.length === 1 ? `QUIC · ${t[0]}` : `QUIC · ${t.join(" + ")}`);
  return (
    e.packets.forEach((n, o) => {
      const a = n.type !== "1rtt",
        r = a ? 6 + n.dcid.length + 1 + n.scid.length + (n.type === "initial" ? 1 : 0) + 2 + 1 : 1 + n.dcid.length + 1;
      (s.field(`${t[o]} packet`, `${r + n.sealed} bytes`, () => {}, { heading: !0 }),
        s.field("Header type", a ? `long header, ${t[o]}` : "short header", () => s.u8(a ? Rh[n.type][0] | 3 : 82), {
          depth: 1,
          example: !0,
          note: "The top bits say what kind of packet this is; the last bits are disguised (header protection).",
        }),
        a
          ? (s.field("Version", "1", () => s.u32(1), { depth: 1 }),
            s.field("Destination connection ID", mo(n.dcid), () => s.u8(n.dcid.length).raw(n.dcid), {
              depth: 1,
              example: !0,
              note: "Which connection this belongs to. Each side picks its own ID; the other writes it here.",
            }),
            s.field("Source connection ID", mo(n.scid), () => s.u8(n.scid.length).raw(n.scid), {
              depth: 1,
              example: !0,
            }),
            n.type === "initial" &&
              s.field("Token length", "0", () => s.u8(0), {
                depth: 1,
                note: "No token: the server hasn’t asked this client to prove its address first.",
              }),
            s.field("Length", `${n.sealed + 1} bytes`, () => s.u16(16384 | (n.sealed + 1)), {
              depth: 1,
              note: "The packet number and payload. Whatever follows is another packet in the same datagram.",
            }))
          : s.field("Destination connection ID", mo(n.dcid), () => s.raw(n.dcid), {
              depth: 1,
              example: !0,
              note: "Only the receiver’s ID, and no length: it knows how long its own IDs are. It stays the same if the laptop changes network.",
            }),
        s.field("Packet number", `${n.pn} (disguised)`, () => s.unknown(1), {
          depth: 1,
          hidden: !0,
          note: "Hidden by header protection, so nobody on the way can read or change it.",
        }),
        s.field("Encrypted payload", `${n.sealed} bytes`, () => s.unknown(n.sealed), {
          depth: 1,
          hidden: !0,
          note: Zw[n.type],
        }),
        Ot(s, n.inner, 2));
    }),
    s
  );
}

const eg = 2208988800,
  tg = (e) => {
    const t = Math.floor(e);
    return `${new Date(t * 1e3).toISOString().slice(11, 19)}${(e - t).toFixed(6).slice(1)} UTC`;
  };

function sg(e) {
  const t = new R("ntp", `NTP · ${e.server ? "server" : "client"}`),
    s = (a, r, i) =>
      t.field(
        a,
        r ? tg(r) : "0",
        () => {
          const c = Math.floor(r ?? 0);
          t.u32(r ? c + eg : 0).u32(r ? Math.round((r - c) * 2 ** 32) : 0);
        },
        { note: i },
      ),
    n = (a, r, i) =>
      t.field(a, r ? `${(r * 1e3).toFixed(1)} ms` : "0", () => t.u32(Math.round(r * 65536)), { note: i, example: !!r }),
    o = e.version ?? 4;
  return (
    t.field(
      "Leap, version, mode",
      `0, ${o}, ${e.server ? "4 (server)" : "3 (client)"}`,
      () => t.u8((o << 3) | (e.server ? 4 : 3)),
      { note: e.server ? "Mode 4: an answer from a server." : "Mode 3: a client asking for the time." },
    ),
    t.field("Stratum", e.server ? "2" : "0 (not set)", () => t.u8(e.server ? 2 : 0), {
      note: e.server
        ? "Two steps from a reference clock: it follows a stratum 1 server, which has its own GPS or atomic clock."
        : void 0,
    }),
    t.field("Poll", "64 s", () => t.u8(6), {
      note: "How often the client means to ask (2 to the power 6 seconds). It grows as the clock settles.",
    }),
    t.field("Precision", "2^-23 s (0.12 µs)", () => t.u8(233), {
      note: "How finely this clock can be read.",
      example: !0,
    }),
    n(
      "Root delay",
      e.server ? 0.0089 : 0,
      e.server ? "Round-trip time from this server to the reference clock." : void 0,
    ),
    n("Root dispersion", e.server ? 0.0213 : 0, e.server ? "How far off this server could be, at most." : void 0),
    t.field(
      "Reference ID",
      e.server ? "192.0.2.123 (its own time source)" : "0",
      () => t.raw(e.server ? xe("192.0.2.123") : [0, 0, 0, 0]),
      { example: !!e.server },
    ),
    s("Reference time", e.reference, e.server ? "When this server last set its own clock." : void 0),
    s(
      "Origin time",
      e.origin,
      e.server ? "T1, copied from the request: the client can match the answer to its question." : void 0,
    ),
    s("Receive time", e.receive, e.server ? "T2: when the request arrived, by the server’s clock." : void 0),
    s(
      "Transmit time",
      e.transmit,
      e.server ? "T3: when this answer left." : "T1: when the request left, by the laptop’s own (wrong) clock.",
    ),
    t
  );
}

const mo = (e) => e.map((t) => t.toString(16).padStart(2, "0")).join(" "),
  Ot = (e, t, s = 1) => t.forEach((n, o) => e.field(o ? "" : "Inside", n, () => {}, { depth: s, inside: !0 })),
  Mi = { 1: "Request", 2: "Response", 3: "Success", 4: "Failure" },
  Nh = { 1: "Identity", 13: "EAP-TLS" };

function Gu(e) {
  const t = new R("eap", `EAP · ${e.code > 2 ? Mi[e.code] : `${Mi[e.code]}, ${Nh[e.type]}`}`),
    s = e.tls,
    n = e.code > 2 ? 4 : 5 + (e.identity?.length ?? 0) + (s ? 1 + (s.length ? 4 + s.length : 0) : 0);
  if (
    (t.field("Code", `${e.code} (${Mi[e.code]})`, () => t.u8(e.code), {
      note: e.code === 3 ? "The RADIUS server accepted the login." : void 0,
    }),
    t.field("Identifier", e.id, () => t.u8(e.id), {
      note: "A response carries the same number as the request it answers.",
      example: !0,
    }),
    t.field("Length", `${n} bytes`, () => t.u16(n)),
    e.code > 2)
  )
    return t;
  if (
    (t.field("Type", `${e.type} (${Nh[e.type]})`, () => t.u8(e.type), {
      note: e.type === 1 ? (e.code === 1 ? "Who are you?" : void 0) : "A TLS handshake, carried inside EAP.",
    }),
    e.identity &&
      t.field("Identity", e.identity, () => t.ascii(e.identity), {
        mono: !0,
        note: "Who is logging in. The realm after the @ tells the RADIUS server (or the servers that pass requests on) where the account lives.",
      }),
    s)
  ) {
    const o = s.start ? 32 : s.length ? 128 : 0;
    (t.field(
      "Flags",
      s.start ? "0x20 (start)" : s.length ? "0x80 (length included)" : "0x00 (no data)",
      () => t.u8(o),
      {
        note: s.start
          ? "Start: the server is ready for the laptop’s Client Hello."
          : s.length
            ? void 0
            : "Nothing to send: an empty answer that keeps the conversation going.",
      },
    ),
      s.length &&
        (t.field("TLS length", `${s.length} bytes`, () => t.u32(s.length), {
          note: "Longer TLS messages are split into pieces of about 1,000 bytes, each one acknowledged.",
        }),
        t.field("TLS records", `${s.length} bytes`, () => t.unknown(s.length), { hidden: !0, note: s.note }),
        Ot(t, s.what)));
  }
  return t;
}

const Dh = { 1: "Access-Request", 2: "Access-Accept", 3: "Access-Reject", 11: "Access-Challenge" },
  ng = {
    1: "Should this device be let in?",
    2: "Yes: let it in.",
    11: "Not yet: here is the next message for the device.",
  },
  og = {
    "User-Name": 1,
    "NAS-IP-Address": 4,
    "Service-Type": 6,
    "Framed-MTU": 12,
    State: 24,
    "Called-Station-Id": 30,
    "Calling-Station-Id": 31,
    "NAS-Port-Type": 61,
    "Tunnel-Type": 64,
    "Tunnel-Medium-Type": 65,
    "EAP-Message": 79,
    "Message-Authenticator": 80,
    "Tunnel-Private-Group-Id": 81,
  },
  mr = {
    "Service-Type": { 2: "Framed" },
    "NAS-Port-Type": { 19: "Wireless, IEEE 802.11" },
    "Tunnel-Type": { 13: "VLAN" },
    "Tunnel-Medium-Type": { 6: "IEEE 802" },
  },
  ag = {
    "User-Name": "The identity the laptop gave.",
    "NAS-IP-Address": "The access point asking.",
    "Called-Station-Id": "The access point’s MAC address and the network’s name.",
    "Calling-Station-Id": "The laptop’s MAC address.",
    "Framed-MTU": "Keep each EAP message small enough for one frame.",
    State: "The server’s bookmark for this login: the access point sends it back with the next request.",
    "Message-Authenticator":
      "An HMAC-MD5 of the whole packet, keyed with the shared secret. Every packet that carries EAP must have one; since the Blast-RADIUS attack of 2024, it goes first.",
    "Tunnel-Private-Group-Id": "Put this device on VLAN 20, the staff network.",
  },
  Oh = {
    "MS-MPPE-Recv-Key": [
      17,
      "The first 32 bytes of the key material that both ends of the TLS handshake worked out. The access point uses it as the PMK, the starting key for the 4-way handshake.",
    ],
    "MS-MPPE-Send-Key": [16, "The next 32 bytes of the key material. Wi-Fi doesn’t need them."],
  };

function rg(e) {
  const t = new R("radius", "");
  for (const [o, a] of e.attrs) ig(t, o, a);
  const s = new R("radius", `RADIUS · ${Dh[e.code]}`),
    n = 20 + t.length;
  return (
    s.field("Code", `${e.code} (${Dh[e.code]})`, () => s.u8(e.code), { note: ng[e.code] }),
    s.field("Identifier", e.id, () => s.u8(e.id), {
      note: "A reply carries the number of the request it answers.",
      example: !0,
    }),
    s.field("Length", `${n} bytes`, () => s.u16(n)),
    s.field("Authenticator", "16 bytes", () => s.unknown(16), {
      hidden: !0,
      note:
        e.code === 1
          ? "Random, new in every request."
          : "A hash of this reply, the request’s authenticator and the shared secret: only the real server could have made it.",
    }),
    s.field("Attributes", `${t.length} bytes`, () => {}, { heading: !0 }),
    s.append(t)
  );
}

function ig(e, t, s) {
  const n = og[t] ?? 26,
    o = { depth: 1, note: ag[t] };
  if (t === "EAP-Message") {
    const a = Gu(s),
      r = Math.ceil(a.length / 253);
    for (let i = 0, c = 0; i < a.length; i += 253, c++) {
      const d = Math.min(a.length, i + 253);
      e.field(
        c ? "EAP-Message, continued" : "EAP-Message",
        `type 79, ${d - i + 2} bytes`,
        () => e.u8(79).u8(d - i + 2),
        {
          depth: 1,
          note: c
            ? void 0
            : r > 1
              ? `The EAP packet (${a.length.toLocaleString("en-US")} bytes), split over ${r} attributes of up to 253 bytes.`
              : "The EAP packet, passed on unchanged.",
        },
      );
      const p = e.length;
      e.raw(a.bytes.slice(i, d));
      const u = d === a.length;
      for (const y of a.fields) {
        const T = y.from === y.to;
        if (T ? y.from < i || y.from > d || (y.from === d && !u) : y.to <= i || y.from >= d) continue;
        const m = Math.max(y.from, i),
          w = Math.min(y.to, d),
          k = !T && (y.from < i || y.to > d);
        e.fields.push({
          ...y,
          name: k && y.from < i ? `${y.name}, continued` : y.name,
          value: k ? (y.from >= i ? `${w - m} of ${y.to - y.from} bytes` : `${w - m} more bytes`) : y.value,
          from: p + m - i,
          to: p + w - i,
          depth: (y.depth ?? 0) + 2,
        });
      }
    }
  } else if (Oh[t]) {
    const [a, r] = Oh[t];
    (e.field(t, "Microsoft (311), type " + a, () => e.u8(26).u8(58).u32(311).u8(a).u8(52), { depth: 1, note: r }),
      e.field("Salt, encrypted key", "50 bytes", () => e.unknown(50), {
        depth: 2,
        hidden: !0,
        note: "Encrypted with the shared secret, so only the access point can read the key.",
      }));
  } else
    t === "NAS-IP-Address"
      ? e.field(t, s, () => e.u8(n).u8(6).raw(xe(s)), o)
      : t === "State" || t === "Message-Authenticator"
        ? e.field(t, "16 bytes", () => e.u8(n).u8(18).unknown(16), { ...o, hidden: !0 })
        : t === "Tunnel-Type" || t === "Tunnel-Medium-Type"
          ? e.field(t, `${s} (${mr[t][s]})`, () => e.u8(n).u8(6).u8(0).u24(s), o)
          : mr[t] || t === "Framed-MTU"
            ? e.field(t, mr[t] ? `${s} (${mr[t][s]})` : `${s} bytes`, () => e.u8(n).u8(6).u32(s), o)
            : e.field(
                t,
                `"${s}"`,
                () =>
                  e
                    .u8(n)
                    .u8(s.length + 2)
                    .ascii(s),
                { ...o, mono: !0, example: t.endsWith("Station-Id") },
              );
}

const qi = { 0: "NEGOTIATE", 1: "SESSION_SETUP", 3: "TREE_CONNECT", 5: "CREATE", 6: "CLOSE", 8: "READ" },
  lg = { 0: "STATUS_SUCCESS", 3221225494: "STATUS_MORE_PROCESSING_REQUIRED" },
  Hi = [514, 528, 768, 770, 785],
  Mh = [93, 58, 0, 0, 0, 0, 0, 0, 145, 44, 126, 11, 0, 0, 0, 0],
  cg = [
    Date.UTC(2026, 9, 12, 14, 3, 27),
    Date.UTC(2026, 10, 7, 9, 12, 5),
    Date.UTC(2026, 10, 2, 16, 48, 51),
    Date.UTC(2026, 10, 2, 16, 48, 51),
  ],
  qh = (e) => (e / 1e3 + 11644473600) * 1e7,
  Hh = (e, t) => {
    for (const s of t) e.u16le(s.charCodeAt(0));
    return e;
  };

function dg(e) {
  const t = !!e.resp,
    s = new R("smb", `SMB2 · ${qi[e.cmd]} ${t ? "response" : "request"}`),
    n = new R("smb", "");
  hg(n, e);
  const o = 64 + n.length,
    a = { depth: 1 };
  (s.field("Length", `${o.toLocaleString("en-US")} bytes`, () => s.u8(0).u24(o), {
    note: "On port 445 every SMB message starts with its length, a leftover from NetBIOS.",
  }),
    s.field("Header", "64 bytes", () => {}, { heading: !0 }),
    s.field("Protocol", '0xFE "SMB" (SMB2 or 3)', () => s.raw([254, 83, 77, 66]), {
      ...a,
      note: 'SMB1 messages started 0xFF "SMB". SMB1 is switched off in Windows today.',
    }),
    s.field("Header size", "64", () => s.u16le(64), a),
    s.field("Credit charge", e.charge ?? 1, () => s.u16le(e.charge ?? 1), {
      ...a,
      note: e.charge > 1 ? "A big read costs one credit per 64 KB." : void 0,
    }),
    s.field(
      t ? "Status" : "Channel sequence",
      t ? `${_(e.status ?? 0, 8)} (${lg[e.status ?? 0]})` : "0",
      () => s.u32le(t ? (e.status ?? 0) : 0),
      { ...a, note: e.status ? "Not an error: the login needs another round." : void 0 },
    ),
    s.field("Command", `${e.cmd} (${qi[e.cmd]})`, () => s.u16le(e.cmd), a),
    s.field(t ? "Credits granted" : "Credits asked for", e.credits, () => s.u16le(e.credits), {
      ...a,
      example: !0,
      note: t
        ? void 0
        : "Credits limit how many requests the laptop may have waiting at once. The server hands them out.",
    }));
  const r = (t ? 1 : 0) | (e.signed ? 8 : 0);
  return (
    s.field(
      "Flags",
      `${_(r, 8)}${r ? ` (${[t && "response", e.signed && "signed"].filter(Boolean).join(", ")})` : ""}`,
      () => s.u32le(r),
      a,
    ),
    s.field("Next command", "0 (none chained)", () => s.u32le(0), a),
    s.field("Message ID", e.mid, () => s.u64le(e.mid), {
      ...a,
      note: t ? void 0 : "Counts up with each request; the response carries the same number.",
    }),
    s.field("Reserved", "0x0000feff", () => s.u32le(65279), { ...a, example: !0 }),
    s.field("Tree ID", e.tree ? _(e.tree, 8) : "0 (no share yet)", () => s.u32le(e.tree ?? 0), {
      ...a,
      example: !!e.tree,
      note: e.tree && e.cmd === 3 ? "The number for this share; later requests carry it." : void 0,
    }),
    s.field("Session ID", e.session ? _(e.session, 16) : "0 (not logged in yet)", () => s.u64le(e.session ?? 0), {
      ...a,
      example: !!e.session,
      note:
        e.session && e.cmd === 1 && t && e.status
          ? "The server’s number for this login, from now on in every message."
          : void 0,
    }),
    s.field(
      "Signature",
      e.signed ? "16 bytes" : "zeros (not signed)",
      () => (e.signed ? s.unknown(16) : s.raw(Array(16).fill(0))),
      {
        ...a,
        hidden: !!e.signed,
        note: e.signed
          ? "AES-GMAC over the whole message, with a key from the login: a changed or forged message would be caught."
          : void 0,
      },
    ),
    s.field(`${qi[e.cmd]} ${t ? "response" : "request"}`, `${n.length.toLocaleString("en-US")} bytes`, () => {}, {
      heading: !0,
    }),
    s.append(n)
  );
}

function hg(e, t) {
  const s = { depth: 1 },
    n = (c, d, p, u = {}) => e.field(c, d, p, { ...s, ...u }),
    o = (c) => n("Structure size", c, () => e.u16le(c)),
    a = (c, d, p) => (
      n("Security buffer", `offset ${c}, ${d} bytes`, () => e.u16le(c).u16le(d)),
      () => {
        (n("Security blob", `${d} bytes`, () => e.unknown(d), {
          hidden: !0,
          example: !0,
          note: "GSS-API and SPNEGO wrapping, around NTLMSSP.",
        }),
          Ot(e, p, 2));
      }
    ),
    r = () =>
      n("File ID", mo(Mh.slice(0, 4)) + " …", () => e.raw(Mh), {
        example: !0,
        note: "The handle for the open file: reads and the close name it.",
      }),
    i = () =>
      n("Times", "created, accessed, written, changed", () => cg.forEach((c) => e.u64le(qh(c))), {
        example: !0,
        note: "Windows FILETIME: 100-nanosecond steps since 1601.",
      });
  if (t.cmd === 0 && !t.resp)
    (o(36),
      n("Dialect count", Hi.length, () => e.u16le(Hi.length)),
      n("Security mode", "0x0002 (signing required)", () => e.u16le(2), {
        note: "Recent versions of Windows 11 require signing by default.",
      }),
      n("Reserved", "0", () => e.u16le(0)),
      n("Capabilities", "0x0000007f", () => e.u32le(127), {
        example: !0,
        note: "DFS, leases, large reads and writes, multichannel, persistent handles, directory leases, encryption.",
      }),
      n("Client GUID", "16 bytes", () => e.unknown(16), {
        hidden: !0,
        example: !0,
        note: "A random ID for this computer.",
      }),
      n("Negotiate contexts", "at offset 112, 4 of them", () => e.u32le(112).u16le(4).u16le(0)),
      n("Dialects", "2.0.2, 2.1, 3.0, 3.0.2, 3.1.1", () => Hi.forEach((c) => e.u16le(c)), {
        note: "Every version the laptop speaks. The server picks the newest it also knows.",
      }),
      n("Padding", "2 bytes", () => e.u16le(0)),
      n("Contexts", "102 bytes", () => e.unknown(102), {
        hidden: !0,
        example: !0,
        note: "SMB 3.1.1 extras, each in its own small block.",
      }),
      Ot(
        e,
        [
          "Pre-authentication integrity: SHA-512, and a 32-byte random salt",
          "Encryption: AES-128-GCM, AES-128-CCM, AES-256-GCM, AES-256-CCM",
          "Signing: AES-GMAC, AES-CMAC, HMAC-SHA256",
          "The server’s name: nas",
        ],
        2,
      ));
  else if (t.cmd === 0) {
    (o(65),
      n("Security mode", "0x0001 (signing enabled)", () => e.u16le(1)),
      n("Dialect", "0x0311 (SMB 3.1.1)", () => e.u16le(785), { note: "The newest version both sides speak." }),
      n("Context count", "3", () => e.u16le(3)),
      n("Server GUID", "16 bytes", () => e.unknown(16), { hidden: !0, example: !0 }),
      n("Capabilities", "0x00000006", () => e.u32le(6), { example: !0, note: "Leases, large reads and writes." }),
      n("Largest read, write", "8 MB each", () => e.u32le(8388608).u32le(8388608).u32le(8388608), {
        example: !0,
        note: "The most data one request may carry: transactions, reads and writes.",
      }),
      n("System time", "7 Nov 2026, 09:41:00", () => e.u64le(qh(Date.UTC(2026, 10, 7, 9, 41))).u64le(0), {
        example: !0,
      }));
    const c = a(128, 74, ["The login methods the server accepts: NTLMSSP"]);
    (n("Context offset", "208", () => e.u32le(208)),
      c(),
      n("Padding", "6 bytes", () => e.raw([0, 0, 0, 0, 0, 0])),
      n("Contexts", "76 bytes", () => e.unknown(76), { hidden: !0, example: !0 }),
      Ot(
        e,
        [
          "Pre-authentication integrity: SHA-512, and the server’s own salt",
          "Encryption: AES-128-GCM",
          "Signing: AES-GMAC",
        ],
        2,
      ));
  } else if (t.cmd === 1 && !t.resp) {
    (o(25),
      n("Flags", "0", () => e.u8(0)),
      n("Security mode", "0x02 (signing required)", () => e.u8(2)),
      n("Capabilities", "0x00000001 (DFS)", () => e.u32le(1)),
      n("Channel", "0", () => e.u32le(0)));
    const c = a(88, t.blob[0], t.blob[1]);
    (n("Previous session", "0", () => e.u64le(0)), c());
  } else
    t.cmd === 1
      ? (o(9),
        n("Session flags", "0", () => e.u16le(0)),
        t.blob === "done"
          ? (n("Security buffer", "offset 72, 9 bytes", () => e.u16le(72).u16le(9)),
            n("Security blob", "SPNEGO: accept-completed", () => e.raw([161, 7, 48, 5, 160, 3, 10, 1, 0]), {
              note: "The login is complete.",
            }))
          : a(72, t.blob[0], t.blob[1])())
      : t.cmd === 3 && !t.resp
        ? (o(9),
          n("Flags", "0", () => e.u16le(0)),
          n("Path", `offset 72, ${t.path.length * 2} bytes`, () => e.u16le(72).u16le(t.path.length * 2)),
          n("Share", t.path, () => Hh(e, t.path), { mono: !0, note: "Server and share name, in UTF-16." }))
        : t.cmd === 3
          ? (o(16),
            n("Share type", "1 (disk)", () => e.u8(1).u8(0)),
            n("Share flags", "0x00000000", () => e.u32le(0), {
              note: "Encryption not required for this share; signing still protects every message.",
            }),
            n("Capabilities", "0", () => e.u32le(0)),
            n("Access", "0x001f01ff (full control)", () => e.u32le(2032127), {
              note: "What this user may do in the share.",
            }))
          : t.cmd === 5 && !t.resp
            ? (o(57),
              n("Oplock, impersonation", "none, 2 (impersonation)", () => e.u8(0).u8(0).u32le(2)),
              n("Reserved", "16 zero bytes", () => e.raw(Array(16).fill(0))),
              n("Desired access", "0x00120089 (read)", () => e.u32le(1179785), {
                note: "Read the data, its attributes and its permissions.",
              }),
              n("File attributes", "0", () => e.u32le(0)),
              n("Share access", "0x00000001 (read)", () => e.u32le(1), {
                note: "Others may read the file while it is open, but not change it.",
              }),
              n("Disposition", "1 (open, fail if missing)", () => e.u32le(1)),
              n("Options", "0x00000040 (a file, not a folder)", () => e.u32le(64)),
              n("Name", `offset 120, ${t.name.length * 2} bytes`, () => e.u16le(120).u16le(t.name.length * 2)),
              n("Create contexts", "none", () => e.u32le(0).u32le(0)),
              n("File name", t.name, () => Hh(e, t.name), { mono: !0, note: "Relative to the share." }))
            : t.cmd === 5
              ? (o(89),
                n("Oplock, flags", "none, 0", () => e.u8(0).u8(0)),
                n("Action", "1 (opened)", () => e.u32le(1)),
                i(),
                n("Allocation size", `${Math.ceil(t.size / 4096) * 4096} bytes`, () =>
                  e.u64le(Math.ceil(t.size / 4096) * 4096),
                ),
                n("File size", `${t.size.toLocaleString("en-US")} bytes`, () => e.u64le(t.size)),
                n("Attributes", "0x00000020 (archive)", () => e.u32le(32).u32le(0)),
                r(),
                n("Create contexts", "none", () => e.u32le(0).u32le(0)))
              : t.cmd === 8 && !t.resp
                ? (o(49),
                  n("Padding, flags", "0x50, 0", () => e.u8(80).u8(0), {
                    note: "Where the server should put the data in its answer: 80 bytes in, right after the headers.",
                  }),
                  n("Length", `${t.length.toLocaleString("en-US")} bytes`, () => e.u32le(t.length), {
                    note: "The whole file in one request.",
                  }),
                  n("Offset", "0", () => e.u64le(0)),
                  r(),
                  n("Minimum, channel, remaining", "0, 0, 0", () => e.u32le(0).u32le(0).u32le(0)),
                  n("Channel info", "none", () => e.u16le(0).u16le(0).u8(0)))
                : t.cmd === 8
                  ? (o(17),
                    n("Data offset", "80", () => e.u8(80).u8(0)),
                    n("Data length", `${t.length.toLocaleString("en-US")} bytes`, () => e.u32le(t.length)),
                    n("Remaining, flags", "0, 0", () => e.u32le(0).u32le(0)),
                    n("Data", `${t.length.toLocaleString("en-US")} bytes`, () => e.unknown(t.length), {
                      hidden: !0,
                      note: "The file itself; its contents are not part of the lesson.",
                    }))
                  : t.cmd === 6 && !t.resp
                    ? (o(24), n("Flags", "0", () => e.u16le(0).u32le(0)), r())
                    : t.cmd === 6 &&
                      (o(60),
                      n("Flags", "0", () => e.u16le(0).u32le(0), {
                        note: "The laptop didn’t ask for the file’s details, so the rest is zeros.",
                      }),
                      n("Times, sizes, attributes", "52 zero bytes", () => e.raw(Array(52).fill(0))));
}

const Fh = { 3: "Read Holding Registers", 5: "Write Single Coil", 6: "Write Single Register" },
  pg = { 2: "Illegal Data Address" };

function ug(e) {
  const t = e.exception ? e.fn | 128 : e.fn,
    s = e.exception ? 1 : e.fn === 3 && e.resp ? 1 + 2 * e.registers.length : 4,
    n = new R("modbus", `Modbus/TCP · ${e.exception ? "exception" : `${Fh[e.fn]}${e.resp ? ", answer" : ""}`}`);
  return (
    n.field("Transaction ID", e.tid, () => n.u16(e.tid), {
      note: e.resp ? "The same number as the request." : "Picked by the client; the answer carries the same number.",
      example: !0,
    }),
    n.field("Protocol ID", "0 (Modbus)", () => n.u16(0)),
    n.field("Length", `${2 + s} bytes`, () => n.u16(2 + s), { note: "The unit ID and everything after it." }),
    n.field("Unit ID", "1", () => n.u8(1), {
      note: "Which device. It matters when a gateway passes requests on to devices on a serial line.",
    }),
    n.field("Function code", e.exception ? `${t} (${e.fn} + 128: an exception)` : `${t} (${Fh[e.fn]})`, () => n.u8(t), {
      note: e.exception ? "The top bit set: the request failed." : void 0,
    }),
    e.exception
      ? n.field("Exception code", `${e.exception} (${pg[e.exception]})`, () => n.u8(e.exception), {
          note: "There is no register at that address.",
        })
      : e.fn === 3 && !e.resp
        ? (n.field(
            "Starting address",
            `${e.address} (register 4${String(e.address + 1).padStart(4, "0")})`,
            () => n.u16(e.address),
            { note: "Modbus counts from 0, though manuals often number the same register 40001 and up." },
          ),
          n.field("Quantity", `${e.count} registers`, () => n.u16(e.count)))
        : e.fn === 3
          ? (n.field("Byte count", `${2 * e.registers.length}`, () => n.u8(2 * e.registers.length)),
            e.registers.forEach(([o, a], r) =>
              n.field(`Register ${e.address + r}`, `${o} (${a})`, () => n.u16(o), {
                depth: 1,
                note: r
                  ? void 0
                  : "Plain 16-bit numbers. What each one means is written in the PLC’s documentation, not in the message.",
              }),
            ))
          : (n.field(e.fn === 5 ? "Coil address" : "Register address", `${e.address} (${e.what})`, () =>
              n.u16(e.address),
            ),
            n.field(
              "Value",
              e.fn === 5 ? (e.value ? "0xFF00 (on)" : "0x0000 (off)") : `${e.value} (${e.meaning})`,
              () => n.u16(e.fn === 5 ? (e.value ? 65280 : 0) : e.value),
              {
                note: e.resp
                  ? "The answer repeats the request: done."
                  : e.fn === 5
                    ? "A coil is a single on/off output. 0xFF00 switches it on."
                    : void 0,
              },
            )),
    n
  );
}

const Uh = { 1: "OPEN", 2: "UPDATE", 3: "NOTIFICATION", 4: "KEEPALIVE" },
  fg = {
    1: "The first message on a session: who this router is and what it supports.",
    2: "Routes: paths to new addresses, and ones taken back.",
    4: "Only the header: “still here”. Sent when there’s nothing else to say, every third of the hold time.",
  },
  Fi = (e) => {
    const [t, s] = e.split("/");
    return [+s, ...xe(t).slice(0, Math.ceil(s / 8))];
  };

function mg(e) {
  const t = new R("bgp", "");
  if (e.type === 1) {
    const n = { depth: 1 };
    (t.field("Version", "4", () => t.u8(4)),
      t.field("My AS", e.as, () => t.u16(e.as), {
        note: "This router’s network. (A 4-byte AS number goes in the capability below, with 23456 here.)",
      }),
      t.field("Hold time", `${e.hold} s`, () => t.u16(e.hold), {
        note: "If nothing at all arrives for this long, the session is dropped. Both sides use the lower offer.",
      }),
      t.field("BGP identifier", e.id, () => t.raw(xe(e.id)), {
        note: "The router’s ID, usually one of its addresses.",
      }),
      t.field("Optional parameters", "16 bytes", () => t.u8(16)),
      t.field("Capabilities", "parameter 2, 14 bytes", () => t.u8(2).u8(14), {
        note: "What this router can do beyond the basics.",
      }),
      t.field("Multiprotocol", "IPv4 unicast", () => t.u8(1).u8(4).u16(1).u8(0).u8(1), {
        ...n,
        note: "Which kinds of routes it will exchange on this session.",
      }),
      t.field("Route refresh", "yes", () => t.u8(2).u8(0), {
        ...n,
        note: "It can ask the other side to send all its routes again.",
      }),
      t.field("4-byte AS numbers", `yes, AS ${e.as}`, () => t.u8(65).u8(4).u32(e.as), {
        ...n,
        note: "2-byte AS numbers ran short, so newer ones are 4 bytes long.",
      }));
  } else if (e.type === 2) {
    const n = (e.withdraw ?? []).flatMap(Fi);
    t.field("Withdrawn routes", n.length ? `${n.length} bytes` : "0 bytes", () => t.u16(n.length));
    for (const a of e.withdraw ?? [])
      t.field("Withdrawn", a, () => t.raw(Fi(a)), {
        depth: 1,
        note: "These addresses can no longer be reached through this router.",
      });
    const o = new R("bgp", "");
    if (e.path) {
      const a = { depth: 1 };
      (o.field("ORIGIN", "0 (IGP: from inside the network that announced it)", () => o.u8(64).u8(1).u8(1).u8(0), a),
        o.field(
          "AS_PATH",
          e.path.join(" "),
          () => {
            (o
              .u8(64)
              .u8(2)
              .u8(2 + 4 * e.path.length)
              .u8(2)
              .u8(e.path.length),
              e.path.forEach((r) => o.u32(r)));
          },
          {
            ...a,
            note: "Every network the route has passed through, the latest first. Other things being equal, the shorter path wins; a router that finds its own number here drops the route, so routes can’t loop.",
          },
        ),
        o.field("NEXT_HOP", e.next, () => o.u8(64).u8(3).u8(4).raw(xe(e.next)), {
          ...a,
          note: "Send packets for these addresses to this router.",
        }));
    }
    (t.field("Path attributes", `${o.length} bytes`, () => t.u16(o.length)), t.append(o));
    for (const a of e.nlri ?? [])
      t.field("Reachable", a, () => t.raw(Fi(a)), {
        note: "The addresses this route leads to: a prefix, here 256 addresses.",
      });
  }
  const s = new R("bgp", `BGP · ${Uh[e.type]}${e.withdraw ? " (withdrawal)" : ""}`);
  return (
    s.field("Marker", "16 bytes of 0xFF", () => s.raw(Array(16).fill(255)), {
      note: "All ones: where a message starts.",
    }),
    s.field("Length", `${19 + t.length} bytes`, () => s.u16(19 + t.length)),
    s.field("Type", `${e.type} (${Uh[e.type]})`, () => s.u8(e.type), { note: fg[e.type] }),
    s.append(t)
  );
}

const Kh = { 1: "Binding Request", 257: "Binding Success Response" },
  Bh = 554869826;

function yg(e) {
  const t = new R("stun", ""),
    s = (o, a, r, i, c, d = {}) =>
      t.field(
        a,
        r,
        () => {
          (t.u16(o).u16(i), c());
          for (let p = i; p % 4; p++) t.u8(0);
        },
        { depth: 1, ...d },
      );
  for (const [o, a] of e.attrs ?? [])
    if (o === "XOR-MAPPED-ADDRESS") {
      const [r, i] = a.split(":");
      s(
        32,
        o,
        a,
        8,
        () =>
          t
            .u8(0)
            .u8(1)
            .u16(i ^ 8466)
            .raw(xe(r).map((c, d) => c ^ ((Bh >>> (24 - 8 * d)) & 255))),
        {
          note: e.peer
            ? "Where the check came from, as the other laptop saw it: the home router’s public address and port."
            : "Where the request came from, as the server saw it: the home router’s public address, and the port its NAT picked for this conversation.",
        },
      );
    } else
      o === "USERNAME"
        ? s(6, o, `"${a}"`, a.length, () => t.ascii(a), {
            mono: !0,
            example: !0,
            note: "The ICE user names from the offer and the answer, the other side’s first: proves the check belongs to this call.",
          })
        : o === "PRIORITY"
          ? s(36, o, a, 4, () => t.u32(a), {
              example: !0,
              note: "The priority a new candidate found by this check would get.",
            })
          : o === "ICE-CONTROLLING"
            ? s(32810, o, "8 random bytes", 8, () => t.unknown(8), {
                hidden: !0,
                note: "This side, the caller, makes the final choice of path. The random number settles a tie.",
              })
            : o === "USE-CANDIDATE"
              ? s(37, o, "empty", 0, () => {}, { note: "Use this pair of addresses for the call." })
              : o === "MESSAGE-INTEGRITY"
                ? s(8, o, "20 bytes", 20, () => t.unknown(20), {
                    hidden: !0,
                    note: "HMAC-SHA1 of the message, keyed with an ICE password swapped through the signalling server, so a stranger can’t fake a check or its answer.",
                  })
                : o === "FINGERPRINT" &&
                  s(32808, o, "4 bytes", 4, () => t.unknown(4), {
                    hidden: !0,
                    note: "A CRC-32 of the message: marks it clearly as STUN.",
                  });
  const n = new R("stun", `STUN · ${Kh[e.type]}`);
  return (
    n.field("Message type", `${_(e.type)} (${Kh[e.type]})`, () => n.u16(e.type)),
    n.field("Length", `${t.length} bytes`, () => n.u16(t.length), {
      note: "The attributes; the 20-byte header isn’t counted.",
    }),
    n.field("Magic cookie", "0x2112a442", () => n.u32(Bh), {
      note: "Always this value: tells STUN apart from the other traffic on the same port.",
    }),
    n.field("Transaction ID", `${mo(e.tid.slice(0, 4))} …`, () => n.raw(e.tid), {
      example: !0,
      note: "Random; the response carries the same ID.",
    }),
    t.length && n.field("Attributes", `${t.length} bytes`, () => {}, { heading: !0 }),
    n.append(t)
  );
}

const _h = {
  1: "Client Hello",
  2: "Server Hello",
  11: "Certificate",
  12: "Server Key Exchange",
  13: "Certificate Request",
  14: "Server Hello Done",
  15: "Certificate Verify",
  16: "Client Key Exchange",
};

function wg(e) {
  const t = new R("dtls", `DTLS · ${e.name}`);
  for (const s of e.records) {
    const n = s.ccs ? 1 : (s.sealed ?? 12 + s.body),
      o = s.ccs ? "Change Cipher Spec" : s.sealed ? "Finished (encrypted)" : _h[s.msg],
      a = { depth: 1 };
    (t.field(o, `record, ${13 + n} bytes`, () => {}, { heading: !0 }),
      t.field("Content type", s.ccs ? "20 (change cipher spec)" : "22 (handshake)", () => t.u8(s.ccs ? 20 : 22), a),
      t.field("Version", "0xfefd (DTLS 1.2)", () => t.u16(65277), a),
      t.field("Epoch", s.epoch, () => t.u16(s.epoch), {
        ...a,
        note: s.epoch ? "Epoch 1: protected with the keys just agreed." : void 0,
      }),
      t.field("Sequence number", s.seq, () => t.u16(0).u32(s.seq), {
        ...a,
        note: "Counts this side’s records, so repeats and stale ones can be spotted.",
      }),
      t.field("Length", `${n} bytes`, () => t.u16(n), a),
      s.ccs
        ? t.field("Change cipher spec", "1", () => t.u8(1), {
            ...a,
            note: "From the next record on, this side encrypts.",
          })
        : s.sealed
          ? (t.field("Encrypted", `${s.sealed} bytes`, () => t.unknown(s.sealed), {
              ...a,
              hidden: !0,
              note: "An 8-byte nonce, the Finished message and a 16-byte tag (AES-128-GCM).",
            }),
            Ot(t, ["Finished: a check value over the whole handshake"], 2))
          : (t.field("Handshake type", `${s.msg} (${_h[s.msg]})`, () => t.u8(s.msg), a),
            t.field("Message length", `${s.body} bytes`, () => t.u24(s.body), a),
            t.field("Message sequence", s.mseq, () => t.u16(s.mseq), {
              ...a,
              note: s.mseq === 0 ? "Handshake messages are numbered, so they can be put back in order." : void 0,
            }),
            t.field("Fragment", `offset 0, ${s.body} bytes (all of it)`, () => t.u24(0).u24(s.body), a),
            s.body &&
              (t.field("Message", `${s.body} bytes`, () => t.unknown(s.body), { ...a, hidden: !0, example: !0 }),
              s.what && Ot(t, s.what, 2))));
  }
  return t;
}

function gg(e) {
  const t = new R("srtp", `SRTP · ${e.video ? "video" : "audio"}`);
  return (
    t.field("Version etc.", "2, no padding, extension, no CSRCs", () => t.u8(144), {
      note: "X set: a header extension follows the fixed header.",
    }),
    t.field(
      "Marker, payload type",
      `${e.marker ? 1 : 0}, ${e.pt} (${e.video ? "VP8" : "Opus"}, as agreed in the SDP)`,
      () => t.u8((e.marker ? 128 : 0) | e.pt),
      { example: !0, note: e.marker ? "Marker set: the last packet of a video frame." : void 0 },
    ),
    t.field("Sequence number", e.seq, () => t.u16(e.seq), {
      example: !0,
      note: "One more for each packet, so a lost or late one shows.",
    }),
    t.field("Timestamp", e.ts, () => t.u32(e.ts), {
      example: !0,
      note: e.video
        ? "Video clock, 90,000 ticks a second: +3,000 per frame at 30 frames a second."
        : "Audio clock, 48,000 ticks a second: +960 per 20 ms.",
    }),
    t.field("SSRC", _(e.ssrc, 8), () => t.u32(e.ssrc), {
      example: !0,
      note: "Which stream this is; announced in the SDP.",
    }),
    t.field("Header extension", "0xbede, 2 words", () => t.u16(48862).u16(2), {
      note: "One-byte elements: an ID (from the SDP’s a=extmap lines) and a length.",
    }),
    e.video
      ? t.field("Absolute send time", "id 2, 3 bytes", () => t.u8(34).u24(e.sent), {
          depth: 1,
          example: !0,
          note: "When the packet was sent, so the receiver can tell when the network is filling up.",
        })
      : t.field("Audio level", `id 1: −${e.level} dBov, voice`, () => t.u8(16).u8(128 | e.level), {
          depth: 1,
          note: "How loud this packet is, so a group call can show who is talking without decrypting.",
        }),
    t.field("Transport sequence", `id 3: ${e.tw}`, () => t.u8(49).u16(e.tw), {
      depth: 1,
      example: !0,
      note: "Numbers every packet of the call; the receiver reports what arrived when, for congestion control.",
    }),
    t.field("Padding", e.video ? "1 byte" : "3 bytes", () => t.raw(e.video ? [0] : [0, 0, 0]), { depth: 1 }),
    t.field("Encrypted media", `${e.media} bytes`, () => t.unknown(e.media), {
      hidden: !0,
      note: e.video
        ? "Part of a VP8 video frame, encrypted with keys from the DTLS handshake (AES-128-GCM)."
        : "20 ms of Opus audio, encrypted with keys from the DTLS handshake (AES-128-GCM).",
    }),
    t.field("Authentication tag", "16 bytes", () => t.unknown(16), {
      hidden: !0,
      note: "Proves the packet came from the other side unchanged; the header is covered too.",
    }),
    t
  );
}

const Sg = { 1: "text", 2: "binary", 8: "close", 9: "ping", 10: "pong" },
  Tg = { 1e3: "normal closure", 1001: "going away" };

function bg(e) {
  const t = Sg[e.op],
    s = new R("ws", `WebSocket · ${t}`),
    n = e.code !== void 0 ? [e.code >> 8, e.code & 255] : [...new TextEncoder().encode(e.text ?? "")];
  if (n.length > 125) throw new Error("WebSocket: payloads over 125 bytes need an extended length");
  const o = e.mask ? n.map((a, r) => a ^ e.mask[r % 4]) : n;
  return (
    s.field("FIN, opcode", `1, ${e.op} (${t})`, () => s.u8(128 | e.op), {
      note: "FIN 1: this frame is a whole message. The opcode says what it carries.",
    }),
    s.field(
      "Mask, length",
      `${e.mask ? "masked" : "not masked"}, ${n.length} byte${n.length === 1 ? "" : "s"}`,
      () => s.u8((e.mask ? 128 : 0) | n.length),
      { note: e.mask ? "Everything a browser sends is masked." : "A server never masks what it sends." },
    ),
    e.mask &&
      s.field("Masking key", mo(e.mask), () => s.raw(e.mask), {
        note: "Chosen at random for every frame.",
        example: !0,
      }),
    n.length &&
      s.field(
        e.code !== void 0 ? "Status code" : "Payload",
        e.code !== void 0 ? `${e.code} (${Tg[e.code]})` : `"${e.text}" (${n.length} bytes)`,
        () => s.raw(o),
        {
          mono: e.code === void 0,
          note: e.mask ? "Each byte XORed with the masking key in turn; the server XORs it back." : void 0,
        },
      ),
    s
  );
}

const Gh = { 0: "no login", 2: "user name and password" };

function vg(e) {
  const t = new R("socks", `SOCKS5 · ${e.name}`);
  if ((t.field("Version", "5", () => t.u8(5)), e.methods)) {
    t.field("Methods offered", e.methods.length, () => t.u8(e.methods.length));
    for (const s of e.methods) t.field("Method", `${s} (${Gh[s]})`, () => t.u8(s), { depth: 1 });
  } else
    e.method !== void 0
      ? t.field("Method chosen", `${e.method} (${Gh[e.method]})`, () => t.u8(e.method))
      : (e.reply
          ? t.field("Reply", "0 (succeeded)", () => t.u8(0))
          : t.field("Command", "1 (CONNECT)", () => t.u8(1), { note: "Open a TCP connection on my behalf." }),
        t.field("Reserved", "0", () => t.u8(0)),
        e.host
          ? (t.field("Address type", "3 (domain name)", () => t.u8(3)),
            t.field("Address", e.host, () => t.u8(e.host.length).ascii(e.host), {
              mono: !0,
              note: "The proxy looks the name up itself, so the laptop needs no DNS lookup of its own.",
            }))
          : (t.field("Address type", "1 (IPv4)", () => t.u8(1)),
            t.field("Address", e.ip, () => t.raw(xe(e.ip)), {
              note: e.reply ? "The address the proxy connects from." : void 0,
            })),
        t.field("Port", e.port, () => t.u16(e.port), { example: !!e.reply }));
  return t;
}

const Wh = { 1: "handshake initiation", 2: "handshake response", 4: "transport data" };

function kg(e) {
  const t = new R("wg", `WireGuard · ${Wh[e.type]}`),
    s = (n, o, a) => t.field(n, `${o} bytes`, () => t.unknown(o), { hidden: !0, note: a });
  return (
    t.field("Message type", `${e.type} (${Wh[e.type]})`, () => t.u8(e.type)),
    t.field("Reserved", "0", () => t.raw([0, 0, 0])),
    (e.type === 1 || e.type === 2) &&
      t.field("Sender index", _(e.sender, 8), () => t.u32le(e.sender), {
        note: "A number this side picked for the session; the other side puts it in every packet it sends back.",
        example: !0,
      }),
    (e.type === 2 || e.type === 4) &&
      t.field("Receiver index", _(e.receiver, 8), () => t.u32le(e.receiver), {
        note: "The other side’s index: which session this packet belongs to.",
        example: !0,
      }),
    e.type === 1
      ? (s("Ephemeral key", 32, "A new public key, made just for this handshake."),
        s(
          "Encrypted static key",
          48,
          "The laptop’s long-term public key (32 bytes) and a 16-byte tag, encrypted: only the server learns who is calling.",
        ),
        s(
          "Encrypted timestamp",
          28,
          "The time (12 bytes) and a tag, encrypted. An old initiation sent again is refused.",
        ))
      : e.type === 2
        ? (s("Ephemeral key", 32, "The server’s new public key for this handshake."),
          s("Encrypted nothing", 16, "Only a tag: it proves the server holds its private key."))
        : (t.field("Counter", e.counter, () => t.u64le(e.counter), {
            note: "Counts up with every packet; one seen before is thrown away.",
          }),
          s(
            "Encrypted packet",
            e.sealed,
            e.inner
              ? "The whole inner packet, padded to a multiple of 16 bytes, then a 16-byte tag."
              : "Nothing but the 16-byte tag: an empty packet that keeps the tunnel open.",
          ),
          e.inner && Ot(t, e.inner)),
    e.type !== 4 &&
      (s("MAC 1", 16, "Keyed with the server’s public key: without it, the server doesn’t answer at all."),
      t.field("MAC 2", "zeros", () => t.raw(Array(16).fill(0)), {
        note: "Used only when the server is busy and asks for a cookie first.",
      })),
    t
  );
}

const Vh = { 34: "IKE_SA_INIT", 35: "IKE_AUTH" },
  Ui = { 33: "SA", 34: "KE", 35: "IDi", 36: "IDr", 40: "Nonce", 41: "Notify", 46: "Encrypted" };

function Pg(e) {
  const t = new R("ike", `IKEv2 · ${Vh[e.exchange]} ${e.response ? "response" : "request"}`);
  e.nonEsp &&
    t.field("Non-ESP marker", "0x00000000", () => t.u32(0), {
      note: "Four zero bytes: an IKE message, not an ESP packet (they share port 4500).",
    });
  const s = new R("x", ""),
    n = [];
  if (e.exchange === 34) {
    (n.push([
      33,
      40,
      34,
      () =>
        s.field(
          "Proposal",
          "IKE: AES-GCM-256, PRF HMAC-SHA-256, Curve25519",
          () => {
            (s.u8(0).u8(0).u16(36).u8(1).u8(1).u8(0).u8(3),
              s.raw([3, 0, 0, 12, 1, 0, 0, 20, 128, 14, 1, 0]),
              s.raw([3, 0, 0, 8, 2, 0, 0, 5]),
              s.raw([0, 0, 0, 8, 4, 0, 0, 31]));
          },
          {
            depth: 1,
            note: e.response
              ? "The one the server chose from the laptop’s offer."
              : "What the laptop offers; a real client often offers several.",
          },
        ),
    ]),
      n.push([
        34,
        40,
        40,
        () => {
          (s.field("DH group", "31 (Curve25519)", () => s.u16(31).u16(0), { depth: 1 }),
            s.field("Key data", "32 bytes", () => s.unknown(32), {
              depth: 1,
              hidden: !0,
              note: "This side’s public key. From the two, both work out the same secret.",
            }));
        },
      ]),
      n.push([40, 36, 41, () => s.field("Nonce", "32 random bytes", () => s.unknown(32), { depth: 1, hidden: !0 })]));
    for (const [a, r, i] of [
      [16388, "NAT_DETECTION_SOURCE_IP", 41],
      [16389, "NAT_DETECTION_DESTINATION_IP", 0],
    ])
      n.push([
        41,
        28,
        i,
        () => {
          (s.field("Notify", `${a} (${r})`, () => s.u8(0).u8(0).u16(a), { depth: 1 }),
            s.field("Hash", "20 bytes", () => s.unknown(20), {
              depth: 1,
              hidden: !0,
              note: i
                ? "A hash of the SPIs and the address and port this side sent from. If what arrives doesn’t match, a NAT changed it on the way."
                : "The same for the address and port it sent to.",
            }));
        },
      ]);
  } else
    n.push([
      46,
      e.sealed + 28,
      e.first,
      () => {
        (s.field("IV", "8 bytes", () => s.unknown(8), { depth: 1, hidden: !0 }),
          s.field("Encrypted payloads", `${e.sealed} bytes`, () => s.unknown(e.sealed), {
            depth: 1,
            hidden: !0,
            note: "Everything else in this message, encrypted with the keys from IKE_SA_INIT.",
          }),
          Ot(s, e.inner, 2),
          s.field("Integrity check", "16 bytes", () => s.unknown(16), { depth: 1, hidden: !0 }));
      },
    ]);
  const o = 28 + n.reduce((a, [, r]) => a + r, 0);
  (t.field("Initiator SPI", _(e.spiI, 16), () => t.u64(e.spiI), {
    note: "Picked by the laptop: which IKE session this is.",
    example: !0,
  }),
    t.field("Responder SPI", e.spiR ? _(e.spiR, 16) : "0 (not known yet)", () => t.u64(e.spiR ?? 0), {
      example: !!e.spiR,
    }),
    t.field("Next payload", `${n[0][0]} (${Ui[n[0][0]]})`, () => t.u8(n[0][0])),
    t.field("Version", "2.0", () => t.u8(32)),
    t.field("Exchange type", `${e.exchange} (${Vh[e.exchange]})`, () => t.u8(e.exchange)),
    t.field("Flags", e.response ? "0x20 (response)" : "0x08 (initiator)", () => t.u8(e.response ? 32 : 8)),
    t.field("Message ID", e.exchange === 34 ? 0 : 1, () => t.u32(e.exchange === 34 ? 0 : 1), {
      note: "Each request and its response share a number; the next exchange counts up.",
    }),
    t.field("Length", `${o} bytes`, () => t.u32(o)));
  for (const [a, r, i, c] of n)
    (s.field(`${Ui[a]} payload`, `${r} bytes`, () => {}, { heading: !0 }),
      s.field("Next payload, length", `${i ? `${i} (${Ui[i]})` : "0 (none)"}, ${r} bytes`, () => s.u8(i).u8(0).u16(r), {
        depth: 1,
      }),
      c());
  return t.append(s);
}

function Ag(e) {
  const t = new R("esp", "ESP");
  return (
    t.field("SPI", _(e.spi, 8), () => t.u32(e.spi), {
      note: "Which tunnel (security association) this belongs to; the receiving side chose it during IKE_AUTH.",
      example: !0,
    }),
    t.field("Sequence number", e.seq, () => t.u32(e.seq), {
      note: "Counts up with every packet; one seen before is thrown away.",
    }),
    t.field("IV", "8 bytes", () => t.unknown(8), { hidden: !0, note: "Different for every packet." }),
    t.field("Encrypted data", `${e.sealed} bytes`, () => t.unknown(e.sealed), {
      hidden: !0,
      note: "The whole inner packet, then padding, the pad length and the next header (4: an IPv4 packet).",
    }),
    Ot(t, e.inner),
    t.field("Integrity check", "16 bytes", () => t.unknown(16), {
      hidden: !0,
      note: "Shows any change to the packet.",
    }),
    t
  );
}

const ml = { 9: "PADI", 7: "PADO", 25: "PADR", 101: "PADS", 167: "PADT", 0: "Session" },
  Eg = {
    9: "Active Discovery Initiation: is there an access server out there?",
    7: "Active Discovery Offer: an access server answers.",
    25: "Active Discovery Request: the router picks this server.",
    101: "Active Discovery Session-confirmation: here is the session ID.",
    167: "Active Discovery Terminate: the session is over.",
    0: "Session data: one PPP packet.",
  },
  xg = {
    service: [257, "Service-Name", "The service the router wants; empty means any."],
    ac: [258, "AC-Name", "The access server’s name."],
    host: [
      259,
      "Host-Uniq",
      "A value the router made up. Answers carry it back, so the router can match them to its request.",
    ],
    cookie: [
      260,
      "AC-Cookie",
      "A value the server will recognise when the router asks for it again, so floods of fake requests cost it nothing.",
    ],
  },
  Wu = (e, t) => {
    const s = [];
    for (let n = 0; n < t; n += 4) {
      const o = Ar(`${e} ${n}`);
      s.push(o >>> 24, (o >>> 16) & 255, (o >>> 8) & 255, o & 255);
    }
    return s.slice(0, t);
  };

function yl(e, t, s) {
  const n = new R("pppoe", s);
  return (
    n.field("Version, type", "1, 1", () => n.u8(17)),
    n.field("Code", `${_(e.code, 2)} (${ml[e.code]})`, () => n.u8(e.code), { note: Eg[e.code] }),
    n.field("Session ID", e.session ? _(e.session) : "0 (none yet)", () => n.u16(e.session ?? 0), {
      note: e.session ? "Given by the server in its PADS; every frame of the session carries it." : void 0,
      example: !!e.session,
    }),
    n.field("Length", `${t} bytes`, () => n.u16(t), { note: "What follows this header." }),
    n
  );
}

function Cg(e) {
  const t = new R("tags", "");
  for (const [n, o] of e.tags) {
    const [a, r, i] = xg[n];
    if ((t.field(r, "", () => {}, { heading: !0, note: i }), n === "host" || n === "cookie")) {
      const c = Wu(`${n} pppoe`, n === "host" ? 4 : 16);
      (t.field("Type, length", `${_(a)}, ${c.length}`, () => t.u16(a).u16(c.length), { depth: 1 }),
        t.field("Value", c.map((d) => d.toString(16).padStart(2, "0")).join(""), () => t.raw(c), {
          depth: 1,
          example: !0,
          mono: !0,
        }));
    } else
      (t.field("Type, length", `${_(a)}, ${o.length}`, () => t.u16(a).u16(o.length), { depth: 1 }),
        o
          ? t.field("Value", `"${o}"`, () => t.ascii(o), { depth: 1, mono: !0 })
          : t.field("Value", "empty", () => {}, { depth: 1 }));
  }
  const s = yl(e, t.length, `PPPoE ${ml[e.code]} · ${6 + t.length} bytes`);
  return ((s.summary = `${ml[e.code]}, ${e.tags.length} tags`), s.append(t));
}

const $g = {
    lcp: [49185, "LCP", "Link Control Protocol: the link’s settings."],
    chap: [49699, "CHAP", "Challenge Handshake Authentication Protocol: the login."],
    ipcp: [32801, "IPCP", "IP Control Protocol: the IP address and DNS servers."],
    ip: [33, "IPv4", "An IPv4 packet follows."],
  },
  Lg = {
    1: ["Configure-Request", "The settings this side wants."],
    2: ["Configure-Ack", "Every setting accepted, exactly as asked."],
    3: ["Configure-Nak", "Not these values: here are ones that would be accepted."],
    9: ["Echo-Request", "Is the other side still there?"],
    10: ["Echo-Reply", "Still here."],
  },
  Ig = {
    1: ["Challenge", "A random value for the router to prove its password with."],
    2: ["Response", "The proof, and who is logging in."],
    3: ["Success", "The login worked."],
  };

function Rg(e, t, [s, n]) {
  (s === "mru" &&
    e.field("Maximum-Receive-Unit", `${n} bytes`, () => e.u8(1).u8(4).u16(n), {
      depth: 1,
      note: "The largest packet this side will take: 1,500 bytes of Ethernet minus PPPoE’s 8.",
    }),
    s === "auth" &&
      e.field("Authentication-Protocol", "CHAP with MD5", () => e.u8(3).u8(5).u16(49699).u8(5), {
        depth: 1,
        note: "How the server wants the router to log in.",
      }),
    s === "magic" &&
      e.field("Magic-Number", _(n, 8), () => e.u8(5).u8(6).u32(n), {
        depth: 1,
        example: !0,
        note: "Random. Seeing its own number come back would mean the line loops back on itself.",
      }),
    s === "ip" &&
      e.field("IP-Address", n, () => e.u8(3).u8(6).raw(xe(n)), {
        depth: 1,
        note:
          n === "0.0.0.0"
            ? "Zero: “please give me an address”."
            : t === "own"
              ? "The address of the server’s end of the link."
              : "The address for the router.",
      }),
    s === "dns1" &&
      e.field("Primary-DNS-Address", n, () => e.u8(129).u8(6).raw(xe(n)), {
        depth: 1,
        note: n === "0.0.0.0" ? "Zero: “which DNS server should I use?”" : void 0,
      }),
    s === "dns2" && e.field("Secondary-DNS-Address", n, () => e.u8(131).u8(6).raw(xe(n)), { depth: 1 }));
}

function Yh(e) {
  const t = e.lcp ? "lcp" : e.chap ? "chap" : e.ipcp ? "ipcp" : "ip",
    [s, n, o] = $g[t],
    a = new R("ppp", "");
  if ((a.field("Protocol", `${_(s)} (${n})`, () => a.u16(s), { note: o }), t === "ip"))
    return ((a.name = "PPP · 2 bytes"), a);
  const r = e[t],
    i = new R("body", "");
  let c;
  if (t === "chap") {
    const [d, p] = Ig[r.code];
    ((c = d),
      i.field("Code", `${r.code} (${d})`, () => i.u8(r.code), { note: p }),
      i.field("Identifier", r.id, () => i.u8(r.id), {
        note: r.code === 1 ? "The response must carry the same number." : "The number of the challenge this answers.",
      }));
    const u = i.length;
    if ((i.field("Length", "", () => i.u16(0)), r.code === 1 || r.code === 2)) {
      const y = Wu(`chap ${r.code} ${r.id}`, 16);
      (i.field("Value size", "16 bytes", () => i.u8(16)),
        i.field("Value", y.map((T) => T.toString(16).padStart(2, "0")).join(""), () => i.raw(y), {
          example: !0,
          mono: !0,
          note:
            r.code === 1
              ? "Random, new for every login."
              : "MD5 of the identifier, the password and the challenge: it proves the password without sending it.",
        }),
        i.field("Name", `"${r.name}"`, () => i.ascii(r.name), {
          mono: !0,
          note: r.code === 1 ? "The server’s name." : "The username the provider gave.",
        }));
    } else
      r.message &&
        i.field("Message", `"${r.message}"`, () => i.ascii(r.message), {
          mono: !0,
          note: "Text for people to read; any words will do.",
        });
    ((i.bytes[u] = i.length >> 8),
      (i.bytes[u + 1] = i.length & 255),
      (i.fields.find((y) => y.name === "Length").value = `${i.length} bytes`));
  } else {
    const [d, p] = Lg[r.code];
    ((c = d),
      i.field("Code", `${r.code} (${d})`, () => i.u8(r.code), { note: p }),
      i.field("Identifier", r.id, () => i.u8(r.id), {
        note:
          r.code === 1 || r.code === 9
            ? "The answer carries the same number."
            : "The number of the request this answers.",
      }));
    const u = (r.opts ?? []).reduce((T, [m]) => T + { mru: 4, auth: 5, magic: 6, ip: 6, dns1: 6, dns2: 6 }[m], 0),
      y = 4 + u + (r.magic !== void 0 ? 4 : 0);
    if (
      (i.field("Length", `${y} bytes`, () => i.u16(y)),
      r.magic !== void 0 && i.field("Magic-Number", _(r.magic, 8), () => i.u32(r.magic), { example: !0 }),
      r.opts?.length)
    ) {
      i.field("Options", `${u} bytes`, () => {}, { heading: !0 });
      for (const T of r.opts) Rg(i, r.own ? "own" : "peer", T);
    }
  }
  return (a.append(i), (a.name = `PPP ${n} ${c} · ${a.length} bytes`), (a.summary = `${n} ${c}`), a);
}

const Ki = (e) => e.proto.replace(" (TLS)", "").replace("-DATA", " data"),
  Ng = {
    handshake: [22, "Handshake"],
    ccs: [20, "Change Cipher Spec"],
    appdata: [23, "Application Data"],
    alert: [21, "Alert"],
  };

function Dg(e, t) {
  const s = new R("tls", `TLS 1.3 · ${e.length} record${e.length > 1 ? "s" : ""}`);
  for (const n of e) {
    const [o, a] = Ng[n.type],
      r = n.length;
    if (
      (s.field("Record", `${a}, ${r.toLocaleString("en-US")} byte${r === 1 ? "" : "s"}`, () => {}, { heading: !0 }),
      s.field("Content type", `${o} (${a})`, () => s.u8(o), {
        depth: 1,
        note: n.inner
          ? "Every encrypted record says Application Data on the outside; the real type is inside."
          : void 0,
      }),
      s.field("Version", n.legacy ? "0x0301 (TLS 1.0)" : "0x0303 (TLS 1.2)", () => s.u16(n.legacy ? 769 : 771), {
        depth: 1,
        note: n.legacy
          ? "A Client Hello’s record says TLS 1.0 so old middleboxes let it through; the real versions are offered inside."
          : "TLS 1.3 records say 1.2 on the outside, for compatibility.",
      }),
      s.field("Length", r.toLocaleString("en-US"), () => s.u16(r), { depth: 1 }),
      n.type === "ccs")
    )
      s.field("Change cipher spec", "1", () => s.u8(1), {
        depth: 1,
        note: "Has no job in TLS 1.3; sent so middleboxes see a familiar handshake.",
      });
    else if (n.hello) {
      const i = n.hello;
      (s.field("Handshake type", `${i.type} (${i.name})`, () => s.u8(i.type), { depth: 1 }),
        s.field("Length", (r - 4).toLocaleString("en-US"), () => s.u24(r - 4), { depth: 1 }),
        s.field("Contents", `${(r - 4).toLocaleString("en-US")} bytes`, () => s.unknown(r - 4), {
          depth: 1,
          hidden: !0,
          note: i.note,
        }));
      for (const [c, d] of i.fields) s.field(c, d, () => {}, { depth: 2 });
    } else if (
      (s.field("Encrypted data", `${r.toLocaleString("en-US")} bytes`, () => s.unknown(r), {
        depth: 1,
        hidden: !0,
        note: "Ciphertext, ending in a 16-byte tag that shows any change. Only the two ends can read it.",
      }),
      n.inner)
    ) {
      s.field("Inside", n.inner.what, () => {}, { depth: 2, inside: !0 });
      for (const i of n.inner.text ?? []) s.field("", `${_u(i)}␍␊`, () => {}, { depth: 3, inside: !0, mono: !0 });
    }
  }
  return s;
}

function Og(e) {
  const t = new R("ssh", "SSH");
  if (e.sealed)
    return (
      (t.name = "SSH · encrypted packet"),
      t.field("Encrypted packet", `${e.sealed} bytes`, () => t.unknown(e.sealed), {
        hidden: !0,
        note: "With chacha20-poly1305 even the length is encrypted; a 16-byte tag at the end shows any change.",
      }),
      t.field("Inside", e.inside, () => {}, { depth: 1, inside: !0 }),
      t
    );
  const s = new R("x", ""),
    n = (r, i, c = 1) =>
      s.field(r, i.length > 60 ? `${i.slice(0, 57)}…` : i, () => s.u32(i.length).ascii(i), { depth: c, mono: !0 });
  if (e.msg === "kexinit") {
    (s.field("Message", "20 (KEXINIT)", () => s.u8(20)),
      s.field("Cookie", "16 random bytes", () => s.unknown(16), { depth: 1, hidden: !0 }));
    const r = [
      ["Key exchange", e.kex],
      ["Host keys", e.hostkeys],
      ["Ciphers, out", e.ciphers],
      ["Ciphers, in", e.ciphers],
      ["MACs, out", e.macs],
      ["MACs, in", e.macs],
      ["Compression, out", e.compression],
      ["Compression, in", e.compression],
      ["Languages, out", []],
      ["Languages, in", []],
    ];
    for (const [i, c] of r) n(i, c.join(","));
    (s.field("First packet follows", "0", () => s.u8(0), { depth: 1 }),
      s.field("Reserved", "0", () => s.u32(0), { depth: 1 }));
  } else
    e.msg === "ecdh_init"
      ? (s.field("Message", "30 (KEX_ECDH_INIT)", () => s.u8(30)),
        s.field("Public keys", `${e.q} bytes (sntrup761 1,158 + X25519 32)`, () => s.u32(e.q).unknown(e.q), {
          depth: 1,
          hidden: !0,
        }))
      : e.msg === "ecdh_reply"
        ? (s.field("Message", "31 (KEX_ECDH_REPLY)", () => s.u8(31)),
          s.field("Host key", `${e.ks} bytes: ssh-ed25519 public key`, () => s.u32(e.ks).unknown(e.ks), {
            depth: 1,
            hidden: !0,
          }),
          s.field(
            "Server’s half",
            `${e.q} bytes (sntrup761 ciphertext 1,039 + X25519 32)`,
            () => s.u32(e.q).unknown(e.q),
            { depth: 1, hidden: !0 },
          ),
          s.field(
            "Signature",
            `${e.sig} bytes: ssh-ed25519 signature over the exchange`,
            () => s.u32(e.sig).unknown(e.sig),
            { depth: 1, hidden: !0 },
          ))
        : e.msg === "newkeys" &&
          s.field("Message", "21 (NEWKEYS)", () => s.u8(21), { note: "From the next packet on, this side encrypts." });
  let o = 8 - ((5 + s.length) % 8);
  (o < 4 && (o += 8),
    t.field("Packet length", 1 + s.length + o, () => t.u32(1 + s.length + o), { note: "Bytes after this field." }),
    t.field("Padding length", o, () => t.u8(o), {
      note: "Random padding brings the packet to a multiple of 8 bytes.",
    }));
  const a = t.length;
  t.raw(s.bytes);
  for (const r of s.fields) t.fields.push({ ...r, from: r.from + a, to: r.to + a });
  return (t.field("Padding", `${o} random bytes`, () => t.unknown(o), { hidden: !0 }), t);
}

const Mg = {
    RRSIG: "A signature over the records above it, made with the zone’s private key.",
    DNSKEY: "One of the zone’s public keys; whoever checks a signature needs it.",
    DS: "A hash of the child zone’s key-signing key, kept and signed by the parent zone.",
  },
  Bi = { A: 1, NS: 2, MX: 15, AAAA: 28, OPT: 41, DS: 43, RRSIG: 46, DNSKEY: 48 };

function qg(e) {
  const t = new R("dns", "DNS"),
    s = new Map(),
    n = (m) => {
      const w = m.split(".");
      for (let k = 0; k < w.length; k++) {
        const A = w.slice(k).join(".");
        if (s.has(A)) return t.u16(49152 | s.get(A));
        (t.length < 16383 && s.set(A, t.length), t.u8(w[k].length).ascii(w[k]));
      }
      t.u8(0);
    },
    o = (m) => {
      for (const w of m.split(".")) t.u8(w.length).ascii(w);
      t.u8(0);
    },
    a = (e.response ? 32768 : 0) | (e.aa ? 1024 : 0) | (e.rd ? 256 : 0) | (e.ra ? 128 : 0) | (e.ad ? 32 : 0),
    r = [
      e.response ? "response" : "query",
      e.aa && "AA (authoritative)",
      e.rd && "RD (recursion desired)",
      e.ra && "RA (recursion available)",
      e.ad && "AD (authenticated data)",
    ].filter(Boolean),
    i = (m) => m ?? [],
    c = i(e.ar).length + (e.edns ? 1 : 0);
  (t.field("Transaction ID", _(e.id), () => t.u16(e.id), {
    note: "Picked at random; the answer must carry the same one.",
    example: !0,
  }),
    t.field("Flags", `${_(a)}: ${r.join(", ")}`, () => t.u16(a)),
    t.field("Questions", 1, () => t.u16(1)),
    t.field("Answers", i(e.an).length, () => t.u16(i(e.an).length)),
    t.field("Authority records", i(e.ns).length, () => t.u16(i(e.ns).length)),
    t.field("Additional records", c, () => t.u16(c)));
  const [d, p] = e.q;
  t.field("Question", `${d}, type ${p}, class IN`, () => {
    (n(d), t.u16(Bi[p]).u16(1));
  });
  const u = (m) => new Date(m * 1e3).toISOString().slice(0, 10),
    y = {
      MX: (m) => `${m[0]} ${m[1]}`,
      DNSKEY: (m) => `${m.flags} (${m.flags === 257 ? "key-signing key" : "zone-signing key"} ${m.tag}), ECDSA P-256`,
      DS: (m) => `key ${m.tag}, SHA-256 digest`,
      RRSIG: (m) => `${m.covered}, signed by ${m.signer} key ${m.tag}, valid ${u(m.inception)} to ${u(m.expiration)}`,
    },
    T = (m, [w, k, A, N]) => {
      const L = y[k] ? y[k](N) : N;
      t.field(
        m,
        `${w} ${k} ${L} (TTL ${A.toLocaleString("en-US")} s)`,
        () => {
          (n(w), t.u16(Bi[k]).u16(1).u32(A));
          const Q = t.length;
          (t.u16(0),
            k === "A"
              ? t.raw(xe(N))
              : k === "AAAA"
                ? t.raw(es(N))
                : k === "NS"
                  ? n(N)
                  : k === "MX"
                    ? (t.u16(N[0]), n(N[1]))
                    : k === "DNSKEY"
                      ? t.u16(N.flags).u8(3).u8(13).unknown(64)
                      : k === "DS"
                        ? t.u16(N.tag).u8(13).u8(2).unknown(32)
                        : k === "RRSIG" &&
                          (t
                            .u16(Bi[N.covered])
                            .u8(13)
                            .u8(N.labels)
                            .u32(N.ttl)
                            .u32(N.expiration)
                            .u32(N.inception)
                            .u16(N.tag),
                          o(N.signer),
                          t.unknown(64)));
          const ne = t.length - Q - 2;
          ((t.bytes[Q] = ne >> 8), (t.bytes[Q + 1] = ne & 255));
        },
        { example: e.exampleTtl && m === "Answer", note: Mg[k] },
      );
    };
  return (
    i(e.an).forEach((m) => T("Answer", m)),
    i(e.ns).forEach((m) => T("Authority", m)),
    i(e.ar).forEach((m) => T("Additional", m)),
    e.edns &&
      t.field(
        "EDNS",
        `UDP size ${e.edns.size}, DNSSEC OK = ${e.edns.do ? 1 : 0}`,
        () =>
          t
            .u8(0)
            .u16(41)
            .u16(e.edns.size)
            .u32(e.edns.do ? 32768 : 0)
            .u16(0),
        {
          note: e.edns.do
            ? "Says how big a UDP answer can be, and DNSSEC OK: send the signatures too."
            : "Says how big a UDP answer can be. DNSSEC signatures are not asked for here, to keep the lesson short; a validating resolver like 8.8.8.8 does ask for them.",
        },
      ),
    t
  );
}

const jh = ["", "Discover", "Offer", "Request", "Decline", "ACK", "NAK", "Release", "Inform"],
  Hg = {
    1: ["Subnet mask", "ip"],
    3: ["Router", "ip"],
    6: ["DNS server", "ip"],
    12: ["Host name", "text"],
    28: ["Broadcast address", "ip"],
    50: ["Requested address", "ip"],
    51: ["Lease time", "secs"],
    53: ["Message type", "type"],
    54: ["Server identifier", "ip"],
    55: ["Parameters wanted", "list"],
    58: ["Renewal time (T1)", "secs"],
    59: ["Rebinding time (T2)", "secs"],
    60: ["Vendor class", "text"],
    61: ["Client identifier", "mac"],
    81: ["Client FQDN", "fqdn"],
  };

function Fg(e) {
  const t = new R("dhcp", `DHCP ${jh[e.options.find(([n]) => n === 53)[1]]}`),
    s = (n, o, a) => t.field(n, o, () => t.raw(xe(o)), { note: a });
  (t.field("Message", e.op === 1 ? "1 (request, from a client)" : "2 (reply, from a server)", () => t.u8(e.op)),
    t.field("Hardware", "Ethernet, 6-byte addresses", () => t.u8(1).u8(6)),
    t.field("Hops", "0", () => t.u8(0)),
    t.field("Transaction ID", _(e.xid, 8), () => t.u32(e.xid), {
      note: "Chosen by the client; every reply repeats it.",
    }),
    t.field("Seconds", "0", () => t.u16(0)),
    t.field("Flags", "0x0000 (unicast replies are fine)", () => t.u16(0), {
      note: "Broadcast flag off: the server may send straight to the client’s MAC address.",
    }),
    s("Client address", e.ciaddr ?? "0.0.0.0", "Filled in only when the client already has an address (renewing)."),
    s("Your address", e.yiaddr ?? "0.0.0.0", "The address the server is giving out."),
    s("Next server", e.siaddr ?? "0.0.0.0"),
    s("Relay agent", "0.0.0.0"),
    t.field("Client MAC", pe.laptop, () => t.raw(ts(pe.laptop)).raw(Array(10).fill(0)), { example: !0 }),
    t.field("Server name, boot file", "empty", () => t.raw(Array(192).fill(0))),
    t.field("Magic cookie", "99.130.83.99 (DHCP)", () => t.raw([99, 130, 83, 99]), {
      note: "Marks the options that follow as DHCP.",
    }));
  for (const [n, o] of e.options) {
    const [a, r] = Hg[n],
      i =
        r === "type"
          ? `${o} (${jh[o]})`
          : r === "secs"
            ? `${o.toLocaleString("en-US")} s (${o / 3600} h)`
            : r === "list"
              ? o.join(", ")
              : r === "mac"
                ? `01 ${pe.laptop}`
                : o;
    t.field(
      `Option ${n}`,
      `${a}: ${i}`,
      () => {
        (t.u8(n),
          r === "ip"
            ? t.u8(4).raw(xe(o))
            : r === "type"
              ? t.u8(1).u8(o)
              : r === "secs"
                ? t.u8(4).u32(o)
                : r === "text"
                  ? t.u8(o.length).ascii(o)
                  : r === "list"
                    ? t.u8(o.length).raw(o)
                    : r === "mac"
                      ? t.u8(7).u8(1).raw(ts(pe.laptop))
                      : r === "fqdn" &&
                        t
                          .u8(3 + o.length)
                          .u8(0)
                          .u8(0)
                          .u8(0)
                          .ascii(o));
      },
      { example: ["text", "list", "fqdn"].includes(r) },
    );
  }
  if ((t.field("End", "255", () => t.u8(255)), t.length < 300)) {
    const n = 300 - t.length;
    t.field("Padding", `${n} zero bytes, up to the 300-byte minimum`, () => t.raw(Array(n).fill(0)));
  }
  return t;
}

function Ug(e) {
  const t = e.codec ?? "opus",
    s = t === "h264",
    n = new R("rtp", s ? "RTP + video" : "RTP + audio"),
    o = {
      opus: `${e.pt} (Opus, agreed when the call was set up)`,
      pcmu: `${e.pt} (PCMU: G.711 μ-law, the classic phone codec)`,
      h264: `${e.pt} (H.264, as the camera’s description said)`,
    },
    a = {
      opus: "Audio clock at 48,000 per second: +960 per 20 ms frame.",
      pcmu: "Audio clock at 8,000 per second: +160 per 20 ms of sound.",
      h264: "Video clock at 90,000 per second; every packet of one frame has the same value.",
    };
  if (
    (n.field("Version etc.", "2, no padding, no extension, no CSRCs", () => n.u8(128)),
    n.field("Marker, payload type", `${e.marker ? 1 : 0}, ${o[t]}`, () => n.u8((e.marker ? 128 : 0) | e.pt), {
      example: !0,
      note: s
        ? e.marker
          ? "Marker set: the last packet of a frame."
          : "Marker clear: more of this frame follows."
        : void 0,
    }),
    n.field("Sequence number", e.seq, () => n.u16(e.seq), {
      note: "Counts up by one per packet, so the app can spot a missing or late one.",
      example: !0,
    }),
    n.field("Timestamp", e.ts, () => n.u32(e.ts), { note: a[t], example: !0 }),
    n.field("SSRC", _(e.ssrc, 8), () => n.u32(e.ssrc), {
      note: s ? "Identifies this video stream." : "Identifies this audio stream.",
      example: !0,
    }),
    t === "opus" &&
      n.field("Audio", `${e.audio} bytes of Opus audio (20 ms)`, () => n.unknown(e.audio), { hidden: !0 }),
    t === "pcmu" &&
      n.field("Audio", `${e.audio} bytes of G.711 audio (20 ms, one byte per sample)`, () => n.unknown(e.audio), {
        hidden: !0,
      }),
    s)
  ) {
    n.field("FU indicator", "0x7c (fragment of a frame)", () => n.u8(124), {
      note: "Fragmentation unit: one piece of a frame too big for one packet.",
    });
    const r = (e.start ? 128 : 0) | (e.end ? 64 : 0) | 5;
    (n.field(
      "FU header",
      `${_(r, 2)} (${e.start ? "first piece" : e.end ? "last piece" : "middle piece"} of a key frame)`,
      () => n.u8(r),
      { note: "Type 5: a key frame (IDR), a whole picture the decoder can start from." },
    ),
      n.field("Video", `${e.video} bytes of the key frame`, () => n.unknown(e.video), { hidden: !0 }));
  }
  return n;
}

function Kg(e) {
  const t = new R("mpegts", "MPEG-TS · 7 packets");
  return (
    t.field("Sync byte", "0x47", () => t.u8(71), {
      note: "Every transport stream packet starts with 0x47, so the receiver can find where packets begin.",
    }),
    t.field("Flags, PID", `${_(e.pid, 4)} (PID ${e.pid}: video)`, () => t.u16(e.pid), {
      note: "Which stream the packet belongs to: the channel’s video, its audio, or the tables that list them.",
      example: !0,
    }),
    t.field("Payload, counter", `${_(16 | e.cc, 2)} (payload only, counter ${e.cc})`, () => t.u8(16 | e.cc), {
      note: "Counts 0 to 15 for each PID, so a lost packet shows up as a gap.",
      example: !0,
    }),
    t.field("Video", "184 bytes of the channel’s video", () => t.unknown(184), { hidden: !0 }),
    t.field("More packets", "6 × 188 bytes: video and audio", () => t.unknown(1128), {
      hidden: !0,
      note: "Six more transport stream packets, each with its own 4-byte header.",
    }),
    t
  );
}

const Bo = pe.lan,
  zh = [0, 15, 172, 4],
  Bg = { 1: "802.1X (logins checked by a RADIUS server)", 2: "PSK (a shared password)", 8: "SAE (WPA3)" },
  _g = {
    "assoc-req": [0, "Association Request"],
    "assoc-resp": [16, "Association Response"],
    "probe-req": [64, "Probe Request"],
    "probe-resp": [80, "Probe Response"],
    beacon: [128, "Beacon"],
    auth: [176, "Authentication"],
  },
  Gg = [140, 18, 152, 36, 176, 72, 96, 108];

function wl(e, t) {
  const s = t === 8 ? 192 : 0;
  (e.field("RSN", `WPA${t === 8 ? 3 : 2}: CCMP, ${t === 8 ? "SAE" : t === 1 ? "802.1X" : "PSK"}`, () => {}, {
    heading: !0,
    note: "Robust Security Network: how this network is protected.",
  }),
    e.field("Element ID, length", "48, 20 bytes", () => e.u8(48).u8(20), { depth: 1 }),
    e.field("Version", "1", () => e.u16le(1), { depth: 1 }),
    e.field("Group cipher", "CCMP (AES)", () => e.raw(zh), {
      depth: 1,
      note: "Encrypts broadcasts, which every device on the network can read.",
    }),
    e.field("Pairwise cipher", "1: CCMP (AES)", () => e.u16le(1).raw(zh), {
      depth: 1,
      note: "Encrypts each device’s own traffic, with keys only it and the access point have.",
    }),
    e.field("Key management", `1: ${Bg[t]}`, () => e.u16le(1).raw([0, 15, 172, t]), { depth: 1 }),
    e.field("Capabilities", s ? "0x00c0: management frame protection required" : "0x0000", () => e.u16le(s), {
      depth: 1,
      note: s ? "Disconnect messages and other management frames are signed, so they can’t be forged." : void 0,
    }));
}

function Wg(e, t) {
  const s = new R("mgmt", t),
    n = () =>
      s.field("SSID", `"${e.ssid}"`, () => s.u8(0).u8(e.ssid.length).ascii(e.ssid), {
        mono: !0,
        note: "The network’s name.",
      }),
    o = () =>
      s.field("Supported rates", "6, 9, 12, 18, 24, 36, 48, 54 Mbit/s", () => s.u8(1).u8(8).raw(Gg), {
        note: "Only the oldest, slowest rates; the fast ones are in the elements that follow.",
      }),
    a = (i) => s.field("More elements", `${e.other} bytes`, () => s.unknown(e.other), { hidden: !0, note: i }),
    r = (i) =>
      s.field("Capabilities", "0x0011: access point network, encrypted", () => s.u16le(17), {
        note: "Privacy bit set: joining takes a key.",
        example: i,
      });
  if (e.kind === "beacon" || e.kind === "probe-resp")
    (s.field("Timestamp", `${e.ts.toLocaleString("en-US")} µs`, () => s.u64le(e.ts), {
      note: "The access point’s clock; devices on the network keep theirs in step with it.",
      example: !0,
    }),
      s.field("Beacon interval", "100 TU (102.4 ms)", () => s.u16le(100), {
        note: "A beacon goes out about ten times a second.",
      }),
      r(!1),
      n(),
      o(),
      e.kind === "beacon" &&
        s.field("TIM", "DTIM count 0, period 1", () => s.raw([5, 4, 0, 1, 0, 0]), {
          note: "Tells sleeping devices whether frames are waiting for them.",
        }),
      wl(s, e.akm),
      a("Wi-Fi 4, 5 and 6 capabilities and settings (HT, VHT, HE: channel 36, 80 MHz wide), and vendor extras."));
  else if (e.kind === "probe-req")
    (s.field("SSID", "empty (any network)", () => s.u8(0).u8(0), {
      note: "Any access point may answer. (Devices used to ask for every network they had joined by name, telling anyone listening where they had been.)",
    }),
      o(),
      a("What the laptop’s radio can do: Wi-Fi 4, 5 and 6 capabilities, and vendor extras."));
  else if (e.kind === "auth") {
    const i = e.alg === 3;
    ((s.name = i ? `Authentication · SAE ${e.sae}` : "Authentication · Open System"),
      s.field("Algorithm", i ? "3 (SAE)" : "0 (Open System)", () => s.u16le(e.alg), {
        note: i
          ? "Simultaneous Authentication of Equals: WPA3’s password exchange."
          : "Open: anyone may get this far. The password is checked later, in the 4-way handshake.",
      }),
      s.field("Transaction", i ? `${e.trans} (${e.sae})` : `${e.trans}`, () => s.u16le(e.trans)),
      s.field("Status", "0 (success)", () => s.u16le(0)),
      i && e.sae === "Commit"
        ? (s.field("Group", "19 (256-bit elliptic curve)", () => s.u16le(19)),
          s.field("Scalar", "32 bytes", () => s.unknown(32), {
            hidden: !0,
            note: "Worked out from a random secret and the password.",
          }),
          s.field("Element", "64 bytes", () => s.unknown(64), {
            hidden: !0,
            note: "A point on the curve, also tied to the password. Recording the scalar and element doesn’t let anyone test password guesses afterwards.",
          }))
        : i &&
          (s.field("Send-confirm", "1", () => s.u16le(1)),
          s.field("Confirm", "32 bytes", () => s.unknown(32), {
            hidden: !0,
            note: "Proves this side worked out the same key, without giving it away.",
          })));
  } else
    e.kind === "assoc-req"
      ? (r(!0),
        s.field("Listen interval", "10 beacons", () => s.u16le(10), {
          note: "How often the laptop wakes to check for waiting frames when saving power.",
          example: !0,
        }),
        n(),
        o(),
        wl(s, e.akm),
        a("What the laptop’s radio can do (Wi-Fi 4, 5 and 6), and vendor extras."))
      : e.kind === "assoc-resp" &&
        (r(!1),
        s.field("Status", "0 (success)", () => s.u16le(0)),
        s.field("Association ID", "1", () => s.u16le(49153), {
          note: "The laptop’s number at this access point (the top two bits are always set).",
          example: !0,
        }),
        o(),
        a("The settings the access point uses (Wi-Fi 4, 5 and 6), and vendor extras."));
  return s;
}

function Vg(e) {
  const t = new R("llc", "LLC/SNAP · 8 bytes");
  if (
    (t.field("LLC", "AA AA 03 (SNAP)", () => t.raw([170, 170, 3])),
    t.field("Organization", "00 00 00", () => t.raw([0, 0, 0])),
    t.field("Type", "0x888e (802.1X authentication)", () => t.u16(34958), {
      note: "What follows: plays the part an Ethernet type field does on a cable.",
    }),
    e.eap)
  ) {
    const p = Gu(e.eap),
      u = new R("eapol", "EAPOL · 4 bytes");
    return (
      u.field("Version", e.from === "ap" ? "2" : "1", () => u.u8(e.from === "ap" ? 2 : 1), { example: !0 }),
      u.field("Type", "0 (EAP packet)", () => u.u8(0), {
        note: "Carries an EAP message. The access point copies it into a RADIUS packet for the server, and back.",
      }),
      u.field("Length", `${p.length} bytes`, () => u.u16(p.length)),
      [t, u, p]
    );
  }
  const s = e.msg,
    n = s === 1 || s === 3,
    a =
      (e.sae ? 0 : 2) |
      8 |
      (s === 3 ? 64 : 0) |
      (n ? 128 : 0) |
      (s > 1 ? 256 : 0) |
      (s > 2 ? 512 : 0) |
      (s === 3 ? 4096 : 0),
    r = [
      "pairwise",
      s === 3 && "install",
      n && "ACK",
      s > 1 && "MIC",
      s > 2 && "secure",
      s === 3 && "key data encrypted",
    ].filter(Boolean),
    i = s === 2 ? 22 : s === 3 ? e.keyData : 0,
    c = 95 + i,
    d = new R("eapol", `EAPOL-Key · message ${s} of 4`);
  return (
    d.field("Version", n ? "2" : "1", () => d.u8(n ? 2 : 1), { example: !0 }),
    d.field("Type", "3 (Key)", () => d.u8(3)),
    d.field("Length", `${c} bytes`, () => d.u16(c)),
    d.field("Descriptor type", "2 (RSN)", () => d.u8(2)),
    d.field("Key information", `${_(a)}: ${r.join(", ")}`, () => d.u16(a), {
      note: [
        "",
        "ACK: the laptop must answer.",
        "MIC: this message carries a check value.",
        "Install: start using the keys. The group key comes encrypted.",
        "Secure: the keys are in place.",
      ][s],
    }),
    d.field("Key length", n ? "16 bytes" : "0", () => d.u16(n ? 16 : 0), {
      note: n ? "The pairwise key is 16 bytes (AES-128)." : void 0,
    }),
    d.field("Replay counter", s < 3 ? 1 : 2, () => d.u64(s < 3 ? 1 : 2), {
      note: "Counts up with each message from the access point; an old one sent again is ignored.",
    }),
    s === 4
      ? d.field("Nonce", "zeros", () => d.raw(Array(32).fill(0)))
      : d.field(n ? "ANonce" : "SNonce", "32 random bytes", () => d.unknown(32), {
          hidden: !0,
          note: n
            ? "A random number from the access point."
            : "A random number from the laptop. From both numbers, both MAC addresses and the key that comes from the password, each side works out the same session keys.",
        }),
    d.field("Key IV", "zeros", () => d.raw(Array(16).fill(0))),
    d.field("Key RSC", "zeros", () => d.raw(Array(8).fill(0)), {
      note: s === 3 ? "Where the group key’s packet numbers start." : void 0,
    }),
    d.field("Reserved", "zeros", () => d.raw(Array(8).fill(0))),
    s === 1
      ? d.field("MIC", "zeros", () => d.raw(Array(16).fill(0)), { note: "No keys yet, so nothing to check with." })
      : d.field("MIC", "16 bytes", () => d.unknown(16), {
          hidden: !0,
          note: "Worked out with the new keys: it proves the sender knows the password, and that the message wasn’t changed.",
        }),
    d.field("Key data length", `${i} bytes`, () => d.u16(i)),
    s === 2 && wl(d, e.akm ?? (e.sae ? 8 : 2)),
    s === 3 &&
      (d.field("Key data", `${i} bytes`, () => d.unknown(i), {
        hidden: !0,
        note: "Encrypted with a key from the handshake.",
      }),
      Ot(d, [
        "The access point’s RSN element",
        "GTK: the group key, for broadcasts",
        ...(e.sae ? ["IGTK: the key that signs broadcast management frames"] : []),
      ])),
    [t, d]
  );
}

function Yg(e, t) {
  const s = t.from === "sta",
    n = _g[t.kind],
    [o, a] = n ?? [136, "QoS Data"],
    r = t.kind === "beacon" || t.kind === "probe-req" ? pe.all : s ? Bo : pe.laptop,
    i = s ? pe.laptop : Bo,
    c = t.kind === "data",
    d = n ? 0 : (s ? 1 : 2) | (c ? 64 : 0),
    p = new R("wlan", "");
  (p.field("Frame type", `${n ? "Management" : "Data"}, ${a}`, () => p.u8(o)),
    p.field(
      "Flags",
      d
        ? `${_(d, 2)} (${[c && "protected", s ? "to the access point" : "from the access point"].filter(Boolean).join(", ")})`
        : "0x00",
      () => p.u8(d),
      { note: c ? "Protected: what follows the header is encrypted." : void 0 },
    ),
    p.field("Duration", `${t.duration ?? 0} µs`, () => p.u16le(t.duration ?? 0), {
      note: t.duration
        ? "How long the channel stays booked for this exchange; other devices wait."
        : "Nobody acknowledges a broadcast, so nothing is booked.",
      example: !!t.duration,
    }));
  const u = (T, m, w) => p.field(T, m, () => p.raw(ts(m)), { note: w, example: m !== pe.all });
  (u("Receiver", r, r === pe.all ? "Broadcast: every device in range listens." : "The radio this frame is for."),
    u("Transmitter", i, s ? "The laptop’s Wi-Fi card." : "The access point."),
    n
      ? u("BSSID", Bo, "The access point’s own address: which network this is about.")
      : s
        ? u(
            "Destination",
            t.dst ?? Bo,
            t.dst === pe.all
              ? "Where the access point should pass it on to: everyone on the network."
              : "The access point itself.",
          )
        : u("Source", Bo, "Sent by the access point itself."),
    p.field("Sequence number", t.seq, () => p.u16le(t.seq << 4), {
      note: "Lets the receiver spot a repeat when a frame is sent again.",
      example: !0,
    }),
    n ||
      p.field("QoS control", `TID ${t.tid ?? 7}`, () => p.u16le(t.tid ?? 7), {
        note: t.tid === void 0 ? "Priority 7, the highest: the handshake goes first." : void 0,
        example: !0,
      }),
    (p.name = `802.11 · ${p.length} bytes`),
    (p.summary = `${i} → ${r}`));
  const y = [p];
  if (n) y.push(Wg(t, a));
  else if (t.kind === "eapol") y.push(...Vg(t));
  else {
    const T = new R("ccmp", "CCMP · encrypted");
    (T.field(
      "CCMP header",
      `packet number ${t.pn}, key 0`,
      () => T.raw([t.pn & 255, (t.pn >> 8) & 255, 0, 32, 0, 0, 0, 0]),
      { note: "Counts up with every frame; one seen before is thrown away." },
    ),
      T.field("Encrypted data", `${t.sealed} bytes`, () => T.unknown(t.sealed), { hidden: !0 }),
      Ot(T, t.inner),
      T.field("MIC", "8 bytes", () => T.unknown(8), { hidden: !0, note: "Shows any change to the frame." }),
      y.push(T));
  }
  return {
    index: e,
    at: "Seen over the air, on Wi-Fi channel 36",
    ...Dr(y),
    wifi: !0,
    segments: 1,
    tcp: null,
    messageLength: null,
  };
}

const Qh = {
    133: "Router Solicitation",
    134: "Router Advertisement",
    135: "Neighbor Solicitation",
    136: "Neighbor Advertisement",
  },
  jg = {
    "::": "Unspecified: the laptop has no address it may use yet.",
    "ff02::1": "Every device on this network.",
    "ff02::2": "Every router on this network.",
  },
  Xh = (e) =>
    jg[e] ??
    (e.startsWith("ff02::1:ff")
      ? "Solicited-node multicast: only devices whose address ends in the same 24 bits are listening."
      : e.startsWith("fe80:")
        ? "A link-local address: usable only on this network."
        : void 0);

function zg(e, t) {
  t.mac
    ? e.field(
        t.type === 1 ? "Source link-layer address" : "Target link-layer address",
        t.mac,
        () => e.u8(t.type).u8(1).raw(ts(t.mac)),
        {
          note:
            t.type === 1
              ? "The sender’s MAC address, so nobody has to ask for it."
              : "The answer: the MAC address that goes with the target.",
          example: !0,
        },
      )
    : t.type === 3
      ? e.field(
          "Prefix",
          `${t.prefix}/64, valid ${t.valid.toLocaleString("en-US")} s, preferred ${t.preferred.toLocaleString("en-US")} s`,
          () => e.u8(3).u8(4).u8(64).u8(192).u32(t.valid).u32(t.preferred).u32(0).raw(es(t.prefix)),
          {
            note: "Flags L and A: addresses in this prefix are on this network, and devices may make their own (SLAAC).",
          },
        )
      : t.type === 5
        ? e.field("MTU", `${t.mtu} bytes`, () => e.u8(5).u8(1).u16(0).u32(t.mtu), {
            note: "The largest packet this network carries.",
          })
        : t.type === 25 &&
          e.field(
            "DNS server",
            `${t.dns}, for ${t.lifetime.toLocaleString("en-US")} s`,
            () => e.u8(25).u8(3).u16(0).u32(t.lifetime).raw(es(t.dns)),
            { note: "Recursive DNS server: which resolver to ask, so no DHCP is needed for that either." },
          );
}

function Qg(e, t) {
  const s = t.dst.startsWith("ff"),
    n = s
      ? `33:33:${es(t.dst)
          .slice(12)
          .map((p) => p.toString(16).padStart(2, "0"))
          .join(":")}`
      : t.ethDst,
    o = new R("eth", "Ethernet II · 14 bytes");
  ((o.summary = `${t.ethSrc} → ${n}`),
    o.field("Destination", n, () => o.raw(ts(n)), {
      note: s
        ? "A multicast MAC address: 33:33, then the last four bytes of the IPv6 address."
        : "The device this frame is for.",
      example: !s,
    }),
    o.field("Source", t.ethSrc, () => o.raw(ts(t.ethSrc)), { note: "The sender’s network card.", example: !0 }),
    o.field("Type", "0x86dd (IPv6)", () => o.u16(34525), { note: "What the frame carries." }));
  const a = t.icmp,
    r = new R("icmp6", `ICMPv6 · ${Qh[a.type]}`);
  (r.field("Type", `${a.type} (${Qh[a.type]})`, () => r.u8(a.type)), r.field("Code", "0", () => r.u8(0)));
  const i = r.length;
  (r.field("Checksum", "", () => r.u16(0), { note: "Covers the message and both IPv6 addresses." }),
    a.type === 133 && r.field("Reserved", "0", () => r.u32(0)),
    a.type === 134 &&
      (r.field("Hop limit", "64", () => r.u8(64), { note: "The hop limit devices here should put on their packets." }),
      r.field("Flags", "0x00: M 0, O 0", () => r.u8(0), {
        note: "M: take addresses from DHCPv6. O: take other settings from DHCPv6. Both off: this advertisement has everything.",
      }),
      r.field("Router lifetime", "1,800 s", () => r.u16(1800), {
        note: "How long the laptop may use this router as its way out.",
      }),
      r.field("Reachable time", "0 (not set)", () => r.u32(0)),
      r.field("Retransmit timer", "0 (not set)", () => r.u32(0))),
    a.type === 135 &&
      (r.field("Reserved", "0", () => r.u32(0)),
      r.field("Target", a.target, () => r.raw(es(a.target)), {
        note: a.dad
          ? "The address the laptop wants to use. If anyone answers, it’s taken."
          : "Whose MAC address is wanted.",
      })),
    a.type === 136 &&
      (r.field("Flags", "0x60000000: solicited, override", () => r.u32(1610612736), {
        note: "Solicited: this answers a question. Override: replace any older entry for this address.",
      }),
      r.field("Target", a.target, () => r.raw(es(a.target)))));
  for (const p of a.options ?? []) zg(r, p);
  const c = new R("ip6", "IPv6 · 40 bytes");
  ((c.summary = `${t.src} → ${t.dst}`),
    c.field("Version, class, flow", "6, 0, 0", () => c.u32(1610612736), {
      note: "IPv6, ordinary traffic, no flow label.",
    }),
    c.field("Payload length", `${r.length} bytes`, () => c.u16(r.length), {
      note: "What follows this 40-byte header.",
    }),
    c.field("Next header", "58 (ICMPv6)", () => c.u8(58)),
    c.field("Hop limit", "255", () => c.u8(255), {
      note: "Neighbour discovery must arrive with 255, proof that no router passed it on: it came from this network.",
    }),
    c.field("Source", t.src, () => c.raw(es(t.src)), { note: Xh(t.src) }),
    c.field("Destination", t.dst, () => c.raw(es(t.dst)), { note: Xh(t.dst) }));
  const d = un([...es(t.src), ...es(t.dst), 0, 0, r.length >> 8, r.length & 255, 0, 0, 0, 58, ...r.bytes]);
  return (
    (r.bytes[i] = d >> 8),
    (r.bytes[i + 1] = d & 255),
    (r.fields.find((p) => p.name === "Checksum").value = _(d)),
    {
      index: e,
      at: "Seen on the laptop’s home network",
      ...Dr([o, c, r]),
      ipLength: 40 + r.length,
      segments: 1,
      tcp: null,
      messageLength: null,
    }
  );
}
