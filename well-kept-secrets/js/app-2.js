// The app: lesson content, drawing kit, stage, translations lookup, page shell and start-up (part 2 of 8).
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

var ki = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Ai = (e = {}) => S(0, 0, `bob`, { label: `Bob`, labelIcon: `user`, ...e });

var ji = (e = {}) => m(0, 12, { s: 3.2, h: 26, color: `slab`, glyph: `server`, label: [`Mirror`], ...e });

var Mi = (e = {}) => S(0, 12, `mallory`, { label: `Mallory’s mirror`, labelIcon: `skull`, ...e });

var Ni = (e = {}) => S(0, 24, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var Pi = (e = {}) => C(-7, -4, `key`, { state: `private`, label: `Bob’s signing key`, labelIcon: `lock`, ...e });

var Fi = (e = {}) => C(-8, -4, `vault`, { label: `signing key, in a vault`, labelIcon: `lock`, ...e });

var Ii = (e = {}) => C(4, 30, `key`, { label: `Bob’s public key`, labelIcon: `key`, ...e });

var Li = (e = {}) => C(10, 20, `file`, { text: `update`, label: `what Alice got`, labelIcon: `file`, ...e });

var Ri = (e = {}) => ({
  bob: Ai(e.bob),
  ...(e.mallory ? { mal: Mi(e.mallory) } : { mirror: ji(e.mirror) }),
  alice: Ni(e.alice),
  ...(e.vault ? { vault: Fi(e.vault) } : { bKey: Pi(e.bKey) }),
  ...(e.pub ? { pub: Ii(e.pub === !0 ? {} : e.pub) } : {}),
  got: Li(e.got),
});

var zi = (e) => ({ bm: _(`bob`, e, [`bob`, e]), ma: _(e, `alice`, [e, `alice`]) });

var Bi = zi(`mirror`);

var Vi = zi(`mal`);

var Hi = (e, t = e, n, r = n) => [
  { route: [`bm`], kind: e, caption: n, rate: 0.5 },
  { route: [`ma`], kind: t, caption: r, rate: 0.5 },
];

var Ui = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Wi = x({ x: 0, y: 0 }, `Scorecard: digital signatures`, [], {
  icon: `fileKey`,
  chart: `score`,
  rows: [
    { label: `Brute force`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (new forgeries after Q-Day)`, icon: `atom`, verdict: `breaks` },
    { label: `Bugs (reused numbers, weak checks)`, icon: `bug`, verdict: `bends` },
    { label: `People (stolen signing keys)`, icon: `users`, verdict: `breaks` },
    { label: `AI`, icon: `bot`, verdict: `holds` },
  ],
});

var Gi = {
  id: `signatures`,
  title: `Digital Signatures`,
  summary: `Proof of who wrote something that anyone can check and nobody can forge.`,
  minutes: 12,
  level: `intermediate`,
  metrics: [`authentic`, `malloryChanges`, `signedBy`],
  legend: [`cert`, `malware`],
  goals: [
    { text: `Signing and verifying, with real numbers`, step: 2 },
    { text: `Why one changed byte fails`, step: 4 },
    { text: `What a signature can’t tell you: whose key it is`, step: 5 },
    { text: `Stolen keys, and keeping keys in vaults`, step: 7 },
    { text: `Why signatures move to post-quantum second`, step: 10 },
  ],
  steps: [
    {
      short: `An update`,
      chapter: `setup`,
      title: `Bob ships an update`,
      body: [
        `Bob writes software. When he ships an update, it reaches millions of computers through download mirrors he doesn’t run, and each computer installs it with full control of the machine.`,
        `Alice’s computer needs to know two things before it installs: did Bob really make this, and is it exactly what he made?`,
      ],
      metrics: { authentic: `no`, malloryChanges: `—`, signedBy: `—` },
      scene: { entities: Ri(), links: Bi, flows: Hi(`letter`, `letter`, `update`) },
    },
    {
      short: `Fake mirror`,
      chapter: `problem`,
      title: `A fake mirror`,
      body: [
        `Mallory runs a mirror too, or breaks into a real one. She serves her own version of the update with malware inside, and Alice’s computer can’t tell the difference.`,
        `A hash published next to the download doesn’t help, because Mallory can change that too. That is what happened to Linux Mint in 2016, as the hashing lesson showed. Alice needs something only Bob can make.`,
      ],
      changes: [`~ Mallory serves the download`],
      metrics: { authentic: `no`, malloryChanges: `yes` },
      scene: {
        entities: Ri({
          mallory: { tags: [ki(`her own version`, `red`, `skull`)] },
          got: { state: `bad` },
          alice: { tags: [ki(`installs it`, `red`, `alert`)] },
        }),
        links: Vi,
        flows: Hi(`letter`, `malware`, `update`, `update + malware`),
      },
    },
    {
      short: `Sign`,
      chapter: `technique`,
      title: `Sign: hash, then the private key`,
      body: [
        `Bob signs the update. He hashes it, then runs the hash through his <b>private</b> key: with the toy RSA key from the RSA lesson, a hash of 123 becomes 123²⁷⁵³ mod 3233 = <b>2746</b>. That number is the signature, and it ships with the file.`,
        `Only the holder of the private key 2753 can produce it. Real signatures use RSA-2048 or a curve, and a full SHA-256 hash rather than 123.`,
      ],
      changes: [`+ a signature with the file`],
      metrics: { signedBy: `Bob` },
      scene: {
        entities: {
          ...Ri({ got: { state: `signed` }, bKey: { tags: [ki(`d = 2753`, `violet`, `lock`)] } }),
          card: Ui(
            `Sign with the private key`,
            [
              `hash(update) = 123 (a toy hash)`,
              `signature = 123²⁷⁵³ mod 3233 = **2746**`,
              `= only the private key can make it`,
            ],
            `fileKey`,
          ),
        },
        links: Bi,
        flows: Hi(`cert`, `cert`, `update + 2746`),
      },
    },
    {
      short: `Verify`,
      chapter: `technique`,
      title: `Verify with the public key`,
      body: [
        `Alice’s computer already has Bob’s public key, (3233, 17). It undoes the signature with it: 2746¹⁷ mod 3233 = 123. Then it hashes the file it received and also gets 123.`,
        `The two match, so this file is exactly what the holder of Bob’s private key signed. Anyone with the public key can run this check; nobody needs a shared secret.`,
      ],
      changes: [`+ Bob’s public key on Alice’s computer`],
      metrics: { authentic: `yes`, malloryChanges: `no` },
      scene: {
        entities: {
          ...Ri({
            pub: !0,
            got: { state: `good` },
            alice: { tags: [ki(`123 = 123: install`, `green`, `shieldCheck`)] },
          }),
          card: Ui(
            `Verify with the public key`,
            [`2746¹⁷ mod 3233 = 123`, `hash(file received) = 123`, `= they match: signed by Bob, unchanged`],
            `shieldCheck`,
          ),
        },
        links: Bi,
        flows: Hi(`cert`, `cert`, `update + 2746`),
      },
    },
    {
      short: `One byte`,
      chapter: `solution`,
      title: `One changed byte fails`,
      body: [
        `Now Mallory adds her malware. Her file hashes to something else, say 124. Bob’s signature still opens to 123, so the check fails and Alice’s computer refuses to install.`,
        `To make it pass, Mallory needs a signature that opens to 124. That number is 3101, but computing it takes the private key 2753, which she doesn’t have.`,
      ],
      changes: [`~ Mallory changes the file`],
      metrics: { authentic: `yes`, malloryChanges: `detected` },
      scene: {
        entities: {
          ...Ri({
            mallory: { tags: [ki(`changes the file`, `red`, `skull`)] },
            pub: !0,
            got: { state: `bad` },
            alice: { tags: [ki(`123 ≠ 124: refused`, `green`, `ban`)] },
          }),
          card: Ui(
            `Mallory’s file`,
            [
              `hash(Mallory’s file) = 124`,
              `Bob’s signature: 2746¹⁷ mod 3233 = 123`,
              `! 123 ≠ 124: refused`,
              `= a signature for 124 needs the private key`,
            ],
            `ban`,
          ),
        },
        links: Vi,
        flows: Hi(`cert`, `malware`, `update + 2746`, `malware + 2746`),
      },
    },
    {
      short: `Whose key?`,
      chapter: `problem`,
      title: `Mallory signs with her own key`,
      body: [
        `So Mallory makes her own key pair, signs her malware and sends her public key along with it. The signature is perfectly valid. It just proves the file came from Mallory’s key.`,
        `A signature only answers “which key signed this?”. Alice still needs to know which key is really Bob’s. That is what certificates do, at the start of the next module.`,
      ],
      changes: [`+ Mallory’s own key pair`],
      metrics: { authentic: `no`, malloryChanges: `yes`, signedBy: `Mallory’s key` },
      scene: {
        entities: {
          ...Ri({
            mallory: { tags: [ki(`signs with her key`, `red`, `key`)] },
            pub: { label: `a public key… whose?`, tags: [ki(`which key is Bob’s?`, `amber`, `search`)] },
            got: { state: `signed` },
          }),
        },
        links: Vi,
        flows: Hi(`cert`, `cert`, `update`, `malware, signed`),
      },
    },
    {
      short: `Vs seals`,
      chapter: `insight`,
      title: `Signatures vs shared-key seals`,
      body: [
        `A MAC from the tamper-seals lesson also detects changes, but both sides hold the same key, so either could have made the tag. It can’t prove to anyone else who wrote the message.`,
        `A signature can. Only one key can sign and anyone can check, so a signature convinces a third party, even years later. That is why software, contracts, certificates and Bitcoin payments use signatures.`,
      ],
      metrics: { authentic: `yes`, malloryChanges: `no`, signedBy: `Bob` },
      scene: {
        entities: {
          ...Ri({ pub: !0, got: { state: `good` } }),
          card: Ui(
            `Seal vs signature`,
            [
              `MAC: one shared key, both can make tags`,
              `signature: one private key signs`,
              `= anyone with the public key can check`,
            ],
            `scale`,
          ),
        },
        links: Bi,
        flows: Hi(`cert`, `cert`, `update + signature`),
      },
    },
    {
      short: `Stolen keys`,
      chapter: `problem`,
      title: `Stolen signing keys`,
      body: [
        `A signature is only as safe as the private key. Stuxnet, the malware found in 2010 that sabotaged Iran’s uranium centrifuges, installed drivers signed with private keys stolen from two hardware companies, Realtek and JMicron. Windows trusted them.`,
        `Verisign revoked those certificates in July 2010, but the malware had been spreading for a year by then.`,
      ],
      callout: {
        kind: `warn`,
        text: `In 2023 a China-based group used a stolen Microsoft signing key from 2016 to forge logins and read the email of 22 organisations and over 500 people, including US government officials. A US review board called it a cascade of security failures.`,
      },
      changes: [`~ the private key is stolen`],
      metrics: { authentic: `no`, malloryChanges: `yes`, signedBy: `a stolen key` },
      scene: {
        entities: {
          ...Ri({
            mallory: { tags: [ki(`has Bob’s private key`, `red`, `key`)] },
            bKey: { pwned: 1, label: `Bob’s signing key: stolen` },
            pub: !0,
            got: { state: `signed` },
            alice: { tags: [ki(`valid: installs it`, `red`, `alert`)] },
          }),
        },
        links: Vi,
        flows: Hi(`cert`, `malware`, `update`, `malware, signed by Bob`),
      },
    },
    {
      short: `Vaults`,
      chapter: `solution`,
      title: `Keys in vaults, and ways to take them back`,
      body: [
        `Serious signing keys now live in <b>hardware security modules</b>: tamper-resistant boxes that sign on request but never let the key out. Since June 2023 every publicly trusted code-signing certificate must keep its key in hardware like this.`,
        `When a key does leak, <b>revocation</b> tells computers to stop trusting it, and <b>timestamps</b> prove a file was signed before the leak, so old, honest software keeps working.`,
      ],
      changes: [`~ the key moves into a vault`],
      metrics: { authentic: `yes`, malloryChanges: `no`, signedBy: `Bob` },
      scene: {
        entities: {
          ...Ri({
            vault: { tags: [ki(`signs, never exports`, `green`, `shieldCheck`)] },
            pub: !0,
            got: { state: `good` },
          }),
          card: Ui(
            `Protecting signing keys`,
            [
              `keep the key in hardware (an HSM)`,
              `revoke a key the moment it leaks`,
              `= timestamps keep honest old files valid`,
            ],
            `lock`,
          ),
        },
        links: Bi,
        flows: Hi(`cert`, `cert`, `update + signature`),
      },
    },
    {
      short: `Everywhere`,
      chapter: `technique`,
      title: `Where you meet signatures`,
      body: [
        `Every app store install and operating system update is checked against a signature. Every HTTPS site proves itself with a signed certificate, and every Bitcoin payment is a signature.`,
        `The chip in a passport carries data signed by the issuing country, so a border gate can tell it wasn’t altered. Email systems sign outgoing mail so the receiver can tell which domain sent it.`,
      ],
      metrics: {},
      scene: {
        entities: {
          ...Ri({ vault: {}, pub: !0, got: { state: `good` } }),
          card: Ui(
            `Signatures in daily life`,
            [`updates and app stores`, `HTTPS certificates`, `Bitcoin payments, passports, email`],
            `fileKey`,
          ),
        },
        links: Bi,
        flows: Hi(`cert`, `cert`, `signed`),
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `A signature is a hash run through a private key. Anyone with the public key can check it, and one changed byte makes it fail. It proves which key signed, not whose key it is, and it is only as safe as that key.`,
        `The scorecard: a quantum computer could forge new signatures, but only once it exists; it can’t go back and break the ones already checked. So signatures move to post-quantum schemes such as ML-DSA (2024) after key exchange, except long-lived roots like firmware and passports, which must move first.`,
      ],
      metrics: { authentic: `yes`, malloryChanges: `no`, signedBy: `Bob` },
      scene: {
        entities: { ...Ri({ vault: {}, pub: !0, got: { state: `good` } }), card: Wi },
        links: Bi,
        flows: Hi(`cert`, `cert`, `signed`),
      },
    },
  ],
};

var Ki = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var qi = (e = {}) => S(0, 0, `alice`, { label: `Alice · café`, labelIcon: `user`, ...e });

var Ji = (e = {}) => C(-9, -1, `browser`, { text: `shop.example`, state: `insecure`, ...e });

var Yi = (e, t, n, r = {}) => m(0, e, { s: 3.2, h: 26, color: `slab`, glyph: n, label: t, ...r });

var Xi = (e = {}) => Yi(9, [`Café`, `Wi-Fi`], `wifi`, e);

var Zi = (e = {}) => Yi(18, [`Alice’s`, `ISP`], `network`, e);

var Qi = (e = {}) => m(0, 27, { s: 3.4, h: 30, color: `blue`, glyph: `cart`, label: [`the shop`], ...e });

var $i = (e = {}) => S(11, 5, `eve`, { label: `Eve · same Wi-Fi`, labelIcon: `headphones`, ...e });

var ea = (e = {}) => ({
  air: ee(0, 9, 5),
  alice: qi(e.alice),
  ...(e.page === !1 ? {} : { page: Ji(e.page) }),
  wifi: Xi(e.wifi),
  isp: Zi(e.isp),
  shop: Qi(e.shop),
  ...(e.eve ? { eve: $i(e.eve === !0 ? {} : e.eve) } : {}),
});

var ta = {
  aw: _(`alice`, `wifi`, [`alice`, `wifi`]),
  wi: _(`wifi`, `isp`, [`wifi`, `isp`]),
  is: _(`isp`, `shop`, [`isp`, `shop`]),
};

var na = { ...ta, tap: _(`wifi`, `eve`, [`wifi`, [11, 9], `eve`], { style: `dashed` }) };

var ra = [`aw`, `wi`, `is`];

var ia = (e, t, n = 0.6) => ({ route: ra, kind: e, caption: t, rate: n, bounce: !0 });

var aa = (e = `letter`) => ({ route: [`tap`], kind: e, rate: 0.6 });

var oa = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var sa = x({ x: 0, y: 0 }, `Scorecard: HTTPS on every page`, [], {
  icon: `lock`,
  chart: `score`,
  rows: [
    { label: `Brute force`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (recorded today)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (Heartbleed and friends)`, icon: `bug`, verdict: `bends` },
    { label: `People (fake sites have padlocks too)`, icon: `users`, verdict: `bends` },
    { label: `AI`, icon: `bot`, verdict: `holds` },
  ],
});

var ca = {
  id: `http-in-the-clear`,
  title: `HTTP in the Clear`,
  summary: `What anyone on the path could read and change before the web was encrypted.`,
  minutes: 11,
  level: `beginner`,
  metrics: [`eveReads`, `malloryChanges`, `addressBar`],
  legend: [`letter`, `sealed`, `malware`],
  goals: [
    { text: `What a plain HTTP request looks like on the wire`, step: 1 },
    { text: `Why a stolen cookie is as good as a password`, step: 2 },
    { text: `How a network in the middle changed pages`, step: 4 },
    { text: `What HTTPS hides, and what it still shows`, step: 7 },
    { text: `How free certificates made HTTPS the default`, step: 8 },
  ],
  steps: [
    {
      short: `Signing in`,
      chapter: `setup`,
      title: `Alice signs in to a shop`,
      body: [
        `Alice is in a café. She opens a shop’s website and signs in. Her browser and the shop talk in <b>HTTP</b>, the language of the web: the browser asks for a page, the server sends it back.`,
        `Between them sit the café’s Wi-Fi, Alice’s internet provider and several other networks. This shop uses plain <code>http://</code>, so nothing is sealed.`,
      ],
      metrics: { eveReads: `—`, malloryChanges: `—`, addressBar: `Not secure` },
      scene: { entities: ea(), links: ta, flows: [ia(`letter`, `sign in`)] },
    },
    {
      short: `Plain text`,
      chapter: `problem`,
      title: `What actually travels`,
      body: [
        `When Alice presses “Sign in”, her browser sends a few lines of text, and her password is one of them, exactly as she typed it.`,
        `Every network on the way handles those lines. Eve, on the same café Wi-Fi, needs only a free packet-capture program to copy them.`,
      ],
      changes: [`+ Eve on the café Wi-Fi`],
      metrics: { eveReads: `yes` },
      scene: {
        entities: {
          ...ea({ eve: { tags: [Ki(`reads the password`, `red`, `eye`)] } }),
          card: oa(
            `The request, as sent`,
            [`POST /login HTTP/1.1`, `Host: shop.example`, `! user=alice&password=tulip42`],
            `code`,
          ),
        },
        links: na,
        flows: [ia(`letter`, `password`), aa()],
      },
    },
    {
      short: `Cookies`,
      chapter: `problem`,
      title: `The cookie is the key to the account`,
      body: [
        `Once Alice has signed in, the shop gives her browser a <b>session cookie</b>, a long random number. The browser sends it with every request after that, so the shop knows it is still Alice.`,
        `Over HTTP the cookie travels in the open too. Anyone who copies it and sends it from their own browser is signed in as Alice. They never need her password.`,
      ],
      changes: [`+ a session cookie on every request`],
      metrics: { eveReads: `yes` },
      scene: {
        entities: {
          ...ea({ eve: { tags: [Ki(`copies the cookie`, `red`, `key`)] } }),
          card: oa(
            `Every request after sign-in`,
            [`GET /orders HTTP/1.1`, `! Cookie: session=8f3a91c2e7…`, `# send this cookie and you are Alice`],
            `key`,
          ),
        },
        links: na,
        flows: [ia(`key`, `cookie`), aa(`key`)],
      },
    },
    {
      short: `Firesheep`,
      chapter: `problem`,
      title: `Firesheep: one click to be someone else`,
      body: [
        `In October 2010 a researcher released <b>Firesheep</b>, a free add-on for Firefox. On an open Wi-Fi network it listened for the cookies of sites such as Facebook and Twitter, showed each person it found with their name and photo, and let you sign in as them with a double-click.`,
        `The attack was old. Firesheep made it so easy to see that big sites moved their whole service to HTTPS. Gmail had already switched to HTTPS by default that January; Twitter followed in February 2012, and Facebook finished its switch in July 2013.`,
      ],
      changes: [`~ the attack becomes one click`],
      metrics: { eveReads: `yes` },
      scene: {
        entities: {
          ...ea({
            eve: { tags: [Ki(`signed in as Alice`, `red`, `skull`)] },
            alice: { tags: [Ki(`doesn’t notice`, `amber`, `eyeOff`)] },
          }),
          card: oa(
            `Firesheep, 2010`,
            [`listens on open Wi-Fi`, `lists every cookie it hears`, `! double-click: you are that person`],
            `flame`,
          ),
        },
        links: na,
        flows: [ia(`key`, `cookie`), aa(`key`)],
      },
    },
    {
      short: `Changing pages`,
      chapter: `problem`,
      title: `The network can change what you get`,
      body: [
        `Reading is half of it. Any network on the path can also change requests and pages, because nothing checks them.`,
        `In 2014 researchers found that the US mobile carrier Verizon was adding a hidden tracking number to its customers’ HTTP requests, a “supercookie” that every site they visited could read and users couldn’t clear. The US regulator, the FCC, fined it $1.35 million in March 2016 for doing it without consent.`,
      ],
      changes: [`~ the ISP edits the traffic`],
      metrics: { eveReads: `yes`, malloryChanges: `yes` },
      scene: {
        entities: {
          ...ea({ isp: { tags: [Ki(`adds a tracking ID`, `red`, `fingerprint`)] } }),
          card: oa(
            `A request, after the ISP`,
            [`GET /news HTTP/1.1`, `Host: news.example`, `! X-UIDH: OTgxNTk2NDk0ADJVquRu5NS…`],
            `fingerprint`,
          ),
        },
        links: ta,
        flows: [
          { route: [`aw`, `wi`], kind: `letter`, rate: 0.6 },
          { route: [`is`], kind: `tampered`, caption: `+ tracking ID`, rate: 0.6 },
        ],
      },
    },
    {
      short: `Great Cannon`,
      chapter: `problem`,
      title: `The Great Cannon`,
      body: [
        `In March 2015 many websites outside China loaded an analytics script from the Chinese search engine Baidu over plain HTTP. For a small share of those requests, about 1.75%, equipment on the way into China sent back a different script.`,
        `The swapped script made each visitor’s browser load two GitHub pages over and over: projects run by GreatFire.org, a group that helps people get around Chinese censorship. Ordinary visitors’ browsers became the flood. Researchers at Citizen Lab named the tool the <b>Great Cannon</b> in April 2015.`,
      ],
      callout: {
        kind: `insight`,
        text: `A plain HTTP script runs with the full power of the page that loads it. Whoever can change it on the wire can make your browser do anything that page could.`,
      },
      changes: [`~ a script swapped on the way`],
      metrics: { eveReads: `yes`, malloryChanges: `yes` },
      scene: {
        entities: {
          ...ea({
            page: { text: `news.example`, state: `insecure` },
            isp: { label: [`On the`, `way in`], tags: [Ki(`swaps the script`, `red`, `skull`)] },
            shop: { glyph: `code`, label: [`Baidu’s`, `script`] },
            alice: { label: `a visitor abroad`, tags: [Ki(`floods GitHub`, `red`, `zap`)] },
          }),
          card: oa(
            `The Great Cannon, 2015`,
            [
              `visitor asks for an analytics script`,
              `! about 1.75% get a different script`,
              `! browsers flood two GitHub pages`,
            ],
            `siren`,
          ),
        },
        links: ta,
        flows: [{ route: [`aw`, `wi`], kind: `malware`, caption: `swapped script`, rate: 0.7 }],
      },
    },
    {
      short: `HTTPS`,
      chapter: `solution`,
      title: `HTTPS: the same request, sealed`,
      body: [
        `<b>HTTPS</b> is HTTP sent inside <b>TLS</b>. Before any page moves, the browser checks the site’s certificate and agrees a fresh key with it, the ideas from the last module. Then every request and reply is encrypted and tamper-sealed from Alice’s browser to the shop.`,
        `The café, the ISP and every network in between now carry sealed bytes. Eve copies nonsense, and any change makes the seal fail.`,
      ],
      changes: [`~ http:// becomes https://`],
      metrics: { eveReads: `no`, malloryChanges: `detected`, addressBar: `padlock` },
      scene: {
        entities: { ...ea({ page: { state: `secure` }, eve: { tags: [Ki(`copies nonsense`, `green`, `lock`)] } }) },
        links: na,
        flows: [ia(`sealed`, `sealed`), aa(`sealed`)],
      },
    },
    {
      short: `Still shows`,
      chapter: `insight`,
      title: `What HTTPS still shows`,
      body: [
        `HTTPS hides the page, the form fields and the cookies. It doesn’t hide that Alice is talking to the shop: the networks on the way still see the server’s address and, usually, its name, plus how much data moves and when.`,
        `That can still say a lot. A visit to a clinic’s website is sealed, but the fact of the visit isn’t. Encrypted DNS and newer TLS features chip away at this, as later lessons show.`,
      ],
      metrics: { eveReads: `no` },
      scene: {
        entities: {
          ...ea({ page: { state: `secure` }, eve: { tags: [Ki(`sees: shop.example`, `amber`, `eye`)] } }),
          card: oa(
            `Through HTTPS`,
            [
              `= hidden: pages, forms, passwords`,
              `= hidden: cookies, the path after the name`,
              `! visible: the site’s name and address`,
              `! visible: sizes and timing`,
            ],
            `eyeOff`,
          ),
        },
        links: na,
        flows: [ia(`sealed`, `sealed`), aa(`sealed`)],
      },
    },
    {
      short: `Free certs`,
      chapter: `solution`,
      title: `Free certificates`,
      body: [
        `For years HTTPS was rare outside banks and checkout pages. Certificates cost money and had to be renewed by hand.`,
        `In December 2015 <b>Let’s Encrypt</b>, a non-profit certificate authority, opened to everyone with free certificates that software requests and renews on its own. Hosting companies switched it on for their customers. Today it covers more than 700 million websites, and from 88% to 99% of the pages Chrome loads come over HTTPS, depending on the system.`,
      ],
      changes: [`+ free, automatic certificates`],
      metrics: { eveReads: `no`, malloryChanges: `detected`, addressBar: `padlock` },
      scene: {
        entities: {
          ...ea({ page: { state: `secure` } }),
          card: oa(`Chrome pages loaded over HTTPS, Nov 2026`, [], `chartLine`, {
            chart: `bars`,
            bars: [
              { label: `Linux`, to: 0.885, tone: `amber`, note: `88.5%` },
              { label: `Windows`, to: 0.952, tone: `green`, note: `95.2%` },
              { label: `Mac`, to: 0.978, tone: `green`, note: `97.8%` },
              { label: `Android`, to: 0.991, tone: `green`, note: `99.1%`, bold: !0 },
            ],
          }),
        },
        links: ta,
        flows: [ia(`sealed`, `sealed`)],
      },
    },
    {
      short: `Not secure`,
      chapter: `solution`,
      title: `Plain HTTP gets a warning`,
      body: [
        `Once most sites had HTTPS, browsers flipped the default. Since Chrome 68 in July 2018, every plain HTTP page is marked <b>Not secure</b> in the address bar, and other browsers do the same.`,
        `Browsers also block plain HTTP scripts on HTTPS pages, and many new features only work on HTTPS. An unencrypted page is now the exception that gets flagged.`,
      ],
      changes: [`+ “Not secure” on every HTTP page`],
      metrics: { addressBar: `Not secure` },
      scene: {
        entities: {
          ...ea({ page: { state: `insecure` }, alice: { tags: [Ki(`sees the warning`, `green`, `alert`)] } }),
        },
        links: ta,
        flows: [ia(`letter`, `plain`)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `Plain HTTP sends passwords, cookies and pages as written, so anyone on the path can read them, sign in as you, or change what you get. HTTPS seals all of it between your browser and the site, and free certificates made it normal.`,
        `The scorecard: the sealing itself holds. Traffic recorded today bends to a future quantum computer, bugs in TLS libraries have leaked secrets, and a padlock says nothing about whether the site is honest. The next lessons look at each.`,
      ],
      metrics: { eveReads: `no`, malloryChanges: `detected`, addressBar: `padlock` },
      scene: {
        entities: { ...ea({ page: { state: `secure` } }), card: sa },
        links: ta,
        flows: [ia(`sealed`, `sealed`)],
      },
    },
  ],
};

var la = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var ua = (e = {}) => S(0, 0, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var da = (e = {}) => C(-9, -1, `browser`, { text: `bank.example`, state: `secure`, ...e });

var fa = (e = {}) => m(0, 12, { s: 3.2, h: 24, color: `slab`, glyph: `globe`, label: [`Internet`], ...e });

var pa = (e = {}) => S(0, 12, `mallory`, { label: `Mallory · café Wi-Fi`, labelIcon: `skull`, ...e });

var ma = (e = {}) => C(0, 24, `bank`, { label: `bank.example`, labelIcon: `dollar`, ...e });

var ha = (e = {}) => C(-11, 19, `office`, { label: `Certificate Authority`, labelIcon: `shieldCheck`, ...e });

var ga = (e = {}) => C(8, 19, `certificate`, { label: `the bank’s certificate`, labelIcon: `fileKey`, ...e });

var _a = (e = {}) => C(13, 26, `archive`, { fill: 0.6, label: `public CT log`, labelIcon: `scroll`, ...e });

var va = (e, t) => (e ? t(e === !0 ? {} : e) : null);

var ya = (e = {}) => {
  let t = {
    alice: ua(e.alice),
    page: da(e.page),
    ...(e.mallory ? { mal: pa(e.mallory === !0 ? {} : e.mallory) } : { net: fa(e.net) }),
    bank: ma(e.bank),
  };
  for (let [n, r] of [
    [`ca`, ha],
    [`cert`, ga],
    [`log`, _a],
  ]) {
    let i = va(e[n], r);
    i && (t[n] = i);
  }
  return t;
};

var ba = (e) => ({
  am: _(`alice`, e, [`alice`, [0.8, 0], [0.8, 12], e]),
  mb: _(e, `bank`, [e, [0.8, 12], [0.8, 24], `bank`]),
  bm: _(`bank`, e, [`bank`, [-0.8, 24], [-0.8, 12], e]),
  ma: _(e, `alice`, [e, [-0.8, 12], [-0.8, 0], `alice`]),
});

var xa = ba(`net`);

var Sa = ba(`mal`);

var Ca = { signs: _(`ca`, `bank`, [`ca`, [-11, 24], `bank`], { style: `dashed`, label: `signs` }) };

var wa = { logs: _(`bank`, `log`, [`bank`, [13, 24], `log`], { style: `dashed`, label: `logged` }) };

var Ta = (e, t, n = 0.5) => ({ route: [`bm`, `ma`], kind: e, caption: t, rate: n });

var Ea = { route: [`am`, `mb`], kind: `letter`, caption: `hello`, rate: 0.5 };

var Da = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Oa = x({ x: 0, y: 0 }, `Scorecard: certificates`, [], {
  icon: `fileKey`,
  chart: `score`,
  rows: [
    { label: `Brute force`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (forged CA signatures)`, icon: `atom`, verdict: `breaks` },
    { label: `Bugs (CAs that misissue)`, icon: `bug`, verdict: `bends` },
    { label: `People (hacked CAs, look-alike names)`, icon: `users`, verdict: `bends` },
    { label: `AI`, icon: `bot`, verdict: `holds` },
  ],
});

var ka = {
  id: `certificates`,
  title: `Certificates & Authorities`,
  summary: `How your browser knows a public key really belongs to your bank.`,
  minutes: 12,
  level: `intermediate`,
  metrics: [`authentic`, `signedBy`, `certLifetime`],
  legend: [`key`, `cert`],
  goals: [
    { text: `Why a public key needs a name attached`, step: 1 },
    { text: `What a certificate says, and who signs it`, step: 2 },
    { text: `The chain from your browser’s roots to a site`, step: 4 },
    { text: `DigiNotar, and how fake certificates get caught`, step: 7 },
    { text: `What the padlock proves, and what it doesn’t`, step: 8 },
  ],
  steps: [
    {
      short: `A key`,
      chapter: `setup`,
      title: `The bank sends its public key`,
      body: [
        `Alice opens her bank’s website. To agree a key and seal the connection, her browser needs the bank’s public key, so the bank sends it.`,
        `A public key is just a long number. Nothing in it says “bank.example”. The last lesson ended on exactly this question: which key is really the bank’s?`,
      ],
      metrics: { authentic: `no`, signedBy: `—`, certLifetime: `—` },
      scene: { entities: ya({ page: { state: `insecure` } }), links: xa, flows: [Ea, Ta(`key`, `a public key`)] },
    },
    {
      short: `Mallory’s key`,
      chapter: `problem`,
      title: `Mallory sends her key instead`,
      body: [
        `Mallory runs the café’s Wi-Fi, or a hotspot with the same name. When the bank’s key comes past, she swaps in her own.`,
        `Alice’s browser seals everything to Mallory’s key. Mallory opens it, reads it, and seals it again to the real bank. Both sides see a working connection and neither notices. This is a <b>man-in-the-middle</b> attack.`,
      ],
      changes: [`~ Mallory swaps the key`],
      metrics: { authentic: `no`, signedBy: `nobody` },
      scene: {
        entities: ya({ mallory: { tags: [la(`sends her own key`, `red`, `key`)] }, page: { state: `insecure` } }),
        links: Sa,
        flows: [
          Ea,
          { route: [`bm`], kind: `key`, caption: `bank’s key`, rate: 0.5 },
          { route: [`ma`], kind: `key`, caption: `Mallory’s key`, rate: 0.5 },
        ],
      },
    },
    {
      short: `Certificate`,
      chapter: `technique`,
      title: `A certificate: a name, a key, a signature`,
      body: [
        `So the bank sends a <b>certificate</b>: a short file that says “the public key of bank.example is this number, valid until this date”, signed by a <b>certificate authority</b> (CA).`,
        `Alice’s browser already holds the CA’s public key, so it can check the signature, as in the signatures lesson. If Mallory changes the key, the signature fails. To make her own certificate for bank.example she would need the CA’s private key.`,
      ],
      changes: [`+ a certificate authority`, `+ the bank’s certificate`],
      metrics: { authentic: `yes`, signedBy: `a trusted CA`, certLifetime: `200 days` },
      scene: {
        entities: {
          ...ya({ ca: !0, cert: !0 }),
          card: Da(
            `Inside the certificate`,
            [
              `Name: bank.example`,
              `Public key: 04 8a 3f 1c …`,
              `Valid: 1 Apr to 18 Oct 2026`,
              `Signed by: Example CA`,
              `= the browser checks the CA’s signature`,
            ],
            `fileKey`,
          ),
        },
        links: { ...xa, ...Ca },
        flows: [Ea, Ta(`cert`, `certificate`)],
      },
    },
    {
      short: `Proving it`,
      chapter: `technique`,
      title: `How the CA checks the name`,
      body: [
        `Before signing, the CA has to be sure the bank controls bank.example. It sends a random token and asks for it to appear in a place only the site’s owner can change: a file on the website, or a record in the domain’s DNS.`,
        `Since 2019 this has a standard, <b>ACME</b> (RFC 8555). Software on the web server asks, proves and renews on its own, which is how Let’s Encrypt hands out free certificates without a person in the loop.`,
      ],
      changes: [`+ a domain check before signing`],
      metrics: { authentic: `yes` },
      scene: {
        entities: {
          ...ya({ ca: { tags: [la(`“put this token up”`, `paper`, `search`)] }, cert: !0 }),
          card: Da(
            `Domain validation (ACME)`,
            [
              `CA: publish token k7Q2…`,
              `at bank.example/.well-known/…`,
              `or in a DNS record for bank.example`,
              `= token found: the CA signs`,
            ],
            `listChecks`,
          ),
        },
        links: { ...xa, ...Ca },
        flows: [Ta(`cert`, `certificate`)],
      },
    },
    {
      short: `The chain`,
      chapter: `technique`,
      title: `Roots, intermediates and the chain`,
      body: [
        `Your browser or operating system ships with a <b>root store</b>: roughly 100 root certificates trusted for websites, from CAs that passed audits. Root private keys stay offline in vaults and are used only to sign <b>intermediate</b> certificates.`,
        `Intermediates sign the certificates of sites. Alice’s browser follows the chain: bank.example is signed by the intermediate, which is signed by a root it already trusts.`,
      ],
      changes: [`+ a chain of three signatures`],
      metrics: { authentic: `yes`, signedBy: `a trusted CA` },
      scene: {
        entities: {
          ...ya({ ca: { tags: [la(`root kept offline`, `violet`, `lock`)] }, cert: !0 }),
          card: Da(
            `The chain the browser checks`,
            [
              `# root: in the browser’s root store`,
              `intermediate: signed by the root`,
              `bank.example: signed by the intermediate`,
              `= every link checks out`,
            ],
            `layers`,
          ),
        },
        links: { ...xa, ...Ca },
        flows: [Ta(`cert`, `chain`)],
      },
    },
    {
      short: `Any CA`,
      chapter: `problem`,
      title: `Any CA can sign any name`,
      body: [
        `Here is the weak spot. A browser trusts every root in its store equally, and any of them can sign a certificate for any name. Alice’s bank may use one CA, but a certificate for bank.example from a different trusted CA passes just as well.`,
        `So the whole system is only as strong as the weakest CA among about 100. Mallory doesn’t need to beat the bank’s CA, only to fool or break into one of them.`,
      ],
      changes: [`~ a second, weaker CA`],
      metrics: { authentic: `yes` },
      scene: {
        entities: {
          ...ya({
            ca: { label: `some other CA`, tags: [la(`can sign bank.example too`, `amber`, `alert`)] },
            cert: !0,
          }),
          card: Da(
            `Who can vouch for bank.example?`,
            [`the bank’s own CA`, `! any of about 100 trusted roots`, `! and every intermediate they signed`],
            `alert`,
          ),
        },
        links: { ...xa, ...Ca },
        flows: [Ta(`cert`, `certificate`)],
      },
    },
    {
      short: `DigiNotar`,
      chapter: `problem`,
      title: `DigiNotar, 2011`,
      body: [
        `In the summer of 2011 an attacker broke into DigiNotar, a Dutch certificate authority, and had its systems sign hundreds of fake certificates. One, made on 10 July, was for every Google address.`,
        `It was used to sit between Gmail and about 300,000 internet addresses, almost all in Iran, reading people’s mail. Chrome caught it in late August: it had Google’s real keys built in and refused the fake one, and a user posted the warning online.`,
      ],
      changes: [`~ a CA is hacked`],
      metrics: { authentic: `no`, signedBy: `DigiNotar (hacked)` },
      scene: {
        entities: {
          ...ya({
            mallory: { label: `the attacker` },
            ca: { label: `DigiNotar`, pwned: 1, tags: [la(`signs a fake for Google`, `red`, `fileKey`)] },
            cert: { state: `forged`, label: `fake *.google.com` },
            page: { text: `mail.google.com` },
            bank: { label: `Gmail`, labelIcon: `mail` },
          }),
        },
        links: { ...Sa, signs: _(`ca`, `mal`, [`ca`, [-11, 12], `mal`], { style: `dashed` }) },
        flows: [Ea, { route: [`ma`], kind: `cert`, caption: `fake certificate`, rate: 0.5 }],
      },
    },
    {
      short: `Distrust`,
      chapter: `solution`,
      title: `Caught in public: distrust and transparency`,
      body: [
        `Browsers began removing DigiNotar’s roots within days, and the company went bankrupt in September 2011. Browser makers now act as judges: a CA that breaks the rules gets dropped, as Symantec, once among the largest, was by 2018.`,
        `Today every certificate must also be written into public, append-only <b>Certificate Transparency</b> logs before browsers accept it. Anyone can watch them, so the bank learns within hours if a certificate for its name appears that it never asked for.`,
      ],
      changes: [`+ public Certificate Transparency logs`, `~ DigiNotar removed`],
      metrics: { authentic: `yes`, signedBy: `a trusted CA` },
      scene: {
        entities: {
          ...ya({ ca: !0, cert: !0, log: { tags: [la(`anyone can watch`, `green`, `eye`)] } }),
          card: Da(
            `Certificate Transparency`,
            [
              `every certificate goes in a public log`,
              `browsers want proof it was logged`,
              `= a fake can’t stay hidden`,
            ],
            `scroll`,
          ),
        },
        links: { ...xa, ...Ca, ...wa },
        flows: [Ta(`cert`, `certificate`)],
      },
    },
    {
      short: `Padlock`,
      chapter: `insight`,
      title: `What the padlock proves`,
      body: [
        `The padlock proves one thing: the browser is sealed to whoever controls that exact name. It says nothing about who they are or whether they are honest.`,
        `Mallory can register bank-verify.example and get a free certificate for it in a minute. By 2021 the Anti-Phishing Working Group found 82% of phishing sites used HTTPS, so “look for the padlock” is no longer useful advice. Check the name instead, or let a password manager or passkey do it.`,
      ],
      changes: [`~ Mallory gets her own name`],
      metrics: { authentic: `only the name`, signedBy: `a trusted CA` },
      scene: {
        entities: {
          ...ya({
            mallory: { label: `Mallory’s look-alike`, tags: [la(`valid certificate`, `amber`, `fileKey`)] },
            page: { text: `bank-verify.example` },
            alice: { tags: [la(`padlock: fine`, `amber`, `lock`)] },
          }),
        },
        links: Sa,
        flows: [Ea, { route: [`ma`], kind: `cert`, caption: `her certificate`, rate: 0.5 }],
      },
    },
    {
      short: `Shorter lives`,
      chapter: `solution`,
      title: `Shorter lives`,
      body: [
        `Revoking a single certificate works badly: browsers often can’t check revocation lists in time. A certificate that simply expires is a check that always works.`,
        `So in 2025 CAs and browsers voted to shrink the maximum lifetime: 200 days from March 2026, 100 days from March 2027, and 47 days from March 2029. A stolen or wrong certificate dies sooner, and nobody can renew by hand any more, so everyone automates.`,
      ],
      changes: [`~ lifetimes shrink to 47 days`],
      metrics: { authentic: `yes`, certLifetime: `47 days by 2029` },
      scene: {
        entities: {
          ...ya({ ca: !0, cert: !0, log: !0 }),
          card: Da(`Longest certificate lifetime`, [], `timer`, {
            chart: `bars`,
            bars: [
              { label: `until 2026`, to: 1, tone: `amber`, note: `398 days` },
              { label: `Mar 2026`, to: 200 / 398, tone: `amber`, note: `200 days` },
              { label: `Mar 2027`, to: 100 / 398, tone: `green`, note: `100 days` },
              { label: `Mar 2029`, to: 47 / 398, tone: `green`, note: `47 days`, bold: !0 },
            ],
          }),
        },
        links: { ...xa, ...Ca, ...wa },
        flows: [Ta(`cert`, `new certificate`)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `A certificate binds a name to a public key under a CA’s signature, and the browser checks the chain up to a root it ships with. Any trusted CA can sign any name, so hacked or careless CAs get removed, every certificate is logged in public, and lifetimes keep shrinking.`,
        `The scorecard: a quantum computer that can forge a CA’s signature could make certificates for any site, so CA keys must move to post-quantum signatures. Look-alike names still fool people, because the padlock proves the name, not the honesty.`,
      ],
      metrics: { authentic: `yes`, signedBy: `a trusted CA` },
      scene: {
        entities: { ...ya({ ca: !0, cert: !0, log: !0 }), card: Oa },
        links: { ...xa, ...Ca, ...wa },
        flows: [Ta(`cert`, `certificate`)],
      },
    },
  ],
};

var Aa = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var ja = (e = {}) => S(0, 0, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var Ma = (e = {}) => C(-9, -1, `browser`, { text: `bank.example`, state: `secure`, ...e });

var Na = (e = {}) => m(0, 12, { s: 3.2, h: 24, color: `slab`, glyph: `globe`, label: [`Internet`], ...e });

var Pa = (e = {}) => S(13, 8, `eve`, { label: `Eve`, labelIcon: `headphones`, ...e });

var Fa = (e = {}) => S(0, 12, `mallory`, { label: `Mallory · café Wi-Fi`, labelIcon: `skull`, ...e });

var Ia = (e = {}) => C(0, 24, `bank`, { label: `bank.example`, labelIcon: `dollar`, ...e });

var La = (e = {}) => ({
  alice: ja(e.alice),
  page: Ma(e.page),
  ...(e.mallory
    ? { mal: Fa(e.mallory === !0 ? {} : e.mallory) }
    : { net: Na(e.net), ...(e.eve === !1 ? {} : { eve: Pa(e.eve) }) }),
  bank: Ia(e.bank),
});

var Ra = (e) => ({
  am: _(`alice`, e, [`alice`, [0.8, 0], [0.8, 12], e]),
  mb: _(e, `bank`, [e, [0.8, 12], [0.8, 24], `bank`]),
  bm: _(`bank`, e, [`bank`, [-0.8, 24], [-0.8, 12], e]),
  ma: _(e, `alice`, [e, [-0.8, 12], [-0.8, 0], `alice`]),
});

var za = { ...Ra(`net`), tap: _(`net`, `eve`, [`net`, [13, 12], `eve`], { style: `dashed` }) };

var Ba = Ra(`net`);

var Va = Ra(`mal`);

var Ha = (e, t, n = 0.5) => ({ route: [`am`, `mb`], kind: e, caption: t, rate: n });

var Ua = (e, t, n = 0.5) => ({ route: [`bm`, `ma`], kind: e, caption: t, rate: n });

var Wa = (e = `sealed`) => ({ route: [`tap`], kind: e, rate: 0.6 });

var Ga = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Ka = [
  `→ ClientHello + key share`,
  `← ServerHello + key share`,
  `← Certificate (sealed)`,
  `← CertificateVerify (sealed)`,
  `← Finished (sealed)`,
  `→ Finished + first request (sealed)`,
];

var qa = (e, t = []) =>
  Ga(`The handshake so far`, [...Ka.slice(0, e).map((t, n) => (n === e - 1 ? `**${t}**` : t)), ...t], `listOrdered`);

var Ja = x({ x: 0, y: 0 }, `Scorecard: TLS 1.3`, [], {
  icon: `lock`,
  chart: `score`,
  rows: [
    { label: `Brute force`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (signatures not yet moved)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (Heartbleed and friends)`, icon: `bug`, verdict: `bends` },
    { label: `People (clicking through warnings)`, icon: `users`, verdict: `bends` },
    { label: `AI`, icon: `bot`, verdict: `holds` },
  ],
});

var Ya = {
  id: `tls-handshake`,
  title: `The TLS 1.3 Handshake`,
  summary: `What happens in the fraction of a second before a padlock appears.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`roundTrips`, `forwardSecrecy`, `quantumSafe`],
  legend: [`key`, `cert`, `sealed`],
  goals: [
    { text: `The two hellos and their key shares`, step: 1 },
    { text: `Why everything after ServerHello is sealed`, step: 3 },
    { text: `How the server proves it holds the key`, step: 5 },
    { text: `Why Mallory in the middle fails`, step: 8 },
    { text: `Forward secrecy, and the post-quantum key share`, step: 9 },
  ],
  steps: [
    {
      short: `Opening`,
      chapter: `setup`,
      title: `Alice opens https://bank.example`,
      body: [
        `Alice types the bank’s address. Before a single byte of the page moves, her browser and the bank run a <b>handshake</b>: they agree fresh keys, and the bank proves it is the bank.`,
        `This is <b>TLS 1.3</b>, published in August 2018. It is the key exchange, the certificate and the signatures from earlier lessons, put together.`,
      ],
      metrics: { roundTrips: `—`, forwardSecrecy: `—`, quantumSafe: `—` },
      scene: {
        entities: La({ page: { state: `insecure`, text: `connecting…` } }),
        links: Ba,
        flows: [Ha(`letter`, `hello?`)],
      },
    },
    {
      short: `ClientHello`,
      chapter: `technique`,
      title: `ClientHello, with a key share`,
      body: [
        `The browser’s first message lists the ciphers it supports, a fresh random number and the site’s name. It also carries a <b>key share</b>: the browser’s half of a Diffie–Hellman exchange on the X25519 curve.`,
        `Sending the key share straight away is a bet that the server will accept X25519. It almost always does, and that bet is what saves a whole round trip.`,
      ],
      changes: [`+ the browser’s key share`],
      metrics: { roundTrips: 0 },
      scene: {
        entities: {
          ...La({ page: { state: `insecure`, text: `connecting…` } }),
          card: qa(1, [`# ciphers, random, name: bank.example`, `# key share: X25519, 32 bytes`]),
        },
        links: za,
        flows: [Ha(`key`, `ClientHello`), Wa(`key`)],
      },
    },
    {
      short: `ServerHello`,
      chapter: `technique`,
      title: `ServerHello: both sides now share a secret`,
      body: [
        `The bank picks a cipher, AES-128-GCM say, and answers with its own key share. Each side mixes its own secret with the other’s share and gets the same number, as in the key exchange lesson.`,
        `Eve saw both shares go past but can’t compute that number. From it, both sides derive the keys for the rest of the handshake.`,
      ],
      changes: [`+ the bank’s key share`],
      metrics: { roundTrips: 1 },
      scene: {
        entities: {
          ...La({ eve: { tags: [Aa(`has both shares, no secret`, `green`, `key`)] } }),
          card: qa(2, [`= both sides: the same shared secret`]),
        },
        links: za,
        flows: [Ua(`key`, `ServerHello`), Wa(`key`)],
      },
    },
    {
      short: `Sealed`,
      chapter: `insight`,
      title: `Sealed from here on`,
      body: [
        `Everything after ServerHello is encrypted, including the bank’s certificate. In TLS 1.2 the certificate crossed the network in the clear, so anyone watching learned exactly which site you were talking to.`,
        `The bank’s first sealed message, EncryptedExtensions, carries the rest of its settings. Eve sees two hellos and then sealed bytes. The site’s name still appears in ClientHello; a newer extension, Encrypted Client Hello, seals that too where both sides support it.`,
      ],
      metrics: {},
      scene: {
        entities: {
          ...La({ eve: { tags: [Aa(`sees only the hellos`, `green`, `eyeOff`)] } }),
          card: Ga(
            `What Eve can see`,
            [`ClientHello, ServerHello`, `= certificate: sealed (in clear in 1.2)`, `= everything after: sealed`],
            `eyeOff`,
          ),
        },
        links: za,
        flows: [Ua(`sealed`, `sealed`), Wa()],
      },
    },
    {
      short: `Certificate`,
      chapter: `technique`,
      title: `Certificate`,
      body: [
        `Next the bank sends its certificate chain, sealed. The browser checks it as in the certificates lesson: the name is bank.example, the dates are valid, and the signatures lead to a root it trusts.`,
        `But a certificate is public. Anyone can download the bank’s certificate and send a copy. On its own it proves nothing about who is on the other end.`,
      ],
      changes: [`+ the certificate chain`],
      metrics: {},
      scene: {
        entities: { ...La(), card: qa(3, [`# a copy anyone could send`]) },
        links: za,
        flows: [Ua(`cert`, `Certificate`), Wa()],
      },
    },
    {
      short: `Verify`,
      chapter: `technique`,
      title: `CertificateVerify: a signature over everything`,
      body: [
        `So the bank signs a hash of every handshake message so far with the private key that matches its certificate. The browser checks it with the public key inside the certificate.`,
        `That one signature proves two things: the bank holds the private key, so it isn’t a copy; and the bank saw the same hellos, so nobody swapped a key share on the way.`,
      ],
      changes: [`+ a signature over the transcript`],
      metrics: {},
      scene: {
        entities: { ...La(), card: qa(4, [`= signed: hash of every message so far`]) },
        links: za,
        flows: [Ua(`cert`, `CertificateVerify`), Wa()],
      },
    },
    {
      short: `Finished`,
      chapter: `technique`,
      title: `Finished`,
      body: [
        `Each side then sends <b>Finished</b>: a tamper-seal over the whole conversation, made with a key derived from the shared secret.`,
        `If any message was changed, dropped or reordered, the two sides compute different seals and the connection stops. Only someone who knows the shared secret could make a matching one.`,
      ],
      changes: [`+ Finished from both sides`],
      metrics: {},
      scene: {
        entities: { ...La(), card: qa(5, [`= a seal over the whole conversation`]) },
        links: za,
        flows: [Ua(`sealed`, `Finished`), Wa()],
      },
    },
    {
      short: `One trip`,
      chapter: `solution`,
      title: `Data after one round trip`,
      body: [
        `The browser sends its own Finished and, in the same flight, its first request for the page. One trip there and back was enough to agree keys and check the bank.`,
        `TLS 1.2 needed two round trips before any data. Where one round trip takes 150 ms, that saves 150 ms on every new connection.`,
      ],
      changes: [`+ the first request`],
      metrics: { roundTrips: 1 },
      scene: {
        entities: {
          ...La({ page: { state: `secure` } }),
          card: Ga(`Round trips before data`, [], `replay`, {
            chart: `bars`,
            bars: [
              { label: `TLS 1.2`, to: 1, tone: `amber`, note: `2 round trips` },
              { label: `TLS 1.3`, to: 0.5, tone: `green`, note: `1 round trip`, bold: !0 },
            ],
          }),
        },
        links: za,
        flows: [Ha(`sealed`, `Finished + GET /`), Ua(`sealed`, `the page`), Wa()],
      },
    },
    {
      short: `Mallory`,
      chapter: `problem`,
      title: `Mallory in the middle`,
      body: [
        `Mallory runs the café Wi-Fi. She swaps the bank’s key share for her own, so Alice’s browser agrees a secret with her. She forwards the bank’s certificate too.`,
        `Then she is stuck. CertificateVerify must be signed with the bank’s private key, over a transcript that now holds her key share. She can’t make it, so the check fails and the browser shows a full-page warning instead of the site.`,
      ],
      changes: [`~ Mallory swaps the key share`],
      metrics: { roundTrips: `—` },
      scene: {
        entities: {
          ...La({
            mallory: { tags: [Aa(`can’t sign as the bank`, `green`, `ban`)] },
            page: { state: `warning` },
            alice: { tags: [Aa(`stopped`, `green`, `shieldCheck`)] },
          }),
        },
        links: Va,
        flows: [
          { route: [`bm`], kind: `key`, caption: `bank’s share`, rate: 0.5 },
          { route: [`ma`], kind: `tampered`, caption: `Mallory’s share`, rate: 0.5 },
        ],
      },
    },
    {
      short: `Forward secrecy`,
      chapter: `insight`,
      title: `Forward secrecy`,
      body: [
        `The key shares are made fresh for each connection and thrown away afterwards. The bank’s long-term private key only signs; it never encrypts anything.`,
        `So if a thief steals that private key next year, the traffic Eve recorded today stays sealed. Older TLS often used <b>RSA key exchange</b>: the browser encrypted the secret to the bank’s RSA key, so one stolen key opened every recording. TLS 1.3 removed it.`,
      ],
      changes: [`~ keys thrown away after each connection`],
      metrics: { roundTrips: 1, forwardSecrecy: `yes` },
      scene: {
        entities: {
          ...La({ eve: { tags: [Aa(`recordings stay sealed`, `green`, `lock`)] } }),
          card: Ga(
            `If the bank’s key is stolen later`,
            [
              `! RSA key exchange: every recording opens`,
              `= TLS 1.3: each connection had its own key`,
              `= the stolen key only signs`,
            ],
            `shieldCheck`,
          ),
        },
        links: za,
        flows: [Ua(`sealed`, `sealed`), Wa()],
      },
    },
    {
      short: `Removed`,
      chapter: `solution`,
      title: `What TLS 1.3 threw out`,
      body: [
        `TLS 1.3 deleted every option that had been broken: RSA key exchange, the RC4 cipher (banned from TLS in 2015), older CBC-mode ciphers that fell to padding attacks such as POODLE in 2014, and compression, which leaked secrets through the CRIME attack in 2012.`,
        `Fewer options means fewer ways to be talked into a weak one. Bugs in the code are another matter.`,
      ],
      callout: {
        kind: `warn`,
        text: `Heartbleed, disclosed in April 2014, was a missing length check in OpenSSL. A single request could read up to 64 KB of a server’s memory, which could hold passwords, cookies or the private key. Netcraft counted about 17.5% of HTTPS sites with trusted certificates as open to it. The protocol was fine; the code wasn’t.`,
      },
      metrics: {},
      scene: {
        entities: {
          ...La(),
          card: Ga(
            `Removed in TLS 1.3`,
            [
              `! RSA key exchange (no forward secrecy)`,
              `! RC4 (banned in 2015)`,
              `! CBC-mode ciphers (POODLE, 2014)`,
              `! compression (CRIME, 2012)`,
              `= what is left: only modern choices`,
            ],
            `ban`,
          ),
        },
        links: za,
        flows: [Ua(`sealed`, `sealed`), Wa()],
      },
    },
    {
      short: `Quantum`,
      chapter: `problem`,
      title: `The quantum weak spot`,
      body: [
        `X25519 falls to a large quantum computer. Eve can record handshakes today and decrypt them once one exists, so the key share had to change first.`,
        `Browsers now send a <b>hybrid</b> key share, X25519MLKEM768: X25519 and the post-quantum ML-KEM that NIST standardised in 2024, mixed so an attacker must break both. Firefox and Chrome turned it on by default in late 2024, and by September 2026 Cloudflare saw about 70% of browser traffic to its network protected this way. Certificate signatures haven’t moved yet; forging one needs a quantum computer at the moment of the connection, so they can follow.`,
      ],
      changes: [`~ a hybrid post-quantum key share`],
      metrics: { forwardSecrecy: `yes`, quantumSafe: `key exchange only` },
      scene: {
        entities: {
          ...La({ eve: { tags: [Aa(`recording for later`, `amber`, `hourglass`)] } }),
          card: Ga(
            `The key share in ClientHello`,
            [
              `! X25519 alone: a quantum computer breaks it`,
              `= X25519MLKEM768: X25519 and ML-KEM`,
              `# signatures: still classical, for now`,
            ],
            `atom`,
          ),
        },
        links: za,
        flows: [Ha(`pq`, `hybrid key share`), Ua(`pq`, `hybrid key share`), Wa(`pq`)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `The two hellos carry key shares; everything after is sealed; the certificate says who, CertificateVerify proves it, and Finished proves nothing was changed. Data flows after one round trip, and fresh keys give forward secrecy.`,
        `The scorecard: TLS 1.3 removed the broken options, and the hybrid key share protects today’s recordings from a future quantum computer. Signatures still have to move, bugs in TLS code still turn up, and a person clicking through a warning undoes all of it.`,
      ],
      metrics: { roundTrips: 1, forwardSecrecy: `yes`, quantumSafe: `key exchange only` },
      scene: {
        entities: { ...La(), card: Ja },
        links: za,
        flows: [Ha(`pq`, `sealed`), Ua(`pq`, `sealed`), Wa(`pq`)],
      },
    },
  ],
};

var Xa = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Za = (e = {}) => S(0, 0, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var Qa = (e = {}) => C(-9, -1, `browser`, { text: `bank.example`, state: `secure`, ...e });

var $a = (e = {}) => m(0, 14, { s: 3.2, h: 26, color: `slab`, glyph: `book`, label: [`Resolver`], ...e });

var eo = (e, t, n, r = {}) => m(e, t, { s: 2.6, h: 20, color: `blue`, glyph: `signpost`, label: n, ...r });

var to = (e = {}) => eo(-11, 14, [`Root`], e);

var no = (e = {}) => eo(0, 26, [`.example`], e);

var ro = (e = {}) => eo(13, 17, [`bank’s`, `DNS`], e);

var io = (e = {}) => C(-2, -12, `bank`, { label: `bank.example · 203.0.113.7`, labelIcon: `dollar`, ...e });

var ao = (e = {}) => S(12, 2, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var oo = (e = {}) => ({
  alice: Za(e.alice),
  page: Qa(e.page),
  resolver: $a(e.resolver),
  root: to(e.root),
  tld: no(e.tld),
  auth: ro(e.auth),
  ...(e.bank === !1 ? {} : { bank: io(e.bank) }),
  ...(e.mallory ? { mal: ao(e.mallory === !0 ? {} : e.mallory) } : {}),
});

var so = {
  ask: _(`alice`, `resolver`, [`alice`, `resolver`]),
  rr: _(`resolver`, `root`, [`resolver`, `root`]),
  rt: _(`resolver`, `tld`, [`resolver`, `tld`]),
  ra: _(`resolver`, `auth`, [`resolver`, [13, 14], `auth`]),
  visit: _(`alice`, `bank`, [`alice`, [0, -12], `bank`]),
  fake: _(`mal`, `resolver`, [`mal`, [12, 12.6], [0, 12.6], `resolver`], { label: `fake answers` }),
  lured: _(`alice`, `mal`, [`alice`, [12, 0], `mal`]),
};

var co = { ask: so.ask, rr: so.rr, rt: so.rt, ra: so.ra };

var lo = { route: [`ask`], kind: `letter`, caption: `bank.example?`, rate: 0.6, bounce: !0 };

var uo = [
  { route: [`rr`], kind: `letter`, caption: `.example?`, rate: 0.5, bounce: !0 },
  { route: [`rt`], kind: `letter`, caption: `bank.example?`, rate: 0.5, bounce: !0 },
  { route: [`ra`], kind: `letter`, caption: `203.0.113.7`, rate: 0.5, bounce: !0 },
];

var fo = (e = `sealed`) => ({ route: [`visit`], kind: e, rate: 0.6, bounce: !0 });

var po = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var mo = x({ x: 0, y: 0 }, `Scorecard: DNS with DNSSEC and encryption`, [], {
  icon: `signpost`,
  chart: `score`,
  rows: [
    { label: `Brute force (random IDs and ports)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (DNSSEC signatures)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs`, icon: `bug`, verdict: `bends` },
    { label: `People (stolen DNS account logins)`, icon: `users`, verdict: `breaks` },
    { label: `AI`, icon: `bot`, verdict: `holds` },
  ],
});

var ho = {
  id: `dns`,
  title: `Forging the Internet’s Phone Book`,
  summary: `The internet’s phone book, and what happens when someone rewrites it.`,
  minutes: 12,
  level: `intermediate`,
  metrics: [`dnsAnswer`, `eveReads`, `malloryChanges`],
  legend: [`letter`, `sealed`, `tampered`],
  goals: [
    { text: `How a name becomes an address`, step: 1 },
    { text: `How fake answers get into a resolver`, step: 3 },
    { text: `Why HTTPS still protects you from a bad answer`, step: 5 },
    { text: `DNSSEC signs answers; encrypted DNS hides them`, step: 6 },
    { text: `Attacks on the resolver and on DNS accounts`, step: 8 },
  ],
  steps: [
    {
      short: `Names`,
      chapter: `setup`,
      title: `Names to numbers`,
      body: [
        `Computers find each other by number. Alice types bank.example, but her browser needs an address such as 203.0.113.7 before it can connect.`,
        `The <b>Domain Name System</b>, DNS, has turned names into addresses since 1983. Alice’s browser asks a <b>resolver</b>, usually run by her internet provider or the network she is on, and the resolver finds the answer.`,
      ],
      metrics: { dnsAnswer: `—`, eveReads: `—`, malloryChanges: `—` },
      scene: { entities: oo(), links: { ask: so.ask, visit: so.visit }, flows: [lo, fo(`letter`)] },
    },
    {
      short: `Lookup`,
      chapter: `technique`,
      title: `The lookup`,
      body: [
        `The resolver starts at the top. A <b>root</b> server says where the servers for .example are. Those say where bank.example’s own name server is. That one gives the answer: 203.0.113.7.`,
        `The resolver then <b>caches</b> the answer for as long as the answer allows, an hour say, and hands it to everyone who asks in that time. Most lookups never leave the resolver.`,
      ],
      changes: [`+ root, .example and the bank’s name server`],
      metrics: { dnsAnswer: `real: 203.0.113.7` },
      scene: {
        entities: {
          ...oo(),
          card: po(
            `One lookup`,
            [
              `root: ask the .example servers`,
              `.example: ask bank.example’s server`,
              `= bank.example: 203.0.113.7`,
              `# cached for an hour`,
            ],
            `signpost`,
          ),
        },
        links: co,
        flows: [lo, ...uo],
      },
    },
    {
      short: `In the open`,
      chapter: `problem`,
      title: `Unsealed and unsigned`,
      body: [
        `Classic DNS sends each question and answer as a single unencrypted packet. Anyone on the path sees every name Alice looks up, even when the sites themselves use HTTPS.`,
        `Nothing is signed either. The resolver accepts the first answer that matches its question, from whoever sent it.`,
      ],
      changes: [`~ every question in the clear`],
      metrics: { eveReads: `every name`, malloryChanges: `yes` },
      scene: {
        entities: {
          ...oo({
            resolver: { tags: [Xa(`first answer wins`, `amber`, `alert`)] },
            alice: { tags: [Xa(`lookups readable`, `red`, `eye`)] },
          }),
        },
        links: co,
        flows: [lo, ...uo],
      },
    },
    {
      short: `Spoofing`,
      chapter: `problem`,
      title: `Racing the real answer`,
      body: [
        `What does “matches” mean? Each question carries a 16-bit ID, so there are 65,536 possible values. Mallory can’t see the question, but she can flood the resolver with fake answers, each with a different ID, before the real one arrives.`,
        `With 100 fakes she has about 1 chance in 655 per race. If one lands, the resolver caches “bank.example is at Mallory’s server” and gives it to everyone who asks. This is <b>cache poisoning</b>.`,
      ],
      changes: [`+ Mallory sends fake answers`],
      metrics: { dnsAnswer: `racing`, malloryChanges: `yes` },
      scene: {
        entities: {
          ...oo({ mallory: { tags: [Xa(`guesses the ID`, `red`, `hash`)] } }),
          card: po(
            `Guessing the ID`,
            [`IDs: 2¹⁶ = 65,536`, `100 fake answers per race`, `! 100 / 65,536: about 1 in 655`],
            `calculator`,
          ),
        },
        links: { ...co, fake: so.fake },
        flows: [lo, uo[2], { route: [`fake`], kind: `tampered`, caption: `ID 41,207?`, rate: 1.2 }],
      },
    },
    {
      short: `Kaminsky`,
      chapter: `problem`,
      title: `Kaminsky’s attack, 2008`,
      body: [
        `Until 2008 a cached answer protected the name: Mallory got one race, then had to wait an hour. Dan Kaminsky found a way round. Ask for names that don’t exist, 1.bank.example, 2.bank.example and so on: each is a fresh race. Slip one extra line into the fake answer: “the name server for bank.example is at Mallory’s address”. Win once and the whole domain is hers.`,
        `Vendors patched together on 8 July 2008. Resolvers now also pick a random port for each question, so a fake must guess about 65,536 × 60,000 ≈ 4 billion combinations instead of 65,536. That makes the attack far harder rather than impossible; signing the answers, two steps on, is the real fix.`,
      ],
      changes: [`~ endless races`, `+ random ports`],
      metrics: { dnsAnswer: `fake: Mallory’s server`, malloryChanges: `yes` },
      scene: {
        entities: {
          ...oo({ mallory: { tags: [Xa(`takes the domain`, `red`, `skull`)] }, resolver: { pwned: 1 } }),
          card: po(
            `What a fake must guess`,
            [`! before 2008: the ID, 1 in 65,536`, `= after: ID and port`, `= about 1 in 4,000,000,000`],
            `shield`,
          ),
        },
        links: { ...co, fake: so.fake },
        flows: [
          { route: [`rt`], kind: `letter`, caption: `7731.bank.example?`, rate: 0.6, bounce: !0 },
          { route: [`fake`], kind: `tampered`, caption: `name server: me`, rate: 1.2 },
        ],
      },
    },
    {
      short: `HTTPS helps`,
      chapter: `insight`,
      title: `HTTPS still protects Alice`,
      body: [
        `Say the poisoned answer sends Alice’s browser to Mallory’s server. The browser asks for a certificate for bank.example, and Mallory can’t produce one a CA would sign. Alice sees a full-page warning instead of a fake bank.`,
        `So HTTPS turns a bad DNS answer into an error rather than a theft. A plain HTTP site has no such check, and a person who clicks past the warning throws it away.`,
      ],
      callout: {
        kind: `warn`,
        text: `In April 2018 attackers hijacked internet routes to Amazon’s DNS service for about two hours and answered lookups for the MyEtherWallet site with their own server. Browsers showed a certificate warning; people who clicked through lost about $150,000 in cryptocurrency.`,
      },
      changes: [`~ Alice is sent to Mallory`],
      metrics: { dnsAnswer: `fake: Mallory’s server`, malloryChanges: `detected` },
      scene: {
        entities: {
          ...oo({ mallory: { tags: [Xa(`no certificate`, `green`, `ban`)] }, page: { state: `warning` } }),
        },
        links: { ask: so.ask, lured: so.lured },
        flows: [{ route: [`lured`], kind: `tampered`, caption: `which certificate?`, rate: 0.6, bounce: !0 }],
      },
    },
    {
      short: `DNSSEC`,
      chapter: `solution`,
      title: `DNSSEC: signed answers`,
      body: [
        `<b>DNSSEC</b> adds signatures. Each zone signs its own records, and the zone above vouches for its key: the root for .example, .example for bank.example. The root’s key went live on 15 July 2010, and resolvers ship with it.`,
        `A validating resolver checks the chain and throws away Mallory’s answer, because she can’t sign it. DNSSEC proves an answer is real but doesn’t hide it, and many domains still don’t sign.`,
      ],
      changes: [`+ signatures from the root down`],
      metrics: { dnsAnswer: `real (signed)`, malloryChanges: `blocked` },
      scene: {
        entities: {
          ...oo({
            mallory: { tags: [Xa(`can’t sign`, `green`, `ban`)] },
            resolver: { tags: [Xa(`checks signatures`, `green`, `shieldCheck`)] },
          }),
          card: po(
            `The chain of trust`,
            [
              `# root key: built into resolvers`,
              `root signs the key of .example`,
              `.example signs the key of bank.example`,
              `= bank.example signs its answer`,
            ],
            `fileKey`,
          ),
        },
        links: { ...co, fake: so.fake },
        flows: [
          lo,
          { route: [`ra`], kind: `cert`, caption: `signed answer`, rate: 0.5, bounce: !0 },
          { route: [`fake`], kind: `tampered`, caption: `unsigned`, rate: 0.8 },
        ],
      },
    },
    {
      short: `Encrypted DNS`,
      chapter: `solution`,
      title: `Encrypted DNS`,
      body: [
        `<b>DNS over TLS</b> (2016) and <b>DNS over HTTPS</b> (2018) seal the question and the answer between Alice and her resolver, so the café and her provider can neither read nor change her lookups. Firefox turned DNS over HTTPS on by default for US users in February 2020.`,
        `The resolver still sees every name. Encrypting DNS doesn’t remove trust; it lets Alice choose whom to trust.`,
      ],
      changes: [`~ lookups sealed to the resolver`],
      metrics: { eveReads: `no`, malloryChanges: `blocked` },
      scene: {
        entities: {
          ...oo({ resolver: { tags: [Xa(`sees every name`, `amber`, `eye`)] } }),
          card: po(
            `Who sees Alice’s lookups`,
            [`= café Wi-Fi: sealed bytes`, `= her provider: sealed bytes`, `! the resolver: every name`],
            `eyeOff`,
          ),
        },
        links: co,
        flows: [{ ...lo, kind: `sealed`, caption: `sealed` }, ...uo.slice(1)],
      },
    },
    {
      short: `DNSChanger`,
      chapter: `problem`,
      title: `When the resolver is the attacker`,
      body: [
        `Sealing the path doesn’t help if Mallory chooses the resolver. From 2007 the <b>DNSChanger</b> malware quietly changed the DNS settings of about 4 million computers in over 100 countries, pointing them at resolvers run by the criminals, who swapped other people’s ads for their own and made about $14 million.`,
        `The FBI took it down in November 2011 in Operation Ghost Click. Infected computers couldn’t find anything without those resolvers, so clean replacements ran until July 2012 while people were helped to fix their machines.`,
      ],
      changes: [`~ Mallory runs the resolver`],
      metrics: { dnsAnswer: `fake: Mallory’s ads`, eveReads: `every name`, malloryChanges: `yes` },
      scene: {
        entities: {
          ...oo({
            resolver: { label: [`Rogue`, `resolver`], pwned: 1, tags: [Xa(`swaps the ads`, `red`, `skull`)] },
            alice: { tags: [Xa(`settings changed`, `red`, `bug`)] },
          }),
        },
        links: { ask: so.ask, visit: so.visit },
        flows: [{ ...lo, kind: `tampered`, caption: `ads.example?` }, fo(`letter`)],
      },
    },
    {
      short: `DNS accounts`,
      chapter: `problem`,
      title: `Stealing the keys to the domain`,
      body: [
        `The other way in is the account where a domain’s records are managed. In January 2019 the US cyber agency CISA issued an emergency order to federal agencies after a series of incidents in which attackers used stolen logins to change DNS records, sending email and web traffic through their own servers.`,
        `With the records in hand, attackers can also get valid certificates for those names, because CAs check control of a name through DNS. The order: turn on multi-factor sign-in for DNS accounts, change passwords, audit records, and watch Certificate Transparency logs.`,
      ],
      changes: [`~ the bank’s DNS account is taken over`],
      metrics: { dnsAnswer: `fake: Mallory’s server`, malloryChanges: `yes` },
      scene: {
        entities: {
          ...oo({
            auth: { pwned: 1, tags: [Xa(`records changed`, `red`, `skull`)] },
            mallory: { tags: [Xa(`stolen DNS login`, `red`, `key`)] },
          }),
          card: po(
            `Emergency Directive 19-01, 2019`,
            [
              `! stolen logins change DNS records`,
              `! valid certificates for the new servers`,
              `= multi-factor sign-in, audits, CT alerts`,
            ],
            `siren`,
          ),
        },
        links: co,
        flows: [lo, { route: [`ra`], kind: `tampered`, caption: `Mallory’s address`, rate: 0.5, bounce: !0 }],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `DNS turns names into addresses through a resolver that walks from the root down and caches what it learns. Plain DNS is readable and unsigned, so fake answers can be raced into caches. Random IDs and ports make that hard, DNSSEC signs answers, encrypted DNS hides them, and HTTPS catches most bad answers anyway.`,
        `The scorecard: the cryptography holds, and DNSSEC’s signatures will need to move to post-quantum ones. The weakest point is people: a stolen login to a DNS account beats every signature.`,
      ],
      metrics: { dnsAnswer: `real (signed)`, eveReads: `no`, malloryChanges: `blocked` },
      scene: {
        entities: { ...oo(), card: mo },
        links: co,
        flows: [{ ...lo, kind: `sealed`, caption: `sealed` }, ...uo.slice(1)],
      },
    },
  ],
};

var go = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var _o = (e = {}) => S(0, 0, `alice`, { label: `Alice · café`, labelIcon: `user`, ...e });

var vo = (e = {}) => C(-9, -1, `browser`, { text: `bank.example`, state: `secure`, ...e });

var yo = (e = {}) => m(0, 12, { s: 3.2, h: 26, color: `slab`, glyph: `wifi`, label: [`Café`, `Wi-Fi`], ...e });

var bo = (e = {}) => S(0, 12, `mallory`, { label: `Mallory · café Wi-Fi`, labelIcon: `skull`, ...e });

var xo = (e = {}) => C(0, 24, `bank`, { label: `bank.example`, labelIcon: `dollar`, ...e });

var So = (e = {}) =>
  C(-3, -11, `file`, {
    state: `signed`,
    text: `preload`,
    label: `built into the browser`,
    labelIcon: `listChecks`,
    ...e,
  });

var Co = (e = {}) => ({
  alice: _o(e.alice),
  page: vo(e.page),
  ...(e.mallory ? { mal: bo(e.mallory === !0 ? {} : e.mallory) } : { wifi: yo(e.wifi) }),
  bank: xo(e.bank),
  ...(e.list ? { list: So(e.list === !0 ? {} : e.list) } : {}),
});

var wo = (e) => ({
  am: _(`alice`, e, [`alice`, [0.8, 0], [0.8, 12], e]),
  mb: _(e, `bank`, [e, [0.8, 12], [0.8, 24], `bank`]),
  bm: _(`bank`, e, [`bank`, [-0.8, 24], [-0.8, 12], e]),
  ma: _(e, `alice`, [e, [-0.8, 12], [-0.8, 0], `alice`]),
});

var To = wo(`wifi`);

var Eo = wo(`mal`);

var Do = (e, t, n = 0.5) => ({ route: [`am`, `mb`], kind: e, caption: t, rate: n });

var Oo = (e, t, n = 0.5) => ({ route: [`bm`, `ma`], kind: e, caption: t, rate: n });

var ko = [
  { route: [`am`], kind: `letter`, caption: `password`, rate: 0.5 },
  { route: [`mb`], kind: `sealed`, caption: `https`, rate: 0.5 },
  { route: [`bm`], kind: `sealed`, rate: 0.5 },
  { route: [`ma`], kind: `letter`, caption: `http page`, rate: 0.5 },
];

var Ao = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var jo = x({ x: 0, y: 0 }, `Scorecard: HTTPS with HSTS and preload`, [], {
  icon: `shieldCheck`,
  chart: `score`,
  rows: [
    { label: `Brute force`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (recorded today)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (sites left off the list)`, icon: `bug`, verdict: `bends` },
    { label: `People (missing a missing padlock)`, icon: `users`, verdict: `bends` },
    { label: `AI`, icon: `bot`, verdict: `holds` },
  ],
});

var Mo = {
  id: `ssl-stripping`,
  title: `SSL Stripping & HSTS`,
  summary: `The attack that skips the encryption instead of breaking it, and how browsers closed the gap.`,
  minutes: 10,
  level: `intermediate`,
  metrics: [`firstRequest`, `malloryChanges`, `addressBar`],
  legend: [`letter`, `sealed`],
  goals: [
    { text: `Why the first request used to be plain HTTP`, step: 0 },
    { text: `How stripping keeps Alice on HTTP`, step: 2 },
    { text: `Why people don’t notice`, step: 4 },
    { text: `HSTS, and the first-visit gap`, step: 5 },
    { text: `The preload list and HTTPS-first browsers`, step: 7 },
  ],
  steps: [
    {
      short: `bank.example`,
      chapter: `setup`,
      title: `Alice types bank.example`,
      body: [
        `Alice types bank.example, without https:// in front. For years browsers then tried plain <code>http://</code> first, because that was the old default.`,
        `The bank answers that plain request with a <b>redirect</b>: “go to https://bank.example instead”. The browser follows it, and from there everything is sealed.`,
      ],
      metrics: { firstRequest: `http://`, malloryChanges: `—`, addressBar: `padlock` },
      scene: {
        entities: {
          ...Co(),
          card: Ao(
            `Typing a name, the old way`,
            [`! → GET http://bank.example/`, `! ← 301: go to https://bank.example/`, `= → HTTPS from here, sealed`],
            `route`,
          ),
        },
        links: To,
        flows: [Do(`letter`, `http://`), Oo(`letter`, `go to https://`)],
      },
    },
    {
      short: `The gap`,
      chapter: `problem`,
      title: `The redirect travels in the clear`,
      body: [
        `The first request and the redirect are both plain HTTP. They aren’t encrypted and they aren’t sealed, so they are only as trustworthy as the network carrying them.`,
        `Whoever controls the café Wi-Fi at that moment can answer that first request instead of the bank.`,
      ],
      changes: [`~ the first exchange is unprotected`],
      metrics: { malloryChanges: `yes` },
      scene: {
        entities: { ...Co({ wifi: { tags: [go(`could answer instead`, `amber`, `alert`)] } }) },
        links: To,
        flows: [Do(`letter`, `http://`), Oo(`letter`, `go to https://`)],
      },
    },
    {
      short: `Stripping`,
      chapter: `problem`,
      title: `Mallory strips the S`,
      body: [
        `Mallory runs the Wi-Fi. She keeps the redirect for herself and opens a proper HTTPS connection to the bank. Then she passes the bank’s pages to Alice over plain HTTP, rewriting every https:// link to http://.`,
        `Alice sees the real bank page, with real content, minus the padlock. She signs in, and her password crosses to Mallory in the clear.`,
      ],
      changes: [`+ Mallory in the middle`],
      metrics: { firstRequest: `http://`, malloryChanges: `yes`, addressBar: `Not secure` },
      scene: {
        entities: {
          ...Co({
            mallory: { tags: [go(`HTTPS to the bank, HTTP to Alice`, `red`, `skull`)] },
            page: { state: `insecure` },
            alice: { tags: [go(`signs in anyway`, `red`, `alert`)] },
          }),
        },
        links: Eo,
        flows: ko,
      },
    },
    {
      short: `sslstrip`,
      chapter: `problem`,
      title: `sslstrip, 2009`,
      body: [
        `The researcher Moxie Marlinspike released a tool called <b>sslstrip</b> at the Black Hat DC conference in February 2009. It broke no cryptography at all. It simply made sure the encrypted connection to Alice never started.`,
        `The bank saw a normal HTTPS visitor. Alice saw a normal bank page. The only clue was something missing from the address bar.`,
      ],
      callout: {
        kind: `insight`,
        text: `Strong encryption you never get to use protects nothing. Many attacks aim at the moment before security switches on.`,
      },
      metrics: { malloryChanges: `yes`, addressBar: `Not secure` },
      scene: {
        entities: {
          ...Co({ mallory: { tags: [go(`no crypto broken`, `red`, `lockOpen`)] }, page: { state: `insecure` } }),
          card: Ao(
            `What each side sees`,
            [`= the bank: a normal HTTPS visitor`, `! Alice: a normal page, no padlock`, `! Mallory: everything`],
            `eye`,
          ),
        },
        links: Eo,
        flows: ko,
      },
    },
    {
      short: `Absence`,
      chapter: `insight`,
      title: `People don’t notice what’s missing`,
      body: [
        `Warnings work when something appears: a red page, an error, a pop-up. A stripped page shows none of that, just a missing padlock or a small grey “Not secure”.`,
        `In a 2007 study at Harvard and MIT, 67 bank customers signed in to online banking while the researchers quietly removed the HTTPS signs. Not one of them held back their password. So the fix had to move out of Alice’s hands and into the browser.`,
      ],
      metrics: {},
      scene: {
        entities: {
          ...Co({
            mallory: !0,
            page: { state: `insecure` },
            alice: { tags: [go(`looks normal to me`, `amber`, `eyeOff`)] },
          }),
        },
        links: Eo,
        flows: ko,
      },
    },
    {
      short: `HSTS`,
      chapter: `solution`,
      title: `HSTS: the site says “HTTPS only”`,
      body: [
        `When Alice’s browser reaches the bank over HTTPS, the bank adds one header: <code>Strict-Transport-Security: max-age=31536000</code>. That is <b>HSTS</b>, standardised in November 2012.`,
        `For the next year (31,536,000 seconds) the browser itself turns any http://bank.example into https:// before sending a byte, and won’t let Alice click past a certificate error on the site. Mallory has nothing plain left to strip.`,
      ],
      changes: [`+ an HSTS header`],
      metrics: { firstRequest: `https://`, malloryChanges: `blocked`, addressBar: `padlock` },
      scene: {
        entities: {
          ...Co({
            mallory: { tags: [go(`nothing to strip`, `green`, `ban`)] },
            alice: { tags: [go(`browser upgrades it`, `green`, `shieldCheck`)] },
          }),
          card: Ao(
            `The browser remembers`,
            [`bank.example: HTTPS only`, `for 31,536,000 s = 365 days`, `= http:// becomes https:// before sending`],
            `shieldCheck`,
          ),
        },
        links: Eo,
        flows: [Do(`sealed`, `https://`), Oo(`sealed`, `sealed`)],
      },
    },
    {
      short: `First visit`,
      chapter: `problem`,
      title: `The first visit`,
      body: [
        `HSTS has a gap. The browser learns it from the site, so it can’t protect the very first visit, a new phone, a cleared browser, or a visit after the year runs out.`,
        `If Mallory is on the network for that first plain request, she strips it, and the HSTS header never arrives.`,
      ],
      changes: [`~ a brand-new browser`],
      metrics: { firstRequest: `http:// (first visit)`, malloryChanges: `yes`, addressBar: `Not secure` },
      scene: {
        entities: {
          ...Co({
            mallory: { tags: [go(`strips the first visit`, `red`, `skull`)] },
            page: { state: `insecure` },
            alice: { tags: [go(`new phone`, `amber`, `smartphone`)] },
          }),
        },
        links: Eo,
        flows: ko,
      },
    },
    {
      short: `Preload`,
      chapter: `solution`,
      title: `The preload list`,
      body: [
        `So a site can ask to be built into the browser. Chrome has shipped an <b>HSTS preload list</b> since 2010, and Firefox, Safari and Edge use lists based on it. A preloaded site is HTTPS-only from the first visit.`,
        `Google went further with whole top-level domains it runs. Every .app site (open since May 2018) and .dev site (since February 2019) is HTTPS-only before anyone visits it.`,
      ],
      changes: [`+ the preload list in the browser`],
      metrics: { firstRequest: `https://`, malloryChanges: `blocked`, addressBar: `padlock` },
      scene: {
        entities: {
          ...Co({ mallory: { tags: [go(`nothing to strip`, `green`, `ban`)] }, list: !0 }),
          card: Ao(
            `Preloaded`,
            [`bank.example: HTTPS only`, `every .app and .dev site`, `= safe on the very first visit`],
            `listChecks`,
          ),
        },
        links: Eo,
        flows: [Do(`sealed`, `https://`), Oo(`sealed`, `sealed`)],
      },
    },
    {
      short: `HTTPS first`,
      chapter: `solution`,
      title: `Browsers try HTTPS first`,
      body: [
        `The list can’t hold every site, so browsers changed the default. Firefox added an HTTPS-Only mode in November 2020. In October 2026 Chrome switched on “Always Use Secure Connections” for everyone: it tries HTTPS first and warns before loading a public site over plain HTTP.`,
        `Sites can also publish an HTTPS record in DNS (2023) that tells the browser to use HTTPS before it connects. Plain http:// is now an exception the browser stops to ask about.`,
      ],
      changes: [`~ HTTPS first, by default`],
      metrics: { firstRequest: `https://`, malloryChanges: `blocked`, addressBar: `padlock` },
      scene: {
        entities: {
          ...Co({ list: !0 }),
          card: Ao(
            `Typing a name, today`,
            [
              `= → https://bank.example/ first`,
              `# no HTTPS? the browser warns first`,
              `= nothing plain for Mallory to catch`,
            ],
            `route`,
          ),
        },
        links: To,
        flows: [Do(`sealed`, `https://`), Oo(`sealed`, `sealed`)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `SSL stripping doesn’t break HTTPS; it stops HTTPS from starting, using the plain first request and a padlock nobody misses. HSTS makes the browser remember to use HTTPS, the preload list covers the first visit, and HTTPS-first browsers close the gap for everyone else.`,
        `The scorecard: the sealing holds once it starts. Sites left off the list and people waving past a “Not secure” label still bend it, and recorded traffic still needs the post-quantum key share from the handshake lesson.`,
      ],
      metrics: { firstRequest: `https://`, malloryChanges: `blocked`, addressBar: `padlock` },
      scene: {
        entities: { ...Co({ list: !0 }), card: jo },
        links: To,
        flows: [Do(`sealed`, `https://`), Oo(`sealed`, `sealed`)],
      },
    },
  ],
};

var No = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Po = () => b({ x0: -5, x1: 5, y0: -5, y1: 14 }, `CAFÉ`);

var Fo = (e = {}) => ee(0, 9, 9, e);

var Io = (e = {}) => C(0, 9, `router`, { label: `Café Wi-Fi`, labelIcon: `wifi`, ...e });

var Lo = (e = {}) => S(0, 0, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var Ro = (e = {}) => m(0, 21, { s: 3, h: 22, color: `slab`, glyph: `globe`, label: [`Internet`], ...e });

var zo = (e = {}) => S(11, 9, `eve`, { label: `Eve · outside`, labelIcon: `headphones`, ...e });

var Bo = (e, t, n = {}) => m(14, -6, { s: 2.4, h: 22, color: `slab`, glyph: e, label: t, ...n });

var Vo = (e = {}) => ({
  cafe: Po(),
  air: Fo(e.air),
  alice: Lo(e.alice),
  router: Io(e.router),
  net: Ro(e.net),
  ...(e.eve ? { eve: zo(e.eve === !0 ? {} : e.eve) } : {}),
  ...(e.bin ? { bin: Bo(`scan`, [`Ad bin`], e.bin === !0 ? {} : e.bin) } : {}),
  ...(e.car ? { car: Bo(`car`, [`Street`, `View`], e.car === !0 ? {} : e.car) } : {}),
});

var Ho = {
  ar: _(`alice`, `router`, [`alice`, `router`]),
  ra: _(`router`, `alice`, [`router`, `alice`]),
  rn: _(`router`, `net`, [`router`, `net`]),
  tap: _(`router`, `eve`, [`router`, `eve`], { style: `dashed` }),
  shout: _(`alice`, `eve`, [`alice`, [11, 0], `eve`], { style: `dashed` }),
  logged: _(`alice`, `bin`, [`alice`, [14, 0], `bin`], { style: `dashed` }),
  heard: _(`router`, `car`, [`router`, [14, 9], `car`], { style: `dashed` }),
};

var Uo = { ar: Ho.ar, rn: Ho.rn };

var Wo = (e = `letter`, t) => ({ route: [`ar`, `rn`], kind: e, caption: t, rate: 0.6, bounce: !0 });

var Go = { route: [`ra`], kind: `ping`, caption: `Café Wi-Fi`, rate: 1 };

var Ko = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var qo = x({ x: 0, y: 0 }, `Scorecard: privacy on the air`, [], {
  icon: `wifi`,
  chart: `score`,
  rows: [
    { label: `Brute force`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (other fields still identify phones)`, icon: `bug`, verdict: `bends` },
    { label: `People (joining any open network)`, icon: `users`, verdict: `bends` },
    { label: `AI`, icon: `bot`, verdict: `holds` },
  ],
});

var Jo = {
  id: `how-wifi-works`,
  title: `Radio Anyone Can Hear`,
  summary: `Range, beacons, joining a network, and what your phone shouts about you.`,
  minutes: 11,
  level: `beginner`,
  metrics: [`airLock`, `phoneLeaks`, `deviceId`],
  legend: [[`ping`, `radio frame`], `letter`, `sealed`],
  goals: [
    { text: `Why Wi-Fi reaches people outside the room`, step: 0 },
    { text: `Beacons, and how a phone joins`, step: 1 },
    { text: `What an open network gives away`, step: 3 },
    { text: `How phones were tracked by their Wi-Fi`, step: 5 },
    { text: `Random addresses and encrypted open networks`, step: 8 },
  ],
  steps: [
    {
      short: `Radio`,
      chapter: `setup`,
      title: `Wi-Fi is radio`,
      body: [
        `Alice’s phone and the café’s router talk by radio. The signal spreads in every direction, through the window and out into the street, and it doesn’t stop at the café door.`,
        `Anyone inside that circle can pick up every frame. Listening sends nothing back, so nobody can tell they are there.`,
      ],
      metrics: { airLock: `—`, phoneLeaks: `—`, deviceId: `—` },
      scene: { entities: Vo(), links: Uo, flows: [Wo(`letter`)] },
    },
    {
      short: `Beacons`,
      chapter: `technique`,
      title: `The router announces itself`,
      body: [
        `About ten times a second, by default, the router broadcasts a <b>beacon</b>: a short frame with the network’s name, what it supports, and whether it needs a password.`,
        `Alice’s phone builds its list of nearby networks from these beacons. Every other phone in range hears them too.`,
      ],
      changes: [`+ beacons from the router`],
      metrics: { airLock: `open` },
      scene: {
        entities: {
          ...Vo(),
          card: Ko(`A beacon`, [`name: Café Wi-Fi`, `every 102.4 ms, about 10 a second`, `! security: none`], `radio`),
        },
        links: { ra: Ho.ra, rn: Ho.rn },
        flows: [Go],
      },
    },
    {
      short: `Joining`,
      chapter: `technique`,
      title: `Joining`,
      body: [
        `Alice taps “Café Wi-Fi”. Her phone and the router swap a few short frames: the phone asks, the router answers, the phone asks to join and the router says yes.`,
        `On an open network that’s all. There is no password and no key, so every frame after that crosses the air exactly as it was sent.`,
      ],
      changes: [`+ Alice joins`],
      metrics: { airLock: `open` },
      scene: {
        entities: {
          ...Vo(),
          card: Ko(
            `Joining an open network`,
            [
              `phone: anyone called Café Wi-Fi?`,
              `router: here`,
              `phone: may I join? router: yes`,
              `! no key: frames go out as sent`,
            ],
            `listOrdered`,
          ),
        },
        links: Uo,
        flows: [{ route: [`ar`], kind: `ping`, caption: `may I join?`, rate: 0.8, bounce: !0 }],
      },
    },
    {
      short: `Open air`,
      chapter: `problem`,
      title: `Eve doesn’t need to join`,
      body: [
        `Eve sits on a bench outside with a laptop. She never joins the network; her Wi-Fi card just listens to the channel and keeps a copy of every frame.`,
        `From an open network she gets which sites Alice’s phone talks to, and the full content of anything that isn’t HTTPS: the problem from the last module, now in the air.`,
      ],
      changes: [`+ Eve outside, in range`],
      metrics: { airLock: `open` },
      scene: {
        entities: Vo({ eve: { tags: [No(`hears every frame`, `red`, `eye`)] } }),
        links: { ...Uo, tap: Ho.tap },
        flows: [Wo(`letter`, `Alice’s traffic`), { route: [`tap`], kind: `letter`, rate: 0.6 }],
      },
    },
    {
      short: `Street View`,
      chapter: `problem`,
      title: `The cars that listened`,
      body: [
        `From 2007 to 2010 Google’s Street View cars, driving every street to photograph it, also recorded data from the open Wi-Fi networks they passed, including pieces of emails and passwords.`,
        `Google disclosed it in May 2010 and in 2013 settled with 38 US states for $7 million. The cars broke into nothing. Open networks broadcast to anyone driving by.`,
      ],
      changes: [`+ a car with an antenna`],
      metrics: { airLock: `open` },
      scene: {
        entities: {
          ...Vo({ car: { tags: [No(`records open Wi-Fi`, `red`, `radio`)] } }),
          card: Ko(
            `Street View Wi-Fi, 2007 to 2010`,
            [`cars photograph the streets`, `! and record open Wi-Fi frames`, `# disclosed May 2010`],
            `car`,
          ),
        },
        links: { ...Uo, heard: Ho.heard },
        flows: [Wo(`letter`), { route: [`heard`], kind: `letter`, rate: 0.7 }],
      },
    },
    {
      short: `Probes`,
      chapter: `problem`,
      title: `Your phone shouts first`,
      body: [
        `Phones don’t just wait for beacons. To find known networks quickly they send <b>probe requests</b>, and for years many named every network they had saved: “Home-Smith?”, “Hotel Lisboa?”, “Office-5G?”.`,
        `Anyone listening could read a person’s list of places, and match it against public maps of network names.`,
      ],
      changes: [`+ Alice’s phone calls out saved names`],
      metrics: { phoneLeaks: `saved network names` },
      scene: {
        entities: {
          ...Vo({ eve: { tags: [No(`learns where she’s been`, `red`, `map`)] } }),
          card: Ko(`What the phone called out`, [`! Home-Smith?`, `! Hotel Lisboa?`, `! Office-5G?`], `radio`),
        },
        links: { ...Uo, shout: Ho.shout },
        flows: [{ route: [`shout`], kind: `ping`, caption: `Home-Smith?`, rate: 0.8 }],
      },
    },
    {
      short: `Device ID`,
      chapter: `problem`,
      title: `A number that follows you`,
      body: [
        `Every Wi-Fi chip also has a hardware address, a <b>MAC address</b>: a 48-bit number sent in the clear on every frame, whether or not the phone joins anything.`,
        `It was fixed for the life of the phone, like a number plate. Any receiver that saw the same number twice knew the same phone had passed.`,
      ],
      changes: [`~ the phone’s ID never changes`],
      metrics: { deviceId: `fixed for life` },
      scene: {
        entities: {
          ...Vo({ eve: { tags: [No(`same phone again`, `red`, `fingerprint`)] } }),
          card: Ko(
            `In every frame`,
            [`from: 3c:22:fb:91:0a:7e`, `# 48 bits, set at the factory`, `! the same everywhere the phone goes`],
            `fingerprint`,
          ),
        },
        links: { ...Uo, shout: Ho.shout },
        flows: [{ route: [`shout`], kind: `ping`, caption: `3c:22:fb…`, rate: 0.8 }],
      },
    },
    {
      short: `Ad bins`,
      chapter: `problem`,
      title: `The bins that counted phones`,
      body: [
        `In 2013 a company called Renew put advertising screens on recycling bins in the City of London. Some were fitted with sensors that logged the Wi-Fi addresses of passing phones, so the company could recognise the same people coming back.`,
        `When the press reported it in August 2013, the City of London told the company to stop. Nobody had joined anything: their phones were simply announcing themselves.`,
      ],
      changes: [`+ a sensor in a bin`],
      metrics: { deviceId: `fixed for life`, phoneLeaks: `its ID, everywhere` },
      scene: {
        entities: { ...Vo({ bin: { tags: [No(`logs every phone`, `red`, `scan`)] } }) },
        links: { ...Uo, logged: Ho.logged },
        flows: [{ route: [`logged`], kind: `ping`, caption: `3c:22:fb…`, rate: 0.8 }],
      },
    },
    {
      short: `Random IDs`,
      chapter: `solution`,
      title: `Phones that change their number`,
      body: [
        `Phones now make up their addresses. They scan with short-lived random ones, and Android 10 (2019) and iOS 14 (2020) use a different random address for each network they join, so the café and the bin see different numbers.`,
        `They also stopped calling out saved names and ask “who’s there?” instead. Researchers have shown that other details in the frames can still single out some phones, but tracking got much harder.`,
      ],
      changes: [`~ a random address per network`, `~ no saved names in probes`],
      metrics: { deviceId: `random per network`, phoneLeaks: `very little` },
      scene: {
        entities: {
          ...Vo({ bin: { tags: [No(`a new number each time`, `green`, `refresh`)] } }),
          card: Ko(
            `What the bin sees now`,
            [`scan: 7a:1e:04:c3:55:90`, `next scan: d2:8b:6f:10:e4:3a`, `= no number to follow`],
            `refresh`,
          ),
        },
        links: { ...Uo, logged: Ho.logged },
        flows: [{ route: [`logged`], kind: `ping`, caption: `random`, rate: 0.8 }],
      },
    },
    {
      short: `Enhanced Open`,
      chapter: `solution`,
      title: `Sealing an open network`,
      body: [
        `Open networks can now encrypt too. <b>Wi-Fi Enhanced Open</b> (2018) runs a key exchange as each phone joins, so every person gets their own key with no password. Eve on the bench hears only sealed frames.`,
        `It can’t prove the router is really the café’s, because there is no secret to check. That gap is where the café attacker lesson starts. HTTPS still seals the content either way.`,
      ],
      changes: [`~ each phone gets its own key`],
      metrics: { airLock: `sealed, no password` },
      scene: {
        entities: {
          ...Vo({ eve: { tags: [No(`hears sealed frames`, `green`, `lock`)] } }),
          card: Ko(
            `Enhanced Open`,
            [
              `= a key exchange as each phone joins`,
              `= a different key for each person`,
              `! no proof the router is the café’s`,
            ],
            `lock`,
          ),
        },
        links: { ...Uo, tap: Ho.tap },
        flows: [Wo(`sealed`, `sealed`), { route: [`tap`], kind: `sealed`, rate: 0.6 }],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `Wi-Fi is radio, so everyone in range hears every frame without joining. Open networks gave their traffic away, and phones gave away their saved names and a lifelong ID. Random addresses, quieter probes, Enhanced Open and HTTPS close most of that.`,
        `The scorecard: there is little here for brute force or a quantum computer to attack. What bends is people joining any network with a familiar name, and details in the radio frames that can still identify a phone.`,
      ],
      metrics: { airLock: `sealed, no password`, deviceId: `random per network`, phoneLeaks: `very little` },
      scene: { entities: { ...Vo(), card: qo }, links: Uo, flows: [Wo(`sealed`, `sealed`)] },
    },
  ],
};

var Yo = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Xo = () => b({ x0: -5, x1: 5, y0: -5, y1: 14 }, `SHOP`);

var Zo = () => ee(0, 9, 9);

var Qo = (e = {}) => C(0, 0, `terminal`, { label: `card terminal`, labelIcon: `creditCard`, ...e });

var $o = (e = {}) => C(0, 9, `router`, { label: `Shop Wi-Fi · WEP`, labelIcon: `wifi`, ...e });

var es = (e = {}) => m(0, 21, { s: 3.2, h: 26, color: `slab`, glyph: `database`, label: [`Head`, `office`], ...e });

var ts = (e = {}) => S(11, 9, `eve`, { label: `Eve · car park`, labelIcon: `headphones`, ...e });

var ns = (e = {}) => S(11, 9, `mallory`, { label: `Mallory · car park`, labelIcon: `skull`, ...e });

var rs = (e, t = {}) => C(19, 4, `archive`, { fill: e, label: `captured frames`, labelIcon: `inbox`, ...t });

var is = (e = {}) => ({
  shop: Xo(),
  air: Zo(),
  till: Qo(e.till),
  router: $o(e.router),
  office: es(e.office),
  ...(e.eve ? { eve: ts(e.eve === !0 ? {} : e.eve) } : {}),
  ...(e.mallory ? { mal: ns(e.mallory === !0 ? {} : e.mallory) } : {}),
  ...(e.box == null ? {} : { box: rs(e.box) }),
});

var as = {
  tr: _(`till`, `router`, [`till`, `router`]),
  ro: _(`router`, `office`, [`router`, `office`]),
  tap: _(`router`, `eve`, [`router`, `eve`], { style: `dashed` }),
  inject: _(`mal`, `router`, [`mal`, `router`], { style: `dashed` }),
};

var os = { tr: as.tr, ro: as.ro };

var ss = { ...os, tap: as.tap };

var cs = (e = `sealed`, t) => ({ route: [`tr`, `ro`], kind: e, caption: t, rate: 0.7 });

var ls = (e = `sealed`) => ({ route: [`tap`], kind: e, rate: 0.9 });

var us = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var ds = x({ x: 0, y: 0 }, `Scorecard: WEP`, [], {
  icon: `wifi`,
  chart: `score`,
  rows: [
    { label: `Brute force (not even needed)`, icon: `calculator`, verdict: `breaks` },
    { label: `Quantum (no need to wait)`, icon: `atom`, verdict: `breaks` },
    { label: `Bugs (in the design itself)`, icon: `bug`, verdict: `breaks` },
    { label: `People (one key typed everywhere)`, icon: `users`, verdict: `bends` },
    { label: `AI`, icon: `bot`, verdict: `holds` },
  ],
});

var fs = {
  id: `wep`,
  title: `WEP: Broken by Design`,
  summary: `The first Wi-Fi lock, and how it fell in a minute.`,
  minutes: 11,
  level: `intermediate`,
  metrics: [`airLock`, `ivRepeats`, `malloryChanges`],
  legend: [`sealed`, `tampered`],
  goals: [
    { text: `How WEP encrypts a frame`, step: 1 },
    { text: `Why a 24-bit IV repeats so soon`, step: 3 },
    { text: `Why a checksum is not a seal`, step: 4 },
    { text: `How the key itself leaked`, step: 5 },
    { text: `What WPA and WPA2 changed`, step: 8 },
  ],
  steps: [
    {
      short: `The first lock`,
      chapter: `setup`,
      title: `The first Wi-Fi lock`,
      body: [
        `A shop’s card terminal sends payments over Wi-Fi to the back office. The first Wi-Fi standard, in 1997, came with a lock called <b>WEP</b>, “Wired Equivalent Privacy”: one shared key, typed into every device, encrypting every frame.`,
        `The name promised privacy as good as a cable. Within four years it was clear WEP offered much less.`,
      ],
      metrics: { airLock: `WEP`, ivRepeats: `—`, malloryChanges: `—` },
      scene: { entities: is(), links: os, flows: [cs(`sealed`, `payment`)] },
    },
    {
      short: `Keystream`,
      chapter: `technique`,
      title: `A stream of key bytes`,
      body: [
        `WEP uses <b>RC4</b>, a stream cipher. RC4 turns the key into a long run of random-looking bytes, the <b>keystream</b>, and each frame is XORed with it bit by bit.`,
        `XOR with the same keystream again and the original comes back. That only stays safe if no keystream is ever used twice, as the one-time pad showed.`,
      ],
      changes: [`+ RC4 keystream`],
      metrics: {},
      scene: {
        entities: {
          ...is(),
          card: us(
            `One byte of one frame`,
            [
              `plain:      0100 1000 (H)`,
              `keystream:  1011 0010`,
              `= sent:       1111 1010`,
              `# sent XOR keystream gives H back`,
            ],
            `calculator`,
          ),
        },
        links: os,
        flows: [cs(`sealed`, `XORed frame`)],
      },
    },
    {
      short: `The IV`,
      chapter: `technique`,
      title: `A number to vary the keystream`,
      body: [
        `Every frame would use the same keystream if the key alone fed RC4. So WEP puts a 24-bit <b>initialisation vector</b> (IV) in front of the key, a different one per frame, and sends the IV in the clear so the receiver can rebuild the keystream.`,
        `Change the IV and the keystream changes. The question is how many different IVs there are.`,
      ],
      changes: [`+ a 24-bit IV on each frame`],
      metrics: {},
      scene: {
        entities: {
          ...is(),
          card: us(
            `Each frame`,
            [`IV (sent in the clear): 3 bytes`, `keystream = RC4(IV + shared key)`, `# a new IV, a new keystream`],
            `refresh`,
          ),
        },
        links: os,
        flows: [cs(`sealed`, `IV + frame`)],
      },
    },
    {
      short: `Repeats`,
      chapter: `problem`,
      title: `The IV runs out`,
      body: [
        `24 bits allow 16,777,216 IVs. That sounds like plenty, but by the birthday effect from the hashing lesson there’s a 50% chance two frames share an IV after only about 4,800 frames, a few seconds on a busy network.`,
        `Two frames with the same IV used the same keystream. XOR the two ciphertexts and the keystream cancels out, leaving the two plaintexts XORed together, which known parts of the frames quickly unpick.`,
      ],
      changes: [`+ Eve collects frames`],
      metrics: { ivRepeats: `every ~4,800 frames` },
      scene: {
        entities: {
          ...is({ eve: { tags: [Yo(`waits for a repeat`, `red`, `refresh`)] }, box: 0.3 }),
          card: us(
            `Two frames, one IV`,
            [
              `2²⁴ = 16,777,216 IVs`,
              `! 50% chance of a repeat: ~4,800 frames`,
              `! C1 XOR C2 = P1 XOR P2: the key drops out`,
            ],
            `refresh`,
          ),
        },
        links: ss,
        flows: [cs(`sealed`), ls()],
      },
    },
    {
      short: `Fake seal`,
      chapter: `problem`,
      title: `A checksum is not a seal`,
      body: [
        `To catch changed frames WEP adds a <b>CRC-32</b>, a checksum built to spot radio noise, then encrypts it with the frame. A CRC has no key, and the way it changes is predictable: flip some bits in the frame and you can work out exactly which bits of the CRC flip too.`,
        `Because XOR encryption passes bit flips straight through, Mallory can flip bits in an encrypted frame and fix its encrypted CRC, without knowing the key. The tamper seals lesson’s point: a seal needs a key.`,
      ],
      changes: [`~ Mallory changes frames in flight`],
      metrics: { malloryChanges: `yes` },
      scene: {
        entities: {
          ...is({ mallory: { tags: [Yo(`flips bits, fixes the CRC`, `red`, `skull`)] } }),
          card: us(
            `Changing a frame blind`,
            [
              `flip bits in the encrypted frame`,
              `the CRC’s change is predictable`,
              `! flip those bits too: the check passes`,
            ],
            `alert`,
          ),
        },
        links: { ...os, inject: as.inject },
        flows: [
          { route: [`tr`], kind: `sealed`, rate: 0.7 },
          { route: [`ro`], kind: `tampered`, caption: `changed frame`, rate: 0.7 },
          { route: [`inject`], kind: `tampered`, rate: 0.6 },
        ],
      },
    },
    {
      short: `Key leaks`,
      chapter: `problem`,
      title: `The key itself leaks`,
      body: [
        `In August 2001 Scott Fluhrer, Itsik Mantin and Adi Shamir showed something worse. Because WEP puts the IV, which everyone sees, right in front of the key, some IVs make RC4’s first output bytes depend on single bytes of the key.`,
        `Each of those frames gives a small hint. Collect enough hints and the shared key falls out byte by byte. Free tools to do it appeared within weeks.`,
      ],
      changes: [`~ hints about the key pile up`],
      metrics: { ivRepeats: `every ~4,800 frames`, malloryChanges: `yes` },
      scene: {
        entities: {
          ...is({ eve: { tags: [Yo(`a hint per frame`, `red`, `key`)] }, box: 0.6 }),
          card: us(
            `Why the key leaks`,
            [`RC4 is fed IV + key`, `the IV is public`, `! some IVs reveal a key byte in the output`],
            `key`,
          ),
        },
        links: ss,
        flows: [cs(`sealed`), ls()],
      },
    },
    {
      short: `In a minute`,
      chapter: `problem`,
      title: `In about a minute`,
      body: [
        `In 2007 Erik Tews, Ralf-Philipp Weinmann and Andrei Pyshkin refined the attack: about 40,000 frames give a 50% chance of recovering a 104-bit WEP key.`,
        `WEP also had no protection against replayed frames, so an attacker can resend one captured request and the network keeps answering, producing frames on demand. Whole key recovery took about a minute.`,
      ],
      changes: [`~ a replayed request makes frames on demand`],
      metrics: { ivRepeats: `on demand` },
      scene: {
        entities: {
          ...is({ eve: { tags: [Yo(`key found`, `red`, `lockOpen`)] }, box: 1 }),
          card: us(
            `Recovering a 104-bit key, 2007`,
            [`! ~40,000 frames: 50% chance`, `! replayed requests: frames on demand`, `! about a minute in all`],
            `timer`,
          ),
        },
        links: ss,
        flows: [cs(`sealed`), ls()],
      },
    },
    {
      short: `TJX`,
      chapter: `problem`,
      title: `TJX, 2005`,
      body: [
        `In July 2005 attackers got in through a store’s WEP-protected Wi-Fi; the Wall Street Journal reported it was a Marshalls near St Paul, Minnesota. From the store they reached the central systems of its parent company, TJX.`,
        `When TJX disclosed the breach in 2007, it counted 45.7 million card numbers stolen over about 18 months. The ringleader, Albert Gonzalez, was sentenced in March 2010 to 20 years in prison.`,
      ],
      changes: [`~ from a car park to head office`],
      metrics: { airLock: `WEP` },
      scene: {
        entities: {
          ...is({
            eve: { label: `attackers · car park`, tags: [Yo(`in through the Wi-Fi`, `red`, `skull`)] },
            office: { pwned: 1 },
            box: 1,
          }),
          card: us(
            `TJX, disclosed 2007`,
            [`in: a store’s WEP Wi-Fi`, `then: the company’s central systems`, `! 45.7 million card numbers`],
            `creditCard`,
          ),
        },
        links: { ...ss },
        flows: [cs(`letter`, `card numbers`), ls(`letter`)],
      },
    },
    {
      short: `WPA, WPA2`,
      chapter: `solution`,
      title: `The replacements`,
      body: [
        `<b>WPA</b> (2003) was a stopgap that ran on old WEP hardware: a fresh key for every frame, a counter that rejects replays, and a real keyed check instead of the CRC.`,
        `<b>WPA2</b> (2004) replaced RC4 with AES in a proper authenticated mode, the AEAD idea from the block modes lesson. From 2006 every new Wi-Fi certified device had to support it. WEP was retired.`,
      ],
      changes: [`~ WEP replaced by WPA2`],
      metrics: { airLock: `WPA2`, ivRepeats: `no`, malloryChanges: `detected` },
      scene: {
        entities: {
          ...is({
            router: { label: `Shop Wi-Fi · WPA2` },
            eve: { tags: [Yo(`sealed frames only`, `green`, `lock`)] },
            box: 0.2,
          }),
          card: us(
            `What changed`,
            [`= a new key per frame (WPA)`, `= a counter: replays rejected`, `= a keyed seal, then AES (WPA2)`],
            `shieldCheck`,
          ),
        },
        links: ss,
        flows: [cs(`sealed`), ls()],
      },
    },
    {
      short: `Lessons`,
      chapter: `insight`,
      title: `Every mistake, already in this course`,
      body: [
        `WEP had a decent cipher and a check, and still failed, because of how they were put together. A nonce too short to stay unique. A checksum used as a seal. A public value placed where it leaked the key. No defence against replays. One key shared by everyone.`,
        `Each is a lesson from the secret codes module. Cryptography breaks at the joins far more often than in the maths.`,
      ],
      metrics: {},
      scene: {
        entities: {
          ...is({ router: { label: `Shop Wi-Fi · WPA2` } }),
          card: us(
            `WEP’s mistakes`,
            [
              `! 24-bit IV: keystreams repeat`,
              `! CRC: no key, so no seal`,
              `! IV next to the key: the key leaks`,
              `! no replay counter`,
            ],
            `listChecks`,
          ),
        },
        links: os,
        flows: [cs(`sealed`)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `WEP XORed frames with an RC4 keystream chosen by a 24-bit IV. IVs repeated within seconds, the CRC let anyone change frames, and some IVs leaked the key until it could be recovered in about a minute. TJX lost 45.7 million card numbers through a store’s WEP network.`,
        `The scorecard: it breaks on every technical line long before a quantum computer or a lucky guess is needed, and one key typed into every till bends it further. WPA2 and AES replaced it; if a device still offers WEP, it offers no protection.`,
      ],
      metrics: { airLock: `WPA2`, ivRepeats: `no`, malloryChanges: `detected` },
      scene: {
        entities: { ...is({ router: { label: `Shop Wi-Fi · WPA2` } }), card: ds },
        links: os,
        flows: [cs(`sealed`)],
      },
    },
  ],
};

var ps = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var ms = () => b({ x0: -5, x1: 5, y0: -5, y1: 14 }, `HOME`);

var hs = () => ee(0, 9, 9);

var gs = (e = {}) => S(0, 0, `alice`, { label: `Alice’s phone`, labelIcon: `smartphone`, ...e });

var _s = (e = {}) => C(0, 9, `router`, { label: `Home Wi-Fi · WPA2`, labelIcon: `wifi`, ...e });

var vs = (e = {}) => m(0, 21, { s: 3, h: 22, color: `slab`, glyph: `globe`, label: [`Internet`], ...e });

var ys = (e = {}) => S(11, 9, `eve`, { label: `Eve · outside`, labelIcon: `headphones`, ...e });

var bs = (e = {}) => S(11, 9, `mallory`, { label: `Mallory · nearby`, labelIcon: `skull`, ...e });

var xs = (e, t, n = {}) => C(e, t, `key`, { state: `private`, label: `master key`, labelIcon: `key`, ...n });

var Ss = (e = {}) => ({
  home: ms(),
  air: hs(),
  alice: gs(e.alice),
  router: _s(e.router),
  net: vs(e.net),
  ...(e.keys ? { aKey: xs(-7, -1, e.aKey), rKey: xs(-12, 12, e.rKey) } : {}),
  ...(e.eve ? { eve: ys(e.eve === !0 ? {} : e.eve) } : {}),
  ...(e.mallory ? { mal: bs(e.mallory === !0 ? {} : e.mallory) } : {}),
});

var Cs = {
  up: _(`alice`, `router`, [`alice`, [0.8, 0], [0.8, 9], `router`]),
  down: _(`router`, `alice`, [`router`, [-0.8, 9], [-0.8, 0], `alice`]),
  rn: _(`router`, `net`, [`router`, `net`]),
  tap: _(`router`, `eve`, [`router`, `eve`], { style: `dashed` }),
  replay: _(`mal`, `alice`, [`mal`, [11, 0], `alice`], { style: `dashed` }),
};

var ws = { up: Cs.up, down: Cs.down, rn: Cs.rn };

var Ts = { ...ws, tap: Cs.tap };

var Es = (e, t, n = 0.6) => ({ route: [`up`], kind: e, caption: t, rate: n });

var Ds = (e, t, n = 0.6) => ({ route: [`down`], kind: e, caption: t, rate: n });

var Os = (e = `sealed`) => ({ route: [`tap`], kind: e, rate: 0.7 });

var ks = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var As = [
  `← 1: ANonce, the router’s random number`,
  `→ 2: SNonce + seal`,
  `← 3: group key (sealed) + seal`,
  `→ 4: done + seal`,
];

var js = (e, t = []) =>
  ks(`The 4-way handshake`, [...As.slice(0, e).map((t, n) => (n === e - 1 ? `**${t}**` : t)), ...t], `listOrdered`);

var Ms = x({ x: 0, y: 0 }, `Scorecard: WPA2-Personal`, [], {
  icon: `wifi`,
  chart: `score`,
  rows: [
    { label: `Brute force (weak passwords, offline)`, icon: `calculator`, verdict: `bends` },
    { label: `Quantum (AES and SHA-1 rounds only)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (KRACK)`, icon: `bug`, verdict: `bends` },
    { label: `People (one password for everyone)`, icon: `users`, verdict: `bends` },
    { label: `AI`, icon: `bot`, verdict: `holds` },
  ],
});

var Ns = {
  id: `wpa2`,
  title: `WPA2 & the 4-Way Handshake`,
  summary: `How a password becomes keys without ever crossing the air.`,
  minutes: 12,
  level: `intermediate`,
  metrics: [`airLock`, `secretSent`, `eveReads`],
  legend: [`key`, `sealed`, `tampered`],
  goals: [
    { text: `How the password becomes a master key`, step: 1 },
    { text: `The four messages, and what each proves`, step: 2 },
    { text: `Why the password never crosses the air`, step: 6 },
    { text: `What Eve can still do with a recording`, step: 7 },
    { text: `KRACK, and what WPA3 changes`, step: 8 },
  ],
  steps: [
    {
      short: `One password`,
      chapter: `setup`,
      title: `One password for the house`,
      body: [
        `Alice’s home network uses <b>WPA2-Personal</b>: one password, typed into every device, and stored in the router.`,
        `Each time her phone connects, the phone and the router need fresh keys for that session. They must agree them over the air, with Eve listening outside, without ever sending the password.`,
      ],
      metrics: { airLock: `WPA2`, secretSent: `—`, eveReads: `—` },
      scene: { entities: Ss({ eve: !0 }), links: Ts, flows: [Es(`sealed`, `connect`), Os()] },
    },
    {
      short: `Master key`,
      chapter: `technique`,
      title: `Stretching the password into a master key`,
      body: [
        `First, both sides turn the password into a 256-bit <b>master key</b>. They run it through PBKDF2: 4,096 rounds of HMAC-SHA1, with the network’s name mixed in as salt.`,
        `The rounds make every password guess cost 4,096 times more work. The salt means a table of guesses computed for one network name is useless against another.`,
      ],
      changes: [`+ a master key on each side`],
      metrics: { secretSent: `no` },
      scene: {
        entities: {
          ...Ss({ keys: !0 }),
          card: ks(
            `Both sides compute`,
            [
              `password: tulip-river-42`,
              `salt: the network name, HomeNet`,
              `PBKDF2, 4,096 rounds of HMAC-SHA1`,
              `= master key: 256 bits, never sent`,
            ],
            `key`,
          ),
        },
        links: ws,
        flows: [],
      },
    },
    {
      short: `Message 1`,
      chapter: `technique`,
      title: `Message 1: the router’s random number`,
      body: [
        `The router starts the <b>4-way handshake</b> by sending a fresh random number, the ANonce.`,
        `It isn’t secret. Its job is to make this session’s keys different from every other session’s, even with the same password.`,
      ],
      changes: [`+ ANonce`],
      metrics: {},
      scene: {
        entities: { ...Ss({ keys: !0, eve: !0 }), card: js(1, [`# ANonce = 7c19…, sent in the clear`]) },
        links: Ts,
        flows: [Ds(`key`, `ANonce`), Os(`key`)],
      },
    },
    {
      short: `Message 2`,
      chapter: `technique`,
      title: `Message 2: the phone’s number and a seal`,
      body: [
        `The phone picks its own random number, the SNonce. Now it can compute the session key: the master key mixed with both random numbers and both devices’ addresses.`,
        `It sends the SNonce with a <b>seal</b> (a MIC) over the message, made with part of that session key. A phone with the wrong password would make a seal that doesn’t match.`,
      ],
      changes: [`+ SNonce`, `+ the session key`],
      metrics: {},
      scene: {
        entities: {
          ...Ss({ keys: !0, eve: !0 }),
          card: js(2, [`session key = mix(master key, ANonce, SNonce, both addresses)`]),
        },
        links: Ts,
        flows: [Es(`key`, `SNonce + seal`), Os(`key`)],
      },
    },
    {
      short: `Message 3`,
      chapter: `technique`,
      title: `Message 3: the router checks, and answers`,
      body: [
        `The router computes the same session key from the same ingredients and checks the phone’s seal. If it matches, the phone knows the password.`,
        `It replies with the <b>group key</b>, used for broadcasts to every device, encrypted under the session key, plus its own seal, which shows the phone that the router knows the password too.`,
      ],
      changes: [`+ the group key, sealed`],
      metrics: {},
      scene: {
        entities: {
          ...Ss({ keys: !0, eve: !0, router: { tags: [ps(`seal matches`, `green`, `check`)] } }),
          card: js(3),
        },
        links: Ts,
        flows: [Ds(`sealed`, `group key + seal`), Os()],
      },
    },
    {
      short: `Message 4`,
      chapter: `technique`,
      title: `Message 4: keys installed`,
      body: [
        `The phone confirms with a last sealed message, and both sides install the keys. From now on every frame is encrypted and sealed with AES, and each carries a counter, so a replayed frame is rejected.`,
        `The next time the phone connects, new random numbers give a new session key.`,
      ],
      changes: [`+ AES on every frame`],
      metrics: { eveReads: `no` },
      scene: {
        entities: { ...Ss({ keys: !0, eve: !0 }), card: js(4, [`= every frame: AES, with a counter`]) },
        links: Ts,
        flows: [Es(`sealed`, `done + seal`), { route: [`rn`], kind: `sealed`, rate: 0.6 }, Os()],
      },
    },
    {
      short: `Never on air`,
      chapter: `insight`,
      title: `The password never crossed the air`,
      body: [
        `Eve recorded all four messages: two random numbers, a group key she can’t open, and three seals. The password, the master key and the session key never travelled.`,
        `This is the tamper-seal idea from the secret codes module used as proof: making a valid seal shows you hold the key, without showing the key.`,
      ],
      metrics: { secretSent: `no`, eveReads: `no` },
      scene: {
        entities: {
          ...Ss({ keys: !0, eve: { tags: [ps(`nonces and seals only`, `green`, `lock`)] } }),
          card: ks(
            `What Eve recorded`,
            [`ANonce, SNonce: public anyway`, `the group key: sealed`, `= three seals, no password`],
            `eyeOff`,
          ),
        },
        links: Ts,
        flows: [Es(`sealed`), Ds(`sealed`), Os()],
      },
    },
    {
      short: `Eve can test`,
      chapter: `problem`,
      title: `What the recording still allows`,
      body: [
        `But Eve now has everything needed to <b>check a guess</b>: guess a password, stretch it, mix in the two random numbers and addresses, compute the seal and compare. A match means the guess was right. She can do this at home, as fast as her hardware allows, and the router never knows.`,
        `And anyone who already knows the password, a guest or a café customer, can compute another person’s session key from a recorded handshake. WPA2-Personal has no forward secrecy.`,
      ],
      changes: [`~ Eve guesses offline`],
      metrics: { eveReads: `if the password is guessed` },
      scene: {
        entities: {
          ...Ss({ keys: !0, eve: { tags: [ps(`can test guesses at home`, `red`, `cpu`)] } }),
          card: ks(
            `Testing one guess offline`,
            [
              `guess → PBKDF2 → master key`,
              `+ ANonce, SNonce, addresses → session key`,
              `! seal matches the recording: found it`,
            ],
            `cpu`,
          ),
        },
        links: Ts,
        flows: [Es(`key`), Ds(`key`), Os(`key`)],
      },
    },
    {
      short: `KRACK`,
      chapter: `problem`,
      title: `KRACK, 2017`,
      body: [
        `In October 2017 Mathy Vanhoef showed that the handshake could be turned against itself. An attacker in the middle replays message 3; the phone installs the same key again and resets its frame counter to zero.`,
        `Counters starting again means nonces used again, so the same keystream repeats, and frames can be decrypted or replayed. Some Linux and Android versions even installed a key of all zeros. Vendors shipped patches within weeks.`,
      ],
      changes: [`~ Mallory replays message 3`],
      metrics: { eveReads: `some frames`, airLock: `WPA2, unpatched` },
      scene: {
        entities: {
          ...Ss({
            keys: !0,
            mallory: { tags: [ps(`replays message 3`, `red`, `replay`)] },
            alice: { tags: [ps(`counter reset to 0`, `red`, `refresh`)] },
          }),
          card: ks(
            `Key reinstallation`,
            [
              `! message 3 again → install the key again`,
              `! frame counter back to 0`,
              `! same nonces: the keystream repeats`,
            ],
            `replay`,
          ),
        },
        links: { ...ws, replay: Cs.replay },
        flows: [{ route: [`replay`], kind: `tampered`, caption: `message 3, again`, rate: 0.6 }],
      },
    },
    {
      short: `WPA3`,
      chapter: `solution`,
      title: `WPA3: a handshake you can’t test offline`,
      body: [
        `<b>WPA3-Personal</b> (2018) replaces the start of the handshake with <b>SAE</b>, a password-authenticated key exchange. Both sides prove they know the password through a Diffie–Hellman-style exchange that gives Eve nothing to check a guess against.`,
        `Each guess now needs a live attempt with the router, and each session key has forward secrecy, so knowing the password later doesn’t open old recordings. New 6 GHz Wi-Fi requires WPA3.`,
      ],
      changes: [`~ SAE replaces the password handshake`],
      metrics: { airLock: `WPA3`, eveReads: `no` },
      scene: {
        entities: {
          ...Ss({
            keys: !0,
            router: { label: `Home Wi-Fi · WPA3` },
            eve: { tags: [ps(`nothing to test`, `green`, `ban`)] },
          }),
          card: ks(
            `WPA2 vs WPA3`,
            [
              `! WPA2: a recording lets Eve test guesses`,
              `= WPA3: each guess needs the router`,
              `= WPA3: forward secrecy`,
            ],
            `shieldCheck`,
          ),
        },
        links: Ts,
        flows: [Es(`key`, `SAE`), Ds(`key`, `SAE`), Os(`key`)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `WPA2-Personal stretches the password into a master key, swaps two random numbers, and proves both sides agree with seals; the password never crosses the air. But a recorded handshake lets anyone test guesses offline, and anyone with the password can open other people’s sessions.`,
        `The scorecard: the AES encryption holds, even against a quantum computer. Weak passwords bend to offline guessing, KRACK showed implementation bugs bend it, and one shared password for everyone is a people problem. WPA3 fixes the first and last.`,
      ],
      metrics: { airLock: `WPA2`, secretSent: `no`, eveReads: `no` },
      scene: {
        entities: { ...Ss({ keys: !0, eve: !0 }), card: Ms },
        links: Ts,
        flows: [Es(`sealed`), Ds(`sealed`), Os()],
      },
    },
  ],
};

var Ps = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Fs = `2.5 million`;

var Is = () => b({ x0: -5, x1: 5, y0: -5, y1: 14 }, `HOME`);

var Ls = () => ee(0, 9, 9);

var Rs = (e = {}) => S(0, 0, `alice`, { label: `Alice’s phone`, labelIcon: `smartphone`, ...e });

var zs = (e = {}) => C(0, 9, `router`, { label: `Home Wi-Fi · WPA2`, labelIcon: `wifi`, ...e });

var Bs = (e = {}) => S(11, 9, `eve`, { label: `Eve`, labelIcon: `headphones`, ...e });

var Vs = (e = {}) => C(21, 1, `miner`, { label: `Eve’s GPU`, labelIcon: `cpu`, ...e });

var Hs = (e, t, n) => C(e, t, `router`, { label: n, labelIcon: `wifi` });

var Us = (e = {}) => ({
  home: Is(),
  air: Ls(),
  alice: Rs(e.alice),
  router: zs(e.router),
  eve: Bs(e.eve),
  ...(e.rig ? { rig: Vs(e.rig === !0 ? {} : e.rig) } : {}),
  ...(e.street ? { n1: Hs(-11, 6, `Net-4471`), n2: Hs(-11, 14, `Cohen-Home`), n3: Hs(-4, 20, `Office-2G`) } : {}),
});

var Ws = {
  up: _(`alice`, `router`, [`alice`, [0.8, 0], [0.8, 9], `router`]),
  down: _(`router`, `alice`, [`router`, [-0.8, 9], [-0.8, 0], `alice`]),
  tap: _(`router`, `eve`, [`router`, `eve`], { style: `dashed` }),
  ask: _(`eve`, `router`, [`eve`, [11, 10.4], [1.4, 10.4], `router`], { style: `dashed` }),
  home: _(`eve`, `rig`, [`eve`, [11, 1], `rig`]),
  online: _(`eve`, `router`, [`eve`, [11, 10.4], [1.4, 10.4], `router`], { label: `one guess per try` }),
};

var Gs = { up: Ws.up, down: Ws.down };

var Ks = { ...Gs, tap: Ws.tap };

var qs = { ...Ks, home: Ws.home };

var Js = [
  { route: [`down`], kind: `key`, caption: `handshake`, rate: 0.6 },
  { route: [`up`], kind: `key`, rate: 0.6 },
  { route: [`tap`], kind: `key`, rate: 0.7 },
];

var Ys = { route: [`home`], kind: `ping`, rate: 2 };

var Xs = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Zs = x({ x: 0, y: 0 }, `Scorecard: Wi-Fi passwords`, [], {
  icon: `key`,
  chart: `score`,
  rows: [
    { label: `Brute force (short WPA2 passwords)`, icon: `calculator`, verdict: `breaks` },
    { label: `Quantum`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (WPS PIN, early WPA3)`, icon: `bug`, verdict: `bends` },
    { label: `People (phone numbers as passwords)`, icon: `users`, verdict: `breaks` },
    { label: `AI (guessers trained on leaks)`, icon: `bot`, verdict: `bends` },
  ],
});

var Qs = {
  id: `wifi-cracking`,
  title: `Cracking Wi-Fi Passwords`,
  summary: `Offline guessing on GPUs, the WPS PIN, and how WPA3 ends it.`,
  minutes: 12,
  level: `intermediate`,
  metrics: [`guessWhere`, `guessRate`, `crackTime`],
  legend: [`key`, [`ping`, `guesses`]],
  goals: [
    { text: `What Eve needs to record, and from where`, step: 0 },
    { text: `Why offline guessing has no speed limit`, step: 2 },
    { text: `How long each kind of password lasts`, step: 3 },
    { text: `The WPS PIN shortcut`, step: 6 },
    { text: `Long passphrases and WPA3`, step: 7 },
  ],
  steps: [
    {
      short: `Capture`,
      chapter: `setup`,
      title: `Eve records one handshake`,
      body: [
        `Eve parks outside Alice’s house and listens. Whenever a device joins the network, the 4-way handshake goes past, and the last lesson showed that one recording is enough to test password guesses.`,
        `She doesn’t have to wait. WPA2 didn’t protect the management frames that tell a device to disconnect, so a forged one makes Alice’s phone drop off and rejoin, repeating the handshake.`,
      ],
      metrics: { guessWhere: `offline, at Eve’s`, guessRate: `—`, crackTime: `—` },
      scene: { entities: Us({ eve: { tags: [Ps(`records the handshake`, `red`, `radio`)] } }), links: Ks, flows: Js },
    },
    {
      short: `PMKID`,
      chapter: `problem`,
      title: `Not even a handshake`,
      body: [
        `In August 2018 Jens Steube, who leads the password-cracking tool hashcat, found a shortcut. Some routers, usually ones built for roaming between access points, put a <b>PMKID</b> in their very first message: a short seal computed from the master key and the two devices’ addresses.`,
        `That is enough to test guesses too. Eve only has to ask the router to start a handshake. No phone, no waiting, no forged frames.`,
      ],
      changes: [`~ the router’s first message is enough`],
      metrics: {},
      scene: {
        entities: {
          ...Us({ eve: { tags: [Ps(`asks the router directly`, `red`, `radio`)] } }),
          card: Xs(
            `The PMKID`,
            [
              `seal(master key, “PMK Name”, router, Eve)`,
              `! in the router’s first message`,
              `! test a guess: recompute and compare`,
            ],
            `key`,
          ),
        },
        links: { ask: Ws.ask },
        flows: [{ route: [`ask`], kind: `key`, rate: 0.6, bounce: !0 }],
      },
    },
    {
      short: `Offline`,
      chapter: `problem`,
      title: `Guessing at home, with no limit`,
      body: [
        `Eve takes the recording home to a gaming graphics card, an RTX 4090. Each guess costs 4,096 rounds of HMAC-SHA1, the stretching from the last lesson, but a GPU runs thousands of them side by side: about ` +
          Fs +
          ` guesses a second.`,
        `Nothing sees her guessing. There is no lockout after three wrong tries and no log on Alice’s router. The only limit is how many guesses there are to try.`,
      ],
      changes: [`+ Eve’s GPU`],
      metrics: { guessWhere: `offline, at Eve’s`, guessRate: Fs + ` / s` },
      scene: {
        entities: { ...Us({ rig: { tags: [Ps(Fs + ` guesses / s`, `red`, `zap`)] } }) },
        links: qs,
        flows: [...Js, Ys],
      },
    },
    {
      short: `The maths`,
      chapter: `technique`,
      title: `How long each password lasts`,
      body: [
        `Divide the number of possible passwords by ` +
          Fs +
          ` a second. Every 8-digit number: 40 seconds. Every password of 8 lowercase letters: 26⁸ ≈ 209 billion, about a day.`,
        `Ten random lowercase letters: about two years on one card, or a week on a hundred. Length multiplies the work; a few extra characters matter more than any rule about symbols.`,
      ],
      metrics: { crackTime: `seconds to years` },
      scene: {
        entities: {
          ...Us({ rig: !0 }),
          card: Xs(`Every guess, on one GPU`, [], `timer`, {
            chart: `bars`,
            bars: [
              { label: `8 digits`, to: 0.06, tone: `red`, note: `40 seconds` },
              { label: `8 lowercase`, to: 0.3, tone: `red`, note: `about a day` },
              { label: `10 lowercase`, to: 0.62, tone: `amber`, note: `about 2 years` },
              { label: `4 random words`, to: 1, tone: `green`, note: `about 46 years`, bold: !0 },
            ],
          }),
        },
        links: qs,
        flows: [Ys],
      },
    },
    {
      short: `Street survey`,
      chapter: `problem`,
      title: `A street of networks`,
      body: [
        `In 2021 a researcher at the security company CyberArk, Ido Hoorvitch, walked the streets of his city collecting PMKIDs from 5,000 networks with about $50 of equipment. Back at his desk he cracked about 70% of them.`,
        `About 2,200 were simply local mobile phone numbers, 05 followed by 8 digits: 100 million options, 40 seconds each on Eve’s GPU. A list of leaked passwords cracked about 1,300 more.`,
      ],
      changes: [`+ the neighbours’ networks`],
      metrics: { crackTime: `40 s for a phone number` },
      scene: {
        entities: {
          ...Us({ street: !0, rig: !0 }),
          card: Xs(
            `5,000 networks, 2021`,
            [`! about 70% cracked`, `! many: a mobile number, 05 + 8 digits`, `# 10⁸ guesses: 40 seconds`],
            `map`,
          ),
        },
        links: qs,
        flows: [Ys],
      },
    },
    {
      short: `Human guesses`,
      chapter: `problem`,
      title: `Guessing like a person`,
      body: [
        `Eve doesn’t try passwords in alphabetical order. She starts with billions of real passwords from old breaches, then applies rules people follow: capitalise the first letter, add a year, swap a for @.`,
        `Researchers have also trained neural networks on leaked passwords to generate human-looking guesses, such as PassGAN in 2017. Its own authors found it about as good as hashcat’s rules, not better: both learn the same habits, and neither helps against a password nobody chose.`,
      ],
      changes: [`+ leaked lists and rules`],
      metrics: {},
      scene: {
        entities: {
          ...Us({ rig: { tags: [Ps(`leaked lists first`, `red`, `listOrdered`)] } }),
          card: Xs(
            `Eve’s guessing order`,
            [
              `1: passwords leaked in breaches`,
              `2: the same, with rules (Summer2026!)`,
              `3: guesses shaped by a trained model`,
              `# random passwords: none of this helps`,
            ],
            `listOrdered`,
          ),
        },
        links: qs,
        flows: [Ys],
      },
    },
    {
      short: `WPS PIN`,
      chapter: `problem`,
      title: `The PIN that skipped the password`,
      body: [
        `Many routers also offered <b>WPS</b>, joining with an 8-digit PIN printed on a sticker. In December 2011 Stefan Viehböck showed its flaw: the last digit is a checksum, and the router confirms the first half of the PIN before checking the second.`,
        `So an attacker needs at most 10,000 tries for the first half and 1,000 for the second: 11,000 in all, done online in hours. The PIN unlocks the network’s real password, however long that is.`,
      ],
      changes: [`~ the WPS PIN, checked in halves`],
      metrics: { guessWhere: `the router, online`, crackTime: `hours` },
      scene: {
        entities: {
          ...Us({ router: { tags: [Ps(`WPS PIN on`, `red`, `hash`)] } }),
          card: Xs(
            `8 digits, checked in halves`,
            [
              `first 4 digits: 10,000 tries`,
              `next 3 (the last is a checksum): 1,000`,
              `! 11,000 tries, not 100 million`,
            ],
            `calculator`,
          ),
        },
        links: { online: Ws.online },
        flows: [{ route: [`online`], kind: `key`, caption: `PIN 4471…?`, rate: 1.2 }],
      },
    },
    {
      short: `Long phrases`,
      chapter: `solution`,
      title: `Fix it in WPA2: length and randomness`,
      body: [
        `On WPA2 the defence is a password that isn’t on any list and has too many possibilities. Four words picked at random from a list of 7,776 give 7,776⁴ ≈ 3.7 quadrillion; at ` +
          Fs +
          ` a second that is about 46 years on one GPU. Five words: hundreds of thousands of years.`,
        `And turn WPS off. A long password is wasted if an 8-digit PIN opens the same door.`,
      ],
      changes: [`~ a five-word random passphrase`, `~ WPS off`],
      metrics: { guessWhere: `offline, at Eve’s`, crackTime: `360,000 years` },
      scene: {
        entities: {
          ...Us({
            router: { tags: [Ps(`5 random words, WPS off`, `green`, `key`)] },
            rig: { tags: [Ps(`no end in sight`, `green`, `hourglass`)] },
          }),
          card: Xs(
            `Random words from a list of 7,776`,
            [
              `3 words: 4.7 × 10¹¹, about 2 days`,
              `4 words: 3.7 × 10¹⁵, about 46 years`,
              `= 5 words: 2.8 × 10¹⁹, about 360,000 years`,
            ],
            `key`,
          ),
        },
        links: qs,
        flows: [Ys],
      },
    },
    {
      short: `WPA3`,
      chapter: `solution`,
      title: `Fix it properly: WPA3`,
      body: [
        `WPA3’s SAE handshake gives a recording nothing to test, so every guess needs a live exchange with the router, which can slow down repeated failures. Eve’s GPU has nothing to work on.`,
        `WPA3 also makes protected management frames mandatory, so a forged “disconnect” no longer knocks Alice off the network.`,
      ],
      changes: [`~ SAE: guesses only online`, `~ protected management frames`],
      metrics: { guessWhere: `the router, online`, guessRate: `a few per second`, crackTime: `not practical` },
      scene: {
        entities: {
          ...Us({
            router: { label: `Home Wi-Fi · WPA3` },
            rig: { state: `off`, tags: [Ps(`nothing to crack`, `green`, `ban`)] },
          }),
        },
        links: { ...Gs, online: Ws.online },
        flows: [{ route: [`online`], kind: `key`, caption: `one live guess`, rate: 0.4 }],
      },
    },
    {
      short: `Dragonblood`,
      chapter: `problem`,
      title: `WPA3’s early bugs`,
      body: [
        `In April 2019 Mathy Vanhoef and Eyal Ronen published <b>Dragonblood</b>: early WPA3 code leaked timing and memory-access patterns that hinted at the password, and networks running WPA2 and WPA3 side by side let an attacker push a phone down to WPA2.`,
        `The standard and the software were updated. The lesson from KRACK repeats: the design can be sound and the first implementations still leak.`,
      ],
      changes: [`~ transition mode allows a downgrade`],
      metrics: { guessWhere: `offline, if downgraded` },
      scene: {
        entities: {
          ...Us({
            router: { label: `Home Wi-Fi · WPA2 + WPA3` },
            eve: { tags: [Ps(`pushes the phone to WPA2`, `red`, `arrowLeft`)] },
          }),
          card: Xs(
            `Dragonblood, 2019`,
            [
              `! timing leaks in early WPA3 code`,
              `! mixed WPA2/WPA3: downgrade to WPA2`,
              `= patched; WPA3-only where possible`,
            ],
            `bug`,
          ),
        },
        links: Ks,
        flows: Js,
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `One recorded WPA2 handshake, or one PMKID, lets Eve guess at home with no limit, at millions of guesses a second. Short and human passwords fall in seconds to days, and the WPS PIN skips the password entirely. Long random passphrases and WPS off hold on WPA2; WPA3 stops offline guessing altogether.`,
        `The scorecard: brute force and human habits break short WPA2 passwords, AI-shaped guessing bends human ones, bugs like the PIN and Dragonblood bend it, and a quantum computer adds nothing that a GPU doesn’t already do.`,
      ],
      metrics: { guessWhere: `the router, online`, crackTime: `not practical` },
      scene: {
        entities: { ...Us({ router: { label: `Home Wi-Fi · WPA3` }, rig: { state: `off` } }), card: Zs },
        links: Gs,
        flows: [
          { route: [`up`], kind: `sealed`, rate: 0.6 },
          { route: [`down`], kind: `sealed`, rate: 0.6 },
        ],
      },
    },
  ],
};

var $s = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var ec = () => b({ x0: -5, x1: 13, y0: -5, y1: 14 }, `CAFÉ`);

var tc = () => ee(0, 9, 9);

var nc = (e = {}) => S(0, 0, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var rc = (e = {}) => C(0, 9, `router`, { label: `Café Wi-Fi`, labelIcon: `wifi`, ...e });

var ic = (e = {}) => m(0, 21, { s: 3, h: 22, color: `slab`, glyph: `globe`, label: [`Internet`], ...e });

var ac = (e = {}) => S(12, -2, `mallory`, { label: `Mallory · table 4`, labelIcon: `skull`, ...e });

var oc = (e = {}) => C(12, 10, `router`, { state: `evil`, label: `Café Wi-Fi`, labelIcon: `wifi`, ...e });

var sc = (e = {}) => C(-9, -1, `browser`, { text: `bank.example`, state: `secure`, ...e });

var cc = (e = {}) => ({
  cafe: ec(),
  air: tc(),
  ...(e.twin ? { twinAir: ee(12, 10, 7, { tone: `red` }) } : {}),
  alice: nc(e.alice),
  router: rc(e.router),
  net: ic(e.net),
  mal: ac(e.mal),
  ...(e.twin ? { twin: oc(e.twin === !0 ? {} : e.twin) } : {}),
  ...(e.page ? { page: sc(e.page === !0 ? {} : e.page) } : {}),
  ...(e.car ? { car: m(18, 4, { s: 2.4, h: 22, color: `slab`, glyph: `car`, label: [`Hire`, `car`], ...e.car }) } : {}),
  ...(e.tower ? { tower: C(-9, 12, `tower`, { label: `Mobile data`, labelIcon: `radio` }) } : {}),
});

var lc = {
  ar: _(`alice`, `router`, [`alice`, `router`]),
  rn: _(`router`, `net`, [`router`, `net`]),
  overhear: _(`router`, `mal`, [`router`, [12, 9], `mal`], { style: `dashed` }),
  am: _(`alice`, `mal`, [`alice`, [0, -2], `mal`]),
  mr: _(`mal`, `router`, [`mal`, [12, 9], `router`]),
  at: _(`alice`, `twin`, [`alice`, [5, 0], [5, 10], `twin`]),
  tn: _(`twin`, `net`, [`twin`, [12, 21], `net`]),
  runs: _(`mal`, `twin`, [`mal`, `twin`], { style: `dashed` }),
  aim: _(`car`, `router`, [`car`, [18, 9], `router`], { style: `dashed` }),
  at4: _(`alice`, `tower`, [`alice`, [-9, 0], `tower`]),
  tw: _(`tower`, `net`, [`tower`, [-9, 21], `net`]),
};

var uc = { ar: lc.ar, rn: lc.rn };

var dc = { am: lc.am, mr: lc.mr, rn: lc.rn };

var fc = { at: lc.at, tn: lc.tn, runs: lc.runs };

var pc = (e = `letter`, t) => ({ route: [`ar`, `rn`], kind: e, caption: t, rate: 0.6, bounce: !0 });

var mc = (e = `letter`, t) => ({ route: [`am`, `mr`, `rn`], kind: e, caption: t, rate: 0.6, bounce: !0 });

var hc = (e = `letter`, t) => ({ route: [`at`, `tn`], kind: e, caption: t, rate: 0.6, bounce: !0 });

var gc = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var _c = x({ x: 0, y: 0 }, `Scorecard: the café attacker`, [], {
  icon: `wifi`,
  chart: `score`,
  rows: [
    { label: `Brute force`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (apps that skip certificate checks)`, icon: `bug`, verdict: `bends` },
    { label: `People (fake login pages, clicking through)`, icon: `users`, verdict: `breaks` },
    { label: `AI`, icon: `bot`, verdict: `holds` },
  ],
});

var vc = {
  id: `cafe-mitm`,
  title: `The Café Attacker`,
  summary: `ARP tricks, evil twins and fake login pages, and what still protects you.`,
  minutes: 12,
  level: `intermediate`,
  metrics: [`airLock`, `trafficVia`, `malloryChanges`],
  legend: [`letter`, `sealed`, `tampered`],
  goals: [
    { text: `Why a shared password doesn’t protect you from other customers`, step: 1 },
    { text: `How Mallory gets into the middle`, step: 3 },
    { text: `Evil twins and fake login pages`, step: 4 },
    { text: `What HTTPS still protects, and what it can’t`, step: 8 },
    { text: `The everyday fixes`, step: 10 },
  ],
  steps: [
    {
      short: `The café`,
      chapter: `setup`,
      title: `Same café, same network`,
      body: [
        `Alice reads the Wi-Fi password off the board by the till and joins. So does everyone else, including Mallory at table 4.`,
        `In the last lessons the attacker was outside, trying to get in. Now she is already on the network, sitting a few metres away.`,
      ],
      metrics: { airLock: `WPA2, password on the board`, trafficVia: `the café’s router`, malloryChanges: `no` },
      scene: { entities: cc(), links: uc, flows: [pc()] },
    },
    {
      short: `Shared password`,
      chapter: `problem`,
      title: `The password on the board`,
      body: [
        `WPA2 gives each phone its own session key, but that key is made from the shared master key plus numbers the handshake sends in the clear. Anyone who knows the password and records Alice joining can work out her key.`,
        `So the password on the board keeps out the street, not the customers. WPA3’s handshake fixes this: knowing the password no longer reveals anyone else’s key.`,
      ],
      changes: [`~ Mallory knows the password too`],
      metrics: { malloryChanges: `can read it` },
      scene: {
        entities: {
          ...cc({ mal: { tags: [$s(`knows the password too`, `red`, `key`)] } }),
          card: gc(
            `Alice’s session key`,
            [
              `made from: the master key (from the password)`,
              `# + two random numbers, sent in the clear`,
              `# + the two devices’ addresses, in the clear`,
              `! know the password: work out the key`,
            ],
            `key`,
          ),
        },
        links: { ...uc, overhear: lc.overhear },
        flows: [pc(), { route: [`overhear`], kind: `key`, caption: `handshake`, rate: 0.6 }],
      },
    },
    {
      short: `ARP`,
      chapter: `technique`,
      title: `Who is the router?`,
      body: [
        `Inside the network, Alice’s phone sends everything bound for the internet to the router. To find it, the phone asks the room: “who has 192.168.1.1?” and takes whichever answer comes back.`,
        `This is <b>ARP</b>, written up in 1982 as RFC 826 for networks where every machine was trusted. Any device may answer, and nothing checks that the answer is true.`,
      ],
      changes: [`+ “who has 192.168.1.1?”`],
      metrics: {},
      scene: {
        entities: {
          ...cc(),
          card: gc(
            `ARP, 1982`,
            [
              `phone: who has 192.168.1.1?`,
              `router: I do, I’m 3c:84:6a:…`,
              `! any device can answer`,
              `! the latest answer wins`,
            ],
            `radio`,
          ),
        },
        links: uc,
        flows: [{ route: [`ar`], kind: `ping`, caption: `who has .1.1?`, rate: 0.8, bounce: !0 }],
      },
    },
    {
      short: `ARP spoofing`,
      chapter: `problem`,
      title: `Mallory answers for the router`,
      body: [
        `Mallory’s laptop keeps sending Alice’s phone the same answer: “192.168.1.1 is me”. Now everything Alice sends goes to Mallory first.`,
        `Mallory passes it on to the real router so nothing seems broken. Alice sees no change, and Mallory can read and change anything that isn’t sealed end to end.`,
      ],
      changes: [`~ Alice’s traffic now goes through Mallory`],
      metrics: { trafficVia: `Mallory, then the router`, malloryChanges: `yes` },
      scene: {
        entities: { ...cc({ mal: { tags: [$s(`“the router is me”`, `red`, `skull`)] } }) },
        links: dc,
        flows: [mc(`tampered`)],
      },
    },
    {
      short: `Evil twin`,
      chapter: `problem`,
      title: `A second Café Wi-Fi`,
      body: [
        `Mallory can skip the tricks and bring her own access point. Her laptop announces a network with the same name, Café Wi-Fi, and because she’s sitting nearer, her signal is louder.`,
        `Phones remember networks by name. One that joined an open Café Wi-Fi before will join any open network with that name, and two open networks with the same name can’t be told apart.`,
      ],
      changes: [`+ Mallory’s access point, same name`],
      metrics: { airLock: `open (Mallory’s)`, trafficVia: `Mallory’s access point`, malloryChanges: `yes` },
      scene: {
        entities: { ...cc({ twin: { tags: [$s(`louder`, `red`, `wifi`)] } }) },
        links: fc,
        flows: [hc(`tampered`)],
      },
    },
    {
      short: `Fake login`,
      chapter: `problem`,
      title: `The login page is hers`,
      body: [
        `Real café networks often show a login page before letting you online. So does Mallory’s: “sign in with your email or social media account to continue”.`,
        `Whatever Alice types goes to Mallory. If she uses the same password elsewhere, Mallory now has that too.`,
      ],
      changes: [`+ Mallory’s login page`],
      metrics: {},
      scene: {
        entities: {
          ...cc({ twin: !0, page: { text: `wifi.example`, state: `insecure` } }),
          card: gc(
            `Mallory’s login page`,
            [`Free Wi-Fi: sign in to continue`, `! email address`, `! password`, `# sent straight to Mallory`],
            `lockOpen`,
          ),
        },
        links: fc,
        flows: [hc(`letter`, `email + password`)],
      },
    },
    {
      short: `Airports`,
      chapter: `problem`,
      title: `Free Wi-Fi at the airport`,
      body: [
        `In 2024 police charged a man with running fake free Wi-Fi networks at three airports and on domestic flights. An airline had reported a suspicious network found on one of its planes.`,
        `The networks showed a login page asking for email or social media details. He pleaded guilty, and in November 2025 was sentenced to 7 years and 4 months in prison.`,
      ],
      changes: [],
      metrics: {},
      scene: {
        entities: {
          ...cc({ twin: !0, mal: { label: `Mallory · gate 12` } }),
          card: gc(
            `Airport Wi-Fi, 2024`,
            [
              `fake “free Wi-Fi” at three airports`,
              `! and on domestic flights`,
              `! a login page that collected email logins`,
              `# sentenced 2025: 7 years 4 months`,
            ],
            `map`,
          ),
        },
        links: fc,
        flows: [hc(`letter`, `login`)],
      },
    },
    {
      short: `The Hague`,
      chapter: `problem`,
      title: `A hire car outside the OPCW`,
      body: [
        `In April 2018 Dutch military intelligence stopped four officers of Russia’s GRU in a hire car parked next to the Organisation for the Prohibition of Chemical Weapons in The Hague. In the back was Wi-Fi equipment, its antenna hidden under a jacket and pointed at the building.`,
        `They were trying to break into the OPCW’s Wi-Fi from outside, and were sent back to Russia the same day. The Dutch government made it public on 4 October 2018.`,
      ],
      changes: [`+ a car in the car park`],
      metrics: {},
      scene: {
        entities: {
          ...cc({ car: { tags: [$s(`antenna under a jacket`, `red`, `radio`)] } }),
          card: gc(
            `The Hague, April 2018`,
            [
              `four GRU officers, one hire car`,
              `! Wi-Fi kit aimed at the OPCW`,
              `= stopped by Dutch military intelligence, expelled`,
            ],
            `building`,
          ),
        },
        links: { ...uc, aim: lc.aim },
        flows: [pc(), { route: [`aim`], kind: `ping`, rate: 1 }],
      },
    },
    {
      short: `HTTPS`,
      chapter: `insight`,
      title: `What HTTPS still protects`,
      body: [
        `Back in the café, Alice’s banking app and browser use HTTPS, and the bank uses HSTS. Mallory is in the middle, but everything reaches her already sealed for the bank.`,
        `She can see which sites Alice visits and how much she sends, but not what. If she offers a fake certificate, the browser shows a full-page warning instead of the bank.`,
      ],
      changes: [`~ every connection sealed for the bank`],
      metrics: { malloryChanges: `no` },
      scene: {
        entities: { ...cc({ twin: !0, page: !0, mal: { tags: [$s(`sees site names only`, `amber`, `eyeOff`)] } }) },
        links: fc,
        flows: [hc(`sealed`, `HTTPS`)],
      },
    },
    {
      short: `Where she wins`,
      chapter: `tradeoff`,
      title: `What HTTPS can’t fix`,
      body: [
        `Mallory still wins when Alice clicks through a warning, when an app doesn’t check certificates properly, when a look-alike site has a valid certificate of its own, or when Alice types into a page Mallory wrote.`,
        `In November 2014 Kaspersky described <b>DarkHotel</b>: on luxury hotel Wi-Fi, chosen guests who logged in were prompted to install updates for well-known software. The updates were malware.`,
      ],
      changes: [`+ a fake update prompt`],
      metrics: { malloryChanges: `only if Alice lets her` },
      scene: {
        entities: {
          ...cc({ twin: !0, page: { state: `warning` } }),
          card: gc(
            `Where Mallory still wins`,
            [
              `! clicking through a certificate warning`,
              `! apps that skip certificate checks`,
              `! look-alike names, real certificates`,
              `! fake login pages and “updates”`,
            ],
            `alert`,
          ),
        },
        links: fc,
        flows: [hc(`malware`, `update?`)],
      },
    },
    {
      short: `The fixes`,
      chapter: `solution`,
      title: `Fix it: don’t share the network`,
      body: [
        `The simplest fix is to stay off the shared network: use the phone’s mobile data, or a VPN that seals everything to a server Alice trusts. Set the phone not to join open networks on its own, and a twin has nothing to catch.`,
        `A password manager only fills in a password on the real site, so a fake login page gets nothing. Cafés can help too: WPA3 stops customers working out each other’s keys, and client isolation stops their devices talking to each other.`,
      ],
      changes: [`~ mobile data instead of the café Wi-Fi`, `~ no auto-join for open networks`],
      metrics: { airLock: `mobile data`, trafficVia: `the phone’s own data`, malloryChanges: `no` },
      scene: {
        entities: {
          ...cc({ tower: !0, mal: { tags: [$s(`nothing to catch`, `green`, `ban`)] } }),
          card: gc(
            `At the café`,
            [
              `= mobile data, or a VPN you trust`,
              `= no auto-join for open networks`,
              `= a password manager, or passkeys`,
              `= for cafés: WPA3, client isolation`,
            ],
            `shieldCheck`,
          ),
        },
        links: { at4: lc.at4, tw: lc.tw },
        flows: [{ route: [`at4`, `tw`], kind: `sealed`, rate: 0.6, bounce: !0 }],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `On a shared network the attacker sits a few metres away. A shared WPA2 password lets her read other customers’ traffic, ARP lets her answer for the router, and an evil twin with a fake login page gets her in the middle without any trick at all. HTTPS still seals what matters; what it can’t stop is a person typing into the wrong page.`,
        `The scorecard: brute force and quantum computers play no part, apps that skip certificate checks bend it, and people clicking through warnings and typing into fake pages break it.`,
      ],
      metrics: { airLock: `mobile data`, trafficVia: `the phone’s own data`, malloryChanges: `no` },
      scene: {
        entities: { ...cc({ tower: !0 }), card: _c },
        links: { at4: lc.at4, tw: lc.tw },
        flows: [{ route: [`at4`, `tw`], kind: `sealed`, rate: 0.6, bounce: !0 }],
      },
    },
  ],
};

var yc = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var bc = `22 billion`;

var xc = (e = {}) => S(0, 0, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var Sc = (e = {}) => m(0, 11, { s: 3, h: 26, color: `slab`, glyph: `server`, label: [`shop`, `.example`], ...e });

var Cc = (e = {}) => m(0, 21, { s: 3, h: 22, color: `slab`, glyph: `database`, label: [`Password`, `table`], ...e });

var wc = (e = {}) => S(11, 17, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var Tc = (e = {}) => C(19, 5, `miner`, { label: `Mallory’s GPU`, labelIcon: `cpu`, ...e });

var Ec = (e = {}) => ({
  alice: xc(e.alice),
  site: Sc(e.site),
  table: Cc(e.table),
  ...(e.mal ? { mal: wc(e.mal === !0 ? {} : e.mal) } : {}),
  ...(e.rig ? { rig: Tc(e.rig === !0 ? {} : e.rig) } : {}),
});

var Dc = {
  as: _(`alice`, `site`, [`alice`, `site`]),
  st: _(`site`, `table`, [`site`, `table`]),
  leak: _(`table`, `mal`, [`table`, [11, 21], `mal`], { style: `dashed` }),
  home: _(`mal`, `rig`, [`mal`, [11, 5], `rig`]),
};

var Oc = { as: Dc.as, st: Dc.st };

var kc = { ...Oc, leak: Dc.leak };

var Ac = { ...kc, home: Dc.home };

var jc = (e = `tulip-river-42`) => ({ route: [`as`, `st`], kind: `letter`, caption: e, rate: 0.6, bounce: !0 });

var Mc = { route: [`leak`], kind: `malware`, rate: 0.6 };

var Nc = { route: [`home`], kind: `ping`, rate: 2 };

var Pc = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Fc = x({ x: 0, y: 0 }, `Scorecard: stored passwords`, [], {
  icon: `database`,
  chart: `score`,
  rows: [
    { label: `Brute force (fast hashes fall, slow ones hold)`, icon: `calculator`, verdict: `bends` },
    { label: `Quantum`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (plain text, encryption instead of hashing)`, icon: `bug`, verdict: `bends` },
    { label: `People (123456, one password everywhere)`, icon: `users`, verdict: `breaks` },
    { label: `AI (guessers trained on leaks)`, icon: `bot`, verdict: `bends` },
  ],
});

var Ic = {
  id: `password-storage`,
  title: `Storing & Cracking Passwords`,
  summary: `From plain text to Argon2, and how leaked hashes get cracked.`,
  minutes: 12,
  level: `beginner`,
  metrics: [`stored`, `guessRate`, `crackTime`],
  legend: [`letter`, `malware`, [`ping`, `guesses`]],
  goals: [
    { text: `Why sites shouldn’t keep your password`, step: 1 },
    { text: `What a salt does, and what it doesn’t`, step: 4 },
    { text: `Why a password hash should be slow`, step: 7 },
    { text: `What still matters on your side`, step: 9 },
  ],
  steps: [
    {
      short: `Logging in`,
      chapter: `setup`,
      title: `What does the site keep?`,
      body: [
        `Alice signs up at a shop with the password tulip-river-42. Next week she types it again, and the site has to decide whether it matches.`,
        `So the site keeps something in a password table. What it keeps decides what happens on the day that table is stolen, and big tables do get stolen.`,
      ],
      metrics: { stored: `—`, guessRate: `—`, crackTime: `—` },
      scene: { entities: Ec(), links: Oc, flows: [jc()] },
    },
    {
      short: `Plain text`,
      chapter: `problem`,
      title: `Keeping the password itself`,
      body: [
        `The simplest table stores every password as typed. In December 2009 an attacker used a SQL injection bug to copy the table of RockYou, a maker of social media apps: 32 million passwords, all in plain text.`,
        `Nothing needed cracking. The list became the starting point of nearly every password guesser since, and its most common entry, 123456, was used by about 290,000 people.`,
      ],
      changes: [`+ Mallory, with a copy of the table`],
      metrics: { stored: `plain text`, crackTime: `instant` },
      scene: {
        entities: {
          ...Ec({ mal: { tags: [yc(`reads every password`, `red`, `eye`)] } }),
          card: Pc(
            `RockYou, December 2009`,
            [`! 32 million passwords, as typed`, `! top entry: 123456`, `# the list every guesser now starts with`],
            `listOrdered`,
          ),
        },
        links: kc,
        flows: [Mc],
      },
    },
    {
      short: `Hash it`,
      chapter: `solution`,
      title: `Keep a fingerprint instead`,
      body: [
        `Module 02’s hashes fix the obvious problem. The site stores the hash of the password, and at login it hashes what Alice types and compares the two fingerprints.`,
        `A hash can’t be run backwards, so a stolen table shows fingerprints, not passwords. But anyone can hash a guess and see if it matches.`,
      ],
      changes: [`~ the table holds hashes`],
      metrics: { stored: `a fast hash (SHA-1)`, crackTime: `—` },
      scene: {
        entities: {
          ...Ec({ table: { tags: [yc(`9f86d08…`, `paper`, `fingerprint`)] } }),
          card: Pc(
            `The password table`,
            [
              `alice: SHA-1(tulip-river-42) = 9f86d08…`,
              `bob: SHA-1(123456) = 7c4a8d0…`,
              `# login: hash what was typed, compare`,
            ],
            `database`,
          ),
        },
        links: Oc,
        flows: [jc()],
      },
    },
    {
      short: `Lookup tables`,
      chapter: `problem`,
      title: `Hash every guess once, use it forever`,
      body: [
        `The same password always gives the same hash. So an attacker can hash millions of common passwords once, keep the results, and look up every stolen hash in an instant. Every user with 123456 has the same line in the table.`,
        `In June 2012 6.5 million LinkedIn password hashes were posted online: SHA-1, with nothing added. Most were cracked within days. In 2016 the rest of the same breach surfaced: about 117 million.`,
      ],
      changes: [`~ one lookup cracks every copy of a password`],
      metrics: { crackTime: `a lookup` },
      scene: {
        entities: {
          ...Ec({ mal: { tags: [yc(`looks up each hash`, `red`, `listOrdered`)] } }),
          card: Pc(
            `LinkedIn, June 2012`,
            [`! 6.5 million SHA-1 hashes, no salt`, `! same password, same hash`, `# 2016: about 117 million more`],
            `database`,
          ),
        },
        links: kc,
        flows: [Mc],
      },
    },
    {
      short: `Salt`,
      chapter: `solution`,
      title: `Add a salt`,
      body: [
        `A <b>salt</b> is a random value made for each user and stored beside their hash. The site hashes salt plus password, so Alice and Bob get different hashes even if both chose 123456.`,
        `With 16 random bytes there are 2¹²⁸ possible salts, so no table made in advance can match. What a salt doesn’t do is slow down guessing one person’s password.`,
      ],
      changes: [`~ a random salt for every user`],
      metrics: { stored: `a fast hash, salted`, crackTime: `—` },
      scene: {
        entities: {
          ...Ec({ table: { tags: [yc(`salt: 3a91…`, `green`, `hash`)] } }),
          card: Pc(
            `Salted`,
            [
              `alice: salt 3a91…, hash(3a91… + password)`,
              `bob: salt c07e…, hash(c07e… + 123456)`,
              `= tables made in advance: useless`,
              `! each guess still takes nanoseconds`,
            ],
            `database`,
          ),
        },
        links: Oc,
        flows: [jc()],
      },
    },
    {
      short: `GPUs`,
      chapter: `problem`,
      title: `Hashes are built to be fast`,
      body: [
        `SHA-256 was designed to fingerprint files quickly, and a gaming graphics card runs thousands of copies at once: about ` +
          bc +
          ` guesses a second on one RTX 4090.`,
        `Every password of 8 lowercase letters is 26⁸ ≈ 209 billion guesses: under ten seconds per salted hash. A salt makes Mallory guess each user separately, but each one barely slows her.`,
      ],
      changes: [`+ Mallory’s GPU`],
      metrics: { stored: `a fast hash, salted`, guessRate: bc + ` / s`, crackTime: `seconds` },
      scene: {
        entities: { ...Ec({ mal: !0, rig: { tags: [yc(bc + ` guesses / s`, `red`, `zap`)] } }) },
        links: Ac,
        flows: [Nc],
      },
    },
    {
      short: `Adobe`,
      chapter: `problem`,
      title: `Encrypted is not hashed`,
      body: [
        `In October 2013 Adobe lost about 153 million records. Adobe confirmed the passwords were encrypted with 3DES, not hashed; researchers showed it used ECB mode with a single key, so the same password always gave the same ciphertext.`,
        `Beside them sat the users’ password hints in plain text. Gather every hint for one ciphertext (“1 to 6”, “numbers”, “the usual”) and the password solves itself, like a crossword.`,
      ],
      changes: [`~ encryption, no salt, hints in the clear`],
      metrics: { stored: `encrypted (3DES, ECB)`, guessRate: `—`, crackTime: `a crossword` },
      scene: {
        entities: {
          ...Ec({ mal: { tags: [yc(`groups by ciphertext`, `red`, `listOrdered`)] } }),
          card: Pc(
            `Adobe, October 2013`,
            [
              `! about 153 million records`,
              `! 3DES, not hashed: same password, same ciphertext`,
              `! hints in plain text beside them`,
            ],
            `fileKey`,
          ),
        },
        links: kc,
        flows: [Mc],
      },
    },
    {
      short: `Slow hashes`,
      chapter: `solution`,
      title: `Make each guess expensive`,
      body: [
        `A password hash should be slow on purpose. <b>bcrypt</b> (1999) runs a deliberately costly setup a set number of times; each step up in its cost factor doubles the work.`,
        `At a cost of 10 the same GPU should manage only about 5,700 guesses a second instead of ` +
          bc +
          `. Alice waits a fraction of a second once at login; Mallory waits that long for every guess.`,
      ],
      changes: [`~ bcrypt, cost 10`],
      metrics: { stored: `bcrypt, cost 10, salted`, guessRate: `5,700 / s`, crackTime: `about a year` },
      scene: {
        entities: {
          ...Ec({ mal: !0, rig: !0, table: { tags: [yc(`bcrypt`, `green`, `hourglass`)] } }),
          card: Pc(`8 lowercase letters, one GPU`, [], `timer`, {
            chart: `bars`,
            bars: [
              { label: `SHA-256`, to: 0.05, tone: `red`, note: `under 10 seconds` },
              { label: `bcrypt, cost 10`, to: 0.7, tone: `amber`, note: `about a year` },
              { label: `bcrypt, cost 12`, to: 1, tone: `green`, note: `about 5 years`, bold: !0 },
            ],
          }),
        },
        links: Ac,
        flows: [Nc],
      },
    },
    {
      short: `Argon2`,
      chapter: `solution`,
      title: `Make each guess need memory`,
      body: [
        `A GPU has thousands of cores but little memory for each. <b>Argon2</b>, which won the Password Hashing Competition in 2015, makes every guess fill and reread a block of memory, 19 MiB in a common setting.`,
        `Thousands of guesses side by side would need tens of gigabytes, so the GPU’s advantage mostly disappears. Argon2id is the usual first choice today, with bcrypt still acceptable.`,
      ],
      changes: [`~ Argon2id: 19 MiB per guess`],
      metrics: { stored: `Argon2id, salted`, guessRate: `a few thousand / s`, crackTime: `years` },
      scene: {
        entities: {
          ...Ec({ mal: !0, rig: { state: `off`, tags: [yc(`out of memory`, `green`, `ban`)] } }),
          card: Pc(
            `Argon2id, one guess`,
            [
              `19 MiB of memory, filled and reread`,
              `× 10,000 guesses at once: about 200 GB`,
              `= a GPU can’t run many side by side`,
            ],
            `cpu`,
          ),
        },
        links: Ac,
        flows: [Nc],
      },
    },
    {
      short: `People`,
      chapter: `problem`,
      title: `Slow doesn’t save 123456`,
      body: [
        `Mallory never starts at aaaaaaaa. She tries the leaked lists first, in order of popularity, then the same words with the usual changes. Against bcrypt she still gets a few thousand tries a second per user.`,
        `That’s plenty for 123456 or Summer2026!. A slow hash protects good passwords; it can’t protect ones already on every list. And a password used on another site is only as safe as that site’s table.`,
      ],
      changes: [],
      metrics: { crackTime: `seconds, for 123456` },
      scene: {
        entities: {
          ...Ec({ mal: !0, rig: { tags: [yc(`leaked lists first`, `red`, `listOrdered`)] } }),
          card: Pc(
            `Mallory’s first guesses`,
            [`! 123456, password, qwerty…`, `! Summer2026!, Liverpool1…`, `# then rules, then everything else`],
            `listOrdered`,
          ),
        },
        links: Ac,
        flows: [Nc],
      },
    },
    {
      short: `Breach checks`,
      chapter: `solution`,
      title: `Refuse passwords that already leaked`,
      body: [
        `Good sites now check new passwords against billions that have leaked. With Have I Been Pwned’s service the site sends only the first 5 characters of the password’s SHA-1 hash and checks the matching list itself, so the password never leaves.`,
        `NIST’s rules for US government systems (2025) now say the same: check against breach lists, require at least 15 characters for a password used alone, and stop forcing symbols or regular changes, which push people to predictable patterns.`,
      ],
      changes: [`~ leaked passwords refused at sign-up`],
      metrics: { crackTime: `years` },
      scene: {
        entities: {
          ...Ec({ site: { tags: [yc(`already leaked: refused`, `green`, `ban`)] } }),
          card: Pc(
            `Checking without telling`,
            [
              `SHA-1(123456) = 7C4A8…`,
              `send only: 7C4A8`,
              `get back ~2,000 leaked hashes starting 7C4A8`,
              `= match found locally: refuse it`,
            ],
            `shieldCheck`,
          ),
        },
        links: Oc,
        flows: [{ ...jc(`123456`), route: [`as`] }],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `A site should store a salted, deliberately slow hash: never the password, never something reversible. Salts stop lookup tables, bcrypt and Argon2 turn billions of guesses a second into thousands, and breach checks keep the passwords every guesser tries first out of the table.`,
        `The scorecard: fast hashes break under brute force while slow ones hold, sloppy storage bends it, guessers trained on leaks bend it, and people choosing 123456 or reusing one password break it.`,
      ],
      metrics: { stored: `Argon2id, salted`, guessRate: `a few thousand / s`, crackTime: `years` },
      scene: {
        entities: { ...Ec({ table: { tags: [yc(`Argon2id`, `green`, `shieldCheck`)] } }), card: Fc },
        links: Oc,
        flows: [jc()],
      },
    },
  ],
};

var Lc = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Rc = (e = {}) => S(0, 0, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var zc = (e = {}) => C(-9, -1, `browser`, { text: `bank.example`, state: `secure`, ...e });

var Bc = (e = {}) => C(0, 14, `bank`, { label: `bank.example`, labelIcon: `dollar`, ...e });

var Vc = (e = {}) => S(12, 2, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var Hc = (e = {}) => C(16, 6, `cookie`, { label: `Alice’s cookie`, labelIcon: `key`, ...e });

var Uc = (e = {}) =>
  m(12, 12, { s: 3.5, h: 22, color: `slab`, glyph: `alert`, label: [`cute-cats`, `.example`], ...e });

var Wc = (e = {}) => ({
  alice: Rc(e.alice),
  page: zc(e.page),
  bank: Bc(e.bank),
  ...(e.mal ? { mal: Vc(e.mal === !0 ? {} : e.mal) } : {}),
  ...(e.cookie ? { cookie: Hc(e.cookie === !0 ? {} : e.cookie) } : {}),
  ...(e.evil ? { evil: Uc(e.evil === !0 ? {} : e.evil) } : {}),
});

var Gc = {
  up: _(`alice`, `bank`, [`alice`, [0.8, 0], [0.8, 14], `bank`]),
  down: _(`bank`, `alice`, [`bank`, [-0.8, 14], [-0.8, 0], `alice`]),
  steal: _(`alice`, `mal`, [`alice`, [12, 0], `mal`], { style: `dashed` }),
  plant: _(`mal`, `alice`, [`mal`, [12, 0], `alice`], { style: `dashed` }),
  use: _(`mal`, `bank`, [`mal`, [12, 15.4], [1.4, 15.4], `bank`]),
  visit: _(`alice`, `evil`, [`alice`, [6, 0], [6, 12], `evil`]),
};

var Kc = { up: Gc.up, down: Gc.down };

var qc = (e = `cookie: 7f3a…`) => ({ route: [`up`], kind: `key`, caption: e, rate: 0.7 });

var Jc = { route: [`down`], kind: `sealed`, rate: 0.7 };

var Yc = { route: [`use`], kind: `tampered`, rate: 0.7 };

var Xc = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Zc = x({ x: 0, y: 0 }, `Scorecard: sessions`, [], {
  icon: `key`,
  chart: `score`,
  rows: [
    { label: `Brute force (128 random bits)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (missing flags, fixation, unsigned tokens)`, icon: `bug`, verdict: `bends` },
    { label: `People (running malware that steals cookies)`, icon: `users`, verdict: `bends` },
    { label: `AI`, icon: `bot`, verdict: `holds` },
  ],
});

var Qc = {
  id: `sessions-cookies`,
  title: `Sessions & Cookies`,
  summary: `How a site remembers you, and how that memory gets stolen.`,
  minutes: 12,
  level: `beginner`,
  metrics: [`actsAsAlice`, `cookieFlags`, `sessionLife`],
  legend: [`key`, `sealed`, `tampered`],
  goals: [
    { text: `What a session cookie is, and why it’s worth stealing`, step: 1 },
    { text: `The three ways a cookie leaks, and the flags that stop two`, step: 3 },
    { text: `How another site can use Alice’s cookie without seeing it`, step: 7 },
    { text: `Signed tokens, and cookies tied to one device`, step: 9 },
  ],
  steps: [
    {
      short: `Remembering`,
      chapter: `setup`,
      title: `The bank remembers Alice`,
      body: [
        `The web forgets: every request arrives on its own. So once Alice has logged in, the bank gives her browser a <b>session ID</b>, a long random number, stored in a <b>cookie</b>.`,
        `Her browser sends the cookie back with every request, and the bank looks it up: this is Alice. She doesn’t type her password again for weeks.`,
      ],
      metrics: { actsAsAlice: `no`, cookieFlags: `none`, sessionLife: `30 days` },
      scene: {
        entities: {
          ...Wc({ alice: { tags: [Lc(`cookie: 7f3a…`, `paper`, `key`)] } }),
          card: Xc(
            `After logging in`,
            [
              `bank → browser: here is session 7f3a9c…`,
              `browser → bank: (every request) 7f3a9c…`,
              `# the bank: 7f3a9c… is Alice`,
            ],
            `key`,
          ),
        },
        links: Kc,
        flows: [qc(), Jc],
      },
    },
    {
      short: `The cookie is Alice`,
      chapter: `insight`,
      title: `Whoever holds it is Alice`,
      body: [
        `The bank never asks how a cookie arrived. Anyone who sends 7f3a9c… is Alice, with no password and no second factor, for as long as the session lasts.`,
        `That makes the cookie worth more to Mallory than the password: it skips every check at the door. The rest of this lesson is the ways it leaks, and the fixes.`,
      ],
      changes: [`+ Mallory, with a copy of the cookie`],
      metrics: { actsAsAlice: `yes` },
      scene: {
        entities: { ...Wc({ mal: { tags: [Lc(`is Alice, to the bank`, `red`, `idCard`)] }, cookie: !0 }) },
        links: { ...Kc, use: Gc.use },
        flows: [qc(), Yc],
      },
    },
    {
      short: `Guessing`,
      chapter: `technique`,
      title: `Too many to guess`,
      body: [
        `If session IDs counted up, Mallory could log in, get 1003, and try 1002 and 1004. So they are random: 128 bits gives 2¹²⁸ ≈ 3.4 × 10³⁸ possibilities.`,
        `A billion guesses a second for the age of the universe covers about 10²⁶ of them. The ID can’t be guessed, so Mallory has to take a real one.`,
      ],
      changes: [`~ 128 random bits`],
      metrics: { actsAsAlice: `no` },
      scene: {
        entities: {
          ...Wc({ mal: { tags: [Lc(`guessing: hopeless`, `green`, `ban`)] } }),
          card: Xc(
            `Session IDs`,
            [
              `! counting: 1001, 1002, 1003…`,
              `= random: 128 bits, 3.4 × 10³⁸ options`,
              `# 10⁹ guesses/s for 13.8 billion years: ~10²⁶`,
            ],
            `calculator`,
          ),
        },
        links: { ...Kc, use: Gc.use },
        flows: [qc(), { route: [`use`], kind: `tampered`, caption: `session 1004?`, rate: 1.2 }],
      },
    },
    {
      short: `Secure`,
      chapter: `solution`,
      title: `Only over HTTPS`,
      body: [
        `Module 04 showed Firesheep copying cookies off café Wi-Fi in 2010, because sites sent them over plain HTTP. One unencrypted request is enough to give the cookie away.`,
        `The <b>Secure</b> flag tells the browser to send this cookie only over HTTPS. With HSTS as well, there is no plain request for it to ride on.`,
      ],
      changes: [`~ Secure: HTTPS only`],
      metrics: { actsAsAlice: `no`, cookieFlags: `Secure` },
      scene: {
        entities: {
          ...Wc({ mal: { tags: [Lc(`sees only sealed traffic`, `green`, `lock`)] } }),
          card: Xc(`Set-Cookie`, [`session=7f3a9c…`, `= Secure: never over plain HTTP`], `lock`),
        },
        links: { ...Kc, steal: Gc.steal },
        flows: [{ route: [`up`], kind: `sealed`, rate: 0.7 }, Jc, { route: [`steal`], kind: `sealed`, rate: 0.7 }],
      },
    },
    {
      short: `HttpOnly`,
      chapter: `solution`,
      title: `Out of reach of scripts`,
      body: [
        `If Mallory can get her own script to run inside the bank’s page (cross-site scripting, in the next module), that script can read the page’s cookies and send them to her.`,
        `The <b>HttpOnly</b> flag hides the cookie from scripts in the page. The browser still sends it to the bank, but no script can read it.`,
      ],
      changes: [`~ HttpOnly: no script can read it`],
      metrics: { cookieFlags: `Secure, HttpOnly` },
      scene: {
        entities: {
          ...Wc({ mal: !0, page: { tags: [Lc(`script: cookie? none`, `green`, `code`)] } }),
          card: Xc(`Set-Cookie`, [`session=7f3a9c…`, `= Secure`, `= HttpOnly: invisible to page scripts`], `code`),
        },
        links: { ...Kc, steal: Gc.steal },
        flows: [qc(), Jc, { route: [`steal`], kind: `ping`, caption: `nothing to send`, rate: 0.7 }],
      },
    },
    {
      short: `Malware`,
      chapter: `problem`,
      title: `Copied off the computer`,
      body: [
        `No flag helps if Mallory’s program is running on Alice’s computer. “Infostealer” malware copies the cookies straight out of the browser’s files and sends them home.`,
        `In March 2023 the YouTube channels of Linus Tech Tips were taken over this way: an employee opened what looked like a sponsorship offer, and the stolen session cookies skipped both password and two-factor.`,
      ],
      changes: [`+ malware on Alice’s computer`],
      metrics: { actsAsAlice: `yes` },
      scene: {
        entities: {
          ...Wc({ alice: { pwned: 1 }, mal: { tags: [Lc(`logged in as Alice`, `red`, `idCard`)] }, cookie: !0 }),
          card: Xc(
            `Linus Tech Tips, March 2023`,
            [`! a fake sponsorship file, opened`, `! session cookies copied`, `! no password or code needed`],
            `video`,
          ),
        },
        links: { steal: Gc.steal, use: Gc.use },
        flows: [{ route: [`steal`], kind: `malware`, caption: `cookies`, rate: 0.6 }, Yc],
      },
    },
    {
      short: `Fixation`,
      chapter: `problem`,
      title: `A session Mallory chose`,
      body: [
        `Mallory can also work backwards. She gets a session ID from the bank, then sends Alice a link that makes her browser use it. Alice logs in, and if the bank keeps the same ID, Mallory is now in Alice’s account too.`,
        `The fix is one rule: when someone logs in, throw the old ID away and issue a fresh one.`,
      ],
      changes: [`~ a new session ID at every login`],
      metrics: { actsAsAlice: `only if the ID stays` },
      scene: {
        entities: {
          ...Wc({ mal: { tags: [Lc(`planted ID 5b20…`, `red`, `key`)] } }),
          card: Xc(
            `Session fixation`,
            [
              `Mallory: gets ID 5b20…, sends it to Alice`,
              `Alice logs in using 5b20…`,
              `! bank keeps 5b20…: Mallory is in`,
              `= bank issues a new ID at login`,
            ],
            `refresh`,
          ),
        },
        links: { ...Kc, plant: Gc.plant },
        flows: [{ route: [`plant`], kind: `key`, caption: `use 5b20…`, rate: 0.6 }, qc(`5b20… + password`)],
      },
    },
    {
      short: `CSRF`,
      chapter: `problem`,
      title: `Riding on Alice’s cookie`,
      body: [
        `Mallory doesn’t even need a copy. Alice visits Mallory’s page about cats, which quietly makes her browser send “transfer £500 to Mallory” to the bank. The browser attaches Alice’s cookie, as it does to every request to the bank.`,
        `This is <b>cross-site request forgery</b>. In 2008 William Zeller and Edward Felten of Princeton showed it at ING Direct, where a forged request could move money out of a customer’s account.`,
      ],
      changes: [`+ Mallory’s web page`],
      metrics: { actsAsAlice: `through Alice’s browser` },
      scene: {
        entities: { ...Wc({ evil: { tags: [Lc(`hidden: transfer £500`, `red`, `alert`)] } }) },
        links: { ...Kc, visit: Gc.visit },
        flows: [
          { route: [`visit`], kind: `letter`, caption: `cats!`, rate: 0.6, bounce: !0 },
          { route: [`up`], kind: `tampered`, caption: `transfer £500 + cookie`, rate: 0.6 },
        ],
      },
    },
    {
      short: `SameSite`,
      chapter: `solution`,
      title: `Not for other sites’ requests`,
      body: [
        `The <b>SameSite</b> flag tells the browser not to attach the cookie to requests that another site started, except when Alice follows an ordinary link. Chrome made the Lax setting the default in 2020.`,
        `Banks add a second check: each real form carries a random token that Mallory’s page can’t read, so her forged form arrives without it and is refused.`,
      ],
      changes: [`~ SameSite=Lax`, `~ a token in every form`],
      metrics: { actsAsAlice: `no`, cookieFlags: `Secure, HttpOnly, SameSite` },
      scene: {
        entities: { ...Wc({ evil: !0, bank: { tags: [Lc(`no cookie, no token: refused`, `green`, `ban`)] } }) },
        links: { ...Kc, visit: Gc.visit },
        flows: [
          { route: [`visit`], kind: `letter`, caption: `cats!`, rate: 0.6, bounce: !0 },
          { route: [`up`], kind: `letter`, caption: `transfer £500, no cookie`, rate: 0.6 },
        ],
      },
    },
    {
      short: `Tokens`,
      chapter: `tradeoff`,
      title: `Signed tokens instead of lookups`,
      body: [
        `Some sites skip the lookup table: the bank signs a short statement (“this is Alice, until 18:00”) and the browser carries it, often as a JSON Web Token. Any of the bank’s servers can check the signature.`,
        `The catch: a signed token can’t be cancelled before it expires, so it has to be short-lived. And in 2015 several popular libraries accepted tokens marked “alg: none”, unsigned, as valid.`,
      ],
      changes: [`~ a signed token, 15 minutes`],
      metrics: { sessionLife: `15 minutes` },
      scene: {
        entities: {
          ...Wc({ alice: { tags: [Lc(`token until 18:00`, `paper`, `fileKey`)] } }),
          card: Xc(
            `A JSON Web Token`,
            [
              `{ user: alice, expires: 18:00 }`,
              `+ the bank’s signature`,
              `! can’t be cancelled early`,
              `! 2015: some libraries accepted “alg: none”`,
            ],
            `fileKey`,
          ),
        },
        links: Kc,
        flows: [qc(`token`), Jc],
      },
    },
    {
      short: `Device-bound`,
      chapter: `solution`,
      title: `A cookie that won’t travel`,
      body: [
        `The remaining fixes limit what a copy is worth: short sessions, and asking again before anything big, like a new payee.`,
        `Google’s <b>Device Bound Session Credentials</b>, announced in 2024 and switched on in Chrome for Windows in 2026, go further: the browser proves it holds a key in the computer’s security chip, so a cookie copied to another machine stops working within minutes.`,
      ],
      changes: [`~ the session tied to a key in the chip`],
      metrics: {
        actsAsAlice: `no`,
        cookieFlags: `Secure, HttpOnly, SameSite, bound`,
        sessionLife: `minutes, renewed`,
      },
      scene: {
        entities: { ...Wc({ mal: !0, cookie: !0, bank: { tags: [Lc(`wrong device: refused`, `green`, `ban`)] } }) },
        links: { ...Kc, use: Gc.use },
        flows: [qc(`cookie + proof`), Jc, { route: [`use`], kind: `tampered`, caption: `cookie, no proof`, rate: 0.7 }],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `A session cookie stands in for Alice after she logs in, so it gets attacked instead of the password. Random 128-bit IDs can’t be guessed, Secure and HttpOnly keep it off the wire and away from scripts, a fresh ID at login stops fixation, SameSite and form tokens stop forgery, and device binding makes copies worthless.`,
        `The scorecard: brute force and quantum computers get nowhere, missing flags and sloppy tokens bend it, and malware Alice runs herself bends it most.`,
      ],
      metrics: {
        actsAsAlice: `no`,
        cookieFlags: `Secure, HttpOnly, SameSite, bound`,
        sessionLife: `minutes, renewed`,
      },
      scene: { entities: { ...Wc(), card: Zc }, links: Kc, flows: [qc(), Jc] },
    },
  ],
};

var $c = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var el = (e = {}) => S(0, 0, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var tl = (e = {}) => C(-9, -1, `browser`, { text: `bank.example`, state: `secure`, ...e });

var nl = (e, t, n = {}) =>
  C(8, -2, `phone`, { state: e, text: t, label: `Alice’s phone`, labelIcon: `smartphone`, ...n });

var rl = (e = {}) => C(8, -2, `fob`, { label: `security key`, labelIcon: `key`, ...e });

var il = (e = {}) => C(0, 14, `bank`, { label: `bank.example`, labelIcon: `dollar`, ...e });

var al = (e = {}) => S(14, 3, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var ol = (e = {}) =>
  m(14, 14, { s: 3.8, h: 22, color: `slab`, glyph: `alert`, label: [`bank-login`, `.example`], ...e });

var sl = (e = {}) => C(14, 14, `tower`, { label: `mobile carrier`, labelIcon: `radio`, ...e });

var cl = (e = {}) => ({
  alice: el(e.alice),
  page: tl(e.page),
  bank: il(e.bank),
  ...(e.phone ? { phone: nl(...e.phone) } : {}),
  ...(e.fob ? { fob: rl(e.fob === !0 ? {} : e.fob) } : {}),
  ...(e.mal ? { mal: al(e.mal === !0 ? {} : e.mal) } : {}),
  ...(e.fake ? { fake: ol(e.fake === !0 ? {} : e.fake) } : {}),
  ...(e.carrier ? { carrier: sl(e.carrier === !0 ? {} : e.carrier) } : {}),
});

var ll = {
  up: _(`alice`, `bank`, [`alice`, [0.8, 0], [0.8, 14], `bank`]),
  down: _(`bank`, `alice`, [`bank`, [-0.8, 14], [-0.8, 0], `alice`]),
  bc: _(`bank`, `carrier`, [`bank`, [0, 15.2], [14, 15.2], `carrier`]),
  cp: _(`carrier`, `phone`, [`carrier`, [8, 14], `phone`]),
  cm: _(`carrier`, `mal`, [`carrier`, `mal`], { style: `dashed` }),
  bp: _(`bank`, `phone`, [`bank`, [8, 14], `phone`]),
  af: _(`alice`, `fake`, [`alice`, [6, 0], [6, 14], `fake`]),
  fb: _(`fake`, `bank`, [`fake`, [14, 15.2], [0, 15.2], `bank`]),
  runs: _(`mal`, `fake`, [`mal`, `fake`], { style: `dashed` }),
  mb: _(`mal`, `bank`, [`mal`, [14, 15.2], [0, 15.2], `bank`]),
  touch: _(`alice`, `fob`, [`alice`, [8, 0], `fob`]),
};

var ul = { up: ll.up, down: ll.down };

var dl = { ...ul, bc: ll.bc, cp: ll.cp };

var fl = { af: ll.af, fb: ll.fb, runs: ll.runs };

var pl = (e = `password`) => ({ route: [`up`], kind: `letter`, caption: e, rate: 0.6 });

var ml = { route: [`bc`, `cp`], kind: `letter`, caption: `481 920`, rate: 0.6 };

var hl = (e = `password + code`) => ({ route: [`af`, `fb`], kind: `tampered`, caption: e, rate: 0.6 });

var gl = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var _l = x({ x: 0, y: 0 }, `Scorecard: second factors`, [], {
  icon: `smartphone`,
  chart: `score`,
  rows: [
    { label: `Brute force (6 digits, a few tries)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum`, icon: `atom`, verdict: `holds` },
    { label: `Bugs`, icon: `bug`, verdict: `holds` },
    { label: `People (fake pages, prompts, help desks)`, icon: `users`, verdict: `breaks` },
    { label: `AI`, icon: `bot`, verdict: `holds` },
  ],
});

var vl = {
  id: `phishing-2fa`,
  title: `Phishing & Two-Factor`,
  summary: `SMS codes, SIM swaps, real-time phishing and the keys that stop it.`,
  minutes: 14,
  level: `beginner`,
  metrics: [`secondFactor`, `phishable`, `actsAsAlice`],
  legend: [`letter`, `sealed`, `tampered`],
  goals: [
    { text: `Why a text message is the weakest second factor`, step: 2 },
    { text: `How a fake page beats codes in real time`, step: 4 },
    { text: `Why security keys can’t be phished`, step: 8 },
    { text: `The way around every factor: the help desk`, step: 10 },
  ],
  steps: [
    {
      short: `Two factors`,
      chapter: `setup`,
      title: `A password isn’t enough`,
      body: [
        `Passwords leak from breaches, get guessed, and get typed into the wrong page. So banks ask for a second thing: something Alice <b>has</b>, usually her phone, on top of something she <b>knows</b>.`,
        `A stolen password alone should then get Mallory nowhere. This lesson is about how well each kind of second factor keeps that promise.`,
      ],
      metrics: { secondFactor: `none`, phishable: `yes`, actsAsAlice: `with the password` },
      scene: {
        entities: cl({ phone: [`code`, `—`] }),
        links: ul,
        flows: [pl(), { route: [`down`], kind: `sealed`, rate: 0.6 }],
      },
    },
    {
      short: `SMS codes`,
      chapter: `solution`,
      title: `A code by text message`,
      body: [
        `The simplest second factor: after the password, the bank texts Alice a 6-digit code to type in. A guess has a 1 in 1,000,000 chance, and the bank allows only a few tries.`,
        `Mallory with Alice’s password now also needs Alice’s phone, or at least her phone number. That turns out to be the weak spot.`,
      ],
      changes: [`+ a code by text message`],
      metrics: { secondFactor: `SMS code`, actsAsAlice: `no` },
      scene: { entities: { ...cl({ phone: [`sms`, `481 920`], carrier: !0 }) }, links: dl, flows: [pl(), ml] },
    },
    {
      short: `SIM swap`,
      chapter: `problem`,
      title: `Taking the phone number`,
      body: [
        `A phone number belongs to the mobile carrier, not the phone. Mallory calls the carrier, pretends to be Alice, and asks for her number on a new SIM card. Now Alice’s texts, codes included, arrive on Mallory’s phone.`,
        `On 30 August 2019 attackers hijacked the phone number linked to the Twitter account of Twitter’s own chief executive, Jack Dorsey, and used Twitter’s tweet-by-text feature to post offensive tweets from it.`,
      ],
      changes: [`~ Alice’s number, on Mallory’s SIM`],
      metrics: { actsAsAlice: `yes` },
      scene: {
        entities: {
          ...cl({
            phone: [`sms`, `no signal`],
            mal: { tags: [$c(`gets Alice’s texts`, `red`, `smartphone`)] },
            carrier: { tags: [$c(`“I’m Alice, new SIM”`, `red`, `users`)] },
          }),
        },
        links: { ...ul, bc: ll.bc, cm: ll.cm },
        flows: [{ route: [`bc`, `cm`], kind: `letter`, caption: `481 920`, rate: 0.6 }],
      },
    },
    {
      short: `Authenticator`,
      chapter: `solution`,
      title: `Codes made on the phone`,
      body: [
        `An <b>authenticator app</b> needs no phone network. When Alice sets it up, the bank and the app share a secret once, by QR code. After that, both compute the code from the secret and the clock.`,
        `Every 30 seconds: code = HMAC(secret, current 30-second count), usually 6 digits. Moving Alice’s number gets Mallory nothing, because the code never travels by text.`,
      ],
      changes: [`~ an authenticator app instead of texts`],
      metrics: { secondFactor: `app code`, actsAsAlice: `no` },
      scene: {
        entities: {
          ...cl({ phone: [`code`, `481 920`] }),
          card: gl(
            `A time-based code (TOTP)`,
            [
              `shared once: a secret, by QR code`,
              `15 June 2026, 09:14:30 UTC → step 59,383,829`,
              `HMAC(secret, 59,383,829) → 481 920`,
              `= nothing sent to the phone`,
            ],
            `timer`,
          ),
        },
        links: ul,
        flows: [pl(`password + 481 920`), { route: [`down`], kind: `sealed`, rate: 0.6 }],
      },
    },
    {
      short: `Real-time`,
      chapter: `problem`,
      title: `A fake page that passes it all on`,
      body: [
        `Mallory texts Alice a link to bank-login.example, a copy of the bank’s page, with a padlock of its own. Alice types her password and her code; Mallory’s server types them into the real bank within seconds, before the code expires, and keeps the session cookie.`,
        `In August 2022 this caught employees at Twilio and many other firms: Group-IB counted over 130 organisations hit by the same campaign.`,
      ],
      changes: [`+ Mallory’s fake login page`],
      metrics: { phishable: `yes`, actsAsAlice: `yes` },
      scene: {
        entities: {
          ...cl({
            phone: [`code`, `481 920`],
            page: { text: `bank-login.example` },
            mal: { tags: [$c(`relays it in seconds`, `red`, `zap`)] },
            fake: !0,
          }),
        },
        links: fl,
        flows: [hl()],
      },
    },
    {
      short: `Push`,
      chapter: `technique`,
      title: `Approve on the phone`,
      body: [
        `Typing codes is a chore, so many services send a <b>push prompt</b> instead: the bank’s app pops up “Sign in? Approve or Deny”, and one tap finishes the login.`,
        `It’s faster for Alice. It also means the decision is a single tap on whatever prompt arrives, whoever caused it.`,
      ],
      changes: [`~ a push prompt instead of a code`],
      metrics: { secondFactor: `push prompt`, phishable: `yes`, actsAsAlice: `no` },
      scene: {
        entities: { ...cl({ phone: [`push`, `Leeds, 09:14`] }) },
        links: { ...ul, bp: ll.bp },
        flows: [pl(), { route: [`bp`], kind: `ping`, caption: `approve?`, rate: 0.6, bounce: !0 }],
      },
    },
    {
      short: `Push fatigue`,
      chapter: `problem`,
      title: `Ask until they say yes`,
      body: [
        `With the password, Mallory can trigger prompt after prompt, late at night. In September 2022 an attacker did this to an Uber contractor and, by the attacker’s own account, messaged them on WhatsApp posing as Uber IT, saying the prompts would stop once one was accepted.`,
        `The contractor eventually tapped Approve, and the attacker was inside Uber’s systems. Uber said it believed the attacker was linked to the Lapsus$ group.`,
      ],
      changes: [`+ prompt after prompt`],
      metrics: { actsAsAlice: `yes` },
      scene: {
        entities: {
          ...cl({ phone: [`push`, `Leeds, 01:42`], mal: { tags: [$c(`“IT here: just accept”`, `red`, `message`)] } }),
          card: gl(
            `Uber, September 2022`,
            [
              `! a stolen password`,
              `! a flood of push prompts`,
              `! “IT support” on WhatsApp, says the attacker`,
              `! one tap: Approve`,
            ],
            `bell`,
          ),
        },
        links: { mb: ll.mb, bp: ll.bp },
        flows: [
          { route: [`mb`], kind: `tampered`, caption: `login again`, rate: 1.4 },
          { route: [`bp`], kind: `ping`, caption: `approve?`, rate: 1.4 },
        ],
      },
    },
    {
      short: `Number matching`,
      chapter: `solution`,
      title: `Type the number on the screen`,
      body: [
        `Number matching stops blind approvals: the login screen shows two digits, and the phone asks Alice to type them. A prompt she didn’t start has no number in front of her. Microsoft made it compulsory in its Authenticator app in May 2023.`,
        `It doesn’t stop a fake page that relays everything live: Mallory just shows Alice the number.`,
      ],
      changes: [`~ number matching`],
      metrics: { secondFactor: `push + number`, actsAsAlice: `no` },
      scene: {
        entities: {
          ...cl({ phone: [`match`, `47`], page: { tags: [$c(`enter 47 on your phone`, `paper`, `hash`)] } }),
        },
        links: { ...ul, bp: ll.bp },
        flows: [pl(), { route: [`bp`], kind: `ping`, caption: `47?`, rate: 0.6, bounce: !0 }],
      },
    },
    {
      short: `Security keys`,
      chapter: `solution`,
      title: `A key that checks the address`,
      body: [
        `A <b>security key</b> doesn’t show Alice anything to copy. The browser tells it which site is asking, and the key signs a fresh challenge together with that address, using a key pair it made just for that site.`,
        `On Mallory’s page the address is bank-login.example. The key has nothing for that site, and even a relayed signature names the wrong address, so the real bank rejects it.`,
      ],
      changes: [`~ a security key, bound to the site’s address`],
      metrics: { secondFactor: `security key`, phishable: `no`, actsAsAlice: `no` },
      scene: {
        entities: {
          ...cl({
            fob: { state: `lit` },
            page: { text: `bank-login.example` },
            mal: { tags: [$c(`signature for the wrong site`, `green`, `ban`)] },
            fake: !0,
          }),
          card: gl(
            `What the key signs`,
            [
              `challenge: 8c41e7… (fresh each time)`,
              `site: bank-login.example`,
              `! the real bank expects bank.example`,
              `= rejected`,
            ],
            `key`,
          ),
        },
        links: { ...fl, touch: ll.touch },
        flows: [{ route: [`touch`], kind: `key`, rate: 0.6 }, hl(`signed for the wrong site`)],
      },
    },
    {
      short: `Cloudflare`,
      chapter: `insight`,
      title: `Same attack, same week`,
      body: [
        `The campaign that hit Twilio also targeted Cloudflare. Three Cloudflare employees typed their passwords into the fake page, but the company used security keys, and the attackers got no further.`,
        `Google had found the same: after requiring security keys for its 85,000-plus employees from early 2017, it had no reported takeovers of their work accounts.`,
      ],
      changes: [],
      metrics: { phishable: `no` },
      scene: {
        entities: {
          ...cl({ fob: { state: `lit` }, page: { text: `bank-login.example` }, mal: !0, fake: !0 }),
          card: gl(
            `August 2022, one campaign`,
            [
              `! Twilio: codes typed in, systems entered`,
              `= Cloudflare: 3 passwords typed in`,
              `= security keys: no way through`,
            ],
            `shieldCheck`,
          ),
        },
        links: { ...fl, touch: ll.touch },
        flows: [hl(`password only`)],
      },
    },
    {
      short: `Help desk`,
      chapter: `problem`,
      title: `The way around every factor`,
      body: [
        `Every factor has a reset: people lose phones and keys, and someone has to let them back in. In September 2023 attackers said they had found an MGM Resorts employee on LinkedIn, rung MGM’s IT help desk pretending to be them, and talked their way into the account.`,
        `Hotel systems went down across the company, and MGM told US regulators it expected a hit of about $100 million to its quarterly earnings. Recovery needs checks as strong as the login itself.`,
      ],
      changes: [`+ a call to the help desk`],
      metrics: { secondFactor: `reset by phone call`, actsAsAlice: `yes` },
      scene: {
        entities: {
          ...cl({
            mal: { tags: [$c(`“I’ve lost my phone”`, `red`, `message`)] },
            bank: { tags: [$c(`help desk: reset done`, `red`, `users`)] },
          }),
          card: gl(
            `MGM Resorts, September 2023`,
            [
              `! an employee’s name, from LinkedIn (say the attackers)`,
              `! one call to the IT help desk`,
              `! about $100 million off quarterly earnings`,
            ],
            `building`,
          ),
        },
        links: { mb: ll.mb },
        flows: [{ route: [`mb`], kind: `tampered`, caption: `reset my login`, rate: 0.6, bounce: !0 }],
      },
    },
    {
      short: `Ranking`,
      chapter: `tradeoff`,
      title: `Not all second factors are equal`,
      body: [
        `Any second factor beats none: it stops the stolen-password attacks that are by far the most common. But only factors that check the site’s address stop a real-time fake page.`,
        `Text messages also fail to SIM swaps, codes and push prompts fail to relays, and every one of them is only as strong as its reset process.`,
      ],
      changes: [],
      metrics: { secondFactor: `security key`, phishable: `no` },
      scene: {
        entities: {
          ...cl({ fob: !0 }),
          card: gl(`What each one stops`, [], `listOrdered`, {
            chart: `bars`,
            bars: [
              { label: `text message`, to: 0.25, tone: `red`, note: `stolen passwords only` },
              { label: `app code`, to: 0.45, tone: `amber`, note: `+ SIM swaps` },
              { label: `push + number`, to: 0.6, tone: `amber`, note: `+ blind approvals` },
              { label: `security key, passkey`, to: 1, tone: `green`, note: `+ fake pages`, bold: !0 },
            ],
          }),
        },
        links: { ...ul, touch: ll.touch },
        flows: [{ route: [`touch`], kind: `key`, rate: 0.6 }, pl(), { route: [`down`], kind: `sealed`, rate: 0.6 }],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `A second factor turns a stolen password into a dead end, but texts can be redirected with a SIM swap, codes and prompts can be relayed by a fake page in real time, and push prompts can be approved out of tiredness. Security keys and passkeys check the site’s address, so a fake page gets nothing, and the help desk becomes the target instead.`,
        `The scorecard: brute force, quantum computers, bugs and AI barely touch it; people typing codes into fake pages, approving prompts and resetting accounts on the phone break it.`,
      ],
      metrics: { secondFactor: `security key`, phishable: `no`, actsAsAlice: `no` },
      scene: {
        entities: { ...cl({ fob: { state: `lit` } }), card: _l },
        links: { ...ul, touch: ll.touch },
        flows: [{ route: [`touch`], kind: `key`, rate: 0.6 }, pl(), { route: [`down`], kind: `sealed`, rate: 0.6 }],
      },
    },
  ],
};

var yl = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var bl = (e = {}) => S(0, 0, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var xl = (e = {}) => C(-9, -1, `browser`, { text: `bank.example`, state: `secure`, ...e });

var Sl = (e = {}) =>
  C(11, -2, `phone`, {
    state: `passkey`,
    text: `bank.example`,
    label: `Alice’s phone`,
    labelIcon: `smartphone`,
    ...e,
  });

var Cl = (e = {}) => C(0, 14, `bank`, { label: `bank.example`, labelIcon: `dollar`, ...e });

var wl = (e = {}) => S(14, 3, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var Tl = (e = {}) =>
  m(14, 14, { s: 3.8, h: 22, color: `slab`, glyph: `alert`, label: [`bank-login`, `.example`], ...e });

var El = (e = {}) => ({
  alice: bl(e.alice),
  page: xl(e.page),
  phone: Sl(e.phone),
  bank: Cl(e.bank),
  ...(e.mal ? { mal: wl(e.mal === !0 ? {} : e.mal) } : {}),
  ...(e.fake ? { fake: Tl(e.fake === !0 ? {} : e.fake) } : {}),
});

var Dl = {
  up: _(`alice`, `bank`, [`alice`, [0.8, 0], [0.8, 14], `bank`]),
  down: _(`bank`, `alice`, [`bank`, [-0.8, 14], [-0.8, 0], `alice`]),
  touch: _(`alice`, `phone`, [`alice`, [11, 0], `phone`]),
  pb: _(`phone`, `bank`, [`phone`, [11, 14], `bank`]),
  af: _(`alice`, `fake`, [`alice`, [6, 0], [6, 14], `fake`]),
  fb: _(`fake`, `bank`, [`fake`, [14, 15.2], [0, 15.2], `bank`]),
  runs: _(`mal`, `fake`, [`mal`, `fake`], { style: `dashed` }),
  leak: _(`bank`, `mal`, [`bank`, [14, 14], `mal`], { style: `dashed` }),
  near: _(`page`, `phone`, [`page`, [-9, -6], [11, -6], `phone`], { style: `dashed` }),
};

var Ol = { up: Dl.up, down: Dl.down };

var kl = { ...Ol, touch: Dl.touch, pb: Dl.pb };

var Al = { route: [`down`], kind: `letter`, caption: `challenge 8c41e7…`, rate: 0.6 };

var jl = { route: [`pb`], kind: `key`, caption: `signed`, rate: 0.6 };

var Ml = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Nl = x({ x: 0, y: 0 }, `Scorecard: passkeys`, [], {
  icon: `fingerprint`,
  chart: `score`,
  rows: [
    { label: `Brute force`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (today’s signatures would need replacing)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs`, icon: `bug`, verdict: `holds` },
    { label: `People (account recovery)`, icon: `users`, verdict: `bends` },
    { label: `AI`, icon: `bot`, verdict: `holds` },
  ],
});

var Pl = {
  id: `passkeys`,
  title: `Passkeys`,
  summary: `A key pair per site: nothing to steal from the server and nothing to phish.`,
  minutes: 11,
  level: `beginner`,
  metrics: [`stored`, `phishable`, `actsAsAlice`],
  legend: [`letter`, `key`, `tampered`],
  goals: [
    { text: `What a passkey is, and what the site keeps`, step: 1 },
    { text: `Why a stolen database and a fake page both get nothing`, step: 3 },
    { text: `Synced passkeys and signing in on another device`, step: 7 },
    { text: `Where the weak spot moved to`, step: 9 },
  ],
  steps: [
    {
      short: `Shared secrets`,
      chapter: `setup`,
      title: `Passwords are shared secrets`,
      body: [
        `A password, and a code too, is a secret both sides know. The bank stores something that can check it, and Alice types it into whatever page asks.`,
        `So it can leak from the bank’s side, as RockYou and LinkedIn showed, or be typed into Mallory’s page, as the last lesson showed. A <b>passkey</b> removes the shared secret altogether.`,
      ],
      metrics: { stored: `a password hash`, phishable: `yes`, actsAsAlice: `with the password` },
      scene: {
        entities: El({ phone: { state: `code`, text: `—` } }),
        links: Ol,
        flows: [
          { route: [`up`], kind: `letter`, caption: `password`, rate: 0.6 },
          { route: [`down`], kind: `sealed`, rate: 0.6 },
        ],
      },
    },
    {
      short: `Key pair`,
      chapter: `solution`,
      title: `A key pair for one site`,
      body: [
        `When Alice creates a passkey, her phone makes a brand-new key pair just for bank.example, the signatures of module 03. The bank receives only the public key.`,
        `The private key stays in the phone’s security chip and never leaves it. Another site gets a different pair, so nothing is reused anywhere.`,
      ],
      changes: [`+ a key pair for bank.example`],
      metrics: { stored: `a public key`, phishable: `—`, actsAsAlice: `no` },
      scene: {
        entities: {
          ...El({
            phone: { tags: [yl(`private key: stays here`, `green`, `key`)] },
            bank: { tags: [yl(`public key only`, `paper`, `key`)] },
          }),
        },
        links: { pb: Dl.pb, touch: Dl.touch },
        flows: [{ route: [`pb`], kind: `key`, caption: `public key`, rate: 0.6 }],
      },
    },
    {
      short: `Signing in`,
      chapter: `technique`,
      title: `Sign a fresh challenge`,
      body: [
        `To log in, the bank sends a random challenge. The phone asks for Alice’s fingerprint, then signs the challenge together with the address of the page that asked, bank.example.`,
        `The bank checks the signature with the public key it stored. A new challenge every time means an old signature is worthless.`,
      ],
      changes: [`~ challenge, fingerprint, signature`],
      metrics: { phishable: `no` },
      scene: {
        entities: {
          ...El(),
          card: Ml(
            `What the phone signs`,
            [`challenge: 8c41e7… (new every login)`, `site: bank.example`, `= signature checked with the public key`],
            `fingerprint`,
          ),
        },
        links: kl,
        flows: [Al, { route: [`touch`], kind: `ping`, caption: `fingerprint`, rate: 0.6 }, jl],
      },
    },
    {
      short: `Nothing to steal`,
      chapter: `insight`,
      title: `A stolen database is useless`,
      body: [
        `Suppose Mallory copies the bank’s whole login table. It holds public keys: they can check signatures, not make them. There is nothing to crack and nothing to try on other sites.`,
        `Compare the first lesson of this module, where a stolen table was the start of everything.`,
      ],
      changes: [`+ Mallory, with a copy of the table`],
      metrics: { stored: `a public key`, actsAsAlice: `no` },
      scene: {
        entities: { ...El({ mal: { tags: [yl(`public keys: nothing to use`, `green`, `ban`)] } }) },
        links: { ...Ol, leak: Dl.leak },
        flows: [{ route: [`leak`], kind: `malware`, caption: `the login table`, rate: 0.6 }],
      },
    },
    {
      short: `Nothing to phish`,
      chapter: `insight`,
      title: `A fake page gets nothing`,
      body: [
        `Alice follows a link to bank-login.example. Her phone has no passkey for that address, so it offers none. There’s no password for her to type in by mistake.`,
        `Even if Mallory relays the bank’s challenge, the browser puts the page’s real address in what gets signed, so the bank rejects it. The check is done by software, not by Alice’s eyes.`,
      ],
      changes: [`+ Mallory’s fake page`],
      metrics: { phishable: `no`, actsAsAlice: `no` },
      scene: {
        entities: {
          ...El({
            page: { text: `bank-login.example` },
            phone: { text: `no passkey here` },
            mal: { tags: [yl(`nothing to relay`, `green`, `ban`)] },
            fake: !0,
          }),
        },
        links: { af: Dl.af, fb: Dl.fb, runs: Dl.runs },
        flows: [{ route: [`af`, `fb`], kind: `tampered`, caption: `challenge?`, rate: 0.6 }],
      },
    },
    {
      short: `Fingerprint`,
      chapter: `technique`,
      title: `The fingerprint stays on the phone`,
      body: [
        `The fingerprint or face scan never goes to the bank. It only unlocks the private key inside the phone, the way a PIN would.`,
        `So a thief with Alice’s phone still needs her finger, face or PIN, and the bank never holds anything biometric that could leak.`,
      ],
      changes: [],
      metrics: {},
      scene: {
        entities: {
          ...El({ phone: { tags: [yl(`fingerprint: checked here`, `green`, `fingerprint`)] } }),
          card: Ml(
            `What crosses the network`,
            [`= challenge in, signature out`, `# not the fingerprint`, `# not the private key`],
            `fingerprint`,
          ),
        },
        links: kl,
        flows: [Al, jl],
      },
    },
    {
      short: `Arrival`,
      chapter: `technique`,
      title: `From standard to everyday`,
      body: [
        `Passkeys are built on the FIDO and WebAuthn standards behind security keys. On 5 May 2022 Apple, Google and Microsoft committed to supporting them; Apple shipped them in iOS 16 that September, and Google offered them for Google accounts from May 2023.`,
        `By May 2024 Google said over 400 million Google accounts had used them, and in October 2026 the FIDO Alliance estimated 7 billion passkeys in use worldwide.`,
      ],
      changes: [],
      metrics: {},
      scene: {
        entities: {
          ...El(),
          card: Ml(
            `Passkeys arrive`,
            [
              `May 2022: Apple, Google, Microsoft commit`,
              `Sept 2022: iOS 16`,
              `May 2023: Google accounts`,
              `May 2024: 400 million+ Google accounts`,
              `= Oct 2026: about 7 billion passkeys`,
            ],
            `clock`,
          ),
        },
        links: kl,
        flows: [Al, jl],
      },
    },
    {
      short: `Synced`,
      chapter: `tradeoff`,
      title: `Synced or kept on one device`,
      body: [
        `Most passkeys sync through Apple’s or Google’s password manager, encrypted end to end, so a new phone has them all. Losing a phone no longer means losing the account.`,
        `The price: the account that syncs them becomes the key to everything, so it needs the strongest protection Alice has. Passkeys on a security key never leave it, but then she needs a spare key.`,
      ],
      changes: [`~ synced to Alice’s other devices`],
      metrics: {},
      scene: {
        entities: {
          ...El({ phone: { tags: [yl(`synced, end to end`, `paper`, `refresh`)] } }),
          card: Ml(
            `Two kinds`,
            [
              `synced: survives a lost phone`,
              `! the sync account guards everything`,
              `device-bound: never copied`,
              `! needs a spare key`,
            ],
            `refresh`,
          ),
        },
        links: kl,
        flows: [jl],
      },
    },
    {
      short: `Another device`,
      chapter: `technique`,
      title: `Signing in on someone else’s computer`,
      body: [
        `On a library computer with no passkey, the login page shows a QR code. Alice scans it with her phone, which signs in for that computer.`,
        `Before it does, the phone checks over Bluetooth that the computer is physically nearby. A fake page on the other side of the world can show a QR code, but it can’t be within a few metres.`,
      ],
      changes: [`~ a QR code and a Bluetooth check`],
      metrics: {},
      scene: {
        entities: {
          ...El({
            page: { tags: [yl(`scan to sign in`, `paper`, `scan`)] },
            phone: { tags: [yl(`nearby? yes`, `green`, `radio`)] },
          }),
        },
        links: { ...Ol, near: Dl.near, pb: Dl.pb },
        flows: [{ route: [`near`], kind: `ping`, caption: `Bluetooth`, rate: 0.8, bounce: !0 }, jl],
      },
    },
    {
      short: `Recovery`,
      chapter: `problem`,
      title: `The weak spot moves to recovery`,
      body: [
        `If Alice loses every device, she has to get back in some other way: an email link, a text code, a call to support. Those are the old weak points, and attackers go straight for them, as the MGM help desk call showed.`,
        `A passkey is only as strong as the way back in. Two devices, or a spare security key, mean she rarely needs that route.`,
      ],
      changes: [`+ “I’ve lost my phone”`],
      metrics: { actsAsAlice: `via recovery` },
      scene: {
        entities: {
          ...El({
            mal: { tags: [yl(`“I’ve lost my phone”`, `red`, `message`)] },
            bank: { tags: [yl(`recovery: email + code`, `amber`, `mail`)] },
          }),
        },
        links: { ...Ol, leak: _(`mal`, `bank`, [`mal`, [14, 14], `bank`]) },
        flows: [{ route: [`leak`], kind: `tampered`, caption: `reset my passkey`, rate: 0.6, bounce: !0 }],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `A passkey is a key pair made for one site. The site keeps only the public key, and the phone signs a fresh challenge together with the page’s real address, unlocked by a fingerprint that never leaves it. A stolen database and a fake page both get nothing; recovery is where attackers go next.`,
        `The scorecard: brute force and bugs get nowhere, a large quantum computer would break today’s signatures so the algorithms will need replacing, and account recovery bends it.`,
      ],
      metrics: { stored: `a public key`, phishable: `no`, actsAsAlice: `no` },
      scene: { entities: { ...El(), card: Nl }, links: kl, flows: [Al, jl] },
    },
  ],
};

var Fl = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Il = (e = {}) => S(0, 0, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var Ll = (e = {}) => C(-9, -1, `browser`, { text: `accounts.google.com`, state: `secure`, ...e });

var Rl = (e = {}) => m(0, 14, { s: 3.4, h: 24, color: `slab`, glyph: `package`, label: [`Photo`, `printer`], ...e });

var zl = (e = {}) => m(12, 10, { s: 3.4, h: 26, color: `slab`, glyph: `idCard`, label: [`Google`, `account`], ...e });

var Bl = (e = {}) => S(14, -6, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var Vl = (e = {}) => ({
  alice: Il(e.alice),
  page: Ll(e.page),
  app: Rl(e.app),
  google: zl(e.google),
  ...(e.mal ? { mal: Bl(e.mal === !0 ? {} : e.mal) } : {}),
});

var Hl = {
  up: _(`alice`, `app`, [`alice`, [0.8, 0], [0.8, 14], `app`]),
  down: _(`app`, `alice`, [`app`, [-0.8, 14], [-0.8, 0], `alice`]),
  ag: _(`alice`, `google`, [`alice`, [12, 0], `google`]),
  back: _(`app`, `google`, [`app`, [12, 14], `google`]),
  leak: _(`google`, `mal`, [`google`, [14, 10], `mal`], { style: `dashed` }),
  use: _(`mal`, `google`, [`mal`, [14, 10], `google`]),
};

var Ul = { up: Hl.up, down: Hl.down };

var Wl = { ...Ul, ag: Hl.ag, back: Hl.back };

var Gl = (e = `allow photos?`) => ({ route: [`ag`], kind: `letter`, caption: e, rate: 0.6, bounce: !0 });

var Kl = (e = `code + app secret`) => ({ route: [`back`], kind: `key`, caption: e, rate: 0.6, bounce: !0 });

var ql = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Jl = x({ x: 0, y: 0 }, `Scorecard: logging in with another account`, [], {
  icon: `idCard`,
  chart: `score`,
  rows: [
    { label: `Brute force`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (signed ID tokens)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (loose redirect checks)`, icon: `bug`, verdict: `bends` },
    { label: `People (allowing a fake app)`, icon: `users`, verdict: `breaks` },
    { label: `AI`, icon: `bot`, verdict: `holds` },
  ],
});

var Yl = {
  id: `oauth`,
  title: `Log in with Google`,
  summary: `OAuth and OpenID Connect, and the redirect bugs that leak accounts.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`appGets`, `phishable`, `actsAsAlice`],
  legend: [`letter`, `key`, `tampered`],
  goals: [
    { text: `Why apps stopped asking for your password`, step: 1 },
    { text: `The redirect, the code and the token`, step: 2 },
    { text: `How a loose redirect leaks the code, and how PKCE stops it`, step: 4 },
    { text: `The consent screen as a phishing page`, step: 8 },
  ],
  steps: [
    {
      short: `The old way`,
      chapter: `problem`,
      title: `Give the app your password?`,
      body: [
        `Alice wants a photo printing app to fetch her pictures from her Google account. Early apps simply asked for the account password and logged in as her.`,
        `Then the app could read her mail, change her password and keep doing so for ever. The only way to cut it off was to change the password, which cut off every other app too.`,
      ],
      metrics: { appGets: `your password`, phishable: `yes`, actsAsAlice: `if the app leaks` },
      scene: {
        entities: { ...Vl({ app: { tags: [Fl(`has Alice’s password`, `red`, `key`)] } }) },
        links: { ...Ul, back: Hl.back },
        flows: [
          { route: [`up`], kind: `letter`, caption: `Google password`, rate: 0.6 },
          { route: [`back`], kind: `tampered`, caption: `log in as Alice`, rate: 0.6 },
        ],
      },
    },
    {
      short: `Ask Google`,
      chapter: `solution`,
      title: `Let Google ask Alice`,
      body: [
        `<b>OAuth 2.0</b>, published in 2012, turns this round. The app sends Alice to Google, where she is already logged in, and Google asks her: “Photo printer wants to see your photos. Allow?”`,
        `If she allows it, Google gives the app a <b>token</b> that can do that one thing. Her password never goes near the app.`,
      ],
      changes: [`~ Google asks; the app gets a limited token`],
      metrics: { appGets: `a limited token`, actsAsAlice: `no` },
      scene: {
        entities: { ...Vl({ page: { tags: [Fl(`Photo printer: see photos?`, `paper`, `check`)] } }) },
        links: Wl,
        flows: [{ route: [`down`], kind: `letter`, caption: `go to Google`, rate: 0.6 }, Gl()],
      },
    },
    {
      short: `The code`,
      chapter: `technique`,
      title: `A code in the browser, a token behind it`,
      body: [
        `Google sends Alice’s browser back to an address the app registered in advance, carrying a one-time <b>code</b> that expires in minutes.`,
        `The app swaps the code, plus its own secret, for the token over a direct connection to Google. The token itself never passes through Alice’s browser.`,
      ],
      changes: [`+ the one-time code`],
      metrics: {},
      scene: {
        entities: {
          ...Vl(),
          card: ql(
            `The authorisation code flow`,
            [
              `1: app → Google, via Alice’s browser`,
              `2: Alice allows; browser → app with code=Q3x…`,
              `3: app → Google: code + app secret`,
              `= 4: Google → app: token (photos only)`,
            ],
            `listOrdered`,
          ),
        },
        links: Wl,
        flows: [{ route: [`up`], kind: `letter`, caption: `code=Q3x…`, rate: 0.6 }, Kl()],
      },
    },
    {
      short: `Scopes`,
      chapter: `technique`,
      title: `Only what was allowed`,
      body: [
        `The token carries its <b>scopes</b>: read photos, not read mail, not change settings. Google refuses anything outside them, and the token expires after an hour or so.`,
        `Alice can revoke one app from her Google account settings at any time, without changing her password or touching any other app.`,
      ],
      changes: [`~ scopes: photos, read only`],
      metrics: { appGets: `photos only` },
      scene: {
        entities: {
          ...Vl({ google: { tags: [Fl(`scope: photos.read`, `green`, `check`)] } }),
          card: ql(
            `The token can`,
            [`= read photos`, `# not read mail`, `# not change the password`, `= be revoked by Alice, alone`],
            `key`,
          ),
        },
        links: Wl,
        flows: [{ route: [`back`], kind: `key`, caption: `photos, please`, rate: 0.6, bounce: !0 }],
      },
    },
    {
      short: `Redirects`,
      chapter: `problem`,
      title: `A code sent to the wrong address`,
      body: [
        `Everything depends on Google sending the code to the app’s real address. If it only checks that the address starts with the right site, Mallory can craft a sign-in link that bounces the code to a page she controls.`,
        `It has happened to big sites. In February 2014 Egor Homakov showed that GitHub’s check could be fooled by adding “/../” to the return address; chained with a second bug, it let him steal sign-in codes and reach private code. GitHub fixed it and paid him $4,000.`,
      ],
      changes: [`~ a loose check on the return address`],
      metrics: { actsAsAlice: `with the code` },
      scene: {
        entities: {
          ...Vl({
            mal: { tags: [Fl(`receives Alice’s code`, `red`, `key`)] },
            google: { tags: [Fl(`starts with photo-app? fine`, `red`, `alert`)] },
          }),
        },
        links: { ...Wl, leak: Hl.leak },
        flows: [Gl(`sign in`), { route: [`leak`], kind: `tampered`, caption: `code=Q3x…`, rate: 0.6 }],
      },
    },
    {
      short: `PKCE`,
      chapter: `solution`,
      title: `A secret only the real app knows`,
      body: [
        `<b>PKCE</b> (2015) makes a stolen code useless. For each sign-in the app makes a random secret, sends only its SHA-256 hash at the start, and must show the secret itself to swap the code for a token.`,
        `Mallory has the code but not the secret, and the hash can’t be run backwards. Phone apps and web pages, which can’t keep a fixed secret hidden, depend on it.`,
      ],
      changes: [`~ PKCE: a fresh secret per sign-in`],
      metrics: { actsAsAlice: `no` },
      scene: {
        entities: {
          ...Vl({ mal: { tags: [Fl(`code, no secret: refused`, `green`, `ban`)] } }),
          card: ql(
            `PKCE, one sign-in`,
            [
              `secret: k9Ff2…(43 random characters)`,
              `start: send SHA-256(secret) = 7Hq1…`,
              `swap: code + k9Ff2…`,
              `= Google checks the hash: only the app can`,
            ],
            `hash`,
          ),
        },
        links: { ...Wl, use: Hl.use },
        flows: [Kl(`code + k9Ff2…`), { route: [`use`], kind: `tampered`, caption: `code, no secret`, rate: 0.6 }],
      },
    },
    {
      short: `Exact match`,
      chapter: `solution`,
      title: `Exactly this address`,
      body: [
        `The other half of the fix is strictness: the return address must match the registered one character for character, with no wildcards and no “starts with”.`,
        `The current best-practice rules for OAuth, published in January 2025, require both: exact matching and PKCE.`,
      ],
      changes: [`~ exact match on the return address`],
      metrics: {},
      scene: {
        entities: {
          ...Vl({ google: { tags: [Fl(`exact match only`, `green`, `check`)] } }),
          card: ql(
            `Return address checks`,
            [`! starts with photo-app.example`, `= equals photo-app.example/callback`, `= plus PKCE`],
            `check`,
          ),
        },
        links: Wl,
        flows: [Gl(`sign in`), Kl()],
      },
    },
    {
      short: `Log in with`,
      chapter: `technique`,
      title: `Who Alice is: OpenID Connect`,
      body: [
        `OAuth hands out access; it doesn’t say who the user is. “Log in with Google” uses <b>OpenID Connect</b> (2014), which adds an <b>ID token</b>: a statement signed by Google saying who signed in, for which app, and until when.`,
        `The app must check all three: Google’s signature, that the token was made for this app and not another, and that it hasn’t expired.`,
      ],
      changes: [`+ an ID token`],
      metrics: { appGets: `who Alice is + photos` },
      scene: {
        entities: {
          ...Vl({ app: { tags: [Fl(`ID token: checked`, `green`, `fileKey`)] } }),
          card: ql(
            `An ID token`,
            [`user: 1083… (Alice)`, `for: Photo printer`, `issued 09:14, expires 10:14`, `= signed by Google`],
            `fileKey`,
          ),
        },
        links: Wl,
        flows: [Kl(`code`), { route: [`down`], kind: `sealed`, caption: `welcome, Alice`, rate: 0.6 }],
      },
    },
    {
      short: `Consent phishing`,
      chapter: `problem`,
      title: `A real consent screen for a fake app`,
      body: [
        `On 3 May 2017 emails invited people to open a shared “Google Docs” file. The link led to Google’s real consent screen, for an app someone had simply named Google Docs, asking to read and send their email.`,
        `People who allowed it emailed the same invitation to all their contacts. Google stopped it within about an hour and said fewer than 0.1% of Gmail users were affected, up to about a million accounts.`,
      ],
      changes: [`~ the app is Mallory’s, named “Google Docs”`],
      metrics: { appGets: `read and send email`, phishable: `yes`, actsAsAlice: `yes` },
      scene: {
        entities: {
          ...Vl({
            app: { glyph: `alert`, label: [`“Google`, `Docs”`], tags: [Fl(`read + send your mail`, `red`, `mail`)] },
            mal: !0,
          }),
          card: ql(
            `3 May 2017`,
            [
              `! a real Google consent screen`,
              `! a fake app called “Google Docs”`,
              `! spread to every contact`,
              `# stopped in about an hour`,
            ],
            `mail`,
          ),
        },
        links: Wl,
        flows: [Gl(`allow mail?`), Kl(`code`)],
      },
    },
    {
      short: `Stolen tokens`,
      chapter: `problem`,
      title: `Tokens are passwords too`,
      body: [
        `A token skips the password and the second factor, so tokens stored by an app are a target in themselves. In August 2025 attackers took the tokens that the Drift chat tool, owned by Salesloft, held for its customers’ Salesforce accounts.`,
        `From 8 to 18 August they used them to copy data out of customers’ Salesforce systems, no logins required. Google’s threat intelligence team said more than 700 organisations were potentially affected.`,
      ],
      changes: [`+ Mallory, with stolen tokens`],
      metrics: { appGets: `photos only`, actsAsAlice: `with a stolen token` },
      scene: {
        entities: {
          ...Vl({ mal: { tags: [Fl(`uses stolen tokens`, `red`, `key`)] } }),
          card: ql(
            `Salesloft Drift, August 2025`,
            [
              `! tokens stolen from one integration`,
              `! 700+ organisations potentially affected`,
              `# no password, no second factor`,
            ],
            `database`,
          ),
        },
        links: { ...Wl, use: Hl.use },
        flows: [{ route: [`use`], kind: `tampered`, caption: `token`, rate: 0.7, bounce: !0 }],
      },
    },
    {
      short: `The fixes`,
      chapter: `solution`,
      title: `Read the screen, prune the list`,
      body: [
        `For Alice: read what the consent screen asks for (a photo app has no reason to send email) and remove apps she no longer uses from her account settings. For companies: allow only approved apps.`,
        `For the people building apps: PKCE, exact return addresses, short-lived tokens, and stored tokens protected as carefully as passwords.`,
      ],
      changes: [`~ fewer apps, narrower scopes`],
      metrics: { appGets: `photos only`, phishable: `only if Alice allows it`, actsAsAlice: `no` },
      scene: {
        entities: {
          ...Vl({ page: { tags: [Fl(`3 apps connected`, `paper`, `listChecks`)] } }),
          card: ql(
            `Fewer ways in`,
            [
              `= read the consent screen`,
              `= remove apps you don’t use`,
              `= companies: approved apps only`,
              `= builders: PKCE, exact match, short tokens`,
            ],
            `shieldCheck`,
          ),
        },
        links: Wl,
        flows: [Gl(), Kl()],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `OAuth lets an app into one part of Alice’s account without her password: Google asks her, sends a one-time code back to the app’s exact address, and the app swaps it, with PKCE, for a limited token. OpenID Connect adds a signed ID token saying who she is. Attackers go for loose redirects, stored tokens, and consent screens for fake apps.`,
        `The scorecard: brute force gets nowhere, the signed tokens will need new algorithms before a large quantum computer arrives, redirect bugs bend it, and people allowing a fake app break it.`,
      ],
      metrics: { appGets: `photos only`, phishable: `only if Alice allows it`, actsAsAlice: `no` },
      scene: { entities: { ...Vl(), card: Jl }, links: Wl, flows: [Gl(), Kl()] },
    },
  ],
};

var Xl = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Zl = (e = {}) => S(0, 0, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var Ql = (e = {}) => C(-9, -1, `browser`, { text: `shop.example`, state: `secure`, ...e });

var $l = (e = {}) => m(0, 12, { s: 3.2, h: 26, color: `slab`, glyph: `code`, label: [`Web`, `app`], ...e });

var eu = (e = {}) => m(0, 22, { s: 3.2, h: 22, color: `slab`, glyph: `database`, label: [`Database`], ...e });

var tu = (e = {}) => S(12, 12, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var nu = (e = {}) => ({
  alice: Zl(e.alice),
  page: Ql(e.page),
  app: $l(e.app),
  db: eu(e.db),
  ...(e.mal ? { mal: tu(e.mal === !0 ? {} : e.mal) } : {}),
});

var ru = {
  up: _(`alice`, `app`, [`alice`, [0.8, 0], [0.8, 12], `app`]),
  down: _(`app`, `alice`, [`app`, [-0.8, 12], [-0.8, 0], `alice`]),
  ask: _(`app`, `db`, [`app`, [0.8, 12], [0.8, 22], `db`]),
  answer: _(`db`, `app`, [`db`, [-0.8, 22], [-0.8, 12], `app`]),
  mq: _(`mal`, `app`, [`mal`, [12, 11.4], [1.6, 11.4], `app`]),
  ma: _(`app`, `mal`, [`app`, [1.6, 12.6], [12, 12.6], `mal`]),
};

var iu = { up: ru.up, down: ru.down, ask: ru.ask, answer: ru.answer };

var au = { ...iu, mq: ru.mq, ma: ru.ma };

var ou = (e = `alice + password`) => ({ route: [`up`], kind: `letter`, caption: e, rate: 0.6 });

var su = (e) => ({ route: [`ask`], kind: `letter`, caption: e, rate: 0.6 });

var cu = (e) => ({ route: [`answer`], kind: `letter`, caption: e, rate: 0.6 });

var lu = (e = `a quote, then code`) => ({ route: [`mq`], kind: `tampered`, caption: e, rate: 0.6 });

var uu = (e) => ({ route: [`ma`], kind: `letter`, caption: e, rate: 0.6 });

var du = (e) => ({ route: [`ask`], kind: `tampered`, caption: e, rate: 0.6 });

var fu = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var pu = x({ x: 0, y: 0 }, `Scorecard: SQL injection`, [], {
  icon: `database`,
  chart: `score`,
  rows: [
    { label: `Brute force (no guessing needed)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (one query built by pasting text)`, icon: `bug`, verdict: `breaks` },
    { label: `People (nobody has to be fooled)`, icon: `users`, verdict: `holds` },
    { label: `AI`, icon: `bot`, verdict: `holds` },
  ],
});

var mu = {
  id: `sql-injection`,
  title: `SQL Injection`,
  summary: `When what you type into a form becomes a command, and the fix that ends it.`,
  minutes: 11,
  level: `beginner`,
  metrics: [`inputAs`, `canRead`],
  legend: [`letter`, `tampered`],
  goals: [
    { text: `How text typed into a form can become a command`, step: 1 },
    { text: `Two breaches that began with one web form`, step: 3 },
    { text: `Why parameterised queries fix it for good`, step: 6 },
    { text: `Why it still happens`, step: 8 },
  ],
  steps: [
    {
      short: `A login form`,
      chapter: `setup`,
      title: `A question for the database`,
      body: [
        `Alice types her name and password into shop.example. The web app turns them into a question for its database, written in a language called <b>SQL</b>: find the user called alice whose password hash matches.`,
        `The simplest way to build that question is to paste what Alice typed into a sentence of code, between quote marks. It works, and it hides a trap.`,
      ],
      metrics: { inputAs: `pasted into code`, canRead: `nothing` },
      scene: {
        entities: {
          ...nu(),
          card: fu(
            `The app’s query`,
            [
              `SELECT * FROM users`,
              `WHERE name = '**alice**'`,
              `AND pw_hash = '9f86d0…'`,
              `# what Alice typed, pasted between quotes`,
            ],
            `code`,
          ),
        },
        links: iu,
        flows: [ou(), su(`name = 'alice'`), cu(`1 row: Alice`)],
      },
    },
    {
      short: `Data becomes code`,
      chapter: `problem`,
      title: `A quote mark ends the data`,
      body: [
        `The quote marks tell the database where Alice’s text stops. If what Mallory types contains a quote mark of its own, the name ends early and the database reads the rest of her text as part of the command.`,
        `She can add a condition that is always true. Now the check matches every user, and the app logs her in as the first one in the table, often the administrator. This is <b>SQL injection</b>.`,
      ],
      changes: [`+ Mallory, typing into the same form`],
      metrics: { inputAs: `code`, canRead: `the first account` },
      scene: {
        entities: {
          ...nu({ mal: { tags: [Xl(`logged in as admin`, `red`, `user`)] } }),
          card: fu(
            `What the database reads`,
            [
              `WHERE name = '**x' OR (always true)**`,
              `! her quote mark ended the name`,
              `! the rest ran as part of the command`,
              `# every row matches; the first one wins`,
            ],
            `code`,
          ),
        },
        links: au,
        flows: [lu(), du(`always true`), uu(`admin account`)],
      },
    },
    {
      short: `Whole tables`,
      chapter: `technique`,
      title: `Reading everything`,
      body: [
        `Logging in is the small prize. The same gap lets Mallory tack a second question onto the first, asking for other tables, and the app prints the answers in its page as if they were search results.`,
        `Customers, password hashes, stored card numbers: anything the app’s database account can read, Mallory can read, one page at a time.`,
      ],
      changes: [`~ a second query, joined on`],
      metrics: { canRead: `every table` },
      scene: {
        entities: {
          ...nu({ mal: !0, db: { tags: [Xl(`answers every question`, `red`, `database`)] } }),
          card: fu(
            `One search box`,
            [
              `= asked for: products named “lamp”`,
              `! also asked for: every row of users`,
              `! also asked for: every row of cards`,
              `# the app shows all of it as results`,
            ],
            `listOrdered`,
          ),
        },
        links: au,
        flows: [lu(`a second question`), du(`+ every table`), cu(`all rows`), uu(`cards, hashes`)],
      },
    },
    {
      short: `Heartland`,
      chapter: `insight`,
      title: `Heartland, 2008`,
      body: [
        `Heartland Payment Systems processed card payments for many US businesses. In late December 2007 attackers got in through SQL injection on a web form, then spent months working into the payment network, where they installed software that copied card data as it passed.`,
        `Heartland announced the breach on 20 January 2009. That August, Albert Gonzalez was indicted for a ring that stole data on more than 130 million cards, most from Heartland.`,
      ],
      metrics: { canRead: `every table` },
      scene: {
        entities: {
          ...nu({ mal: { tags: [Xl(`in through one form`, `red`, `creditCard`)] } }),
          card: fu(
            `Heartland, 2008`,
            [
              `! way in: SQL injection, December 2007`,
              `! then: software copying card data in transit`,
              `! 130 million+ cards, most from Heartland`,
              `# announced 20 January 2009`,
            ],
            `creditCard`,
          ),
        },
        links: au,
        flows: [lu(), du(`+ every table`), uu(`card data`)],
      },
    },
    {
      short: `TalkTalk`,
      chapter: `insight`,
      title: `TalkTalk, 2015`,
      body: [
        `In October 2015 attackers found three old web pages that TalkTalk had inherited when it bought Tiscali’s UK business, still online and never fixed. SQL injection on them gave up the details of 156,959 customers, including 15,656 bank account numbers and sort codes.`,
        `In October 2016 the UK’s Information Commissioner fined TalkTalk £400,000, the largest fine it had issued to that date. The forgotten pages were the whole problem.`,
      ],
      metrics: { canRead: `every table` },
      scene: {
        entities: {
          ...nu({ mal: !0, app: { label: [`Old`, `pages`], tags: [Xl(`forgotten, still online`, `red`, `alert`)] } }),
          card: fu(
            `TalkTalk, October 2015`,
            [
              `! 3 old pages from a company it bought`,
              `! 156,959 customers’ details`,
              `! 15,656 bank account numbers`,
              `# £400,000 fine, the ICO’s largest to that date`,
            ],
            `building`,
          ),
        },
        links: au,
        flows: [lu(), du(`+ customers`), uu(`bank details`)],
      },
    },
    {
      short: `Escaping`,
      chapter: `tradeoff`,
      title: `Cleaning the input is fragile`,
      body: [
        `The first fix people reach for is to clean what users type: strip quote marks, or put a backslash in front of each one so it counts as text. It helps, until one field is missed.`,
        `Some values aren’t in quotes at all, like a number or a sort order, so there is no quote to escape. Escaping makes the hole smaller, but every query is still code and data pasted together, and one slip reopens it.`,
      ],
      changes: [`~ quotes escaped, mostly`],
      metrics: { inputAs: `code, escaped`, canRead: `whatever one missed field reaches` },
      scene: {
        entities: {
          ...nu({ mal: { tags: [Xl(`looks for the missed field`, `red`, `eye`)] } }),
          card: fu(
            `Escaping by hand`,
            [
              `= name: \\' becomes text`,
              `= search: escaped`,
              `! sort order: not in quotes, not escaped`,
              `# one missed field is enough`,
            ],
            `code`,
          ),
        },
        links: au,
        flows: [lu(`sort = …`), du(`via the sort order`)],
      },
    },
    {
      short: `Parameters`,
      chapter: `solution`,
      title: `Keep code and data apart`,
      body: [
        `The real fix stops pasting. The app sends the command with placeholders, <b>WHERE name = ?</b>, and sends what was typed separately. This is a <b>parameterised query</b>.`,
        `The database has finished reading the command before it sees the data, so whatever the data says, it can only ever be a value to compare. Mallory’s quote mark is just a character in a strange name, which matches nobody.`,
      ],
      changes: [`~ placeholders; data sent separately`],
      metrics: { inputAs: `data`, canRead: `nothing` },
      scene: {
        entities: {
          ...nu({ mal: { tags: [Xl(`no such user`, `green`, `ban`)] } }),
          card: fu(
            `A parameterised query`,
            [
              `command: … WHERE name = ? AND pw_hash = ?`,
              `values: “x′ OR …”, “…”`,
              `= the quote is just part of a name`,
              `= no match: refused`,
            ],
            `shieldCheck`,
          ),
        },
        links: au,
        flows: [lu(), su(`name = ?, value apart`), cu(`0 rows`)],
      },
    },
    {
      short: `Least privilege`,
      chapter: `solution`,
      title: `Reach less when it goes wrong`,
      body: [
        `A second line of defence assumes one query will be missed somewhere. The app’s database account should reach only what that app needs: a shop’s product pages don’t need the staff table, and almost nothing needs to delete tables.`,
        `An injection through such an account still happens, but it reads much less. Keeping card numbers in a separate system, which the web app can’t query at all, shrinks it further.`,
      ],
      changes: [`~ the app’s account: its own tables only`],
      metrics: { canRead: `the product list` },
      scene: {
        entities: {
          ...nu({ mal: !0, db: { tags: [Xl(`app account: products only`, `green`, `lock`)] } }),
          card: fu(
            `The app’s database account`,
            [
              `= read: products, prices`,
              `! no access: staff, cards, password hashes`,
              `! no right to delete`,
              `# a missed query now leaks a price list`,
            ],
            `lock`,
          ),
        },
        links: au,
        flows: [lu(), du(`+ every table`), cu(`permission denied`)],
      },
    },
    {
      short: `MOVEit`,
      chapter: `insight`,
      title: `Old, not gone: MOVEit, 2023`,
      body: [
        `In May 2023 the Cl0p gang found a SQL injection in MOVEit Transfer, a file-sharing product used by thousands of companies and public bodies, before its maker knew it existed. They used it from 27 May; the maker disclosed it on 31 May.`,
        `Cl0p copied files from servers all over the world before they were patched. By Emsisoft’s count, about 2,770 organisations and 96 million people had data taken. A later lesson in this module looks at bugs used like this, before anyone can fix them.`,
      ],
      metrics: { inputAs: `code`, canRead: `every file` },
      scene: {
        entities: {
          ...nu({
            mal: { tags: [Xl(`Cl0p: thousands of servers`, `red`, `skull`)] },
            app: { label: [`File`, `transfer`], s: 3.7 },
          }),
          card: fu(
            `MOVEit Transfer, 2023`,
            [
              `! a SQL injection nobody had fixed`,
              `! used from 27 May; disclosed 31 May`,
              `! about 2,770 organisations`,
              `! about 96 million people`,
            ],
            `alert`,
          ),
        },
        links: au,
        flows: [lu(), du(`+ every file`), uu(`files`)],
      },
    },
    {
      short: `Safe defaults`,
      chapter: `solution`,
      title: `Make the safe way the easy way`,
      body: [
        `Most modern frameworks build queries with placeholders by default, so a developer has to go out of their way to paste text in. Code scanners flag queries built from strings, and tests can try quote marks in every field.`,
        `A web application firewall can block obvious attempts on the way in, but only as a backstop: it guesses what an attack looks like, while parameters remove the cause.`,
      ],
      changes: [`~ placeholders by default; scanners; a firewall as backstop`],
      metrics: { inputAs: `data`, canRead: `nothing` },
      scene: {
        entities: {
          ...nu({ mal: { tags: [Xl(`nothing to inject into`, `green`, `ban`)] } }),
          card: fu(
            `Layers`,
            [
              `= framework: placeholders by default`,
              `= scanner: flags pasted queries`,
              `= database account: least privilege`,
              `# firewall: a backstop, not the fix`,
            ],
            `listChecks`,
          ),
        },
        links: au,
        flows: [ou(), lu(), su(`name = ?, value apart`), cu(`1 row: Alice`)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `SQL injection happens when an app pastes what people type into a database command, so a quote mark can end the data and turn the rest into code. It opened Heartland, TalkTalk and MOVEit. Parameterised queries end it by sending code and data separately; least privilege limits what a missed query can reach.`,
        `The scorecard: no guessing, maths or trickery of people is needed, so brute force, quantum computers and people have nothing to do with it. A single query built by pasting text breaks it.`,
      ],
      metrics: { inputAs: `data`, canRead: `nothing` },
      scene: {
        entities: { ...nu(), card: pu },
        links: iu,
        flows: [ou(), su(`name = ?, value apart`), cu(`1 row: Alice`)],
      },
    },
  ],
};
