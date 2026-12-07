// Frame builder: wraps each packet in Ethernet/IP/TCP/UDP headers with consistent ids, ports and MACs.
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

const Xg = [
  ["F", 1, "FIN"],
  ["S", 2, "SYN"],
  ["R", 4, "RST"],
  ["P", 8, "PSH"],
  ["A", 16, "ACK"],
];

function Zg(e) {
  const t = Xg.filter(([s]) => e.includes(s));
  return { bits: t.reduce((s, [, n]) => s | n, 0), names: t.map(([, , s]) => s).join(", ") };
}

const Zh = (e, t, s, n) => [...xe(e), ...xe(t), 0, s, n >> 8, n & 255];

class Jg {
  constructor(t) {
    ((this.lesson = t),
      (this.alias = new Map()),
      (this.ids = new Map()),
      (this.conns = new Map()),
      (this.pending = []),
      (this.remote = new Map()),
      (this.built = []));
  }
  ipId(t) {
    this.ids.has(t) || this.ids.set(t, Ar(`id ${t}`) & 65535);
    const s = this.ids.get(t);
    return (this.ids.set(t, (s + 1) & 65535), s);
  }
  endpointMac(t, s) {
    this.remote.has(t) || this.remote.set(t, this.remote.size);
    const n = this.remote.get(t);
    return `00:00:5e:00:53:${(s ? 128 + n : 64 + n).toString(16)}`;
  }
  link(t) {
    const { src: s, dst: n } = t;
    if (so(s) || so(n)) {
      const o = n === "255.255.255.255" || n === "Broadcast",
        a = Di[s] ?? Di[qr],
        r = Di[n];
      return {
        at: this.lesson.seenOn ?? "Seen on the laptop’s home network",
        src: a[0],
        dst: o ? pe.all : r ? r[0] : pe.lan,
        srcNote: a[1],
        dstNote: o
          ? "Broadcast: every device on the network receives it."
          : r
            ? r[2]
            : "The router: anything beyond the home network goes to it first.",
      };
    }
    return s === xh
      ? {
          at: "Seen as it leaves the router’s internet side",
          src: pe.wan,
          dst: pe.isp,
          srcNote: "The router’s internet-facing port.",
          dstNote: "The internet provider’s router, the next hop.",
        }
      : s === jw
        ? {
            at: "Seen as it leaves their router’s internet side",
            src: this.endpointMac(s),
            dst: this.endpointMac(s, !0),
            srcNote: "Their router’s internet-facing port.",
            dstNote: "Their internet provider’s router, the next hop.",
          }
        : {
            at: `Seen as it leaves ${s}`,
            src: this.endpointMac(s),
            dst: this.endpointMac(s, !0),
            srcNote: "The sender’s network card.",
            dstNote: "The sender’s next router; each hop puts the packet in a new frame.",
          };
  }
  ttl(t, s) {
    return s.ttl !== void 0 ? s.ttl : so(t.dst) && !so(t.src) ? fr(t.src) - Oi(t.src) : fr(t.src);
  }
  conn(t, s) {
    const n = (u) => this.alias.get(u) ?? u,
      o = n(`${t.src}:${s.sport}`),
      a = n(`${t.dst}:${s.dport}`),
      r = [o, a].sort().join(" ");
    this.conns.has(r) || this.conns.set(r, { key: r, ends: {}, ts: !1 });
    const i = this.conns.get(r),
      c = !i.ends[o];
    for (const [u, y] of [
      [o, o.split(":")[0]],
      [a, a.split(":")[0]],
    ])
      i.ends[u] ??= {
        ip: y,
        isn: Ar(`isn ${r} ${u}`),
        next: 0,
        got: 0,
        ooo: [],
        tsBase: Ar(`ts ${u}`) % 4e9,
        peerTs: 0,
        win: ra(y) ? [1026, 8] : [501, 7],
      };
    const d = i.ends[o],
      p = i.ends[a];
    if (c && s.opened) {
      const [u, y] = s.opened.bytes;
      ((d.next = p.got = u),
        (p.next = d.got = y),
        (i.ts = !!s.opened.ts),
        i.ts && ([d.peerTs, p.peerTs] = [p.tsBase, d.tsBase]));
    }
    return { c: i, me: d, peer: p, meKey: o, peerKey: a };
  }
  deliver(t) {
    this.pending = this.pending.filter((s) => {
      if (s.at > t + 1e-9) return !0;
      const n = s.to;
      if (s.seq === n.got)
        for (n.got += s.len, n.ooo.sort((o, a) => o[0] - a[0]); n.ooo.length && n.ooo[0][0] <= n.got;)
          n.got = Math.max(n.got, n.ooo.shift()[1]);
      else s.seq > n.got && n.ooo.push([s.seq, s.seq + s.len]);
      return (s.tsval && (n.peerTs = s.tsval), !1);
    });
  }
  tcp(t, s, n, o, a, r) {
    const { c: i, me: c, peer: d } = this.conn(t, s),
      { bits: p, names: u } = Zg(s.flags),
      y = p & 2,
      T = p & 1,
      m = p & 16,
      w = n ? n.length : 0,
      k = ra(c.ip);
    y && !m && (i.ts = !k);
    const A = [],
      N = Math.round(o * 1e3),
      L = (c.tsBase + N) >>> 0,
      Q = s.mss ?? 1460;
    if (
      (y && !m && k
        ? A.push(["MSS", Q], ["NOP"], ["WS", 8], ["NOP"], ["NOP"], ["SACKP"])
        : y && !m
          ? A.push(["MSS", Q], ["SACKP"], ["TS", L, 0], ["NOP"], ["WS", 7])
          : y
            ? A.push(
                ...(i.ts
                  ? [["MSS", 1460], ["SACKP"], ["TS", L, c.peerTs], ["NOP"], ["WS", 7]]
                  : [["MSS", 1460], ["NOP"], ["NOP"], ["SACKP"], ["NOP"], ["WS", 7]]),
              )
            : i.ts && A.push(["NOP"], ["NOP"], ["TS", L, c.peerTs]),
      s.sack)
    ) {
      const ue = d && c.ooo.map(([H, Le]) => [H, Le]);
      A.push(["NOP"], ["NOP"], ["SACK", ue]);
    }
    const ne = i.ts ? $h - 12 : $h,
      be = Math.min(w, ne),
      O = s.seq ?? c.next,
      Z = m ? (s.ack ?? c.got) : 0;
    (s.seq === void 0 && (c.next += w + (y ? 1 : 0) + (T ? 1 : 0)),
      a.lost ||
        this.pending.push({
          at: o + Du(this.lesson, a.from, a.to),
          to: d,
          seq: O,
          len: w + (y ? 1 : 0) + (T ? 1 : 0),
          tsval: i.ts ? L : 0,
        }));
    const v = new R("tcp", ""),
      Ue = A.reduce(
        (ue, [H, Le]) =>
          ue + { NOP: 1, MSS: 4, WS: 3, SACKP: 2, TS: 10, SACK: 2 + 8 * (H === "SACK" ? Le.length : 0) }[H],
        0,
      ),
      De = 20 + Ue;
    ((v.summary = `${s.sport} → ${s.dport}, ${u}`),
      (v.name = `TCP · ${De} bytes`),
      v.field("Source port", s.sport, () => v.u16(s.sport), {
        note: k
          ? t.src === xh
            ? "The router’s NAT swapped in its own port for the laptop’s."
            : "Picked by the laptop’s system for this connection."
          : void 0,
      }),
      v.field("Destination port", s.dport, () => v.u16(s.dport)),
      v.field("Sequence number", y ? "0 (relative)" : `${O} (relative)`, () => v.u32((c.isn + O) >>> 0), {
        note: y
          ? "This side’s starting number. Shown as 0; the real one is random."
          : "Position of this segment’s first byte, counted from this side’s SYN.",
      }),
      v.field("Real sequence number", (c.isn + O) >>> 0, () => {}, { depth: 1, example: !0 }),
      v.field("Acknowledgment", m ? `${Z} (relative)` : "0 (not used yet)", () => v.u32(m ? (d.isn + Z) >>> 0 : 0), {
        note: m
          ? "The next byte this side expects: everything before it has arrived."
          : "A first SYN has nothing to acknowledge.",
      }),
      v.field("Header length", `${De} bytes`, () => v.u8((De / 4) << 4), {
        note: Ue ? `20 bytes, plus ${Ue} of options.` : void 0,
      }),
      v.field("Flags", `${_(p, 3)} (${u})`, () => v.u8(p)));
    const Ke = c.win[1],
      B = y ? (m && i.ts ? 65160 : 64240) : c.win[0];
    v.field(
      "Window",
      y ? `${B}` : `${B} (× ${2 ** Ke} = ${(B * 2 ** Ke).toLocaleString("en-US")} bytes)`,
      () => v.u16(B),
      { note: "How much more data this side can take right now.", example: !0 },
    );
    const J = v.length;
    if (
      (v.field("Checksum", "", () => v.u16(0), {
        note: "Covers the header, the data and the IP addresses, so damage is caught.",
      }),
      v.field("Urgent pointer", "0", () => v.u16(0)),
      A.length)
    ) {
      v.field("Options", `${Ue} bytes`, () => {}, { heading: !0 });
      for (const [ue, H, Le] of A)
        (ue === "NOP" &&
          v.field("No-op", "1", () => v.u8(1), { depth: 1, note: "Spacing, so the next option lines up." }),
          ue === "MSS" &&
            v.field("Maximum segment size", `${H} bytes`, () => v.u8(2).u8(4).u16(H), {
              depth: 1,
              note: s.mssNote ?? "The most data this side wants in one segment.",
            }),
          ue === "WS" &&
            v.field("Window scale", `× ${2 ** H}`, () => v.u8(3).u8(3).u8(H), {
              depth: 1,
              note: "Window values are multiplied by this, so windows can be larger than 64 KB.",
            }),
          ue === "SACKP" &&
            v.field("SACK permitted", "yes", () => v.u8(4).u8(2), {
              depth: 1,
              note: "This side understands selective acknowledgements.",
            }),
          ue === "TS" &&
            v.field("Timestamps", `value ${H}, echo ${Le}`, () => v.u8(8).u8(10).u32(H).u32(Le), {
              depth: 1,
              note: "Used to measure round trips; both sides offered them.",
              example: !0,
            }),
          ue === "SACK" &&
            v.field(
              "SACK",
              H.map(([Be, At]) => `has ${Be}–${At - 1}`).join(", "),
              () => {
                v.u8(5).u8(2 + 8 * H.length);
                for (const [Be, At] of H) v.u32((d.isn + Be) >>> 0).u32((d.isn + At) >>> 0);
              },
              { depth: 1, note: "Bytes that arrived after the gap, so only the gap needs resending." },
            ));
    }
    const lt = n ? n.bytes.slice(0, be) : [],
      $ = un([...Zh(t.src, t.dst, 6, De + be), ...v.bytes, ...lt]),
      D = v.fields.find((ue) => ue.name === "Checksum");
    return (
      $ === null
        ? ((v.bytes[J] = v.bytes[J + 1] = null), (D.value = "covers bytes not shown here"), (D.hidden = !0))
        : ((v.bytes[J] = $ >> 8), (v.bytes[J + 1] = $ & 255), (D.value = _($))),
      { header: v, first: be, segments: Math.max(1, r ?? Math.ceil(w / ne)), mss: ne, seq: O, ack: Z, hlen: De }
    );
  }
  frame(t, s, n) {
    const o = t.row,
      a = o.wire;
    if (!a) return null;
    if (a.copyOf !== void 0) {
      const L = this.built[s + a.copyOf];
      return (this.built[s] = { ...L, index: s, at: a.at ?? L.at });
    }
    if (a.wifi) return (this.built[s] = Yg(s, a.wifi));
    if (a.ipv6) return (this.built[s] = Qg(s, a.ipv6));
    const r = parseFloat(o.time);
    (this.deliver(r), a.alias && this.alias.set(a.alias[0], a.alias[1]));
    const i = a.pppoe && !a.pppoe.ip,
      c = i
        ? {
            at: this.lesson.seenOn ?? "Seen on the router’s line to the provider",
            src: o.src,
            dst: o.dst === "Broadcast" ? pe.all : o.dst,
            srcNote: o.src === pe.wan ? "The router’s internet-facing port." : "The access server’s port.",
            dstNote:
              o.dst === "Broadcast"
                ? "Broadcast: everything on the line receives it."
                : o.dst === pe.wan
                  ? "The router’s internet-facing port."
                  : "The access server that answered.",
          }
        : a.arp
          ? {
              at: "Seen on the laptop’s home network",
              src: o.src,
              dst: o.dst === "Broadcast" ? pe.all : o.dst,
              srcNote: "The sender’s network card.",
              dstNote:
                o.dst === "Broadcast"
                  ? "Broadcast: every device on the network receives it."
                  : "Straight back to the device that asked.",
            }
          : this.link(o);
    (a.link && Object.assign(c, a.link),
      Ch(o.dst) &&
        ((c.dst = zw(o.dst)),
        (c.dstNote =
          "Multicast: 01:00:5e, then the last 23 bits of the group address. Network cards listen for the groups their system has joined.")));
    const d = [],
      p = new R("eth", "Ethernet II · 14 bytes");
    ((p.summary = `${c.src} → ${c.dst}`),
      p.field("Destination", c.dst, () => p.raw(ts(c.dst)), { note: c.dstNote, example: c.dst !== pe.all }),
      p.field("Source", c.src, () => p.raw(ts(c.src)), { note: c.srcNote, example: !0 }));
    const [u, y] = a.arp
      ? [2054, "ARP"]
      : a.pppoe
        ? a.pppoe.code
          ? [34915, "PPPoE discovery"]
          : [34916, "PPPoE session"]
        : [2048, "IPv4"];
    (p.field("Type", `${_(u)} (${y})`, () => p.u16(u), { note: "What the frame carries." }), d.push(p));
    let T = 1,
      m = null,
      w;
    if (a.arp) {
      const L = new R("arp", `ARP ${a.arp.op === 1 ? "request" : "reply"} · 28 bytes`);
      (L.field("Hardware type", "1 (Ethernet)", () => L.u16(1)),
        L.field("Protocol type", "0x0800 (IPv4)", () => L.u16(2048)),
        L.field("Address sizes", "6 (MAC), 4 (IPv4)", () => L.u8(6).u8(4)),
        L.field("Operation", a.arp.op === 1 ? "1 (request: who has …?)" : "2 (reply: … is at …)", () =>
          L.u16(a.arp.op),
        ),
        L.field("Sender MAC", a.arp.sender[0], () => L.raw(ts(a.arp.sender[0])), { example: !0 }),
        L.field("Sender IP", a.arp.sender[1], () => L.raw(xe(a.arp.sender[1]))),
        L.field("Target MAC", a.arp.target[0], () => L.raw(ts(a.arp.target[0])), {
          note: a.arp.op === 1 ? "All zeros: this is what the request wants to find out." : void 0,
          example: a.arp.op === 2,
        }),
        L.field("Target IP", a.arp.target[1], () => L.raw(xe(a.arp.target[1]))),
        d.push(L));
    } else if (i)
      if (a.pppoe.code) d.push(Cg(a.pppoe));
      else {
        const L = Yh(a.pppoe);
        d.push(yl(a.pppoe, L.length, "PPPoE · 6 bytes"), L);
      }
    else {
      const L = a.tcp ? 6 : a.udp ? 17 : a.igmp ? 2 : 1,
        Q = [];
      let ne;
      if (a.tcp) {
        const $ = a.tcp.data ? Ih(o, a.tcp.data) : null;
        ((m = this.tcp(o, a.tcp, $, r, t, a.tcp.segments)),
          (T = m.segments),
          (ne = m.header),
          Q.push(ne),
          $ &&
            (($.full = $.length),
            m.first < $.length && (($.bytes = $.bytes.slice(0, m.first)), ($.cut = !0)),
            Q.push($)));
      } else if (a.udp) {
        const $ = Ih(o, a.udp.data),
          D = new R("udp", "UDP · 8 bytes"),
          ue = 8 + $.length;
        ((D.summary = `${a.udp.sport} → ${a.udp.dport}`),
          D.field("Source port", a.udp.sport, () => D.u16(a.udp.sport)),
          D.field("Destination port", a.udp.dport, () => D.u16(a.udp.dport)),
          D.field("Length", `${ue} bytes`, () => D.u16(ue), {
            note: "UDP header and data. That is all of UDP: no numbering, no acknowledgements.",
          }));
        const H = un([...Zh(o.src, o.dst, 17, ue), ...D.bytes, 0, 0, ...$.bytes]);
        (a.udp.noChecksum
          ? D.field("Checksum", "0 (not used)", () => D.u16(0), {
              note: "ESP checks its own contents, so ESP carried in UDP leaves this at zero.",
            })
          : D.field(
              "Checksum",
              H === null ? "covers bytes not shown here" : _(H || 65535),
              () => (H === null ? D.unknown(2) : D.u16(H || 65535)),
              { note: "Covers the header, the data and the IP addresses.", hidden: H === null },
            ),
          Q.push(D, $));
      } else if (a.igmp) {
        const $ = a.igmp,
          D = { 17: "Membership Query", 22: "Membership Report", 23: "Leave Group" },
          ue = {
            17:
              $.group === "0.0.0.0"
                ? "The router asks: which groups does anyone here still want?"
                : "The router asks: does anyone still want this group?",
            22: "This device wants the group’s traffic.",
            23: "This device no longer wants the group.",
          },
          H = new R("igmp", `IGMPv2 · ${D[$.type]}`);
        ((H.summary = `${D[$.type]}${$.group !== "0.0.0.0" ? ` ${$.group}` : ""}`),
          H.field("Type", `${_($.type, 2)} (${D[$.type]})`, () => H.u8($.type), { note: ue[$.type] }),
          H.field(
            "Max response time",
            $.type === 17 ? `${$.maxResp / 10} s` : "0",
            () => H.u8($.type === 17 ? $.maxResp : 0),
            {
              note:
                $.type === 17
                  ? "Members answer at a random moment within this time, so their answers don’t all arrive at once."
                  : "Only queries use it.",
            },
          ));
        const Le = H.length;
        (H.field("Checksum", "", () => H.u16(0), { note: "Covers the IGMP message." }),
          H.field("Group address", $.group, () => H.raw(xe($.group)), {
            note:
              $.group === "0.0.0.0" ? "Zero in a general query: every group." : "The multicast group: one TV channel.",
          }));
        const Be = un(H.bytes);
        ((H.bytes[Le] = Be >> 8),
          (H.bytes[Le + 1] = Be & 255),
          (H.fields.find((At) => At.name === "Checksum").value = _(Be)),
          Q.push(H));
      } else if (a.icmp) {
        const $ = a.icmp,
          D = new R("icmp", ""),
          ue = {
            "8,0": "Echo request",
            "0,0": "Echo reply",
            "11,0": "Time exceeded (TTL reached 0)",
            "3,3": "Destination unreachable (port unreachable)",
          };
        (D.field("Type", `${$.type}`, () => D.u8($.type), { note: ue[`${$.type},${$.code}`] }),
          D.field("Code", `${$.code}`, () => D.u8($.code)));
        const H = D.length;
        if (
          (D.field("Checksum", "", () => D.u16(0), { note: "Covers the whole ICMP message." }),
          $.type === 8 || $.type === 0)
        )
          (D.field("Identifier", _($.id), () => D.u16($.id), { note: "Matches replies to this ping program." }),
            D.field("Sequence number", $.seq, () => D.u16($.seq), {
              note: "Windows counts up across every ping it sends.",
            }),
            D.field("Data", `"${$.data}" (${$.data.length} bytes)`, () => D.ascii($.data), {
              note:
                $.type === 8
                  ? "Windows ping’s filler: the alphabet, a to w, then again."
                  : "Sent back exactly as it came.",
              mono: !0,
            }));
        else {
          D.field("Unused", "0", () => D.u32(0));
          const Be = this.built[s + $.quote],
            At = 14,
            ko = Be.bytes.slice(At, At + (Be.ipLength ?? Be.bytes.length - At)),
            Et = ko.slice(0, $.quoteBytes === 8 ? 28 : ko.length);
          ((Et[8] = $.ttl), (Et[10] = Et[11] = 0));
          const js = un(Et.slice(0, 20));
          ((Et[10] = js >> 8),
            (Et[11] = js & 255),
            D.field(
              "Original packet",
              $.quoteBytes === 8 ? "its IP header and first 8 bytes (28 bytes)" : `all ${Et.length} bytes of it`,
              () => D.raw(Et),
              {
                note: `The packet that caused this, as the reporting device received it (TTL ${$.ttl}), so the sender can tell which packet it was.`,
              },
            ),
            D.field("Its source, destination", `${o.dst} → ${n[s + $.quote].row.dst}`, () => {}, { depth: 1 }));
        }
        const Le = un(D.bytes);
        ((D.bytes[H] = Le >> 8),
          (D.bytes[H + 1] = Le & 255),
          (D.fields.find((Be) => Be.name === "Checksum").value = _(Le)),
          (D.name = `ICMP · ${ue[`${$.type},${$.code}`]}`),
          Q.push(D));
      }
      const be = Q.reduce(($, D) => $ + D.length, 0),
        O = a.routerAlert ? 24 : 20,
        Z = O + be,
        v = new R("ip", `IPv4 · ${O} bytes`),
        Ue = this.ttl(o, a),
        De = a.tcp ? !0 : (a.df ?? (!ra(o.src) && !!a.udp && o.src !== ec && o.src !== qr)),
        Ke = a.natOf !== void 0 ? this.built[s + a.natOf].ipId : this.ipId(o.src),
        B =
          a.ttlNote ??
          (ra(o.src)
            ? `Windows starts at 128.${Ue !== 128 ? ` Set to ${Ue} on purpose here.` : ""}`
            : so(o.dst) && !so(o.src)
              ? `Started at ${fr(o.src)}; ${Oi(o.src)} router${Oi(o.src) === 1 ? "" : "s"} on the way each took 1.`
              : `As sent: this system starts at ${fr(o.src)}.`);
      ((v.summary = `${o.src} → ${o.dst}`),
        v.field("Version, header length", `4, ${O} bytes`, () => v.u8(64 | (O / 4)), {
          note: a.routerAlert ? "IPv4, with one 4-byte option." : "IPv4, with no options.",
        }),
        a.tos
          ? v.field("DSCP, ECN", `${a.tos >> 2} (network control), 0`, () => v.u8(a.tos), {
              note: "Marked as network control, so it is sent ahead of ordinary traffic.",
            })
          : v.field("DSCP, ECN", "0, 0", () => v.u8(0), {
              note: "Priority and congestion marks; 0 means ordinary traffic.",
            }),
        v.field("Total length", `${Z} bytes`, () => v.u16(Z), { note: "This header and everything inside it." }),
        v.field("Identification", _(Ke), () => v.u16(Ke), {
          note: "Lets the receiver reassemble the pieces if the packet gets split.",
          example: !0,
        }),
        v.field("Flags", De ? "DF (don’t fragment)" : "none", () => v.u16(De ? 16384 : 0), {
          note: De
            ? "Routers must not split it; if it’s too big they report back instead."
            : "Routers may split it if a link is too small.",
          example: !a.tcp,
        }),
        v.field("Time to live", Ue, () => v.u8(Ue), { note: B, example: o.src === Jl }),
        v.field("Protocol", { 6: "6 (TCP)", 17: "17 (UDP)", 2: "2 (IGMP)", 1: "1 (ICMP)" }[L], () => v.u8(L)));
      const J = v.length;
      (v.field("Header checksum", "", () => v.u16(0), {
        note: "Covers this header only; every router recomputes it after lowering the TTL.",
      }),
        v.field("Source", o.src, () => v.raw(xe(o.src))),
        v.field(
          "Destination",
          o.dst,
          () => v.raw(xe(o.dst)),
          Ch(o.dst) ? { note: "A multicast group address." } : void 0,
        ),
        a.routerAlert &&
          v.field("Router Alert option", "0x94040000", () => v.u32(2483290112), {
            note: "Asks every router on the way to look inside, though the packet isn’t addressed to it.",
          }));
      const lt = un(v.bytes);
      ((v.bytes[J] = lt >> 8),
        (v.bytes[J + 1] = lt & 255),
        (v.fields.find(($) => $.name === "Header checksum").value = _(lt)),
        a.pppoe && d.push(yl(a.pppoe, 2 + Z, "PPPoE · 6 bytes"), Yh(a.pppoe)),
        d.push(v, ...Q),
        (w = Ke));
    }
    const k = Dr(d),
      A = a.arp || i ? void 0 : k.bytes.length - 14 - (a.pppoe ? 8 : 0);
    if (k.bytes.length < 60) {
      const L = new R("pad", `Ethernet padding · ${60 - k.bytes.length} bytes`),
        Q = 60 - k.bytes.length;
      L.field("Padding", `${Q} zero bytes`, () => L.raw(Array(Q).fill(0)), {
        note: "Ethernet frames are at least 60 bytes (64 with the checksum the card adds), so short ones are padded.",
      });
      const ne = Dr([L]);
      k.layers.push({ ...ne.layers[0], from: k.bytes.length, to: 60 });
      for (const be of ne.fields) k.fields.push({ ...be, from: be.from + k.bytes.length, to: be.to + k.bytes.length });
      k.bytes.push(...ne.bytes);
    }
    const N = {
      index: s,
      at: a.at ?? c.at,
      ...k,
      ipLength: A,
      ipId: w,
      segments: T,
      tcp: m && { seq: m.seq, ack: m.ack, hlen: m.hlen, mss: m.mss },
      messageLength: (() => {
        const L = d.find((Q) => Q.full !== void 0);
        return L ? L.full : null;
      })(),
    };
    return ((this.built[s] = N), N);
  }
}

const _i = new WeakMap();

function Vu(e) {
  if (!_i.has(e)) {
    const t = new Jg(e),
      s = jr(e);
    _i.set(
      e,
      s.map((n, o) => t.frame(n, o, s)),
    );
  }
  return _i.get(e);
}
