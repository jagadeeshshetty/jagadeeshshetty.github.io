// The app: lesson content, drawing kit, stage, translations lookup, page shell and start-up (part 4 of 8).
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

var fh = ([e, t], n, r = {}) => C(e, t, `block`, { text: n, labelIcon: `boxes`, ...r });

var ph = (e = {}) => C(8, 8, `miner`, { label: `Miners`, labelIcon: `cpu`, ...e });

var mh = (e = {}) => m(6, -8, { s: 3.4, h: 22, color: `slab`, glyph: `server`, label: [`Your`, `node`], ...e });

var hh = (e = {}) => S(16, -8, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var gh = (e = {}) => {
  let t = e.t || [`block 0`, `block 1`, `block 2`, `block 3`],
    n = e.b || [],
    r = e.a || [];
  return {
    ...Object.fromEntries(uh.map((e, r) => [`b${r}`, fh(e, t[r], n[r])])),
    ...(e.alt ? { a2: fh(dh[0], e.alt[0], r[0]), a3: fh(dh[1], e.alt[1], r[1]) } : {}),
    miner: ph(e.miner),
    node: mh(e.node),
    ...(e.mal ? { mal: hh(e.mal === !0 ? {} : e.mal) } : {}),
  };
};

var _h = {
  c01: _(`b0`, `b1`, [`b0`, `b1`], { style: `chain` }),
  c12: _(`b1`, `b2`, [`b1`, `b2`], { style: `chain` }),
  c23: _(`b2`, `b3`, [`b2`, `b3`], { style: `chain` }),
  bad12: _(`b1`, `b2`, [`b1`, `b2`], { style: `cut` }),
  f12: _(`b1`, `a2`, [`b1`, [0, -4], `a2`], { style: `chain` }),
  f23: _(`a2`, `a3`, [`a2`, `a3`], { style: `chain` }),
  mine: _(`miner`, `b3`, [`miner`, [8, 12], [-8, 12], `b3`]),
  mineAlt: _(`miner`, `a3`, [`miner`, [8, 6], `a3`]),
  see: _(`b0`, `node`, [`b0`, [6, -10], `node`]),
  cutOff: _(`b0`, `node`, [`b0`, [6, -10], `node`], { style: `cut` }),
  fake: _(`mal`, `node`, [`mal`, `node`], { style: `dashed` }),
  rents: _(`mal`, `miner`, [`mal`, [16, 8], `miner`], { style: `dashed` }),
};

var vh = { c01: _h.c01, c12: _h.c12, c23: _h.c23 };

var yh = { ...vh, mine: _h.mine, see: _h.see };

var bh = { c01: _h.c01, c12: _h.c12, c23: _h.c23, f12: _h.f12, f23: _h.f23, see: _h.see };

var xh = (e = `new block`, t = [`mine`]) => ({ route: t, kind: `letter`, caption: e, rate: 0.35 });

var Sh = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Ch = x({ x: 0, y: 0 }, `Scorecard: what could break Bitcoin`, [], {
  icon: `bitcoin`,
  chart: `score`,
  rows: [
    { label: `Brute force (hashes and keys still hold)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (exposed public keys, millions of BTC)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (2010 and 2018, both fixed in time)`, icon: `bug`, verdict: `bends` },
    { label: `People (splits, and rules by agreement)`, icon: `users`, verdict: `bends` },
    { label: `AI (no shortcut through the hashing)`, icon: `bot`, verdict: `holds` },
  ],
});

var wh = {
  id: `breaking-bitcoin`,
  title: `What Could Break Bitcoin`,
  summary: `Majority attacks, the bug that minted 184 billion coins, and the people who set the rules.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`supply`, `hashShare`],
  legend: [`letter`, `tampered`, `coin`],
  goals: [
    { text: `How a bug once made 184 billion bitcoin`, step: 3 },
    { text: `What a majority attack can and can’t do`, step: 7 },
    { text: `How a single node can be cut off`, step: 9 },
    { text: `Who decides the rules`, step: 10 },
    { text: `Where quantum computers fit`, step: 11 },
  ],
  steps: [
    {
      short: `Three layers`,
      chapter: `setup`,
      title: `Maths, code and people`,
      body: [
        `Bitcoin rests on three layers. The maths, hashes and signatures, has never been broken. The code, the program every node runs to check the rules, is written by people. And the people, who run nodes, mine and agree on changes, decide what the rules are.`,
        `Each of the last two has slipped at least once. This lesson walks through the times it happened, and why the chain survived each one.`,
      ],
      metrics: { supply: `under 21m, by the rules`, hashShare: `—` },
      scene: {
        entities: {
          ...gh(),
          card: Sh(
            `Three layers`,
            [
              `= the maths: hashes and signatures`,
              `+ the code every node runs`,
              `+ the people who run it`,
              `# the maths has held; the others slipped`,
            ],
            `layers`,
          ),
        },
        links: yh,
        flows: [xh()],
      },
    },
    {
      short: `184 billion`,
      chapter: `problem`,
      title: `The block that made 184 billion bitcoin`,
      body: [
        `On 15 August 2010 block 74,638 held a transaction with two outputs of about 92 billion bitcoin each, 184,467,440,737 in all. Only about 3.7 million existed.`,
        `Nodes checked that a transaction’s outputs added up to no more than its inputs. But the total was too big for the number type the code used, so it wrapped round to a tiny value, like a three-digit counter where 600 + 600 reads 200. The check passed. This is an <b>integer overflow</b>.`,
      ],
      metrics: { supply: `184 billion BTC`, hashShare: `—` },
      scene: {
        entities: {
          ...gh({
            t: [`74,636`, `74,637`, `74,638`, `74,639`],
            b: [{}, {}, { state: `broken`, tags: [lh(`184,467,440,737 BTC`, `red`, `bug`)] }],
          }),
          card: Sh(
            `Block 74,638, 15 August 2010`,
            [
              `! two outputs of about 92bn BTC`,
              `! the sum wrapped round past the maximum`,
              `! “outputs ≤ inputs” passed`,
              `# a 3-digit counter: 600 + 600 reads 200`,
            ],
            `bug`,
          ),
        },
        links: yh,
        flows: [xh(`built on 74,638`)],
      },
    },
    {
      short: `Fixed`,
      chapter: `solution`,
      title: `Fixed by the next morning`,
      body: [
        `A developer spotted the strange block within hours. Less than six hours after that, Satoshi released version 0.3.10, which rejects any output that big. Nodes that upgraded refused block 74,638 and everything built on it, and miners started again from block 74,637.`,
        `By the next morning the new branch was longer, at block 74,691, and every node switched to it. The 184 billion coins vanished from history. The code was fixed, but it was people acting fast that saved the chain.`,
      ],
      changes: [`+ a new branch from block 74,637`],
      metrics: { supply: `about 3.7m BTC`, hashShare: `—` },
      scene: {
        entities: {
          ...gh({
            t: [`74,636`, `74,637`, `74,638`, `74,639`],
            b: [{}, {}, { state: `broken` }, { state: `broken`, tags: [lh(`abandoned`, `red`, `ban`)] }],
            alt: [`74,638`, `74,691`],
            a: [{}, { tags: [lh(`longer: everyone follows`, `green`, `check`)] }],
          }),
          card: Sh(
            `Fixed in hours`,
            [
              `+ 15 Aug: the block is spotted`,
              `= under 6 hours later: version 0.3.10`,
              `= outputs that big are refused`,
              `= next morning: the new branch is longer`,
              `# block 74,691 replaces the bad history`,
            ],
            `refresh`,
          ),
        },
        links: { ...bh, c12: _h.bad12, mineAlt: _h.mineAlt },
        flows: [xh(`0.3.10 rules`, [`mineAlt`])],
      },
    },
    {
      short: `2018 bug`,
      chapter: `problem`,
      title: `Spend it twice, in one go`,
      body: [
        `In September 2018 someone reported a bug in Bitcoin Core, now CVE-2018-17144. A transaction that spent the same output twice, inside itself, made versions 0.14 to 0.16.2 crash. Worse, in 0.15 to 0.16.2 a miner could get such a transaction accepted, creating bitcoin from nothing.`,
        `Version 0.16.3 came out on 18 September. The notice first described only the crash; the part about creating coins was published on 20 September, so nodes had time to upgrade before attackers could learn how.`,
      ],
      changes: [`− the extra branch`],
      metrics: { supply: `21m limit at risk`, hashShare: `—` },
      scene: {
        entities: {
          ...gh({
            t: [`2018`, `block`, `block`, `bad tx?`],
            b: [{}, {}, {}, { state: `broken`, tags: [lh(`one output, spent twice`, `red`, `bug`)] }],
          }),
          card: Sh(
            `CVE-2018-17144`,
            [
              `! one tx spends an output twice`,
              `! 0.14 to 0.16.2: nodes crash`,
              `! 0.15 to 0.16.2: coins from nothing`,
              `= 18 Sep 2018: fixed in 0.16.3`,
              `# the full story waited two days`,
            ],
            `bug`,
          ),
        },
        links: yh,
        flows: [{ route: [`mine`], kind: `tampered`, caption: `same output twice`, rate: 0.35 }],
      },
    },
    {
      short: `2013 split`,
      chapter: `problem`,
      title: `An upgrade that split the chain`,
      body: [
        `On 11 March 2013 a miner running the new version 0.8 made a large block. Many nodes on older versions rejected it, because of a database limit nobody knew about. The network split into two chains, each following its own rules, for several hours.`,
        `Developers asked the biggest mining pools to go back to 0.7, so the old rules would win, and the 0.8 branch was abandoned. In the confusion someone spent the same 211.9 BTC, about $10,000, on both chains. The fix was agreed in an online chat room, not by maths.`,
      ],
      changes: [`+ two branches: v0.8 and v0.7`],
      metrics: { supply: `under 21m`, hashShare: `—` },
      scene: {
        entities: {
          ...gh({
            t: [`225,428`, `225,429`, `v0.8`, `v0.8`],
            b: [{}, {}, { state: `broken` }, { state: `broken`, tags: [lh(`0.8 branch: abandoned`, `red`, `ban`)] }],
            alt: [`v0.7`, `v0.7`],
            a: [{}, { tags: [lh(`0.7 branch: kept`, `green`, `check`)] }],
          }),
          card: Sh(
            `The split, 11 March 2013`,
            [
              `+ a 0.8 miner makes a big block`,
              `! 0.7 nodes reject it: two chains`,
              `! 211.9 BTC spent on both`,
              `= the big pools go back to 0.7`,
              `# BIP 50 tells the whole story`,
            ],
            `split`,
          ),
        },
        links: { ...bh, c12: _h.bad12, mineAlt: _h.mineAlt },
        flows: [xh(`0.7 rules`, [`mineAlt`])],
      },
    },
    {
      short: `51%`,
      chapter: `problem`,
      title: `Majority attacks on smaller chains`,
      body: [
        `Rewriting history needs more mining power than everyone else together. On Bitcoin that’s enormous, but smaller coins use the same kind of mining, and power can be rented by the hour. Mallory pays a coin, mines a longer branch in secret without that payment, then publishes it.`,
        `In January 2019 the exchange Coinbase found 15 rewrites of Ethereum Classic’s recent blocks, 12 of them with double spends, worth about $1.1 million. Attackers took at least $18 million through Bitcoin Gold this way in May 2018, and Ethereum Classic was hit three more times in 2020.`,
      ],
      changes: [`+ Mallory with rented mining power`],
      metrics: { supply: `under 21m`, hashShare: `more than half` },
      scene: {
        entities: {
          ...gh({
            mal: !0,
            t: [`block 0`, `block 1`, `pay`, `block 3`],
            b: [{}, {}, { state: `broken` }, { state: `broken` }],
            alt: [`no pay`, `longer`],
            a: [{}, { tags: [lh(`secret branch wins`, `red`, `skull`)] }],
            miner: { label: `Rented miners` },
          }),
          card: Sh(
            `Ethereum Classic, January 2019`,
            [
              `! 15 rewrites of recent blocks`,
              `! 12 of them double spends`,
              `! 219,500 ETC, about $1.1m`,
              `+ Bitcoin Gold, May 2018: $18m+`,
              `# small chains are cheap to outwork`,
            ],
            `skull`,
          ),
        },
        links: { ...bh, c12: _h.bad12, mineAlt: _h.mineAlt, rents: _h.rents },
        flows: [{ route: [`rents`, `mineAlt`], kind: `tampered`, caption: `secret branch`, rate: 0.35 }],
      },
    },
    {
      short: `Limits`,
      chapter: `insight`,
      title: `What a majority can’t do`,
      body: [
        `Even with more than half the power, Mallory can only choose which valid transactions go in, and in what order. She can undo her own recent payments and leave others’ out. She can’t sign for coins that aren’t hers, or pay herself more than the rules allow, because every node checks every block.`,
        `And on Bitcoin, at about 10²¹ hashes a second, she would need more machines than all of today’s miners put together. That is why big payments wait for six blocks, and small chains are where these attacks happen.`,
      ],
      changes: [`− the secret branch`],
      metrics: { supply: `under 21m`, hashShare: `more than half` },
      scene: {
        entities: {
          ...gh({
            mal: !0,
            miner: { label: `Rented miners` },
            b: [{}, {}, {}, { tags: [lh(`every block checked`, `green`, `listChecks`)] }],
          }),
          card: Sh(
            `What a majority can do`,
            [
              `! undo its own recent payments`,
              `! leave others’ payments out`,
              `= can’t sign for your coins`,
              `= can’t break the 21m limit`,
              `# nodes reject invalid blocks`,
            ],
            `scale`,
          ),
        },
        links: { ...yh, rents: _h.rents },
        flows: [xh(), { route: [`see`], kind: `letter`, caption: `checked`, rate: 0.35 }],
      },
    },
    {
      short: `Eclipse`,
      chapter: `problem`,
      title: `Surround one node`,
      body: [
        `Your node learns about new blocks from a handful of other nodes, its peers. In 2015 researchers showed at USENIX Security that an attacker with enough internet addresses could fill every one of a node’s connections. That node is then in an <b>eclipse</b>: it sees only what Mallory shows it.`,
        `She can feed it a branch of her own, so a shop’s node counts confirmations nobody else sees, or waste a miner’s work on a chain the world ignores. She doesn’t need half the world’s power, only to surround one node.`,
      ],
      changes: [`+ Mallory’s peers around your node`],
      metrics: { supply: `under 21m`, hashShare: `—` },
      scene: {
        entities: {
          ...gh({ mal: { label: `Mallory’s peers` }, node: { tags: [lh(`all peers: Mallory`, `red`, `eyeOff`)] } }),
          card: Sh(
            `Eclipse attack, 2015`,
            [
              `+ a node talks to a few peers`,
              `! Mallory takes every slot`,
              `! the node sees only her blocks`,
              `! fake confirmations, wasted mining`,
              `# Heilman and others, USENIX 2015`,
            ],
            `eyeOff`,
          ),
        },
        links: { ...vh, mine: _h.mine, see: _h.cutOff, fake: _h.fake },
        flows: [xh(), { route: [`fake`], kind: `tampered`, caption: `her blocks only`, rate: 0.4 }],
      },
    },
    {
      short: `Defences`,
      chapter: `solution`,
      title: `Harder to surround`,
      body: [
        `The researchers told Bitcoin’s developers first, and version 0.10.1 in 2015 took up their fixes: a node keeps big tables of addresses spread across many networks and picks peers at random, so addresses from a few networks can fill only a few slots.`,
        `Later versions added more. A node keeps 8 normal outgoing connections plus 2 that pass only blocks and are harder to spot, tests new addresses before trusting them, and after a restart reconnects to peers it already knew. To eclipse it, Mallory now has to win every one of those slots at once.`,
      ],
      changes: [`− Mallory’s peers`],
      metrics: { supply: `under 21m`, hashShare: `—` },
      scene: {
        entities: {
          ...gh({ node: { tags: [lh(`8 + 2 peers, spread out`, `green`, `network`)] } }),
          card: Sh(
            `Harder to surround`,
            [
              `= peers picked at random, spread out`,
              `= 8 full outgoing + 2 blocks-only`,
              `= new addresses tested first`,
              `= reconnect to known peers on restart`,
              `# from 0.10.1 (2015) onwards`,
            ],
            `shieldCheck`,
          ),
        },
        links: yh,
        flows: [xh(), { route: [`see`], kind: `letter`, caption: `real blocks`, rate: 0.35 }],
      },
    },
    {
      short: `The rules`,
      chapter: `tradeoff`,
      title: `Who decides the rules?`,
      body: [
        `No one is in charge, so changing the rules needs nearly everyone to run new code. From 2015 to 2017 Bitcoin’s users fought over whether to make blocks bigger, so more payments fit, or keep them small, so anyone could afford to run a node.`,
        `Neither side could force the other. On 1 August 2017 those who wanted bigger blocks split off with 8 MB blocks, as <b>Bitcoin Cash</b>, and on 24 August Bitcoin itself switched on a different upgrade, SegWit. When people disagree, the chain splits into two coins.`,
      ],
      changes: [`+ a branch: Bitcoin Cash`],
      metrics: { supply: `under 21m`, hashShare: `—` },
      scene: {
        entities: {
          ...gh({
            t: [`2017`, `block`, `1 MB`, `SegWit`],
            alt: [`8 MB`, `BCH`],
            a: [{}, { tags: [lh(`Bitcoin Cash`, `paper`, `gitBranch`)] }],
            b: [{}, {}, {}, { tags: [lh(`Bitcoin`, `paper`, `bitcoin`)] }],
          }),
          card: Sh(
            `Who sets the rules?`,
            [
              `+ 1 Aug 2017: Bitcoin Cash splits off`,
              `+ 8 MB blocks instead of 1 MB`,
              `+ 24 Aug 2017: SegWit on Bitcoin`,
              `# no one can force a change`,
            ],
            `gitBranch`,
          ),
        },
        links: { ...bh, mine: _h.mine, mineAlt: _h.mineAlt },
        flows: [xh(), xh(`bigger blocks`, [`mineAlt`])],
      },
    },
    {
      short: `Quantum`,
      chapter: `insight`,
      title: `The quantum question`,
      body: [
        `A large enough quantum computer running <b>Shor’s algorithm</b> could work out a private key from its public key. Coins whose public key is already visible, in the oldest kind of output or at an address that has spent before, would be open to whoever builds one first.`,
        `Deloitte estimated that over 4 million bitcoin, about a quarter, sat at such addresses; a 2025 study by Chaincode Labs put it at 4 to 10 million. No such machine exists yet. The fix is to move coins to new kinds of signature, which needs the same broad agreement as any rule change (module 12).`,
      ],
      changes: [`− the Bitcoin Cash branch`],
      metrics: { supply: `under 21m`, hashShare: `—` },
      scene: {
        entities: {
          ...gh({
            b: [
              { tags: [lh(`public key visible`, `red`, `eye`)] },
              {},
              {},
              { tags: [lh(`key hidden by a hash`, `green`, `hash`)] },
            ],
          }),
          card: Sh(
            `The quantum question`,
            [
              `! Shor: public key → private key`,
              `! visible keys: millions of BTC`,
              `+ Deloitte: over 4m BTC`,
              `+ Chaincode Labs (2025): 4m to 10m`,
              `# fix: new signatures, by agreement`,
            ],
            `atom`,
          ),
        },
        links: yh,
        flows: [xh()],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `Bitcoin’s maths has held, and its weak spots have been in code and people. A 2010 overflow minted 184 billion coins and was undone by the next morning; a 2018 bug could have created coins and was fixed quietly; a 2013 upgrade split the chain until miners went back. Majority attacks hit smaller chains, eclipse attacks surround a single node, and rule changes need nearly everyone, or the chain splits.`,
        `The scorecard: brute force and AI find no shortcut through the hashing. Quantum computers bend it, because millions of coins sit behind visible public keys. Bugs bend it, and so do people, because so far both have been caught and fixed in time.`,
      ],
      metrics: { supply: `under 21m, by the rules`, hashShare: `—` },
      scene: { entities: { ...gh(), card: Ch }, links: yh, flows: [xh()] },
    },
  ],
};

var Th = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Eh = { alice: [-12, 6, `Alice`], bob: [-13, 0, `Bob`], carol: [-12, -6, `Carol`] };

var Dh = (e, t = {}) => S(Eh[e][0], Eh[e][1], e, { label: Eh[e][2], labelIcon: `user`, ...t });

var Oh = (e = {}) =>
  C(-5, 0, `hwwallet`, {
    text: `Send 500 ETH`,
    sub: `cold → hot wallet`,
    state: `confirm`,
    label: `What signers see`,
    labelIcon: `eye`,
    ...e,
  });

var kh = (e = {}) => C(3, 0, `vault`, { label: `Cold wallet`, labelIcon: `lock`, ...e });

var Ah = (e = {}) => C(12, 4, `coins`, { label: `Hot wallet`, labelIcon: `wallet`, ...e });

var jh = (e = {}) => S(6, -12, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var Mh = {
  alice: [-12, 10, `Others`, `4 keys`, `slab`],
  bob: [-14, 1, `Sky Mavis`, `4 keys`, `red`],
  carol: [-12, -8, `Axie DAO`, `1 key`, `red`],
};

var Nh = (e, t = {}) =>
  m(Mh[e][0], Mh[e][1], { s: 3.4, h: 20, color: Mh[e][4], glyph: `key`, label: [Mh[e][2], Mh[e][3]], ...t });

var Ph = (e = {}) => ({
  ...Object.fromEntries(Object.keys(Eh).map((t) => [t, e.ronin ? Nh(t, e[t]) : Dh(t, e[t])])),
  ...(e.app === !1 || e.ronin ? {} : { app: Oh(e.app) }),
  vault: kh(e.vault),
  hot: Ah(e.hot),
  ...(e.mal ? { mal: jh(e.mal === !0 ? {} : e.mal) } : {}),
});

var Fh = {
  s1: _(`alice`, `app`, [`alice`, [-5, 6], `app`]),
  s2: _(`bob`, `app`, [`bob`, `app`]),
  s3: _(`carol`, `app`, [`carol`, [-5, -6], `app`]),
  tx: _(`app`, `vault`, [`app`, `vault`]),
  move: _(`vault`, `hot`, [`vault`, [12, 0], `hot`]),
  steal: _(`vault`, `mal`, [`vault`, [3, -6], [6, -6], `mal`]),
  hotSteal: _(`hot`, `mal`, [`hot`, [12, -12], `mal`]),
  tamper: _(`mal`, `app`, [`mal`, [-5, -12], `app`], { style: `dashed` }),
  r2: _(`bob`, `vault`, [`bob`, [-6, 1], [-6, 0], `vault`]),
  r3: _(`carol`, `vault`, [`carol`, [-6, -8], [-6, 0], `vault`]),
  lure: _(`mal`, `carol`, [`mal`, [-12, -12], `carol`], { style: `dashed` }),
};

var Ih = { s1: Fh.s1, s2: Fh.s2, s3: Fh.s3, tx: Fh.tx };

var Lh = { ...Ih, move: Fh.move };

var Rh = (e = `withdrawals`) => ({ route: [`move`], kind: `coin`, caption: e, rate: 0.35 });

var zh = (e = `signed`) => ({ route: [`tx`], kind: `letter`, caption: e, rate: 0.4 });

var Bh = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Vh = x({ x: 0, y: 0 }, `Scorecard: crypto heists`, [], {
  icon: `skull`,
  chart: `score`,
  rows: [
    { label: `Brute force (no key was ever guessed)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (played no part in any of these)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (a hacked server, a tampered website)`, icon: `bug`, verdict: `bends` },
    { label: `People (fake job offers, blind signing)`, icon: `users`, verdict: `breaks` },
    { label: `AI (more convincing fake recruiters)`, icon: `bot`, verdict: `bends` },
  ],
});

var Hh = {
  id: `crypto-heists`,
  title: `Crypto Heists`,
  summary: `Mt. Gox, the Ronin bridge and Bybit: the keys, not the maths.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`stolen`, `signerSees`, `reallySigned`],
  legend: [`coin`, `letter`, `tampered`],
  goals: [
    { text: `Why exchanges keep most coins offline`, step: 3 },
    { text: `How multisig helps, and when it doesn’t`, step: 7 },
    { text: `How Bybit’s signers were fooled`, step: 9 },
    { text: `Why you verify what you sign`, step: 10 },
  ],
  steps: [
    {
      short: `The keys`,
      chapter: `setup`,
      title: `Steal the keys, not the maths`,
      body: [
        `Nobody has broken the cryptography behind Bitcoin or Ethereum. The big thefts all went around it: they took the keys, or fooled the people who hold them into signing.`,
        `Exchanges and bridges hold keys for thousands of customers, so that’s where the money is. Chainalysis counted $2.2 billion stolen in crypto thefts in 2024, and over $3.4 billion in 2025 up to early December.`,
      ],
      metrics: { stolen: `—`, signerSees: `—`, reallySigned: `—` },
      scene: {
        entities: {
          ...Ph(),
          card: Bh(
            `Crypto theft, by year`,
            [
              `! 2024: $2.2bn in 303 thefts`,
              `! 2025, to early December: over $3.4bn`,
              `! one theft alone: $1.5bn of that`,
              `# Chainalysis`,
            ],
            `skull`,
          ),
        },
        links: Lh,
        flows: [Rh()],
      },
    },
    {
      short: `Mt. Gox`,
      chapter: `problem`,
      title: `Mt. Gox: the slow leak`,
      body: [
        `Mt. Gox was once the world’s biggest bitcoin exchange. On 7 February 2014 it stopped all withdrawals, and on 28 February it filed for bankruptcy protection, saying about 750,000 of its customers’ bitcoin and 100,000 of its own were gone. It later found 200,000 in an old wallet.`,
        `In 2023 US prosecutors charged two men with breaking into the server that held Mt. Gox’s wallets and taking about 647,000 bitcoin between 2011 and 2014. The coins left over about three years before anyone stopped it.`,
      ],
      changes: [`+ Mallory`],
      metrics: { stolen: `about 647,000 BTC`, signerSees: `—`, reallySigned: `—` },
      scene: {
        entities: {
          ...Ph({
            mal: !0,
            app: !1,
            hot: { label: `Wallets on a server`, tags: [Th(`hacked`, `red`, `skull`)] },
            vault: { label: `Mt. Gox` },
          }),
          card: Bh(
            `Mt. Gox, 2011 to 2014`,
            [
              `! the server holding the wallets: hacked`,
              `! coins taken over about three years`,
              `! Feb 2014: withdrawals stop`,
              `+ 200,000 BTC found in an old wallet`,
              `# charged in 2023: two men`,
            ],
            `skull`,
          ),
        },
        links: { move: Fh.move, hotSteal: Fh.hotSteal },
        flows: [Rh(), { route: [`hotSteal`], kind: `coin`, caption: `a little at a time`, rate: 0.25 }],
      },
    },
    {
      short: `Hot and cold`,
      chapter: `solution`,
      title: `Keep most of it offline`,
      body: [
        `Exchanges now split their coins. A <b>hot wallet</b>, whose keys sit on an online server, holds just enough for the day’s withdrawals. The rest is in <b>cold storage</b>, whose keys live on devices that never touch the internet and need several people to use.`,
        `Small numbers show the point. An exchange holding 100,000 BTC that keeps 2% hot can lose at most 2,000 BTC to a hacked server. And if it checks every day that the coins on the chain match what customers are owed, a slow leak shows up within a day.`,
      ],
      changes: [`− Mallory`],
      metrics: { stolen: `at most 2,000 BTC`, signerSees: `—`, reallySigned: `—` },
      scene: {
        entities: {
          ...Ph({ app: !1, vault: { label: `Cold: 98,000 BTC` }, hot: { label: `Hot: 2,000 BTC` } }),
          card: Bh(
            `Hot and cold`,
            [
              `+ hot: 2%, online, for withdrawals`,
              `= cold: 98%, offline, several signers`,
              `= daily: chain matches customer balances`,
              `# a hacked server reaches only the 2%`,
            ],
            `lock`,
          ),
        },
        links: { move: Fh.move },
        flows: [Rh(`top up the hot wallet`)],
      },
    },
    {
      short: `Bitfinex`,
      chapter: `insight`,
      title: `Stolen coins leave footprints`,
      body: [
        `On 2 August 2016 a hacker took 119,754 bitcoin from the exchange Bitfinex. Every bitcoin payment is public, so investigators could follow the coins as they were split up and moved through wallet after wallet.`,
        `In February 2022 US agents arrested a married couple in Manhattan and seized more than 94,000 of those bitcoin, worth over $3.6 billion, the Justice Department’s largest financial seizure ever. The husband admitted carrying out the hack and was sentenced to five years in November 2024.`,
      ],
      changes: [`+ Mallory`],
      metrics: { stolen: `119,754 BTC; 94,000 seized`, signerSees: `—`, reallySigned: `—` },
      scene: {
        entities: {
          ...Ph({
            mal: { tags: [Th(`every move public`, `red`, `eye`)] },
            app: !1,
            vault: { label: `Bitfinex` },
            hot: { label: `Hot wallet` },
          }),
          card: Bh(
            `Bitfinex, 2016 to 2024`,
            [
              `! Aug 2016: 119,754 BTC taken`,
              `+ every move visible on the chain`,
              `= Feb 2022: 94,000 BTC seized, $3.6bn`,
              `= Nov 2024: five years in prison`,
            ],
            `search`,
          ),
        },
        links: { move: Fh.move, hotSteal: Fh.hotSteal },
        flows: [{ route: [`hotSteal`], kind: `coin`, caption: `119,754 BTC`, rate: 0.35 }],
      },
    },
    {
      short: `Multisig`,
      chapter: `technique`,
      title: `Two of three`,
      body: [
        `Cold wallets usually need several signatures, not one. In a <b>2-of-3 multisig</b> wallet, three people each hold a key, and any two must sign before coins move.`,
        `So Mallory needs two keys, not one. If she steals one, the coins don’t move; if one key is lost, the other two can still sign. The real question is how independent those keys are.`,
      ],
      changes: [`− Mallory`, `+ the signers’ device`],
      metrics: { stolen: `nothing`, signerSees: `send 500 ETH to hot`, reallySigned: `send 500 ETH to hot` },
      scene: {
        entities: {
          ...Ph({
            alice: { tags: [Th(`signed`, `green`, `check`)] },
            bob: { tags: [Th(`signed`, `green`, `check`)] },
          }),
          card: Bh(
            `2-of-3 multisig`,
            [
              `+ three keys, three people`,
              `= any two must sign`,
              `= one stolen key: coins stay put`,
              `= one lost key: still spendable`,
            ],
            `users`,
          ),
        },
        links: Lh,
        flows: [zh(`2 of 3 signed`), Rh(`500 ETH`)],
      },
    },
    {
      short: `Ronin`,
      chapter: `problem`,
      title: `Five of nine, four in one place`,
      body: [
        `The Ronin bridge, built for the game Axie Infinity by the company Sky Mavis, needed 5 of its 9 validator keys to approve a withdrawal. But 4 of the 9 were Sky Mavis’s own, and in December 2021 a fifth validator had let Sky Mavis sign for it. That permission was never taken back.`,
        `In March 2022 attackers got into Sky Mavis, by the US Treasury’s account through a fake job offer: a PDF with malware sent to one engineer. With five keys they withdrew 173,600 ETH and 25.5 million USDC, about $600 million, and nobody noticed for six days. The FBI named North Korea’s Lazarus Group.`,
      ],
      changes: [`~ the signers become Ronin’s validators`],
      metrics: { stolen: `about $600m`, signerSees: `—`, reallySigned: `5 of 9 keys: the attacker` },
      scene: {
        entities: {
          ...Ph({
            ronin: !0,
            mal: !0,
            bob: { tags: [Th(`hacked`, `red`, `skull`)] },
            vault: { label: `Ronin bridge`, labelIcon: `waypoints` },
          }),
          card: Bh(
            `Ronin bridge, March 2022`,
            [
              `+ 5 of 9 keys must sign`,
              `! 4 keys: Sky Mavis`,
              `! 1 more: Sky Mavis could sign for it`,
              `! one break-in = 5 keys`,
              `! about $600m, unnoticed for 6 days`,
            ],
            `waypoints`,
          ),
        },
        links: { r2: Fh.r2, r3: Fh.r3, steal: Fh.steal },
        flows: [
          { route: [`r2`], kind: `tampered`, caption: `4 + 1 signatures`, rate: 0.4 },
          { route: [`r3`], kind: `tampered`, caption: `signed for`, rate: 0.4 },
          { route: [`steal`], kind: `coin`, caption: `about $600m`, rate: 0.45 },
        ],
      },
    },
    {
      short: `Spread out`,
      chapter: `solution`,
      title: `Keys that can’t fall together`,
      body: [
        `A threshold only helps if the keys can’t be taken in one go. Give them to separate organisations, on separate kinds of device, in separate places, so no single break-in reaches enough of them.`,
        `Take access back the moment it’s no longer needed, and watch the wallet. An alert on any withdrawal over a set size would have flagged Ronin’s as they happened, not six days later.`,
      ],
      changes: [`~ the validators back to signers`],
      metrics: { stolen: `nothing`, signerSees: `send 500 ETH to hot`, reallySigned: `send 500 ETH to hot` },
      scene: {
        entities: {
          ...Ph({
            alice: { tags: [Th(`own company`, `paper`, `building`)] },
            bob: { tags: [Th(`own device`, `paper`, `smartphone`)] },
            carol: { tags: [Th(`own office`, `paper`, `map`)] },
            hot: { tags: [Th(`alert over 100 ETH`, `green`, `bell`)] },
          }),
          card: Bh(
            `Independent keys`,
            [
              `= different organisations`,
              `= different devices and places`,
              `= remove stale permissions`,
              `= alerts on big withdrawals`,
            ],
            `shieldCheck`,
          ),
        },
        links: Lh,
        flows: [zh(), Rh(`500 ETH`)],
      },
    },
    {
      short: `Bybit`,
      chapter: `problem`,
      title: `Bybit: the screen lied`,
      body: [
        `On 21 February 2025 the exchange Bybit moved ether out of its cold wallet, a multisig whose signers approved transactions through the Safe{Wallet} website, as they had many times before. The screen showed a routine transfer to Bybit’s hot wallet.`,
        `But attackers had broken into a Safe{Wallet} developer’s computer and changed the website. What the signers actually approved handed control of the wallet to the attackers’ code, which emptied it: about 401,000 ETH, roughly $1.5 billion, the largest crypto theft on record at the time. The FBI attributed it to North Korea.`,
      ],
      changes: [`+ Mallory’s changes to the signing website`],
      metrics: {
        stolen: `about $1.5bn`,
        signerSees: `a routine transfer to hot`,
        reallySigned: `control to the attacker`,
      },
      scene: {
        entities: {
          ...Ph({
            mal: !0,
            app: { text: `Routine transfer`, sub: `cold → hot wallet` },
            vault: { tags: [Th(`emptied`, `red`, `skull`)] },
            alice: { tags: [Th(`signed`, `paper`, `check`)] },
            bob: { tags: [Th(`signed`, `paper`, `check`)] },
          }),
          card: Bh(
            `Bybit, 21 February 2025`,
            [
              `+ signers saw: cold → hot, routine`,
              `! signed: hand control to new code`,
              `! about 401,000 ETH, about $1.5bn`,
              `! website changed via a developer’s PC`,
              `# FBI, 26 Feb 2025: North Korea`,
            ],
            `alert`,
          ),
        },
        links: { ...Ih, tamper: Fh.tamper, steal: Fh.steal },
        flows: [
          { route: [`tamper`], kind: `tampered`, caption: `changed website`, rate: 0.35 },
          { route: [`tx`], kind: `tampered`, caption: `really: new code`, rate: 0.4 },
          { route: [`steal`], kind: `coin`, caption: `401,000 ETH`, rate: 0.45 },
        ],
      },
    },
    {
      short: `One screen`,
      chapter: `insight`,
      title: `Three signers, one screen`,
      body: [
        `Multisig adds signers, but every Bybit signer looked at the same website. Their hardware wallets showed the raw transaction, a string of hex they couldn’t read, so they signed what the website described. Security researchers call this <b>blind signing</b>.`,
        `Small numbers make the problem plain: three signatures that each rely on the same screen are one check, not three. Mallory didn’t need three keys; she needed one website.`,
      ],
      metrics: {
        stolen: `about $1.5bn`,
        signerSees: `hex they couldn’t read`,
        reallySigned: `control to the attacker`,
      },
      scene: {
        entities: {
          ...Ph({
            mal: !0,
            app: { text: `0x6a76…`, sub: `raw data: sign?`, label: `The device showed` },
            alice: { tags: [Th(`trusts the website`, `red`, `eyeOff`)] },
          }),
          card: Bh(
            `Blind signing`,
            [
              `! three signers, one website`,
              `! the device shows only hex`,
              `! so everyone trusts the website`,
              `# 3 signatures, 1 real check`,
            ],
            `eyeOff`,
          ),
        },
        links: { ...Ih, tamper: Fh.tamper, steal: Fh.steal },
        flows: [
          { route: [`tamper`], kind: `tampered`, caption: `one website`, rate: 0.35 },
          { route: [`tx`], kind: `tampered`, caption: `signed blind`, rate: 0.4 },
        ],
      },
    },
    {
      short: `Verify`,
      chapter: `solution`,
      title: `Verify what you sign`,
      body: [
        `The fix is to check the transaction somewhere the attacker doesn’t control. With <b>clear signing</b>, the hardware wallet decodes the transaction and shows on its own screen what it really does. Each signer can also check it with a second, independent tool before signing.`,
        `Wallets can add rules too: refuse any transaction that changes the wallet’s own code, and make big moves wait a day. Now Mallory must fool three separate screens, not one website.`,
      ],
      metrics: { stolen: `nothing`, signerSees: `what the device decodes`, reallySigned: `what they meant to sign` },
      scene: {
        entities: {
          ...Ph({
            mal: !0,
            app: { text: `Change code?`, sub: `not a transfer!`, state: `bad`, label: `The device decodes` },
            alice: { tags: [Th(`rejected`, `green`, `ban`)] },
            bob: { tags: [Th(`rejected`, `green`, `ban`)] },
          }),
          card: Bh(
            `Verify what you sign`,
            [
              `= clear signing on the device`,
              `= a second, independent check`,
              `= refuse changes to the wallet code`,
              `= a delay on big moves`,
              `# 3 screens to fool, not 1`,
            ],
            `shieldCheck`,
          ),
        },
        links: { ...Ih, tamper: Fh.tamper },
        flows: [{ route: [`tamper`], kind: `tampered`, caption: `changed website`, rate: 0.35 }],
      },
    },
    {
      short: `The way in`,
      chapter: `insight`,
      title: `One person, one file`,
      body: [
        `The FBI blamed both Ronin and Bybit on North Korean hackers, and Chainalysis puts North Korea’s take in 2025 at $2.02 billion or more. US warnings describe the same way in: fake job offers and friendly messages aimed at one employee with the right access, until they open one file.`,
        `That’s why the defences are about people and process as much as code: fewer people with access, training against these approaches, and no single machine or website that can move the money.`,
      ],
      changes: [`~ the device back to normal`],
      metrics: { stolen: `North Korea, 2025: $2.02bn+`, signerSees: `—`, reallySigned: `—` },
      scene: {
        entities: {
          ...Ph({ mal: { tags: [Th(`“great job offer!”`, `red`, `mail`)] } }),
          card: Bh(
            `The usual way in`,
            [
              `! a fake job offer or recruiter`,
              `! one employee opens one file`,
              `! then: keys or the signing screen`,
              `= fewer people, separate machines`,
              `# FBI and CISA advisory, April 2022`,
            ],
            `mail`,
          ),
        },
        links: { ...Lh, lure: Fh.lure },
        flows: [{ route: [`lure`], kind: `malware`, caption: `job_offer.pdf`, rate: 0.35 }],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `The biggest crypto thefts went around the maths. Mt. Gox leaked coins from a hacked server for years; Bitfinex’s coins were followed across the public ledger and seized; Ronin’s 5-of-9 keys mostly sat with one company; Bybit’s signers approved what a tampered website showed them. Keep most coins offline, check balances daily, spread keys across people who can’t fall together, and verify what you sign on a screen the attacker can’t reach.`,
        `The scorecard: brute force holds, and nobody needed a quantum computer. Bugs bend it, from a hacked server to a tampered website. People break it, every time, and AI bends it further by making fake recruiters and messages more convincing.`,
      ],
      metrics: { stolen: `nothing`, signerSees: `what the device decodes`, reallySigned: `what they meant to sign` },
      scene: { entities: { ...Ph(), card: Vh }, links: Lh, flows: [zh(), Rh()] },
    },
  ],
};

var Uh = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Wh = (e = {}) => S(-14, -14, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var Gh = (e = {}) => m(-6, -6, { s: 3.6, h: 22, color: `blue`, glyph: `route`, label: [`Alice’s`, `ISP`], ...e });

var Kh = (e = {}) => m(1, 1, { s: 3.6, h: 22, color: `orange`, glyph: `route`, label: [`Transit`], ...e });

var qh = (e = {}) => m(8, 8, { s: 4, h: 26, color: `green`, glyph: `play`, label: [`YouTube`, `AS 36561`], ...e });

var Jh = (e = {}) => m(9, -7, { s: 3.6, h: 22, color: `slab`, glyph: `skull`, label: [`Mallory`], ...e });

var Yh = (e = {}) => ({
  alice: Wh(e.alice),
  isp: Gh(e.isp),
  transit: Kh(e.transit),
  dest: qh(e.dest),
  ...(e.mal ? { mal: Jh(e.mal === !0 ? {} : e.mal) } : {}),
});

var Xh = {
  a1: _(`alice`, `isp`, [`alice`, `isp`]),
  a2: _(`isp`, `transit`, [`isp`, `transit`]),
  a3: _(`transit`, `dest`, [`transit`, `dest`]),
  h3: _(`transit`, `mal`, [`transit`, `mal`], { style: `infected` }),
  n3: _(`dest`, `transit`, [`dest`, `transit`], { heads: `none` }),
  n2: _(`transit`, `isp`, [`transit`, `isp`], { heads: `none` }),
  mn: _(`mal`, `transit`, [`mal`, `transit`], { heads: `none`, style: `dashed` }),
  a1x: _(`alice`, `isp`, [`alice`, `isp`], { fail: 1 }),
  h3x: _(`transit`, `mal`, [`transit`, `mal`], { style: `infected`, fail: 1 }),
};

var Zh = { a1: Xh.a1, a2: Xh.a2, a3: Xh.a3, n3: Xh.n3, n2: Xh.n2 };

var Qh = { a1: Xh.a1, a2: Xh.a2, a3: Xh.a3, n3: Xh.n3, n2: Xh.n2, h3: Xh.h3, mn: Xh.mn };

var $h = (e = `youtube.com`, t = 0.4) => ({ route: [`a1`, `a2`, `a3`], kind: `req`, caption: e, rate: t });

var eg = (e = `youtube.com`, t = 0.4) => ({ route: [`a1`, `a2`, `h3`], kind: `req`, caption: e, rate: t });

var tg = (e = `/22 is here`) => ({ route: [`n3`, `n2`], kind: `route`, caption: e, rate: 0.25 });

var ng = (e = `/24 is here`) => ({ route: [`mn`, `n2`], kind: `badroute`, caption: e, rate: 0.3 });

var rg = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var ig = x({ x: 0, y: 0 }, `Scorecard: BGP hijacks`, [], {
  icon: `route`,
  chart: `score`,
  rows: [
    { label: `Brute force (nothing to guess: anyone may announce)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (RPKI’s records are signed with RSA)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (a route optimiser, a maintenance command)`, icon: `bug`, verdict: `bends` },
    { label: `People (one mistyped filter spreads worldwide)`, icon: `users`, verdict: `breaks` },
    { label: `AI (routing mistakes need no help)`, icon: `bot`, verdict: `holds` },
  ],
});

var ag = {
  id: `bgp`,
  title: `Hijacking the Internet’s Map`,
  summary: `BGP trusts every network’s word, so one false route can swallow YouTube.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`routeTo`, `originCheck`],
  legend: [`req`, `route`, `badroute`],
  goals: [
    { text: `How networks share the internet’s map`, step: 2 },
    { text: `Why the most specific route wins`, step: 3 },
    { text: `How a hijack and a leak differ`, step: 6 },
    { text: `What RPKI checks, and what it doesn’t`, step: 10 },
  ],
  steps: [
    {
      short: `The map`,
      chapter: `setup`,
      title: `Who knows the way to YouTube?`,
      body: [
        `The internet isn’t one network. It’s about 80,000 separate ones, called <b>autonomous systems</b>, run by ISPs, cloud providers, universities and companies. Each has a number: YouTube’s is AS 36561.`,
        `They tell each other which addresses they can reach using the <b>Border Gateway Protocol</b>, BGP. No central map exists. Every router builds its own from what its neighbours tell it, and Alice’s requests follow that map.`,
      ],
      metrics: { routeTo: `YouTube`, originCheck: `—` },
      scene: {
        entities: {
          ...Yh(),
          card: rg(
            `The internet’s map`,
            [
              `+ about 80,000 networks`,
              `+ each announces the addresses it holds`,
              `+ neighbours pass announcements on`,
              `= each router builds its own map`,
              `# BGP, first written down in 1989`,
            ],
            `map`,
          ),
        },
        links: Zh,
        flows: [$h(), tg()],
      },
    },
    {
      short: `Announce`,
      chapter: `technique`,
      title: `“These addresses are here”`,
      body: [
        `YouTube’s network announces a block of addresses: <b>208.65.152.0/22</b>. The /22 means every address whose first 22 bits match, and 32 − 22 = 10 bits are left over, so the block holds 2<sup>10</sup> = 1,024 addresses.`,
        `The transit network hears the announcement, adds its own number to the path, and passes it on. Alice’s ISP now knows: for those 1,024 addresses, send traffic to the transit network, which will take it to AS 36561.`,
      ],
      metrics: { routeTo: `YouTube`, originCheck: `—` },
      scene: {
        entities: {
          ...Yh({ dest: { tags: [Uh(`208.65.152.0/22`, `green`, `route`)] } }),
          card: rg(
            `One announcement`,
            [
              `+ block: 208.65.152.0/22`,
              `+ 32 − 22 = 10 bits free`,
              `= 2¹⁰ = 1,024 addresses`,
              `+ path: transit, then AS 36561`,
            ],
            `route`,
          ),
        },
        links: Zh,
        flows: [tg(), $h(`208.65.153.238`, 0.3)],
      },
    },
    {
      short: `Trust`,
      chapter: `problem`,
      title: `An announcement is a claim, not a proof`,
      body: [
        `BGP was designed when the networks on it knew each other. By default no router checks that the network announcing a block actually holds it: an announcement is believed because a neighbour passed it on.`,
        `And routers always prefer the <b>most specific</b> route. If YouTube announces a /22 (1,024 addresses) and Mallory announces a /24 inside it (2<sup>8</sup> = 256 addresses), traffic for those 256 goes to Mallory. This rule, longest-prefix match, is normally what lets networks split up blocks sensibly.`,
      ],
      changes: [`+ Mallory’s network`],
      metrics: { routeTo: `Mallory, for those 256`, originCheck: `nobody checks` },
      scene: {
        entities: {
          ...Yh({
            mal: { tags: [Uh(`208.65.153.0/24`, `red`, `route`)] },
            dest: { tags: [Uh(`208.65.152.0/22`, `green`, `route`)] },
          }),
          card: rg(
            `The most specific route wins`,
            [
              `+ YouTube: /22 = 1,024 addresses`,
              `! Mallory: /24 = 256 of them`,
              `! more specific, so it wins`,
              `! nobody checks who holds them`,
            ],
            `route`,
          ),
        },
        links: Qh,
        flows: [tg(), ng(), eg()],
      },
    },
    {
      short: `YouTube, 2008`,
      chapter: `problem`,
      title: `YouTube vanishes for two hours`,
      body: [
        `On 24 February 2008 a telecom company trying to block YouTube in its own country did it by announcing a more specific /24 of YouTube’s addresses and sending that traffic nowhere. The route was meant to stay inside its own network.`,
        `Its upstream provider passed the announcement on to the world without checking. Within minutes most of the internet’s YouTube traffic was going to a network that threw it away. YouTube was unreachable for just over two hours. About 80 minutes in, it started announcing more specific routes of its own, and the provider finally removed the bad one.`,
      ],
      changes: [`~ Mallory’s network becomes the telecom company`],
      metrics: { routeTo: `nowhere: dropped`, originCheck: `nobody checks` },
      scene: {
        entities: {
          ...Yh({
            mal: { glyph: `ban`, label: [`Telecom`, `company`], tags: [Uh(`blocking YouTube: /24`, `red`, `route`)] },
            dest: { tags: [Uh(`unreachable`, `red`, `eyeOff`)] },
          }),
          card: rg(
            `YouTube, 24 February 2008`,
            [
              `! a /24 meant for one country`,
              `! its provider passed it on`,
              `! the world’s traffic: thrown away`,
              `= 2 h 14 min to fix`,
              `# no attack: a block that escaped`,
            ],
            `video`,
          ),
        },
        links: { ...Qh, h3: Xh.h3x },
        flows: [ng(), eg()],
      },
    },
    {
      short: `MyEtherWallet`,
      chapter: `problem`,
      title: `Hijack the phone book, steal the coins`,
      body: [
        `On 24 April 2018 attackers had routes announced through eNet, an internet provider in Ohio, for more specific pieces of Amazon’s DNS service, Route 53. For about two hours, some people asking where <b>myetherwallet.com</b> lived got the attackers’ answer instead of Amazon’s.`,
        `The answer pointed to a copy of the site run by the attackers. Its certificate wasn’t valid, so browsers warned; people who clicked past the warning and logged in lost about $150,000 of ether.`,
      ],
      changes: [`~ the destination becomes Amazon’s DNS`],
      metrics: { routeTo: `a phishing site`, originCheck: `nobody checks` },
      scene: {
        entities: {
          ...Yh({
            mal: { label: [`Attackers`], tags: [Uh(`via an Ohio ISP`, `red`, `skull`)] },
            dest: { glyph: `globe`, label: [`Route 53`, `Amazon DNS`] },
          }),
          card: rg(
            `MyEtherWallet, 24 April 2018`,
            [
              `! more specific routes for Amazon DNS`,
              `! fake answers for one site`,
              `! the fake site’s certificate: invalid`,
              `! clicked past the warning: about $150k lost`,
              `# about two hours`,
            ],
            `wallet`,
          ),
        },
        links: Qh,
        flows: [ng(`/24s are here`), eg(`myetherwallet.com?`)],
      },
    },
    {
      short: `Leaks`,
      chapter: `insight`,
      title: `A leak: right routes, wrong place`,
      body: [
        `Not every bad route is a lie. On 24 June 2019 a small ISP in Pennsylvania used a route optimiser that split real routes into more specific pieces, for its own use only. One of its customers passed them to Verizon, and Verizon passed them to the world without filtering.`,
        `For about two hours, traffic for about 2,400 networks, Cloudflare and Amazon among them, squeezed through links built for a few small companies’ own traffic. Cloudflare lost about 15% of its global traffic at the worst point. Nobody lied about who held the addresses; the routes just went where they should never have been.`,
      ],
      changes: [`~ Mallory’s network becomes a small ISP and its customer`],
      metrics: { routeTo: `lost in a small network`, originCheck: `nobody checks` },
      scene: {
        entities: {
          ...Yh({
            mal: {
              color: `yellow`,
              glyph: `route`,
              label: [`Small ISP`],
              tags: [Uh(`leaked routes`, `red`, `share`)],
            },
            transit: { label: [`Verizon`], tags: [Uh(`passed them on`, `red`, `send`)] },
            dest: { glyph: `globe`, label: [`Cloudflare`, `and others`] },
          }),
          card: rg(
            `Route leak, 24 June 2019`,
            [
              `! an optimiser made more specific routes`,
              `! a customer leaked them to Verizon`,
              `! Verizon passed them on unfiltered`,
              `! about 2,400 networks hit, for two hours`,
              `# a mistake, not an attack`,
            ],
            `share`,
          ),
        },
        links: { ...Qh, h3: { ...Xh.h3x, fail: 0.6 } },
        flows: [ng(`/24s are here`), eg(`cloudflare.com`)],
      },
    },
    {
      short: `Facebook`,
      chapter: `insight`,
      title: `The map can go blank too`,
      body: [
        `On 4 October 2021 a command run during routine maintenance cut the links between Facebook’s data centres. Its DNS servers, unable to reach the data centres, did what they were built to do and withdrew their BGP announcements.`,
        `With no route to them, Facebook, Instagram and WhatsApp vanished from the internet for about six hours. The tools staff would normally use to fix it ran over the same network, so engineers had to go to the data centres in person.`,
      ],
      changes: [`− Mallory’s network`, `~ the destination becomes Facebook`],
      metrics: { routeTo: `nowhere: no route`, originCheck: `—` },
      scene: {
        entities: {
          ...Yh({
            dest: {
              color: `blue`,
              glyph: `users`,
              label: [`Facebook`],
              tags: [Uh(`routes withdrawn`, `red`, `unplug`)],
            },
            isp: { tags: [Uh(`no route`, `red`, `ban`)] },
          }),
          card: rg(
            `Facebook, 4 October 2021`,
            [
              `! a maintenance command cut the backbone`,
              `! DNS withdrew its routes, as designed`,
              `! Facebook, Instagram, WhatsApp: gone`,
              `! about six hours`,
              `# fixed on site, by hand`,
            ],
            `unplug`,
          ),
        },
        links: { a1: Xh.a1x, a2: Xh.a2, a3: Xh.a3 },
        flows: [{ route: [`a1`], kind: `req`, caption: `facebook.com`, rate: 0.4 }],
      },
    },
    {
      short: `RPKI`,
      chapter: `solution`,
      title: `Sign who may announce what`,
      body: [
        `The fix is <b>RPKI</b>, the Resource Public Key Infrastructure. The registries that hand out addresses issue certificates for them, and a holder uses theirs to sign a small record called a <b>ROA</b>: which network may announce a block, and how specific its routes may be.`,
        `YouTube’s would say: only AS 36561 may announce 208.65.152.0/22, and nothing longer than /22. Mallory can still announce a /24, but now it contradicts a signed record anyone can check.`,
      ],
      changes: [`+ a signed record for YouTube’s block`],
      metrics: { routeTo: `YouTube`, originCheck: `signed record published` },
      scene: {
        entities: {
          ...Yh({ dest: { tags: [Uh(`ROA: AS 36561, /22 max`, `green`, `fileKey`)] } }),
          card: rg(
            `A route origin record (ROA)`,
            [
              `+ block: 208.65.152.0/22`,
              `+ only network: AS 36561`,
              `+ most specific allowed: /22`,
              `= signed via the address registry`,
              `# anyone can fetch and check it`,
            ],
            `fileKey`,
          ),
        },
        links: Zh,
        flows: [tg(), $h()],
      },
    },
    {
      short: `Drop invalid`,
      chapter: `technique`,
      title: `Check every route, drop the invalid`,
      body: [
        `Routers doing <b>route origin validation</b> compare each announcement with the signed records. A route is valid if a record allows it, invalid if a record contradicts it, and unknown if there’s no record. Invalid routes are dropped.`,
        `Mallory’s /24 fails twice: wrong network, and longer than /22. The transit network drops it, and Alice’s traffic keeps going to YouTube. By late 2026 about 70% of routed IPv4 blocks had a signed record. But a record only helps where routers check it, and many networks still don’t.`,
      ],
      changes: [`+ Mallory’s network`],
      metrics: { routeTo: `YouTube`, originCheck: `RPKI: invalid route dropped` },
      scene: {
        entities: {
          ...Yh({
            mal: { tags: [Uh(`/24: invalid`, `red`, `ban`)] },
            transit: { tags: [Uh(`checks origins`, `green`, `shieldCheck`)] },
            dest: { tags: [Uh(`ROA: AS 36561, /22 max`, `green`, `fileKey`)] },
          }),
          card: rg(
            `Route origin validation`,
            [
              `= valid: a record allows it`,
              `! invalid: a record contradicts it`,
              `+ unknown: no record yet`,
              `= invalid routes are dropped`,
              `# about 70% of IPv4 blocks covered`,
            ],
            `shieldCheck`,
          ),
        },
        links: { ...Zh, mn: { ...Xh.mn, style: `cut` } },
        flows: [tg(), { route: [`mn`], kind: `badroute`, caption: `/24: dropped`, rate: 0.3 }, $h()],
      },
    },
    {
      short: `The path`,
      chapter: `tradeoff`,
      title: `The origin is checked, the path isn’t`,
      body: [
        `RPKI checks only the network at the end of a route, not the path to it. A network can still claim to be next door to AS 36561 with a route that ends in the right number; the origin looks valid, and nothing checks the hop before it.`,
        `Signing every hop, called BGPsec, was standardised in 2017 but barely used, because every router on a path must take part. A lighter check, ASPA, still being standardised, lets each network publish who its real providers are. Until that spreads, networks filter what customers may announce and watch for their own addresses appearing from strange places.`,
      ],
      metrics: { routeTo: `Mallory, via a false path`, originCheck: `origin only; path unchecked` },
      scene: {
        entities: {
          ...Yh({
            mal: { tags: [Uh(`path: me, then AS 36561`, `red`, `route`)] },
            transit: { tags: [Uh(`origin looks valid`, `paper`, `shieldCheck`)] },
            dest: { tags: [Uh(`ROA: AS 36561, /22 max`, `green`, `fileKey`)] },
          }),
          card: rg(
            `What RPKI misses`,
            [
              `= the origin: checked`,
              `! the path: anyone can make it up`,
              `+ BGPsec: signs each hop, barely used`,
              `+ ASPA: lists each network’s providers`,
              `= meanwhile: filters and monitoring`,
            ],
            `waypoints`,
          ),
        },
        links: Qh,
        flows: [tg(), ng(`me, then 36561`), eg()],
      },
    },
    {
      short: `HTTPS`,
      chapter: `insight`,
      title: `Moving traffic isn’t reading it`,
      body: [
        `A hijack moves packets, but encryption decides what they’re worth. Mallory doesn’t have YouTube’s private key, so she can’t produce its certificate; Alice’s browser connects to her and shows an error instead of a page.`,
        `MyEtherWallet’s losses came from people who clicked past that error. Sites using HSTS remove the button. So the layers stack: RPKI makes hijacks harder, and HTTPS makes the ones that still happen far less useful.`,
      ],
      metrics: { routeTo: `Mallory, but only an error page`, originCheck: `nobody checks` },
      scene: {
        entities: {
          ...Yh({
            mal: { tags: [Uh(`no valid certificate`, `green`, `lock`)] },
            alice: { tags: [Uh(`certificate error`, `paper`, `alert`)] },
          }),
          card: rg(
            `Hijack meets HTTPS`,
            [
              `! traffic still reaches Mallory`,
              `= but she has no valid certificate`,
              `= the browser shows an error`,
              `= HSTS: no click-through button`,
              `# MyEtherWallet’s victims clicked through`,
            ],
            `lock`,
          ),
        },
        links: Qh,
        flows: [ng(), eg(`https://youtube.com`)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `About 80,000 networks build the internet’s map from each other’s announcements, and the most specific route wins. By default nobody checks who holds the addresses, so one escaped /24 took YouTube offline in 2008, a hijack of Amazon’s DNS stole ether in 2018, and a leak through Verizon lost traffic in 2019. RPKI lets holders sign who may announce their blocks, and routers drop invalid routes; the path itself is still unchecked, and HTTPS limits what a hijack can get.`,
        `The scorecard: brute force holds, since there’s nothing to guess, and quantum bends it because RPKI’s records are signed with RSA. Bugs bend it, from a route optimiser to a maintenance command. People break it: one wrong filter spreads worldwide in minutes. AI holds, since routing mistakes need no help.`,
      ],
      metrics: { routeTo: `YouTube`, originCheck: `RPKI: invalid route dropped` },
      scene: { entities: { ...Yh(), card: ig }, links: Zh, flows: [tg(), $h()] },
    },
  ],
};

var og = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var sg = (e = {}) => C(-12, -6, `datacenter`, { label: `Europe`, labelIcon: `building`, ...e });

var cg = (e = {}) => C(8, 14, `datacenter`, { label: `North America`, labelIcon: `building`, ...e });

var lg = (e = {}) => C(-2, 10, `ship`, { label: `Ship`, labelIcon: `waves`, ...e });

var ug = {
  c1: _(`dcA`, `dcB`, [`dcA`, `dcB`]),
  c1cut: _(`dcA`, `dcB`, [`dcA`, `dcB`], { style: `cut` }),
  c2: _(`dcA`, `dcB`, [`dcA`, [-3, -15], [17, 5], `dcB`]),
  c2cut: _(`dcA`, `dcB`, [`dcA`, [-3, -15], [17, 5], `dcB`], { style: `cut` }),
};

var dg = (e = `c1`, t = `international traffic`) => ({ route: [e], kind: `req`, caption: t, rate: 0.45 });

var fg = {
  mal: () => S(-13, -9, `mallory`, { label: `Attackers`, labelIcon: `skull` }),
  vpn: (e = {}) => m(-8, -4, { s: 3, h: 16, color: `yellow`, glyph: `lock`, label: [`VPN`], ...e }),
  mgmt: (e = {}) => m(-3, 1, { s: 3.6, h: 22, color: `blue`, glyph: `settings`, label: [`Viasat`, `control`], ...e }),
  sat: (e = {}) => C(3, 7, `satellite`, { label: `KA-SAT`, labelIcon: `signal`, ...e }),
  m1: (e = {}) => C(12, 16, `router`, { label: `Home modem`, labelIcon: `wifi`, ...e }),
  m2: (e = {}) => C(12, -2, `router`, { label: `Wind farm modem`, labelIcon: `wifi`, ...e }),
  t1: (e = {}) => C(17, 3, `turbine`, { label: `Wind turbine`, labelIcon: `zap`, ...e }),
};

var pg = (e = {}) => ({
  ...(e.mal ? { mal: fg.mal() } : {}),
  vpn: fg.vpn(e.vpn),
  mgmt: fg.mgmt(e.mgmt),
  sat: fg.sat(e.sat),
  m1: fg.m1(e.m1),
  m2: fg.m2(e.m2),
  t1: fg.t1(e.t1),
});

var mg = {
  in: _(`mal`, `vpn`, [`mal`, `vpn`], { style: `dashed` }),
  lat: _(`vpn`, `mgmt`, [`vpn`, `mgmt`]),
  up: _(`mgmt`, `sat`, [`mgmt`, `sat`]),
  d1: _(`sat`, `m1`, [`sat`, `m1`]),
  d2: _(`sat`, `m2`, [`sat`, `m2`]),
  ctl: _(`m2`, `t1`, [`m2`, `t1`], { style: `dashed` }),
};

var hg = {
  gps: (e = {}) => C(-4, 8, `satellite`, { label: `GPS satellite`, labelIcon: `signal`, ...e }),
  boat: (e = {}) => C(6, -2, `ship`, { label: `Ship`, labelIcon: `waves`, ...e }),
  jam: (e = {}) => C(-10, -10, `tower`, { label: `Jammer`, labelIcon: `radio`, ...e }),
  airport: (e = {}) => C(6, -2, `office`, { label: `Tartu airport`, labelIcon: `plane`, ...e }),
  fake: () => g(15, 3, 3, 12, `GPS: “an airport”`),
};

var gg = {
  sig: _(`gps`, `boat`, [`gps`, [6, 8], `boat`]),
  jamL: _(`jam`, `boat`, [`jam`, [6, -10], `boat`], { style: `dashed` }),
  sigA: _(`gps`, `airport`, [`gps`, [6, 8], `airport`]),
  jamA: _(`jam`, `airport`, [`jam`, [6, -10], `airport`], { style: `dashed` }),
  lie: _(`boat`, `fake`, [`boat`, [15, -2], `fake`], { style: `dashed` }),
};

var _g = (e = `sig`, t = `time + position`) => ({ route: [e], kind: `signal`, caption: t, rate: 0.35 });

var vg = (e = `jamL`, t = `noise`) => ({ route: [e], kind: `noise`, caption: t, rate: 0.6 });

var yg = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var bg = x({ x: 0, y: 0 }, `Scorecard: cables, satellites & GPS`, [], {
  icon: `waves`,
  chart: `score`,
  rows: [
    { label: `Brute force (an anchor skips the maths)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (none of these needed it)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (one misconfigured VPN reached every modem)`, icon: `bug`, verdict: `bends` },
    { label: `People (one crew, one anchor, five cables)`, icon: `users`, verdict: `breaks` },
    { label: `AI (anchors and jammers need no help)`, icon: `bot`, verdict: `holds` },
  ],
});

var xg = {
  id: `cables-satellites`,
  title: `Cables, Satellites & GPS`,
  summary: `Anchors on the seabed, a wiper in the sky, and a GPS signal anyone can fake.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`cablesCut`, `modemsWiped`, `gpsSays`],
  legend: [`req`, `malware`, `signal`, `noise`],
  goals: [
    { text: `Why cables carry the internet, and how they break`, step: 2 },
    { text: `Why spare routes must really be separate`, step: 5 },
    { text: `How one VPN reached thousands of modems`, step: 7 },
    { text: `How GPS is jammed and faked, and checked`, step: 11 },
  ],
  steps: [
    {
      short: `Under the sea`,
      chapter: `setup`,
      title: `The internet runs along the seabed`,
      body: [
        `When Alice in Europe loads a page from North America, her data doesn’t go up to a satellite. It runs through glass fibres in a cable on the seabed. The ITU, the UN’s telecoms agency, says submarine cables carry over 99% of international data.`,
        `TeleGeography, which maps them, counts more than 600 cables in service or planned. Satellites carry only a tiny share. So the cables, their landing stations and the ships that repair them are part of the internet’s critical infrastructure.`,
      ],
      metrics: { cablesCut: `0`, modemsWiped: `—`, gpsSays: `—` },
      scene: {
        entities: {
          dcA: sg(),
          dcB: cg(),
          card: yg(
            `Undersea cables`,
            [
              `+ over 600 in service or planned`,
              `= over 99% of international data`,
              `+ satellites: a tiny share`,
              `# ITU; TeleGeography, 2026`,
            ],
            `waves`,
          ),
        },
        links: { c1: ug.c1 },
        flows: [dg()],
      },
    },
    {
      short: `Anchors`,
      chapter: `problem`,
      title: `Cables break every week`,
      body: [
        `Cables break about 200 times a year, nearly four a week. About two-thirds of faults are accidents: fishing gear and ships’ anchors dragged along the seabed.`,
        `A repair ship must sail out, haul the cable up and splice it, which can take days or weeks. Usually nobody notices, because traffic moves to other cables. The trouble starts when there aren’t enough of them.`,
      ],
      changes: [`+ a ship dragging its anchor`],
      metrics: { cablesCut: `1, by accident`, modemsWiped: `—`, gpsSays: `—` },
      scene: {
        entities: {
          dcA: sg(),
          dcB: cg(),
          ship: lg({ state: `anchor`, tags: [og(`anchor down`, `red`, `alert`)] }),
          card: yg(
            `Cable faults`,
            [
              `! about 200 a year`,
              `! about 4 a week`,
              `+ two-thirds: fishing and anchors`,
              `+ repair: days to weeks`,
              `# TeleGeography, citing the ICPC`,
            ],
            `unplug`,
          ),
        },
        links: { c1: ug.c1cut, c2: ug.c2 },
        flows: [dg(`c2`, `rerouted`)],
      },
    },
    {
      short: `The Baltic`,
      chapter: `problem`,
      title: `The Baltic Sea, 2023 and 2024`,
      body: [
        `On 8 October 2023 a gas pipeline and telecom cables between Finland and Estonia were damaged; Finnish investigators found the cause was a container ship’s anchor. On 17 and 18 November 2024 two more cables were cut within a day: one from Lithuania to Sweden, one from Finland to Germany.`,
        `A bulk carrier that had passed over both was suspected, but Sweden’s investigation ended inconclusively. That’s the hard part: a dragged anchor looks the same whether it was an accident or not.`,
      ],
      changes: [`~ the data centres: Finland and Germany`],
      metrics: { cablesCut: `2 in two days`, modemsWiped: `—`, gpsSays: `—` },
      scene: {
        entities: {
          dcA: sg({ label: `Finland` }),
          dcB: cg({ label: `Germany` }),
          ship: lg({ state: `anchor` }),
          card: yg(
            `The Baltic, 2023 to 2024`,
            [
              `! 8 Oct 2023: pipeline and cables`,
              `! anchor of a container ship`,
              `! 17 Nov 2024: Lithuania–Sweden`,
              `! 18 Nov 2024: Finland–Germany`,
              `# accident or not? hard to prove`,
            ],
            `waves`,
          ),
        },
        links: { c1: ug.c1cut, c2: ug.c2cut },
        flows: [],
      },
    },
    {
      short: `Eagle S`,
      chapter: `insight`,
      title: `One anchor, five cables`,
      body: [
        `On 25 December 2024 the Estlink 2 power cable between Finland and Estonia and four telecom cables were damaged. The next day Finnish authorities boarded the tanker Eagle S. Prosecutors later charged its captain and two officers, saying it had dragged its anchor for about 90 kilometres.`,
        `A Helsinki court dismissed the case in October 2025, saying Finland lacked jurisdiction; the Court of Appeal reversed that in August 2026 and sent it back. On 14 January 2025 NATO launched Baltic Sentry, putting ships, aircraft and drones on watch over the sea.`,
      ],
      changes: [`~ the data centres: Finland and Estonia`],
      metrics: { cablesCut: `5 in one night`, modemsWiped: `—`, gpsSays: `—` },
      scene: {
        entities: {
          dcA: sg({ label: `Finland` }),
          dcB: cg({ label: `Estonia` }),
          ship: lg({ state: `anchor`, label: `Eagle S`, tags: [og(`anchor dragged ~90 km`, `red`, `alert`)] }),
          card: yg(
            `Christmas Day 2024`,
            [
              `! Estlink 2 power cable`,
              `! plus four telecom cables`,
              `! a tanker’s anchor, ~90 km`,
              `+ Oct 2025: case dismissed`,
              `+ Aug 2026: appeal court reverses`,
              `= Jan 2025: NATO Baltic Sentry`,
            ],
            `zap`,
          ),
        },
        links: { c1: ug.c1cut, c2: ug.c2cut },
        flows: [],
      },
    },
    {
      short: `Spread out`,
      chapter: `solution`,
      title: `Separate routes, really separate`,
      body: [
        `The defence is not to depend on any one cable. Small numbers show why: if each of three separate routes is down 1% of the time, all three are down together only 0.01 × 0.01 × 0.01 = one millionth of the time.`,
        `But only if they really are separate. Cables laid side by side can go in one drag: Eagle S’s anchor crossed five. So operators spread cables and landing points apart, keep repair ships ready, and track ships that slow down over cables. And because most traffic is encrypted, tapping a cable yields little.`,
      ],
      changes: [`− the ship`],
      metrics: { cablesCut: `1, traffic rerouted`, modemsWiped: `—`, gpsSays: `—` },
      scene: {
        entities: {
          dcA: sg(),
          dcB: cg(),
          card: yg(
            `Separate routes`,
            [
              `+ 3 routes, each down 1% of the time`,
              `= all down: 0.01³ = 1 in a million`,
              `! only if a single anchor can’t reach two`,
              `= spread landings, repair ships, patrols`,
              `= encrypted traffic: tapping yields little`,
            ],
            `split`,
          ),
        },
        links: { c1: ug.c1cut, c2: ug.c2 },
        flows: [dg(`c2`, `rerouted`)],
      },
    },
    {
      short: `Viasat`,
      chapter: `problem`,
      title: `A wiper in the sky`,
      body: [
        `Satellites have a weak point on the ground. At about 03:02 UTC on 24 February 2022, the morning Russia invaded Ukraine, attackers got into Viasat’s KA-SAT network through a misconfigured VPN device, then reached the network that manages its customers’ satellite modems.`,
        `From there they sent commands that overwrote the modems’ flash memory. Tens of thousands of modems, in Ukraine and across Europe, dropped off the network at once and never came back on their own: Viasat shipped nearly 30,000 replacements.`,
      ],
      changes: [`~ a satellite network replaces the cables`],
      metrics: { cablesCut: `—`, modemsWiped: `tens of thousands`, gpsSays: `—` },
      scene: {
        entities: {
          ...pg({
            mal: !0,
            vpn: { tags: [og(`misconfigured`, `red`, `alert`)] },
            m1: { state: `off`, tags: [og(`wiped`, `red`, `skull`)] },
            m2: { state: `off` },
          }),
          card: yg(
            `Viasat KA-SAT, 24 Feb 2022`,
            [
              `! in through a misconfigured VPN`,
              `! then the modem management network`,
              `! flash memory overwritten`,
              `! tens of thousands offline at once`,
              `# Viasat shipped ~30,000 new modems`,
            ],
            `skull`,
          ),
        },
        links: mg,
        flows: [
          { route: [`in`, `lat`, `up`, `d1`], kind: `malware`, caption: `wipe`, rate: 0.3 },
          { route: [`up`, `d2`], kind: `malware`, caption: `wipe`, rate: 0.25 },
        ],
      },
    },
    {
      short: `Turbines`,
      chapter: `insight`,
      title: `5,800 turbines, out of reach`,
      body: [
        `The modems weren’t only in homes. The wind turbine maker Enercon said about 5,800 of its turbines, 11 gigawatts in Germany and central Europe, lost remote monitoring and control. They kept generating on their own, but nobody could watch or steer them from afar.`,
        `On 10 May 2022 the EU, UK and US attributed the attack to Russia. The lesson is about shared paths: one management network reached every modem at once. Strong logins on remote access, a separate network for management, and a way to recover devices remotely all shrink that.`,
      ],
      metrics: { cablesCut: `—`, modemsWiped: `tens of thousands; 5,800 turbines blind`, gpsSays: `—` },
      scene: {
        entities: {
          ...pg({
            mal: !0,
            m1: { state: `off` },
            m2: { state: `off`, tags: [og(`turbines out of reach`, `red`, `eyeOff`)] },
          }),
          card: yg(
            `Collateral damage`,
            [
              `! ~5,800 Enercon turbines, 11 GW`,
              `! remote control and monitoring: lost`,
              `+ they kept generating on their own`,
              `# 10 May 2022: EU, UK, US name Russia`,
              `= MFA, separate management, recovery`,
            ],
            `zap`,
          ),
        },
        links: { ...mg, ctl: { ...mg.ctl, style: `cut` } },
        flows: [],
      },
    },
    {
      short: `GPS`,
      chapter: `technique`,
      title: `A whisper from 20,200 km`,
      body: [
        `GPS satellites fly about 20,200 km up, each broadcasting its precise time and position. A receiver times signals from at least four of them to work out where it is. Light travels 300 metres in a microsecond, so tiny timing errors become big position errors.`,
        `By the time a signal reaches the ground it’s about 1.4 × 10<sup>−16</sup> watts, roughly a ten-millionth of a billionth of a watt, weaker than the background radio noise. And the civilian signal carries no signature: a receiver can’t tell a real one from a convincing copy.`,
      ],
      changes: [`~ GPS replaces the satellite network`],
      metrics: { cablesCut: `—`, modemsWiped: `—`, gpsSays: `right: you are here` },
      scene: {
        entities: {
          gps: hg.gps(),
          boat: hg.boat(),
          card: yg(
            `The GPS signal`,
            [
              `+ satellites about 20,200 km up`,
              `+ a fix needs 4 of them`,
              `+ 1 µs of timing = 300 m`,
              `! arrives at ~1.4 × 10⁻¹⁶ W`,
              `! civilian signal: unsigned`,
            ],
            `signal`,
          ),
        },
        links: { sig: gg.sig },
        flows: [_g()],
      },
    },
    {
      short: `Jam or fake`,
      chapter: `problem`,
      title: `Drown it, or fake it`,
      body: [
        `<b>Jamming</b> is noise: a nearby transmitter, even a small one, drowns a signal that weak, and the receiver gets no fix. <b>Spoofing</b> is subtler: fake signals, a little stronger than the real ones, that carry a believable wrong time and position.`,
        `In June 2017 the US Maritime Administration warned of GPS interference in the Black Sea. Press reports said about 20 ships found their GPS placing them at an inland airport. A crew that notices can steer by radar and charts; an autopilot that doesn’t would sail on.`,
      ],
      changes: [`+ a jammer on the shore`],
      metrics: { cablesCut: `—`, modemsWiped: `—`, gpsSays: `an airport inland: spoofed` },
      scene: {
        entities: {
          gps: hg.gps(),
          boat: hg.boat({ tags: [og(`position: wrong`, `red`, `map`)] }),
          jam: hg.jam(),
          fake: hg.fake(),
          card: yg(
            `Jamming and spoofing`,
            [
              `! jamming: noise, so no fix`,
              `! spoofing: fake signals, wrong position`,
              `! Black Sea, June 2017: US alert`,
              `! reported: ~20 ships “at an airport”`,
            ],
            `radio`,
          ),
        },
        links: { sig: gg.sig, jamL: gg.jamL, lie: gg.lie },
        flows: [_g(), { route: [`jamL`], kind: `signal`, caption: `fake, stronger`, rate: 0.45 }],
      },
    },
    {
      short: `Baltic skies`,
      chapter: `problem`,
      title: `Flights that turn back`,
      body: [
        `Since 2022 GPS interference around the Baltic has become routine. Lithuania’s regulator says more than 1,000 aircraft a month were affected in its airspace in the first half of 2025.`,
        `On 25 and 26 April 2024 two Finnair flights to Tartu, Estonia, turned back to Helsinki: the airport’s approach system needed GPS. Finnair stopped flying there from 29 April to the end of May, until an approach that didn’t need GPS was in place. In 2025 the ICAO Assembly, the UN aviation body, concluded that Russia had violated the Chicago Convention.`,
      ],
      changes: [`~ Tartu airport replaces the ship`],
      metrics: { cablesCut: `—`, modemsWiped: `—`, gpsSays: `no fix: jammed` },
      scene: {
        entities: {
          gps: hg.gps(),
          airport: hg.airport({ tags: [og(`approach needs GPS`, `red`, `plane`)] }),
          jam: hg.jam(),
          card: yg(
            `Baltic GPS interference`,
            [
              `! Lithuania, H1 2025: 1,000+ aircraft a month`,
              `! 25–26 Apr 2024: two flights turn back`,
              `! Tartu route paused to the end of May`,
              `= fix: an approach without GPS`,
              `# ICAO Assembly, 2025: Russia`,
            ],
            `plane`,
          ),
        },
        links: { sigA: gg.sigA, jamA: gg.jamA },
        flows: [_g(`sigA`), vg(`jamA`)],
      },
    },
    {
      short: `Cross-check`,
      chapter: `solution`,
      title: `Never trust one sensor`,
      body: [
        `Planes and ships don’t navigate on GPS alone. Inertial sensors, radio beacons and radar keep working when it’s jammed, and a good receiver flags a position that suddenly jumps or a signal that’s suspiciously strong.`,
        `Europe’s Galileo now signs its navigation messages: its <b>OSNMA</b> service, live since 24 July 2025, lets a receiver check the data really came from Galileo. It can’t stop jamming, and a recording of real signals played back later needs other checks, so it’s one layer among several.`,
      ],
      changes: [`~ the ship returns`, `− the false position`],
      metrics: { cablesCut: `—`, modemsWiped: `—`, gpsSays: `right: signed and cross-checked` },
      scene: {
        entities: {
          gps: hg.gps({ label: `Galileo satellite`, tags: [og(`signed messages`, `green`, `shieldCheck`)] }),
          boat: hg.boat({ tags: [og(`checks: radar, inertial`, `green`, `check`)] }),
          jam: hg.jam(),
          card: yg(
            `Defences`,
            [
              `= inertial sensors, beacons, radar`,
              `= flag jumps and too-strong signals`,
              `= Galileo OSNMA: signed data, since 2025`,
              `! signing can’t stop jamming`,
              `! replays still need other checks`,
            ],
            `shieldCheck`,
          ),
        },
        links: { sig: gg.sig, jamL: { ...gg.jamL, style: `cut` } },
        flows: [_g(`sig`, `signed`)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `Over 99% of international data crosses the seabed in cables that break about 200 times a year, mostly by accident, and in the Baltic five went in one night. Spare routes only help if one anchor can’t reach them all. Viasat showed that a satellite network falls through its ground systems: one misconfigured VPN led to tens of thousands of wiped modems and 5,800 turbines out of reach. GPS arrives as a whisper with no signature, so it can be drowned or faked; cross-checks and Galileo’s signed messages make it harder.`,
        `The scorecard: brute force and quantum hold, since anchors and jammers skip the maths entirely. Bugs bend it: one misconfigured VPN reached every modem. People break it, whether a crew drags an anchor or a state runs a jammer. AI holds, since none of this needs it.`,
      ],
      metrics: { cablesCut: `0`, modemsWiped: `0`, gpsSays: `right: signed and cross-checked` },
      scene: {
        entities: { dcA: sg(), dcB: cg(), card: bg },
        links: { c1: ug.c1, c2: ug.c2 },
        flows: [dg(), dg(`c2`, `second route`)],
      },
    },
  ],
};

var Sg = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Cg = (e = {}) => C(-14, -10, `bank`, { label: `Alice’s bank`, labelIcon: `landmark`, ...e });

var wg = (e = {}) =>
  m(-6, -2, { s: 3.6, h: 24, color: `blue`, glyph: `database`, label: [`Alice’s`, `carrier`], ...e });

var Tg = (e = {}) => m(2, 6, { s: 3.6, h: 20, color: `purple`, glyph: `network`, label: [`SS7`], ...e });

var Eg = (e = {}) => m(-6, 14, { s: 3.4, h: 20, color: `orange`, glyph: `globe`, label: [`Carrier`, `abroad`], ...e });

var Dg = (e = {}) => m(10, 14, { s: 3.4, h: 20, color: `slab`, glyph: `skull`, label: [`Mallory`], ...e });

var Og = (e = {}) => C(6, -14, `tower`, { label: `Cell tower`, labelIcon: `radio`, ...e });

var kg = (e = {}) =>
  C(12, -10, `phone`, { label: `Alice’s phone`, labelIcon: `smartphone`, state: `sms`, text: `482913`, ...e });

var Ag = (e = {}) => S(16, -6, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var jg = (e = {}) => ({
  bank: Cg(e.bank),
  home: wg(e.home),
  hub: Tg(e.hub),
  ...(e.abroad ? { abroad: Eg(e.abroad === !0 ? {} : e.abroad) } : {}),
  ...(e.mal ? { mal: Dg(e.mal === !0 ? {} : e.mal) } : {}),
  tower: Og(e.tower),
  ...(e.phone === !1 ? {} : { phone: kg(e.phone) }),
  alice: Ag(e.alice),
});

var E = {
  s1: _(`bank`, `home`, [`bank`, `home`]),
  s2: _(`home`, `tower`, [`home`, `tower`]),
  s3: _(`tower`, `phone`, [`tower`, [12, -14], `phone`]),
  ab: _(`abroad`, `hub`, [`abroad`, `hub`]),
  q1: _(`mal`, `hub`, [`mal`, `hub`]),
  q2: _(`hub`, `home`, [`hub`, `home`]),
  r1: _(`home`, `hub`, [`home`, `hub`], { heads: `none` }),
  r2: _(`hub`, `mal`, [`hub`, `mal`], { style: `infected` }),
  call: _(`mal`, `home`, [`mal`, [10, 1], [-6, 1], `home`], { style: `dashed` }),
};

var Mg = { s1: E.s1, s2: E.s2, s3: E.s3 };

var Ng = { q1: E.q1, q2: E.q2 };

var Pg = { s1: E.s1, q1: E.q1, q2: E.q2, r1: E.r1, r2: E.r2 };

var Fg = (e = `code 482913`) => ({ route: [`s1`, `s2`, `s3`], kind: `letter`, caption: e, rate: 0.35 });

var Ig = () => ({ route: [`ab`, `q2`], kind: `req`, caption: `where is she?`, rate: 0.3, bounce: !0 });

var Lg = (e = `where is Alice?`) => ({ route: [`q1`, `q2`], kind: `req`, caption: e, rate: 0.35, bounce: !0 });

var Rg = (e = `Alice is with me now`) => ({ route: [`q1`, `q2`], kind: `tampered`, caption: e, rate: 0.3 });

var zg = (e = `code 482913`) => ({ route: [`s1`, `r1`, `r2`], kind: `letter`, caption: e, rate: 0.35 });

var Bg = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Vg = x({ x: 0, y: 0 }, `Scorecard: phone networks`, [], {
  icon: `radio`,
  chart: `score`,
  rows: [
    { label: `Brute force (no code was ever guessed)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (nothing here is encrypted to break)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (SS7 checks nothing, by design)`, icon: `bug`, verdict: `breaks` },
    { label: `People (one phone call moves your number)`, icon: `users`, verdict: `breaks` },
    { label: `AI (cloned voices make that call easier)`, icon: `bot`, verdict: `bends` },
  ],
});

var Hg = {
  id: `telecom`,
  title: `Phone Networks & SS7`,
  summary: `The phone network trusts every carrier, so your location and your SMS codes can be taken.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`smsGoesTo`, `locationTo`],
  legend: [`letter`, `req`, `tampered`, `sealed`],
  goals: [
    { text: `Why SS7 believes any network`, step: 2 },
    { text: `How phones are tracked and texts redirected`, step: 4 },
    { text: `How a SIM swap gets the same result`, step: 6 },
    { text: `What to use instead of SMS codes`, step: 9 },
  ],
  steps: [
    {
      short: `Roaming`,
      chapter: `setup`,
      title: `Carriers talk to each other`,
      body: [
        `When Alice’s bank texts her a login code, it goes to her carrier, which sends it to the cell tower her phone is using. When she travels, the carrier abroad asks her home carrier who she is and where to send her calls and texts.`,
        `Carriers have those conversations over <b>SS7</b>, Signalling System No. 7, developed from the mid-1970s and standardised from 1980. It joins carriers around the world, and it’s still in use alongside the newer 4G and 5G systems.`,
      ],
      metrics: { smsGoesTo: `Alice`, locationTo: `only her carrier` },
      scene: {
        entities: {
          ...jg({ abroad: !0 }),
          card: Bg(
            `SS7`,
            [
              `+ carriers ask each other questions`,
              `+ where is she? where do texts go?`,
              `+ developed from the mid-1970s`,
              `+ standardised from 1980`,
              `# still in use beside 4G and 5G`,
            ],
            `radio`,
          ),
        },
        links: { ...Mg, ab: E.ab, q2: E.q2 },
        flows: [Fg(), Ig()],
      },
    },
    {
      short: `Trust`,
      chapter: `problem`,
      title: `A club that checks nothing`,
      body: [
        `SS7 was designed for a small, closed group of national phone companies who knew each other. The EU’s cyber agency ENISA puts it plainly: networks were connected “based on trust”. A request is believed because it arrived on the network.`,
        `Today far more companies have access than that original club, and some rent it out. So the question “where is this phone?” is answered for whoever asks, if they can reach the network at all.`,
      ],
      changes: [`+ Mallory, with rented access`],
      metrics: { smsGoesTo: `Alice`, locationTo: `anyone with access` },
      scene: {
        entities: {
          ...jg({
            abroad: !0,
            mal: { tags: [Sg(`rented access`, `red`, `key`)] },
            hub: { tags: [Sg(`no checks`, `red`, `alert`)] },
          }),
          card: Bg(
            `Built on trust`,
            [
              `! made for a closed club`,
              `! requests believed on arrival`,
              `! no check of who’s asking`,
              `! access is now rented out`,
              `# ENISA, 2018`,
            ],
            `users`,
          ),
        },
        links: { ...Mg, ab: E.ab, ...Ng },
        flows: [Fg(), Ig()],
      },
    },
    {
      short: `Track`,
      chapter: `problem`,
      title: `Where is Alice?`,
      body: [
        `Mallory sends Alice’s carrier the same question a roaming partner would: where is this subscriber? The carrier answers with the cell her phone is using, which in a city can narrow her down to a neighbourhood.`,
        `At a Hamburg hacker congress on 27 December 2014, the researcher Tobias Engel showed this working and warned that “companies are now selling the ability to track your phone number wherever you go.” Repeat the question every few minutes and you have a map of Alice’s day.`,
      ],
      metrics: { smsGoesTo: `Alice`, locationTo: `Mallory` },
      scene: {
        entities: {
          ...jg({ mal: !0, alice: { tags: [Sg(`tracked`, `red`, `map`)] } }),
          card: Bg(
            `Location tracking`,
            [
              `! Mallory asks: where is Alice?`,
              `! the carrier names her cell`,
              `! ask again: a map of her day`,
              `# 31C3, Hamburg, 27 Dec 2014`,
            ],
            `map`,
          ),
        },
        links: { ...Mg, ...Ng },
        flows: [Lg()],
      },
    },
    {
      short: `Intercept`,
      chapter: `problem`,
      title: `Your texts, delivered to Mallory`,
      body: [
        `The same trust redirects texts. Mallory tells Alice’s carrier that Alice has just roamed onto her network. The carrier updates its records, and Alice’s incoming texts now go to Mallory instead of to the cell tower.`,
        `At the same congress in 2014, Karsten Nohl’s team showed interception too. The Washington Post’s headline that month: “German researchers discover a flaw that could let anyone listen to your cell calls”. For a text with a login code, a few minutes of redirection is all it takes.`,
      ],
      changes: [`~ Alice’s phone waits for a code that never comes`],
      metrics: { smsGoesTo: `Mallory`, locationTo: `Mallory` },
      scene: {
        entities: {
          ...jg({ mal: { tags: [Sg(`“Alice is here now”`, `red`, `radio`)] }, phone: { state: `sms`, text: `……` } }),
          card: Bg(
            `SMS interception`,
            [
              `! Mallory: “Alice is on my network”`,
              `! the carrier believes it`,
              `! texts go to Mallory`,
              `# 31C3 and Washington Post, Dec 2014`,
            ],
            `message`,
          ),
        },
        links: Pg,
        flows: [Rg(), zg()],
      },
    },
    {
      short: `Germany 2017`,
      chapter: `problem`,
      title: `Bank codes, redirected`,
      body: [
        `In January 2017 criminals emptied accounts belonging to customers of the carrier O2 in Germany. First they stole online banking logins with malware and phishing. That wasn’t enough: each transfer needed a one-time code the bank sent by text.`,
        `So, using SS7 access through a foreign carrier, they redirected those texts to their own phones and approved the transfers themselves. O2 confirmed it; no victim count or total was ever published. The password and the code were meant to be two factors, but both could be taken from a distance.`,
      ],
      metrics: { smsGoesTo: `the criminals`, locationTo: `the criminals` },
      scene: {
        entities: {
          ...jg({
            mal: { label: [`Criminals`], tags: [Sg(`via a foreign carrier`, `red`, `globe`)] },
            bank: { tags: [Sg(`transfer approved`, `red`, `banknote`)] },
            phone: { state: `sms`, text: `……` },
          }),
          card: Bg(
            `Germany, January 2017`,
            [
              `! step 1: banking logins phished`,
              `! step 2: SS7 redirects the codes`,
              `! transfers approved by criminals`,
              `# O2 confirmed; no figures published`,
            ],
            `landmark`,
          ),
        },
        links: Pg,
        flows: [Rg(`redirect her texts`), zg(`transfer code`)],
      },
    },
    {
      short: `SIM swap`,
      chapter: `problem`,
      title: `Or just phone the carrier`,
      body: [
        `A <b>SIM swap</b> needs no SS7 access at all. Mallory calls Alice’s carrier, claims to be Alice with a lost phone, and asks for her number on a new SIM card. If the carrier agrees, every call and text goes to Mallory.`,
        `The FBI received 1,611 SIM-swap complaints in 2021, with losses over $68 million, against 320 complaints and about $12 million in the three years before. In August 2019 Twitter’s own chief executive, Jack Dorsey, had tweets posted from his account by text message after what Twitter called “a security oversight by the mobile provider”.`,
      ],
      changes: [`+ Mallory calls the carrier`],
      metrics: { smsGoesTo: `Mallory’s new SIM`, locationTo: `only her carrier` },
      scene: {
        entities: {
          ...jg({
            mal: { label: [`Mallory’s`, `SIM`], glyph: `smartphone` },
            home: { tags: [Sg(`“I lost my phone”`, `red`, `headphones`)] },
            phone: { state: `alert`, text: `No service`, glyph: `ban` },
          }),
          card: Bg(
            `SIM swapping (FBI)`,
            [
              `! 2018 to 2020: 320 complaints, ~$12m`,
              `! 2021 alone: 1,611 complaints, $68m+`,
              `! one convincing call to the carrier`,
              `# Aug 2019: Jack Dorsey’s account`,
            ],
            `smartphone`,
          ),
        },
        links: { s1: E.s1, call: E.call, r1: E.r1, r2: E.r2 },
        flows: [{ route: [`call`], kind: `tampered`, caption: `“I’m Alice”`, rate: 0.25 }, zg()],
      },
    },
    {
      short: `Salt Typhoon`,
      chapter: `insight`,
      title: `Inside the carriers`,
      body: [
        `Some attackers skip the signalling and go inside. On 13 November 2024 the FBI and CISA said hackers linked to China had broken into several US telecoms, stealing call records, reading the communications of a limited number of people in government and politics, and copying data on US law-enforcement requests made under court orders.`,
        `The campaign, known as Salt Typhoon, hit at least nine US telecoms. In August 2025 agencies from 13 countries named three Chinese companies behind it, and the FBI said more than 200 US companies and organisations, in 80 countries, had been hit.`,
      ],
      changes: [`~ Mallory is now inside the carrier`],
      metrics: { smsGoesTo: `Alice, and the attackers`, locationTo: `state spies` },
      scene: {
        entities: {
          ...jg({ mal: !0, home: { color: `red`, tags: [Sg(`compromised`, `red`, `skull`)] } }),
          card: Bg(
            `Salt Typhoon`,
            [
              `! 13 Nov 2024: FBI and CISA`,
              `! call records and some calls taken`,
              `! data on court-ordered wiretaps`,
              `! at least 9 US telecoms`,
              `# Aug 2025: 13 countries, 80 hit`,
            ],
            `skull`,
          ),
        },
        links: { ...Mg, r1: E.r1, r2: E.r2 },
        flows: [Fg(), { route: [`r1`, `r2`], kind: `letter`, caption: `call records`, rate: 0.3 }],
      },
    },
    {
      short: `Firewalls`,
      chapter: `solution`,
      title: `Check who’s asking`,
      body: [
        `Carriers now put <b>signalling firewalls</b> at their borders, following the GSM industry body’s guidelines. They drop a request that has no business arriving: a location query about a subscriber who isn’t roaming, or a roaming update that can’t be true.`,
        `Small numbers catch the impossible. Alice’s phone was in Paris ten minutes ago; now a network claims she’s in New York, about 5,800 km away. That’s 5,800 ÷ (10 ÷ 60) ≈ 35,000 km/h, so the update is dropped. But each carrier’s firewall protects only its own customers.`,
      ],
      changes: [`~ Mallory back outside`],
      metrics: { smsGoesTo: `Alice`, locationTo: `only her carrier` },
      scene: {
        entities: {
          ...jg({
            mal: { tags: [Sg(`“Alice is in New York”`, `red`, `radio`)] },
            hub: { tags: [Sg(`firewall: dropped`, `green`, `shieldCheck`)] },
          }),
          card: Bg(
            `Signalling firewall`,
            [
              `+ Paris → New York: ~5,800 km`,
              `+ claimed in 10 minutes`,
              `! ≈ 35,000 km/h: impossible`,
              `= update dropped`,
              `# one carrier protects only its own`,
            ],
            `shieldCheck`,
          ),
        },
        links: { ...Mg, q1: { ...E.q1, style: `cut` } },
        flows: [Fg(), { route: [`q1`], kind: `tampered`, caption: `dropped`, rate: 0.3 }],
      },
    },
    {
      short: `Off SMS`,
      chapter: `solution`,
      title: `Codes that never cross the phone network`,
      body: [
        `The fix Alice controls is to stop relying on texts. NIST has listed SMS codes as “restricted” since 2017 and still did in its 2025 revision. CISA’s December 2024 advice to people likely to be targeted says: “Do not use SMS as a second factor for authentication.”`,
        `An authenticator app makes codes on the phone itself, and a <b>passkey</b> signs the login on the phone; neither travels through SS7, so redirecting texts or swapping the SIM gets Mallory nothing.`,
      ],
      changes: [`~ the bank sends no text`],
      metrics: { smsGoesTo: `no SMS: a passkey instead`, locationTo: `only her carrier` },
      scene: {
        entities: {
          ...jg({
            mal: !0,
            phone: { state: `passkey`, text: `Sign in?`, glyph: `shieldCheck` },
            bank: { tags: [Sg(`passkeys`, `green`, `fingerprint`)] },
          }),
          card: Bg(
            `Instead of SMS`,
            [
              `= authenticator app codes`,
              `= passkeys, signed on the phone`,
              `= neither crosses SS7`,
              `# NIST: SMS “restricted”; CISA, Dec 2024`,
            ],
            `fingerprint`,
          ),
        },
        links: { q1: E.q1, q2: E.q2 },
        flows: [Lg(`code? none sent`)],
      },
    },
    {
      short: `The fallback`,
      chapter: `tradeoff`,
      title: `The weakest way in wins`,
      body: [
        `SMS lingers because it works on every phone, with no app. So services keep it as a fallback for lost devices, and the fallback is exactly what Mallory aims for: a passkey with SMS recovery is only as strong as SMS.`,
        `Remove the SMS fallback where you can, and ask your carrier for a port-out PIN or SIM lock, so moving your number takes more than a convincing phone call.`,
      ],
      metrics: { smsGoesTo: `Mallory, via “recover account”`, locationTo: `only her carrier` },
      scene: {
        entities: {
          ...jg({
            mal: { label: [`Mallory’s`, `SIM`], glyph: `smartphone` },
            bank: { tags: [Sg(`passkey, or SMS recovery`, `paper`, `fingerprint`)] },
            home: { tags: [Sg(`add a SIM lock`, `green`, `lock`)] },
            phone: { state: `passkey`, text: `Sign in?`, glyph: `shieldCheck` },
          }),
          card: Bg(
            `Fallbacks`,
            [
              `+ passkey for every day`,
              `! SMS kept for lost phones`,
              `! Mallory asks to “recover” instead`,
              `= drop SMS recovery where possible`,
              `= carrier PIN or SIM lock`,
            ],
            `refresh`,
          ),
        },
        links: { s1: E.s1, call: E.call, r1: E.r1, r2: E.r2 },
        flows: [{ route: [`call`], kind: `tampered`, caption: `“I’m Alice”`, rate: 0.25 }, zg(`recovery code`)],
      },
    },
    {
      short: `Encrypt`,
      chapter: `insight`,
      title: `The carrier sees where, not what`,
      body: [
        `Salt Typhoon showed the carrier itself can be inside the attack. End-to-end encrypted apps such as Signal, WhatsApp and iMessage keep the content out of its reach: the carrier carries only ciphertext. CISA’s advice: “Only use end-to-end encrypted communications.”`,
        `What encryption can’t hide is the metadata. To reach Alice’s phone, the carrier has to know which cell she’s in and who she calls, so location and call records stay exposed to anyone inside it.`,
      ],
      changes: [`~ messages travel end-to-end encrypted`],
      metrics: { smsGoesTo: `no SMS: a passkey instead`, locationTo: `her carrier, and anyone inside it` },
      scene: {
        entities: {
          ...jg({
            mal: !0,
            home: { color: `red`, tags: [Sg(`sees ciphertext only`, `green`, `lock`)] },
            phone: { state: `passkey`, text: `Sign in?`, glyph: `shieldCheck` },
          }),
          card: Bg(
            `End-to-end encryption`,
            [
              `= content: ciphertext to the carrier`,
              `! location: the carrier must know`,
              `! call records: still visible`,
              `# CISA, December 2024`,
            ],
            `lock`,
          ),
        },
        links: { ...Mg, r1: E.r1, r2: E.r2 },
        flows: [
          { route: [`s1`, `s2`, `s3`], kind: `sealed`, caption: `encrypted`, rate: 0.35 },
          { route: [`r1`, `r2`], kind: `req`, caption: `cell + call log`, rate: 0.3 },
        ],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `SS7 lets carriers ask each other where a subscriber is and where to send their texts, and it believes whoever asks. That let researchers track phones and redirect texts in 2014, and criminals drain German bank accounts in 2017. A SIM swap gets the same result with one convincing call, and Salt Typhoon went inside the carriers themselves. Signalling firewalls drop the impossible requests; for you, the fix is codes that never travel by SMS, no SMS fallback, a SIM lock, and end-to-end encrypted apps.`,
        `The scorecard: brute force and quantum hold, since nothing was guessed or decrypted. Bugs break it, because SS7 checks nothing by design. People break it too, through one convincing call to a carrier, and AI bends it further with cloned voices for that call.`,
      ],
      metrics: { smsGoesTo: `no SMS: a passkey instead`, locationTo: `only her carrier` },
      scene: {
        entities: {
          ...jg({ abroad: !0, phone: { state: `passkey`, text: `Sign in?`, glyph: `shieldCheck` } }),
          card: Vg,
        },
        links: { ...Mg, ab: E.ab, q2: E.q2 },
        flows: [Ig()],
      },
    },
  ],
};

var Ug = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Wg = (e = {}) => S(-13, -13, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var Gg = (e = {}) => C(-7, -7, `office`, { label: `Utility office`, labelIcon: `building`, ...e });

var Kg = (e = {}) =>
  C(-1, -1, `monitor`, { state: `scada`, text: `Substation 7`, label: `Control room`, labelIcon: `gauge`, ...e });

var qg = (e = {}) => S(5, -3, `bob`, { label: `Operator`, labelIcon: `user`, ...e });

var Jg = (e = {}) => C(5, 5, `substation`, { label: `Substation 7`, labelIcon: `zap`, ...e });

var Yg = [
  [11, 9],
  [15.5, 9],
  [20, 9],
];

var Xg = (e, t = {}) =>
  Object.fromEntries(
    Yg.map(([n, r], i) => [
      `h${i}`,
      C(n, r, `house`, {
        state: e ? `dark` : void 0,
        ...(i === 2 ? { label: `Homes`, labelIcon: `bulb` } : {}),
        ...t,
      }),
    ]),
  );

var Zg = (e = {}) => ({
  ...(e.mal ? { mal: Wg(e.mal === !0 ? {} : e.mal) } : {}),
  office: Gg(e.office),
  ctrl: Kg(e.ctrl),
  op: qg(e.op),
  sub: Jg({ state: e.dark ? `open` : void 0, ...e.sub }),
  ...Xg(e.dark),
});

var D = {
  phish: _(`mal`, `office`, [`mal`, `office`], { style: `dashed` }),
  lat: _(`office`, `ctrl`, [`office`, `ctrl`]),
  cmd: _(`ctrl`, `sub`, [`ctrl`, `sub`]),
  p0: _(`sub`, `h0`, [`sub`, [11, 5], `h0`]),
  p1: _(`sub`, `h1`, [`sub`, [15.5, 5], `h1`]),
  p2: _(`sub`, `h2`, [`sub`, [20, 5], `h2`]),
  diode: _(`ctrl`, `office`, [`ctrl`, `office`], { style: `dashed` }),
};

var Qg = { lat: D.lat, cmd: D.cmd, p0: D.p0, p1: D.p1, p2: D.p2 };

var $g = {
  lat: D.lat,
  cmd: D.cmd,
  p0: { ...D.p0, style: `cut` },
  p1: { ...D.p1, style: `cut` },
  p2: { ...D.p2, style: `cut` },
};

var e_ = () => [0, 1, 2].map((e) => ({ route: [`p${e}`], kind: `power`, rate: 0.3 }));

var t_ = (e = `status?`, t = `req`) => ({ route: [`cmd`], kind: t, caption: e, rate: 0.3 });

var n_ = (e = `OPEN breaker`) => ({ route: [`phish`, `lat`, `cmd`], kind: `tampered`, caption: e, rate: 0.3 });

var r_ = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var i_ = x({ x: 0, y: 0 }, `Scorecard: the power grid`, [], {
  icon: `zap`,
  chart: `score`,
  rows: [
    { label: `Brute force (no password to guess: there wasn’t one)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (none of this used encryption)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (protocols that obey any command)`, icon: `bug`, verdict: `breaks` },
    { label: `People (phishing emails, months earlier)`, icon: `users`, verdict: `breaks` },
    { label: `AI (more convincing phishing)`, icon: `bot`, verdict: `bends` },
  ],
});

var a_ = {
  id: `power-grid`,
  title: `Turning Off the Lights`,
  summary: `Ukraine 2015 and 2016: how attackers opened the breakers, and how the grid fights back.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`homesDark`, `breakersBy`],
  legend: [`power`, `req`, `tampered`, `malware`],
  goals: [
    { text: `Why grid controls obey any command`, step: 2 },
    { text: `How the 2015 attack turned off the lights`, step: 5 },
    { text: `Why a manual fallback matters`, step: 6 },
    { text: `How separate networks and one-way links help`, step: 10 },
  ],
  steps: [
    {
      short: `The grid`,
      chapter: `setup`,
      title: `A control room, a substation, the lights`,
      body: [
        `Electricity has to be generated the moment it’s used, so grid operators watch it constantly. In a control room, screens show every substation, and an operator can open or close its <b>breakers</b>, the big switches that send power down each line.`,
        `Those commands used to run over dedicated wires. Now they travel over networks, often ones that connect, somewhere, to the company’s office computers and the internet.`,
      ],
      metrics: { homesDark: `0`, breakersBy: `the operators` },
      scene: {
        entities: {
          ...Zg(),
          card: r_(
            `The grid’s controls`,
            [
              `+ control room: screens for every substation`,
              `+ breakers: switch power on and off`,
              `+ commands travel over networks`,
              `! often linked to the office network`,
            ],
            `gauge`,
          ),
        },
        links: Qg,
        flows: [...e_(), t_()],
      },
    },
    {
      short: `No passwords`,
      chapter: `problem`,
      title: `Protocols that obey anyone`,
      body: [
        `The languages substations speak were designed for closed wires, not open networks. <b>Modbus</b> dates from 1979, and neither it nor DNP3, as originally designed, has any login: a command is obeyed because it arrived.`,
        `The US standards body NIST says many of these protocols “do not typically require any authentication to remotely execute commands on a control device.” So the only protection is keeping strangers off the network.`,
      ],
      metrics: { homesDark: `0`, breakersBy: `whoever can reach them` },
      scene: {
        entities: {
          ...Zg({ sub: { tags: [Ug(`no login needed`, `red`, `lockOpen`)] } }),
          card: r_(
            `Grid protocols`,
            [
              `+ Modbus: 1979`,
              `+ DNP3: optional login added in 2012`,
              `! as designed: no authentication`,
              `! any command that arrives is obeyed`,
              `# NIST SP 800-82`,
            ],
            `lockOpen`,
          ),
        },
        links: Qg,
        flows: [...e_(), t_(`OPEN? sure`)],
      },
    },
    {
      short: `Phishing`,
      chapter: `problem`,
      title: `Six months inside`,
      body: [
        `In Ukraine, attackers sent phishing emails carrying the malware BlackEnergy 3 to staff at regional electricity companies. They got in more than six months before they struck, according to the US electricity sector’s own analysis.`,
        `They spent those months quietly: stealing passwords, mapping the networks, and finding their way from the office computers to the control systems that ran the substations.`,
      ],
      changes: [`+ Mallory`],
      metrics: { homesDark: `0`, breakersBy: `the operators, for now` },
      scene: {
        entities: {
          ...Zg({ mal: !0, office: { tags: [Ug(`BlackEnergy 3`, `red`, `bug`)] } }),
          card: r_(
            `Ukraine, 2015: getting in`,
            [
              `! phishing emails with BlackEnergy 3`,
              `! in more than six months early`,
              `! passwords stolen, networks mapped`,
              `! office network → control systems`,
              `# E-ISAC and SANS, March 2016`,
            ],
            `mail`,
          ),
        },
        links: { phish: D.phish, ...Qg },
        flows: [...e_(), { route: [`phish`, `lat`], kind: `malware`, caption: `invoice.doc`, rate: 0.3 }],
      },
    },
    {
      short: `Lights out`,
      chapter: `problem`,
      title: `23 December 2015`,
      body: [
        `On the afternoon of 23 December 2015, the attackers used remote-administration tools already on the operators’ computers to take over the control screens. From there they opened breakers at substation after substation.`,
        `About 225,000 customers of three regional electricity companies lost power, for several hours, in winter. It’s widely described as the first known cyberattack to cause a blackout.`,
      ],
      metrics: { homesDark: `about 225,000 customers`, breakersBy: `Mallory` },
      scene: {
        entities: {
          ...Zg({
            mal: !0,
            dark: !0,
            ctrl: { state: `tripped`, text: `Substation 7`, tags: [Ug(`screen taken over`, `red`, `eyeOff`)] },
          }),
          card: r_(
            `Ukraine, 23 December 2015`,
            [
              `! control screens taken over`,
              `! breakers opened, one by one`,
              `! about 225,000 customers`,
              `! several hours, in winter`,
              `# ICS-CERT alert, Feb 2016`,
            ],
            `bulb`,
          ),
        },
        links: { phish: D.phish, ...$g },
        flows: [n_()],
      },
    },
    {
      short: `Slow the fix`,
      chapter: `problem`,
      title: `Make it hard to switch back on`,
      body: [
        `Opening breakers was only half the plan. The attackers also wiped computers with KillDisk, and corrupted the firmware of the serial-to-Ethernet converters at substations, so remote commands to close the breakers couldn’t get through.`,
        `Meanwhile a flood of phone calls jammed the companies’ call centre, so customers couldn’t report the outages. Each step aimed at the same thing: keeping the lights off for longer.`,
      ],
      metrics: { homesDark: `about 225,000 customers`, breakersBy: `nobody, remotely` },
      scene: {
        entities: {
          ...Zg({
            mal: !0,
            dark: !0,
            ctrl: { state: void 0, alarm: !0, flat: !0, text: `NO LINK`, sub: `converters dead` },
            sub: { tags: [Ug(`firmware wiped`, `red`, `skull`)] },
            office: { tags: [Ug(`KillDisk`, `red`, `skull`)] },
          }),
          card: r_(
            `Slowing the recovery`,
            [
              `! KillDisk wipes computers`,
              `! substation converters: bricked`,
              `! remote close: impossible`,
              `! call centre flooded with calls`,
            ],
            `skull`,
          ),
        },
        links: { phish: D.phish, ...$g, cmd: { ...D.cmd, style: `cut` } },
        flows: [{ route: [`phish`, `lat`], kind: `malware`, caption: `KillDisk`, rate: 0.3 }],
      },
    },
    {
      short: `By hand`,
      chapter: `solution`,
      title: `The manual fallback`,
      body: [
        `The companies got the power back by switching to <b>manual operation</b>: running the substations without the network that had been turned against them. Ukraine’s grid still had the equipment and the people to do that.`,
        `That’s the lesson utilities everywhere took: keep a way to run the grid with the network off, and practise it. An automated grid with no manual fallback would have stayed dark for much longer.`,
      ],
      changes: [`− Mallory`],
      metrics: { homesDark: `0: restored by hand`, breakersBy: `the operators, by hand` },
      scene: {
        entities: {
          ...Zg({
            op: { tags: [Ug(`manual mode`, `green`, `toggle`)] },
            sub: { tags: [Ug(`switched locally`, `green`, `check`)] },
            ctrl: { state: void 0, flat: !0, text: `MANUAL MODE`, sub: `network off` },
          }),
          card: r_(
            `Manual operation`,
            [
              `= run substations without the network`,
              `= keep the equipment and the skills`,
              `= practise it before you need it`,
              `# E-ISAC: “move to manual operations”`,
            ],
            `toggle`,
          ),
        },
        links: { cmd: { ...D.cmd, style: `cut` }, p0: D.p0, p1: D.p1, p2: D.p2 },
        flows: e_(),
      },
    },
    {
      short: `Industroyer`,
      chapter: `problem`,
      title: `2016: no hands needed`,
      body: [
        `On 17 December 2016 power to part of Kyiv went off for about 75 minutes, roughly a fifth of the city’s consumption at that time of night, according to the grid operator. This time the target was a big transmission substation.`,
        `The malware, later named <b>Industroyer</b>, spoke the grid’s own protocols directly, IEC 60870-5-101 and 104, IEC 61850 and OPC DA, and sent the open commands itself. No one had to sit at a screen: the attack was automated, and reusable.`,
      ],
      changes: [`+ Mallory, with malware that speaks the grid’s protocols`],
      metrics: { homesDark: `part of Kyiv, ~75 minutes`, breakersBy: `malware` },
      scene: {
        entities: {
          ...Zg({
            mal: !0,
            dark: !0,
            sub: { label: `Transmission substation` },
            ctrl: { state: `tripped`, text: `Pivnichna 330 kV` },
          }),
          card: r_(
            `Kyiv, 17 December 2016`,
            [
              `! about 75 minutes`,
              `! ~a fifth of Kyiv’s night-time use`,
              `! malware speaks grid protocols`,
              `! IEC 104, IEC 61850, OPC DA`,
              `# ESET, June 2017`,
            ],
            `bug`,
          ),
        },
        links: { phish: D.phish, ...$g },
        flows: [{ route: [`phish`, `lat`, `cmd`], kind: `malware`, caption: `IEC 104: OPEN`, rate: 0.35 }],
      },
    },
    {
      short: `Industroyer2`,
      chapter: `insight`,
      title: `2022: caught in time`,
      body: [
        `In April 2022 the same group, Sandworm, which the US and UK link to Russia’s military intelligence, tried again against a Ukrainian energy company’s high-voltage substations. The outage was scheduled for the evening of Friday 8 April.`,
        `On 12 April Ukraine’s CERT-UA and the security firm ESET announced the new malware, Industroyer2, and CERT-UA said the attack had been prevented. Defenders who had studied 2015 and 2016 knew what to look for.`,
      ],
      metrics: { homesDark: `0: stopped in time`, breakersBy: `the operators` },
      scene: {
        entities: {
          ...Zg({
            mal: { label: `Sandworm` },
            sub: { tags: [Ug(`Industroyer2: stopped`, `green`, `shieldCheck`)] },
            op: { tags: [Ug(`watching`, `green`, `eye`)] },
          }),
          card: r_(
            `Industroyer2, April 2022`,
            [
              `! scheduled for 8 April 2022`,
              `! high-voltage substations`,
              `= found and stopped`,
              `# CERT-UA and ESET, 12 April 2022`,
            ],
            `shieldCheck`,
          ),
        },
        links: { phish: D.phish, lat: { ...D.lat, style: `cut` }, cmd: D.cmd, p0: D.p0, p1: D.p1, p2: D.p2 },
        flows: [...e_(), { route: [`phish`], kind: `malware`, caption: `Industroyer2`, rate: 0.3 }],
      },
    },
    {
      short: `Volt Typhoon`,
      chapter: `insight`,
      title: `Waiting inside`,
      body: [
        `Not every intruder switches anything off. On 7 February 2024 CISA, the NSA and the FBI warned that Volt Typhoon, a group linked to China, had “compromised the IT environments of multiple critical infrastructure organizations”, mainly in communications, energy, transport and water.`,
        `The agencies said the group was “pre-positioning” to move into the control systems and disrupt them, and had kept footholds in some victims for at least five years. Nothing went dark: the worry is access saved for a crisis.`,
      ],
      changes: [`~ Mallory becomes a quiet intruder`],
      metrics: { homesDark: `0, for now`, breakersBy: `the operators, for now` },
      scene: {
        entities: {
          ...Zg({
            mal: { label: `Volt Typhoon`, tags: [Ug(`in for 5+ years`, `red`, `hourglass`)] },
            office: { tags: [Ug(`foothold`, `red`, `skull`)] },
          }),
          card: r_(
            `Volt Typhoon (AA24-038A)`,
            [
              `! IT networks of critical infrastructure`,
              `! energy, water, transport, comms`,
              `! “pre-positioning” for disruption`,
              `! footholds of 5+ years`,
              `# CISA, NSA, FBI, 7 Feb 2024`,
            ],
            `hourglass`,
          ),
        },
        links: { phish: D.phish, ...Qg },
        flows: [...e_(), { route: [`phish`], kind: `malware`, caption: `waiting`, rate: 0.2 }],
      },
    },
    {
      short: `Separate`,
      chapter: `solution`,
      title: `Wall off the controls`,
      body: [
        `The main defence is <b>segmentation</b>: keep the control network apart from the office network, with as few crossing points as possible, each tightly watched and needing multi-factor login. Strongest of all is a <b>data diode</b>, a one-way link that lets readings flow out to the office but physically can’t carry anything back in.`,
        `Small numbers show why. If 1 in 100 staff clicks a phishing email, a utility with 1,000 staff ends up with about 10 infected office computers. With a diode, none of those 10 can send a single command to a breaker.`,
      ],
      changes: [`~ a one-way link replaces the office connection`],
      metrics: { homesDark: `0`, breakersBy: `the operators` },
      scene: {
        entities: {
          ...Zg({
            mal: !0,
            office: { tags: [Ug(`~10 infected PCs`, `red`, `bug`)] },
            ctrl: { tags: [Ug(`one-way out`, `green`, `shieldCheck`)] },
          }),
          card: r_(
            `Segmentation`,
            [
              `+ 1,000 staff × 1% who click`,
              `! ≈ 10 infected office PCs`,
              `= data diode: readings out only`,
              `= no path back to the breakers`,
              `= MFA on every crossing point`,
            ],
            `shieldCheck`,
          ),
        },
        links: { phish: D.phish, diode: D.diode, cmd: D.cmd, p0: D.p0, p1: D.p1, p2: D.p2 },
        flows: [
          ...e_(),
          { route: [`diode`], kind: `req`, caption: `readings`, rate: 0.3 },
          { route: [`phish`], kind: `malware`, caption: `phish`, rate: 0.25 },
        ],
      },
    },
    {
      short: `Old kit`,
      chapter: `tradeoff`,
      title: `Equipment that lasts decades`,
      body: [
        `Grid equipment runs for decades, so a substation installed in the 1990s may still speak a protocol with no login. DNP3 gained optional authentication in 2012, but only newer devices have it, and replacing a substation’s kit means cost and planned outages.`,
        `So defenders wrap the old devices instead: monitoring that learns the grid’s normal traffic and raises an alarm when an unexpected “open” command appears, from a machine that never sends one.`,
      ],
      metrics: { homesDark: `0`, breakersBy: `the operators` },
      scene: {
        entities: {
          ...Zg({
            sub: { tags: [Ug(`installed 1998: no login`, `paper`, `hourglass`)] },
            ctrl: { tags: [Ug(`alarm: odd OPEN`, `green`, `bell`)] },
          }),
          card: r_(
            `Old equipment`,
            [
              `! decades in service`,
              `! DNP3 login: optional, since 2012`,
              `+ replacing it: cost and outages`,
              `= watch the traffic instead`,
              `= alarm on unexpected commands`,
            ],
            `hourglass`,
          ),
        },
        links: Qg,
        flows: [...e_(), t_(), { route: [`cmd`], kind: `tampered`, caption: `OPEN? alarm`, rate: 0.15 }],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `Grid control protocols obey any command that reaches them, so the network is the only lock. In Ukraine in 2015 attackers phished their way in six months early, opened breakers from the operators’ own screens and cut 225,000 customers off until staff switched to manual. In 2016 Industroyer spoke the protocols itself; in 2022 Industroyer2 was caught in time, and Volt Typhoon showed intruders can wait for years. Separate networks, one-way links, traffic monitoring and a practised manual fallback are the defences.`,
        `The scorecard: brute force and quantum hold, since there was no password or encryption to break. Bugs break it: the protocols obey anyone. People break it too, one phishing email at a time, and AI bends it further by making those emails more convincing.`,
      ],
      metrics: { homesDark: `0`, breakersBy: `the operators` },
      scene: { entities: { ...Zg(), card: i_ }, links: Qg, flows: [...e_(), t_()] },
    },
  ],
};

var o_ = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var s_ = (e = {}) => m(-14, -14, { s: 3.4, h: 20, color: `green`, glyph: `globe`, label: [`Outside`, `world`], ...e });

var c_ = (e = {}) => m(-8, -8, { s: 3.4, h: 22, color: `blue`, glyph: `code`, label: [`Engineer’s`, `PC`], ...e });

var l_ = (e = {}) => C(-2, -2, `plc`, { text: `S7-315`, label: `Siemens controller`, labelIcon: `cpu`, ...e });

var u_ = (e = {}) => C(5, 5, `centrifuge`, { text: `1,064 Hz`, label: `IR-1 centrifuges`, labelIcon: `gauge`, ...e });

var d_ = (e = {}) =>
  C(7, -11, `monitor`, {
    text: `CASCADE 4`,
    sub: `speed 1,064 Hz`,
    label: `Operators’ screen`,
    labelIcon: `eye`,
    ...e,
  });

var f_ = (e = {}) => S(13, -9, `bob`, { label: `Operator`, labelIcon: `user`, ...e });

var p_ = (e = {}) => ({
  ...(e.out ? { out: s_(e.out === !0 ? {} : e.out) } : {}),
  eng: c_(e.eng),
  plc: l_(e.plc),
  cent: u_(e.cent),
  screen: d_(e.screen),
  op: f_(e.op),
});

var m_ = {
  gap: _(`out`, `eng`, [`out`, `eng`], { style: `cut` }),
  usb: _(`out`, `eng`, [`out`, `eng`], { style: `dashed` }),
  prog: _(`eng`, `plc`, [`eng`, `plc`]),
  drive: _(`plc`, `cent`, [`plc`, `cent`]),
  read: _(`plc`, `screen`, [`plc`, `screen`]),
};

var h_ = { prog: m_.prog, drive: m_.drive, read: m_.read };

var g_ = (e = `run at 1,064 Hz`, t = `req`) => ({ route: [`drive`], kind: t, caption: e, rate: 0.35 });

var __ = (e = `speed: 1,064 Hz`, t = `telemetry`) => ({ route: [`read`], kind: t, caption: e, rate: 0.35 });

var v_ = (e = `USB drive`) => ({ route: [`usb`, `prog`], kind: `malware`, caption: e, rate: 0.3 });

var y_ = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var b_ = x({ x: 0, y: 0 }, `Scorecard: Stuxnet`, [], {
  icon: `gauge`,
  chart: `score`,
  rows: [
    { label: `Brute force (no key was guessed)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (it needed none)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (four Windows zero-days)`, icon: `bug`, verdict: `breaks` },
    { label: `People (someone carried the USB drive in)`, icon: `users`, verdict: `bends` },
    { label: `AI (years of expert human work)`, icon: `bot`, verdict: `holds` },
  ],
});

var x_ = {
  id: `stuxnet`,
  title: `Stuxnet`,
  summary: `The worm that crossed an air gap and wrecked centrifuges while the screens showed all was well.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`rotorSpeed`, `screenShows`],
  legend: [`malware`, `cert`, `req`, `tampered`, `telemetry`],
  goals: [
    { text: `How Stuxnet crossed the air gap`, step: 3 },
    { text: `Why it attacked only one plant`, step: 5 },
    { text: `How it wore out the centrifuges`, step: 8 },
    { text: `Why the screens showed nothing wrong`, step: 9 },
  ],
  steps: [
    {
      short: `Centrifuges`,
      chapter: `setup`,
      title: `Spinning at 1,064 turns a second`,
      body: [
        `Enriching uranium means spinning uranium gas in tall centrifuges, linked in long chains called cascades. At Natanz in Iran, the IR-1 centrifuges ran at about 1,064 Hz: 1,064 turns a second, or 63,840 a minute.`,
        `Frequency converters set each centrifuge’s speed. They take orders from Siemens controllers, small industrial computers called PLCs, which engineers program from an ordinary Windows PC. Operators watch the speeds on screens.`,
      ],
      metrics: { rotorSpeed: `1,064 Hz`, screenShows: `1,064 Hz` },
      scene: {
        entities: {
          ...p_(),
          card: y_(
            `The plant`,
            [
              `+ IR-1 centrifuges in cascades`,
              `+ about 1,064 Hz = 63,840 rpm`,
              `+ Siemens controllers set the speed`,
              `+ engineers program them from Windows`,
              `# speed figure: ISIS`,
            ],
            `gauge`,
          ),
        },
        links: h_,
        flows: [g_(), __()],
      },
    },
    {
      short: `Air gap`,
      chapter: `setup`,
      title: `Not on the internet`,
      body: [
        `The plant’s control network wasn’t connected to the internet. This separation is called an <b>air gap</b>, and it’s a common defence for systems that matter most: no network path in means no remote attacker.`,
        `But an air gap only blocks the network. Files still cross it whenever someone brings in a USB drive, a laptop or a software update.`,
      ],
      changes: [`+ the outside world, across the air gap`],
      metrics: { rotorSpeed: `1,064 Hz`, screenShows: `1,064 Hz` },
      scene: {
        entities: {
          ...p_({ out: !0 }),
          card: y_(
            `The air gap`,
            [
              `= no network path to the internet`,
              `= no remote attacker`,
              `! files still cross on USB drives`,
              `! laptops and updates cross too`,
            ],
            `unplug`,
          ),
        },
        links: { gap: m_.gap, ...h_ },
        flows: [g_(), __()],
      },
    },
    {
      short: `USB`,
      chapter: `problem`,
      title: `Carried in on a USB drive`,
      body: [
        `Stuxnet travelled on USB drives. A flaw in how Windows showed shortcut icons meant that just opening the drive’s folder ran it, no clicking needed. Once inside, it spread across the network and even hid in Siemens project files the engineers shared.`,
        `That shortcut flaw was one of <b>four</b> Windows zero-days in Stuxnet: flaws nobody had reported, so no patch existed. Most malware uses none.`,
      ],
      metrics: { rotorSpeed: `1,064 Hz`, screenShows: `1,064 Hz` },
      scene: {
        entities: {
          ...p_({ out: !0, eng: { color: `red`, tags: [o_(`infected`, `red`, `bug`)] } }),
          card: y_(
            `Getting in`,
            [
              `! USB drive: opening the folder runs it`,
              `! four unpatched Windows flaws`,
              `! spreads over the plant network`,
              `! hides in Siemens project files`,
              `# Symantec, W32.Stuxnet Dossier`,
            ],
            `bug`,
          ),
        },
        links: { usb: m_.usb, ...h_ },
        flows: [v_(), g_(), __()],
      },
    },
    {
      short: `Signed`,
      chapter: `problem`,
      title: `Signed with stolen keys`,
      body: [
        `Windows warns before installing a driver that isn’t signed. Stuxnet’s drivers were signed, with valid certificates belonging to two real hardware makers, Realtek and JMicron, whose private keys had been stolen.`,
        `So Windows installed them without a murmur. A signature proves which key signed something, not that its owner meant to, which is why protecting signing keys matters as much as the maths.`,
      ],
      metrics: { rotorSpeed: `1,064 Hz`, screenShows: `1,064 Hz` },
      scene: {
        entities: {
          ...p_({ out: !0, eng: { color: `red`, tags: [o_(`driver signed: Realtek`, `paper`, `fileKey`)] } }),
          card: y_(
            `Stolen certificates`,
            [
              `! drivers signed with real certificates`,
              `! Realtek, then JMicron`,
              `! Windows trusted them`,
              `# a signature proves the key, not the intent`,
            ],
            `fileKey`,
          ),
        },
        links: { usb: m_.usb, ...h_ },
        flows: [{ route: [`usb`], kind: `cert`, caption: `signed driver`, rate: 0.3 }, g_(), __()],
      },
    },
    {
      short: `One target`,
      chapter: `technique`,
      title: `It ignored everyone else`,
      body: [
        `By September 2010 Stuxnet had infected about 100,000 computers in over 155 countries, about 60% of them in Iran. On almost all of them it did nothing at all.`,
        `Before acting it checked for Siemens Step 7 software, S7-315 or S7-417 controllers, and frequency converters wired up in a very particular way. Only a plant that matched woke it up. It was a weapon built for one target.`,
      ],
      changes: [`− the outside world`],
      metrics: { rotorSpeed: `1,064 Hz`, screenShows: `1,064 Hz` },
      scene: {
        entities: {
          ...p_({ eng: { color: `red` }, plc: { tags: [o_(`match: wake up`, `red`, `target`)] } }),
          card: y_(
            `Aimed at one plant`,
            [
              `+ ~100,000 infected, 155+ countries`,
              `+ ~60% in Iran`,
              `= elsewhere: does nothing`,
              `! checks: Step 7, S7-315/417`,
              `! checks: the converter layout`,
            ],
            `target`,
          ),
        },
        links: h_,
        flows: [{ route: [`prog`], kind: `malware`, caption: `new logic`, rate: 0.3 }, g_(), __()],
      },
    },
    {
      short: `Watch`,
      chapter: `technique`,
      title: `First, it watched`,
      body: [
        `On a matching plant, Stuxnet changed the controller’s program, but at first it only watched. For about 13 days it let the centrifuges run normally.`,
        `While watching, it recorded what normal looked like, including the speeds the operators’ screens were used to showing. That recording was for later.`,
      ],
      metrics: { rotorSpeed: `1,064 Hz`, screenShows: `1,064 Hz` },
      scene: {
        entities: {
          ...p_({ eng: { color: `red` }, plc: { state: `bad`, tags: [o_(`recording “normal”`, `red`, `eye`)] } }),
          card: y_(
            `Watching`,
            [
              `+ about 13 days of normal running`,
              `! the controller’s program: changed`,
              `! normal readings: recorded`,
              `# Symantec, Feb 2011`,
            ],
            `eye`,
          ),
        },
        links: h_,
        flows: [g_(), __()],
      },
    },
    {
      short: `Speed up`,
      chapter: `problem`,
      title: `1,410 Hz for 15 minutes`,
      body: [
        `Then it pushed the drives to <b>1,410 Hz</b> for about 15 minutes. Small numbers show why that hurts: 1,410 ÷ 1,064 ≈ 1.33, a third faster.`,
        `The force trying to tear a spinning rotor apart grows with the square of its speed, so 1.33² ≈ 1.76: about 76% more stress. After that, it let them run normally again for about 27 days.`,
      ],
      metrics: { rotorSpeed: `1,410 Hz`, screenShows: `1,064 Hz` },
      scene: {
        entities: {
          ...p_({ eng: { color: `red` }, plc: { state: `bad` }, cent: { state: `fast`, text: `1,410 Hz` } }),
          card: y_(
            `Attack 1: too fast`,
            [
              `! 1,410 Hz for ~15 minutes`,
              `+ 1,410 ÷ 1,064 ≈ 1.33`,
              `! stress ∝ speed², so 1.33² ≈ 1.76`,
              `! ≈ 76% more stress`,
              `+ then ~27 days of normal`,
            ],
            `trendingUp`,
          ),
        },
        links: h_,
        flows: [g_(`run at 1,410 Hz`, `tampered`), __()],
      },
    },
    {
      short: `Slow down`,
      chapter: `problem`,
      title: `2 Hz, then back up`,
      body: [
        `The next attack went the other way: down to <b>2 Hz</b>, almost stopped, for about 50 minutes, then back up to 1,064 Hz. Slowing a rotor that size and spinning it back up strains it too.`,
        `The two attacks then alternated, roughly every 27 days. Nothing exploded. Centrifuges just failed more often than they should, a slow drain that looked like the plant had problems, not an enemy.`,
      ],
      metrics: { rotorSpeed: `2 Hz, then 1,064 Hz`, screenShows: `1,064 Hz` },
      scene: {
        entities: {
          ...p_({ eng: { color: `red` }, plc: { state: `bad` }, cent: { state: `broken`, text: `2 Hz` } }),
          card: y_(
            `Attack 2: too slow`,
            [
              `! 2 Hz for ~50 minutes`,
              `! then back up to 1,064 Hz`,
              `! attacks alternate every ~27 days`,
              `! failures look like bad luck`,
            ],
            `chartLine`,
          ),
        },
        links: h_,
        flows: [g_(`run at 2 Hz`, `tampered`), __()],
      },
    },
    {
      short: `The screens`,
      chapter: `insight`,
      title: `The screens said all was well`,
      body: [
        `While the rotors raced or crawled, Stuxnet played the recorded normal readings back to the monitoring software. The operators’ screens showed 1,064 Hz the whole time.`,
        `Analysts at Symantec found this replay in the speed attack, and the researcher Ralph Langner describes a 21-second recording looped the same way in a second attack on the plant’s valves. The people watching had no reason to stop anything.`,
      ],
      metrics: { rotorSpeed: `1,410 Hz`, screenShows: `1,064 Hz: a recording` },
      scene: {
        entities: {
          ...p_({
            eng: { color: `red` },
            plc: { state: `bad`, tags: [o_(`replaying “normal”`, `red`, `replay`)] },
            cent: { state: `fast`, text: `1,410 Hz` },
          }),
          card: y_(
            `Replayed readings`,
            [
              `! real speed: 1,410 Hz`,
              `! the screen: 1,064 Hz, recorded`,
              `! operators see nothing wrong`,
              `# Symantec; Langner, 2013`,
            ],
            `replay`,
          ),
        },
        links: h_,
        flows: [g_(`run at 1,410 Hz`, `tampered`), __(`speed: 1,064 Hz (old)`, `tampered`)],
      },
    },
    {
      short: `Found out`,
      chapter: `insight`,
      title: `About 1,000 centrifuges`,
      body: [
        `Inspection data from the UN nuclear agency, analysed by the Institute for Science and International Security, suggest Iran removed and replaced about 1,000 IR-1 centrifuges at Natanz in late 2009 or early 2010.`,
        `A small antivirus company reported the worm on 17 June 2010, after it had spread far beyond its target. On 1 June 2012 the New York Times reported it was a US and Israeli operation, code-named Olympic Games, begun under President Bush. Neither government has acknowledged it.`,
      ],
      metrics: { rotorSpeed: `2 Hz, then 1,064 Hz`, screenShows: `1,064 Hz: a recording` },
      scene: {
        entities: {
          ...p_({ eng: { color: `red` }, plc: { state: `bad` }, cent: { state: `broken`, text: `replaced` } }),
          card: y_(
            `What it did`,
            [
              `! ~1,000 IR-1 centrifuges replaced`,
              `! late 2009 or early 2010`,
              `+ found: 17 June 2010`,
              `# NYT, 1 June 2012: “Olympic Games”`,
              `# ISIS analysis of IAEA data`,
            ],
            `search`,
          ),
        },
        links: h_,
        flows: [g_(`run at 2 Hz`, `tampered`), __(`speed: 1,064 Hz (old)`, `tampered`)],
      },
    },
    {
      short: `Defences`,
      chapter: `solution`,
      title: `Trust the physics, not the screen`,
      body: [
        `Several layers would each have made Stuxnet’s job harder: control what USB drives and laptops may enter, allow only approved programs to run on engineering PCs, and require controllers to accept only signed, reviewed program changes.`,
        `And check the physics independently. A separate speed or vibration sensor, wired around the controller to its own display, would have shown 1,410 Hz however convincingly the main screen lied.`,
      ],
      changes: [`~ an independent speed sensor on its own display`],
      metrics: { rotorSpeed: `1,064 Hz`, screenShows: `1,064 Hz, checked independently` },
      scene: {
        entities: {
          ...p_({
            out: { tags: [o_(`USB checked at the door`, `green`, `shieldCheck`)] },
            plc: { tags: [o_(`signed changes only`, `green`, `fileKey`)] },
            cent: { tags: [o_(`own speed sensor`, `green`, `gauge`)] },
          }),
          card: y_(
            `Defences`,
            [
              `= control USB drives and laptops`,
              `= only approved programs on PCs`,
              `= signed, reviewed controller logic`,
              `= independent physical sensors`,
              `# an air gap isn’t a wall`,
            ],
            `shieldCheck`,
          ),
        },
        links: { gap: m_.gap, ...h_ },
        flows: [g_(), __(`speed: 1,064 Hz`)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `Stuxnet crossed Natanz’s air gap on USB drives, using four Windows zero-days and drivers signed with stolen certificates. It infected about 100,000 computers but woke only on the plant it was built for. There it watched for 13 days, then alternated 1,410 Hz and 2 Hz attacks while replaying normal readings to the operators; about 1,000 centrifuges were replaced. Control what crosses the gap, sign what controllers run, and check the physics with sensors the attacker can’t reach.`,
        `The scorecard: brute force and quantum hold, since nothing was decrypted. Bugs break it: four zero-days. People bend it, since someone carried the drive in. AI holds: this took years of expert human work.`,
      ],
      metrics: { rotorSpeed: `1,064 Hz`, screenShows: `1,064 Hz, checked independently` },
      scene: { entities: { ...p_({ out: !0 }), card: b_ }, links: { gap: m_.gap, ...h_ }, flows: [g_(), __()] },
    },
  ],
};

var S_ = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var C_ = (e = {}) => S(-13, -13, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var w_ = (e = {}) => m(-7, -7, { s: 3.8, h: 18, color: `yellow`, glyph: `lock`, label: [`VPN`], ...e });

var T_ = (e = {}) => C(-1, -1, `office`, { state: `hospital`, label: `Hospital`, labelIcon: `heartPulse`, ...e });

var E_ = (e = {}) =>
  C(8, -10, `monitor`, { text: `Patient records`, sub: `ward 4`, label: `Staff PCs`, labelIcon: `window`, ...e });

var D_ = (e = {}) => C(6, 6, `archive`, { fill: 0.8, label: `Backups`, labelIcon: `database`, ...e });

var O_ = (e = {}) => C(13, 13, `archive`, { fill: 0.8, label: `Offline copy`, labelIcon: `lock`, ...e });

var k_ = [
  [6, 6],
  [10, 10],
];

var A_ = (e) =>
  Object.fromEntries(
    k_.map(([t, n], r) => [
      `t${r}`,
      C(t, n, `tank`, {
        state: e ? `off` : void 0,
        ...(r === 1 ? { label: `Fuel pipeline`, labelIcon: `flame` } : {}),
      }),
    ]),
  );

var j_ = (e = {}) => ({
  ...(e.mal ? { mal: C_(e.mal === !0 ? {} : e.mal) } : {}),
  door: w_(e.door),
  org: T_(e.org),
  pc: E_({
    ...(e.locked
      ? { state: `ransom`, text: `Your files are encrypted`, sub: e.locked === !0 ? `Pay in bitcoin` : e.locked }
      : {}),
    ...e.pc,
  }),
  ...(e.tanks ? A_(e.tanks === `off`) : { backup: D_(e.backup) }),
  ...(e.offline ? { off: O_(e.offline === !0 ? {} : e.offline) } : {}),
});

var M_ = {
  in: _(`mal`, `door`, [`mal`, `door`], { style: `dashed` }),
  lan: _(`door`, `org`, [`door`, `org`]),
  pcs: _(`org`, `pc`, [`org`, `pc`]),
  bk: _(`org`, `backup`, [`org`, `backup`]),
  pipe: _(`org`, `t0`, [`org`, `t0`]),
  pipe2: _(`t0`, `t1`, [`t0`, `t1`]),
  out: _(`org`, `mal`, [`org`, [-1, -13], `mal`], { style: `infected` }),
};

var N_ = { lan: M_.lan, pcs: M_.pcs, bk: M_.bk };

var P_ = { in: M_.in, lan: M_.lan, pcs: M_.pcs, bk: M_.bk };

var F_ = () => ({ route: [`pcs`], kind: `req`, caption: `records`, rate: 0.35 });

var I_ = (e = `nightly backup`, t = `letter`) => ({ route: [`bk`], kind: t, caption: e, rate: 0.3 });

var L_ = (e = `stolen password`) => ({ route: [`in`, `lan`], kind: `malware`, caption: e, rate: 0.3 });

var R_ = (e = [`pcs`], t = `encrypt`) => ({ route: e, kind: `malware`, caption: t, rate: 0.35 });

var z_ = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var B_ = x({ x: 0, y: 0 }, `Scorecard: ransomware`, [], {
  icon: `lock`,
  chart: `score`,
  rows: [
    { label: `Brute force (the encryption works: no key, no files)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (played no part)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (EternalBlue, unpatched for 59 days)`, icon: `bug`, verdict: `breaks` },
    { label: `People (one password, no MFA, twice)`, icon: `users`, verdict: `breaks` },
    { label: `AI (faster phishing and intrusion)`, icon: `bot`, verdict: `bends` },
  ],
});

var V_ = {
  id: `ransomware`,
  title: `Ransomware Meets the Real World`,
  summary: `WannaCry, Colonial Pipeline and Change Healthcare: when locked files stop hospitals and fuel.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`filesLocked`, `backups`],
  legend: [`req`, `letter`, `malware`, `coin`, `card`],
  goals: [
    { text: `How locked files stop real-world services`, step: 3 },
    { text: `Why one password was enough, twice`, step: 7 },
    { text: `What double extortion adds`, step: 8 },
    { text: `Why offline backups and MFA matter most`, step: 11 },
  ],
  steps: [
    {
      short: `Ransomware`,
      chapter: `setup`,
      title: `Strong encryption, turned around`,
      body: [
        `Ransomware encrypts an organisation’s files and sells back the key. The encryption is the same strong maths this course has praised all along, which is exactly the problem: without the key, the files are gone.`,
        `The target isn’t the data so much as the work it allows. A hospital that can’t open patient records, or a pipeline that can’t bill for fuel, is under pressure to pay fast.`,
      ],
      metrics: { filesLocked: `0`, backups: `nightly, on the network` },
      scene: {
        entities: {
          ...j_(),
          card: z_(
            `Ransomware`,
            [
              `! encrypts the files`,
              `! sells back the key`,
              `+ the maths is strong: no key, no files`,
              `! aim: stop the work, force a payment`,
            ],
            `lock`,
          ),
        },
        links: N_,
        flows: [F_(), I_()],
      },
    },
    {
      short: `WannaCry`,
      chapter: `problem`,
      title: `WannaCry spreads itself`,
      body: [
        `On 12 May 2017 WannaCry spread around the world on its own, with no clicking needed. It used <b>EternalBlue</b>, an exploit for a Windows flaw that had been stolen from the US National Security Agency and leaked by a group called the Shadow Brokers on 14 April.`,
        `Microsoft had released the patch, MS17-010, on 14 March: 59 days before the attack. Every computer that hadn’t installed it was open. Europol counted over 200,000 victims in at least 150 countries.`,
      ],
      changes: [`+ Mallory`, `~ the VPN becomes unpatched Windows`],
      metrics: { filesLocked: `over 200,000 victims`, backups: `nightly, on the network` },
      scene: {
        entities: {
          ...j_({
            mal: { label: `WannaCry` },
            locked: `$300 in bitcoin`,
            door: { color: `red`, glyph: `bug`, label: [`Unpatched`, `Windows`] },
          }),
          card: z_(
            `WannaCry, 12 May 2017`,
            [
              `! EternalBlue: stolen from the NSA`,
              `! leaked 14 April 2017`,
              `+ patch MS17-010: 14 March`,
              `! 59 days of warning, unused`,
              `! 200,000+ victims, 150+ countries`,
            ],
            `bug`,
          ),
        },
        links: P_,
        flows: [L_(`EternalBlue`), R_()],
      },
    },
    {
      short: `The NHS`,
      chapter: `problem`,
      title: `Appointments cancelled`,
      body: [
        `In England, at least 80 of the NHS’s 236 hospital trusts were affected: 34 infected and locked out of devices, 46 disrupted. So were 603 GP practices and other NHS organisations. Five emergency departments had to send patients elsewhere.`,
        `About 19,000 appointments were cancelled, according to the National Audit Office. The government later put the cost at £92 million: £19 million in lost output and £73 million in IT costs.`,
      ],
      metrics: { filesLocked: `80 NHS trusts, 603 practices`, backups: `nightly, on the network` },
      scene: {
        entities: {
          ...j_({
            mal: { label: `WannaCry` },
            locked: `$300 in bitcoin`,
            door: { color: `red`, glyph: `bug`, label: [`Unpatched`, `Windows`] },
            org: { tags: [S_(`patients diverted`, `red`, `siren`)] },
          }),
          card: z_(
            `The NHS, May 2017`,
            [
              `! 80 of 236 trusts affected`,
              `! 34 locked out, 46 disrupted`,
              `! 603 GP practices and others`,
              `! ~19,000 appointments cancelled`,
              `# NAO; cost £92m (DHSC)`,
            ],
            `heartPulse`,
          ),
        },
        links: P_,
        flows: [R_(), { route: [`pcs`], kind: `req`, caption: `records?`, rate: 0.25 }],
      },
    },
    {
      short: `Kill switch`,
      chapter: `insight`,
      title: `Stopped by luck`,
      body: [
        `On the evening of 12 May a security researcher noticed that WannaCry checked a web address that nobody had registered. He registered it, and that tripped a kill switch built into the code: new infections stopped spreading.`,
        `On 19 December 2017 the UK and US governments attributed WannaCry to North Korea. The lesson stuck: the fix had been available for 59 days, and luck, not patching, ended the outbreak.`,
      ],
      metrics: { filesLocked: `spread stopped`, backups: `nightly, on the network` },
      scene: {
        entities: {
          ...j_({
            mal: { label: `WannaCry`, tags: [S_(`kill switch tripped`, `green`, `power`)] },
            locked: `$300 in bitcoin`,
            door: { color: `red`, glyph: `bug`, label: [`Unpatched`, `Windows`] },
          }),
          card: z_(
            `The kill switch`,
            [
              `+ WannaCry checked an unregistered address`,
              `= a researcher registered it`,
              `= new infections stopped`,
              `# 19 Dec 2017: UK and US name North Korea`,
            ],
            `power`,
          ),
        },
        links: { ...P_, in: { ...M_.in, style: `cut` } },
        flows: [],
      },
    },
    {
      short: `Colonial`,
      chapter: `problem`,
      title: `A pipeline stops`,
      body: [
        `Just before 5 a.m. on 7 May 2021, Colonial Pipeline found ransomware on its business network. Its pipeline runs 5,500 miles and carries about 45% of the fuel used on the US East Coast. The company shut the whole pipeline down; it began restarting on the evening of 12 May.`,
        `Colonial paid the gang, DarkSide, 75 bitcoin, about $4.4 million. On 7 June the US Justice Department announced it had seized back 63.7 of them, about $2.3 million.`,
      ],
      changes: [`~ the hospital becomes Colonial Pipeline`],
      metrics: { filesLocked: `Colonial’s business network`, backups: `—` },
      scene: {
        entities: {
          ...j_({
            mal: { label: `DarkSide` },
            locked: `75 BTC`,
            org: { state: void 0, label: `Colonial Pipeline`, labelIcon: `building` },
            pc: { label: `Business PCs` },
            tanks: `off`,
          }),
          card: z_(
            `Colonial Pipeline, May 2021`,
            [
              `! found 7 May 2021, before 5 a.m.`,
              `! 5,500 miles, ~45% of East Coast fuel`,
              `! shut down until 12 May`,
              `! 75 BTC paid (~$4.4m)`,
              `= 63.7 BTC seized back (~$2.3m)`,
            ],
            `flame`,
          ),
        },
        links: {
          in: M_.in,
          lan: M_.lan,
          pcs: M_.pcs,
          pipe: { ...M_.pipe, style: `cut` },
          pipe2: { ...M_.pipe2, style: `cut` },
          out: M_.out,
        },
        flows: [R_(), { route: [`out`], kind: `coin`, caption: `75 BTC`, rate: 0.3 }],
      },
    },
    {
      short: `One password`,
      chapter: `problem`,
      title: `An old VPN account, no MFA`,
      body: [
        `The way in was a legacy VPN account protected only by a password, with no multi-factor authentication, Colonial’s chief executive told the US Senate on 8 June 2021. Investigators later found the password in a batch of leaked credentials, though how the attackers got it isn’t known.`,
        `Small numbers show the gap. With one factor, Mallory needs one secret. With MFA she needs that password and the employee’s phone or security key, which a leaked list doesn’t contain.`,
      ],
      metrics: { filesLocked: `Colonial’s business network`, backups: `—` },
      scene: {
        entities: {
          ...j_({
            mal: { label: `DarkSide` },
            locked: `75 BTC`,
            door: { label: [`Old VPN`], tags: [S_(`password only`, `red`, `key`)] },
            org: { state: void 0, label: `Colonial Pipeline`, labelIcon: `building` },
            pc: { label: `Business PCs` },
            tanks: `off`,
          }),
          card: z_(
            `The way in`,
            [
              `! a legacy VPN account`,
              `! a password and nothing else`,
              `+ password later found in a leak`,
              `= with MFA: password + phone or key`,
              `# Senate testimony, 8 June 2021`,
            ],
            `key`,
          ),
        },
        links: {
          in: M_.in,
          lan: M_.lan,
          pcs: M_.pcs,
          pipe: { ...M_.pipe, style: `cut` },
          pipe2: { ...M_.pipe2, style: `cut` },
        },
        flows: [L_(`username + password`)],
      },
    },
    {
      short: `Change`,
      chapter: `problem`,
      title: `Change Healthcare, 2024`,
      body: [
        `On 12 February 2024 criminals logged in to a Change Healthcare remote-access portal with stolen credentials. The portal had no multi-factor authentication, UnitedHealth’s chief executive told the Senate. Nine days later, on 21 February, the ALPHV gang set off its ransomware.`,
        `Change handles insurance claims and payments for a huge share of US healthcare, so pharmacies and clinics couldn’t process claims normally; it was 7 March before 99% of pharmacies could again. UnitedHealth paid a $22 million ransom and advanced more than $1 billion to providers.`,
      ],
      changes: [`~ Colonial becomes Change Healthcare`],
      metrics: { filesLocked: `Change Healthcare’s systems`, backups: `nightly, on the network` },
      scene: {
        entities: {
          ...j_({
            mal: { label: `ALPHV` },
            locked: `$22m paid`,
            door: { label: [`Citrix`, `portal`], tags: [S_(`no MFA`, `red`, `key`)] },
            org: {
              state: void 0,
              label: `Change Healthcare`,
              labelIcon: `building`,
              tags: [S_(`claims stopped`, `red`, `receipt`)],
            },
          }),
          card: z_(
            `Change Healthcare, 2024`,
            [
              `! 12 Feb: stolen login, no MFA`,
              `! 21 Feb: ransomware`,
              `! claims and prescriptions disrupted`,
              `! $22m ransom paid`,
              `+ $1bn+ advanced to providers`,
            ],
            `receipt`,
          ),
        },
        links: P_,
        flows: [L_(`stolen login`), R_()],
      },
    },
    {
      short: `Double`,
      chapter: `insight`,
      title: `Steal first, then encrypt`,
      body: [
        `Gangs now copy the data out before they encrypt it, then threaten to publish it if the victim doesn’t pay. CISA calls this <b>double extortion</b>. Restoring from backups gets the work going again, but it doesn’t get the data back from the criminals.`,
        `Change Healthcare’s stolen data covered 192.7 million people, the final count it gave US regulators in July 2025: well over half the US population.`,
      ],
      metrics: { filesLocked: `Change Healthcare’s systems`, backups: `nightly, on the network` },
      scene: {
        entities: {
          ...j_({
            mal: { label: `ALPHV`, tags: [S_(`“pay or we publish”`, `red`, `send`)] },
            locked: `$22m paid`,
            door: { label: [`Citrix`, `portal`] },
            org: { state: void 0, label: `Change Healthcare`, labelIcon: `building` },
          }),
          card: z_(
            `Double extortion`,
            [
              `! 1: copy the data out`,
              `! 2: encrypt everything`,
              `! threat: publish unless paid`,
              `! 192.7 million people’s data`,
              `# backups fix 2, not 1`,
            ],
            `send`,
          ),
        },
        links: { ...P_, out: M_.out },
        flows: [{ route: [`out`], kind: `card`, caption: `patient data`, rate: 0.35 }, R_()],
      },
    },
    {
      short: `Backups`,
      chapter: `problem`,
      title: `They go for the backups too`,
      body: [
        `Attackers know backups are the way out, so they look for them before setting off the ransomware. A backup the network can reach, on a server or a drive that stays plugged in, gets encrypted along with everything else.`,
        `Then the victim has two copies of everything, both locked. Paying starts to look like the only option, which is the point.`,
      ],
      changes: [`~ back to the hospital`],
      metrics: { filesLocked: `every PC and server`, backups: `encrypted too` },
      scene: {
        entities: {
          ...j_({ mal: !0, locked: !0, backup: { fill: 0.8, tags: [S_(`encrypted`, `red`, `lock`)] } }),
          card: z_(
            `Online backups`,
            [
              `! reachable from the network`,
              `! found before the attack`,
              `! encrypted with everything else`,
              `! two copies, both locked`,
            ],
            `database`,
          ),
        },
        links: { ...P_, bk: { ...M_.bk, style: `infected` } },
        flows: [L_(), R_(), R_([`bk`], `encrypt backups`)],
      },
    },
    {
      short: `Offline`,
      chapter: `solution`,
      title: `A copy they can’t reach`,
      body: [
        `CISA’s first piece of advice: “Maintain offline, encrypted backups of critical data,” and test restoring them. A copy that isn’t connected can’t be encrypted by anything on the network, however far in Mallory gets.`,
        `Small numbers make the trade plain. If last night’s offline copy is intact, the worst case is a day of lost work, not a ransom. That only holds if restoring has been practised: an untested backup is a hope.`,
      ],
      changes: [`+ an offline copy, not connected`],
      metrics: { filesLocked: `every PC and server`, backups: `offline copy: intact` },
      scene: {
        entities: {
          ...j_({
            mal: !0,
            locked: !0,
            backup: { fill: 0.8, tags: [S_(`encrypted`, `red`, `lock`)] },
            offline: { tags: [S_(`not connected`, `green`, `unplug`)] },
          }),
          card: z_(
            `Offline backups`,
            [
              `= not connected: can’t be encrypted`,
              `= encrypted, so theft gets nothing`,
              `= restore tested regularly`,
              `+ worst case: a day of lost work`,
              `# CISA #StopRansomware Guide`,
            ],
            `shieldCheck`,
          ),
        },
        links: { ...P_, bk: { ...M_.bk, style: `infected` } },
        flows: [R_(), R_([`bk`], `encrypt backups`)],
      },
    },
    {
      short: `Defences`,
      chapter: `solution`,
      title: `Close the doors they used`,
      body: [
        `Each case had a plain way in. CISA’s guide answers each: “Implement phishing-resistant MFA for all services” (Colonial and Change), “Regularly patch and update software” (WannaCry’s 59 days), and segment the network so one break-in can’t reach everything.`,
        `With MFA on the VPN, the leaked password alone opens nothing; with the patch, EternalBlue finds no hole; with segments, the business network’s ransomware can’t reach the pipeline’s controls.`,
      ],
      changes: [`− the ransom note`],
      metrics: { filesLocked: `0`, backups: `offline copy: intact` },
      scene: {
        entities: {
          ...j_({
            mal: !0,
            offline: !0,
            door: { tags: [S_(`MFA: security key`, `green`, `key`)] },
            org: { tags: [S_(`patched`, `green`, `check`)] },
          }),
          card: z_(
            `Defences`,
            [
              `= phishing-resistant MFA everywhere`,
              `= patch fast: 59 days is too long`,
              `= segment the network`,
              `= offline, tested backups`,
              `# CISA #StopRansomware Guide`,
            ],
            `shieldCheck`,
          ),
        },
        links: { in: { ...M_.in, style: `cut` }, ...N_ },
        flows: [F_(), I_(), { route: [`in`], kind: `malware`, caption: `password: not enough`, rate: 0.25 }],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `Ransomware turns strong encryption against its owner, aiming to stop real work. WannaCry used a stolen NSA exploit 59 days after the patch was out and cancelled about 19,000 NHS appointments. Colonial Pipeline and Change Healthcare both began with one account that had no MFA, and gangs now steal data before encrypting it. Phishing-resistant MFA, fast patching, segmentation, and offline backups you’ve practised restoring are the defences.`,
        `The scorecard: brute force and quantum hold; the encryption is the part that works. Bugs break it, from EternalBlue to slow patching. People break it, with one password and no MFA, twice. AI bends it further with faster phishing and intrusion.`,
      ],
      metrics: { filesLocked: `0`, backups: `offline copy: intact` },
      scene: { entities: { ...j_({ offline: !0 }), card: B_ }, links: N_, flows: [F_(), I_()] },
    },
  ],
};

var H_ = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var U_ = (e = {}) =>
  m(-9, -21, { s: 3.8, h: 26, color: `purple`, glyph: `shield`, label: [`Security`, `vendor`], ...e });

var W_ = [
  [-2, -10, `Airline check-in`, `plane`],
  [3, -5, `Hospital`, `heartPulse`],
  [8, 0, `911 dispatch`, `siren`],
];

var G_ = (e, t = {}) =>
  C(W_[e][0], W_[e][1], `monitor`, {
    text: `Falcon sensor`,
    sub: `protected`,
    label: W_[e][2],
    labelIcon: W_[e][3],
    ...t,
  });

var K_ = { state: `bsod`, sub: `restarting…` };

var q_ = (e = {}) => ({
  vendor: U_(e.vendor),
  ...Object.fromEntries(
    W_.map((t, n) => [
      `m${n}`,
      G_(n, { ...(e.down === !0 || (Array.isArray(e.down) && e.down.includes(n)) ? K_ : {}), ...e[`pc${n}`] }),
    ]),
  ),
});

var J_ = Object.fromEntries(W_.map(([e, t], n) => [`u${n}`, _(`vendor`, `m${n}`, [`vendor`, [e, t - 5], `m${n}`])]));

var Y_ = { u0: J_.u0, u1: J_.u1, u2: J_.u2 };

var X_ = (e = `update`, t = `Channel File 291`, n) =>
  (n || [0, 1, 2]).map((n) => ({ route: [`u${n}`], kind: e, caption: n === 0 ? t : void 0, rate: 0.3 }));

var Z_ = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Q_ = x({ x: 0, y: 0 }, `Scorecard: one bad update`, [], {
  icon: `package`,
  chart: `score`,
  rows: [
    { label: `Brute force (no attacker at all)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (played no part)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (one out-of-bounds read, in the kernel)`, icon: `bug`, verdict: `breaks` },
    { label: `People (a process that shipped to everyone at once)`, icon: `users`, verdict: `bends` },
    { label: `AI (a plain coding bug needed none)`, icon: `bot`, verdict: `holds` },
  ],
});

var $_ = {
  id: `one-bad-update`,
  title: `One Bad Update`,
  summary: `CrowdStrike, July 2024: how one faulty file crashed 8.5 million computers, with no attacker.`,
  minutes: 12,
  level: `intermediate`,
  metrics: [`pcsDown`, `rollout`],
  legend: [`update`, `badupdate`],
  goals: [
    { text: `Why security software runs so deep`, step: 1 },
    { text: `How 20 values crashed 8.5 million PCs`, step: 3 },
    { text: `Why every machine needed hands-on repair`, step: 7 },
    { text: `How staged rollouts limit the damage`, step: 10 },
  ],
  steps: [
    {
      short: `Deep and fast`,
      chapter: `setup`,
      title: `A guard inside every computer`,
      body: [
        `Big organisations run security software called <b>EDR</b>, endpoint detection and response, on every computer. To watch everything, it runs inside the Windows <b>kernel</b>, the core of the system, with full access.`,
        `And to keep up with new attacks, the vendor sends it fresh detection content several times a day, automatically. CrowdStrike’s Falcon sensor is one of the most widely used. Deep access and fast updates are what make it good at its job.`,
      ],
      metrics: { pcsDown: `0`, rollout: `—` },
      scene: {
        entities: {
          ...q_({ vendor: { label: [`CrowdStrike`] } }),
          card: Z_(
            `Endpoint security`,
            [
              `+ on every computer`,
              `+ runs in the Windows kernel`,
              `+ new detection content, several times a day`,
              `+ pushed automatically`,
              `! a crash in the kernel takes down the PC`,
            ],
            `shield`,
          ),
        },
        links: Y_,
        flows: X_(`update`, `detection content`),
      },
    },
    {
      short: `04:09 UTC`,
      chapter: `problem`,
      title: `Friday, 04:09 UTC`,
      body: [
        `At 04:09 UTC on Friday 19 July 2024, CrowdStrike released a routine content update, <b>Channel File 291</b>, to Windows computers running its sensor. Each one that loaded it crashed to a blue screen, then crashed again every time it restarted.`,
        `CrowdStrike pulled the file at 05:27 UTC, 78 minutes later. By then every machine that had been online in those 78 minutes, anywhere in the world, already had it.`,
      ],
      metrics: { pcsDown: `every one that got it`, rollout: `every online machine` },
      scene: {
        entities: {
          ...q_({ down: !0, vendor: { label: [`CrowdStrike`] } }),
          card: Z_(
            `19 July 2024`,
            [
              `! 04:09 UTC: Channel File 291 sent`,
              `! loaded → blue screen`,
              `! restart → blue screen again`,
              `= 05:27 UTC: file pulled`,
              `! 78 minutes: too late`,
            ],
            `clock`,
          ),
        },
        links: Y_,
        flows: X_(`badupdate`),
      },
    },
    {
      short: `21 vs 20`,
      chapter: `technique`,
      title: `Item 21 of a list of 20`,
      body: [
        `CrowdStrike’s root-cause report: a new kind of detection template defined <b>21</b> input fields, but the code that fed it supplied only <b>20</b> values. When the new file told it to check the 21st, the sensor read past the end of the data, an <b>out-of-bounds read</b>.`,
        `In an ordinary app, that crashes the app. In the kernel, it crashes the whole computer. The checks that test new content before release didn’t catch the mismatch.`,
      ],
      metrics: { pcsDown: `every one that got it`, rollout: `every online machine` },
      scene: {
        entities: {
          ...q_({ down: !0, vendor: { label: [`CrowdStrike`], tags: [H_(`expects 21, gets 20`, `red`, `bug`)] } }),
          card: Z_(
            `The root cause`,
            [
              `+ template defines 21 fields`,
              `! the code supplies 20 values`,
              `! reads field 21: out of bounds`,
              `! in the kernel: whole PC crashes`,
              `# CrowdStrike RCA, 6 Aug 2024`,
            ],
            `bug`,
          ),
        },
        links: Y_,
        flows: X_(`badupdate`, `21 ≠ 20`),
      },
    },
    {
      short: `8.5 million`,
      chapter: `problem`,
      title: `Less than 1%, in the worst places`,
      body: [
        `Microsoft estimated that 8.5 million Windows devices crashed: “less than one percent of all Windows machines.” But EDR is bought by large organisations, so that 1% was concentrated in airlines, hospitals, banks, broadcasters and emergency services.`,
        `Small numbers show the reach: 8.5 million machines in 78 minutes is over 100,000 a minute, faster than any worm in this course, and not one of them was attacked.`,
      ],
      metrics: { pcsDown: `8.5 million`, rollout: `every online machine` },
      scene: {
        entities: {
          ...q_({ down: !0, vendor: { label: [`CrowdStrike`] } }),
          card: Z_(
            `8.5 million devices`,
            [
              `! under 1% of Windows machines`,
              `! concentrated in big organisations`,
              `+ 8,500,000 ÷ 78 ≈ 109,000 a minute`,
              `# Microsoft, 20 July 2024`,
            ],
            `chartLine`,
          ),
        },
        links: Y_,
        flows: X_(`badupdate`),
      },
    },
    {
      short: `Grounded`,
      chapter: `problem`,
      title: `Flights, hospitals, 911`,
      body: [
        `Airlines couldn’t check passengers in or schedule crews. Delta cancelled about 7,000 flights over five days and put its losses at “at least $500 million”. In Alaska, 911 and non-emergency numbers stopped working across the state.`,
        `The insurer Parametrix estimated a $5.4 billion loss for Fortune 500 companies, not counting Microsoft, of which only 10% to 20% would be insured. That’s a model, not a count, but it gives the scale.`,
      ],
      metrics: { pcsDown: `8.5 million`, rollout: `every online machine` },
      scene: {
        entities: {
          ...q_({
            down: !0,
            vendor: { label: [`CrowdStrike`] },
            pc0: { tags: [H_(`Delta: ~7,000 flights`, `red`, `plane`)] },
            pc2: { tags: [H_(`Alaska: 911 down`, `red`, `siren`)] },
          }),
          card: Z_(
            `The damage`,
            [
              `! Delta: ~7,000 cancellations, 5 days`,
              `! Delta: at least $500m`,
              `! Alaska: 911 lines down`,
              `! Fortune 500: ~$5.4bn (modelled)`,
              `# Delta 8-K; NBC; Parametrix`,
            ],
            `plane`,
          ),
        },
        links: Y_,
        flows: [],
      },
    },
    {
      short: `By hand`,
      chapter: `problem`,
      title: `One machine at a time`,
      body: [
        `A computer that crashes while starting up can’t download a fix. Microsoft’s instructions: boot into Safe Mode or the recovery screen, go to the CrowdStrike drivers folder, delete the file starting C-00000291, and restart.`,
        `Most company laptops encrypt their disks with BitLocker, so each one first asked for its own 48-digit recovery key, which IT had to look up. If each machine took just 15 minutes, 8.5 million of them would need about 2 million hours of hands-on work.`,
      ],
      metrics: { pcsDown: `8.5 million, fixed one by one`, rollout: `every online machine` },
      scene: {
        entities: {
          ...q_({
            down: [1, 2],
            vendor: { label: [`CrowdStrike`] },
            pc0: { state: `ok`, text: `SAFE MODE`, sub: `del C-00000291*.sys`, alarm: !0, flat: !0 },
          }),
          card: Z_(
            `Manual recovery`,
            [
              `! boot into Safe Mode`,
              `! enter the BitLocker key`,
              `! delete C-00000291*.sys`,
              `+ 8.5m × 15 min ≈ 2.1m hours`,
              `# Microsoft KB5042421`,
            ],
            `hammer`,
          ),
        },
        links: { u0: { ...J_.u0, style: `cut` }, u1: J_.u1, u2: J_.u2 },
        flows: [],
      },
    },
    {
      short: `No attacker`,
      chapter: `insight`,
      title: `Availability is security too`,
      body: [
        `Nobody attacked anyone. But for a hospital, a computer that won’t start is as unavailable as one hit by a wiper, and availability is one of the three things security protects, alongside secrecy and integrity.`,
        `The deeper and wider a piece of software runs, the more one mistake costs. Giving a vendor kernel access and automatic updates means trusting its testing and its release process as much as its detection.`,
      ],
      metrics: { pcsDown: `8.5 million`, rollout: `every online machine` },
      scene: {
        entities: {
          ...q_({
            down: !0,
            vendor: { label: [`CrowdStrike`], tags: [H_(`trusted: kernel + auto-update`, `paper`, `shield`)] },
          }),
          card: Z_(
            `No attacker needed`,
            [
              `+ secrecy: fine`,
              `+ integrity: fine`,
              `! availability: gone`,
              `! deep + everywhere = big blast radius`,
              `= trust the vendor’s release process`,
            ],
            `scale`,
          ),
        },
        links: Y_,
        flows: [],
      },
    },
    {
      short: `Fastly`,
      chapter: `insight`,
      title: `Not the first time`,
      body: [
        `The same shape had happened before. On 8 June 2021 a customer of Fastly, a company that delivers web content for big sites, pushed a valid settings change that triggered a hidden bug. Within minutes “85% of our network” was returning errors, and many major news and shopping sites went down.`,
        `Fastly found the setting and turned it off, and had 95% of its network back within 49 minutes. The lesson in both cases: anything pushed everywhere at once can break everywhere at once.`,
      ],
      changes: [`~ the vendor becomes a content network`],
      metrics: { pcsDown: `85% of Fastly’s network`, rollout: `all of Fastly at once` },
      scene: {
        entities: {
          ...q_({
            vendor: {
              label: [`Fastly`],
              glyph: `globe`,
              color: `blue`,
              tags: [H_(`one valid setting`, `paper`, `settings`)],
            },
            pc0: { text: `503 ERROR`, sub: `news site`, alarm: !0, flat: !0, label: `News site`, labelIcon: `globe` },
            pc1: { text: `503 ERROR`, sub: `shop`, alarm: !0, flat: !0, label: `Online shop`, labelIcon: `cart` },
            pc2: {
              text: `503 ERROR`,
              sub: `government site`,
              alarm: !0,
              flat: !0,
              label: `Government site`,
              labelIcon: `landmark`,
            },
          }),
          card: Z_(
            `Fastly, 8 June 2021`,
            [
              `! a valid change triggered a bug`,
              `! 85% of the network: errors`,
              `= 95% back within 49 minutes`,
              `# Fastly, 8 June 2021`,
            ],
            `globe`,
          ),
        },
        links: Y_,
        flows: X_(`badupdate`, `new setting`),
      },
    },
    {
      short: `Canaries`,
      chapter: `solution`,
      title: `Try it on a few first`,
      body: [
        `The fix is a <b>staged rollout</b>. Send a change to a small group of machines first, the <b>canaries</b>, watch them, and only then widen it in rings: thousands, then millions.`,
        `Small numbers show the difference. Send to 1,000 machines and wait an hour: if the file is bad, 1,000 crash, not 8.5 million. CrowdStrike now sends content through canary testing and then successive deployment rings, and lets customers choose where and when it arrives.`,
      ],
      changes: [`~ back to CrowdStrike, now in rings`],
      metrics: { pcsDown: `1,000 canaries at most`, rollout: `ring 1: 1,000 canaries` },
      scene: {
        entities: {
          ...q_({
            down: [0],
            vendor: { label: [`CrowdStrike`], tags: [H_(`rollout stopped`, `green`, `pause`)] },
            pc0: { tags: [H_(`canary: crashed`, `red`, `bug`)] },
            pc1: { tags: [H_(`ring 2: waits`, `green`, `pause`)] },
            pc2: { tags: [H_(`ring 3: waits`, `green`, `pause`)] },
          }),
          card: Z_(
            `Staged rollout`,
            [
              `+ ring 1: 1,000 canaries`,
              `! bad file: 1,000 crash, then stop`,
              `= ring 2 and 3 never get it`,
              `= customers choose their timing`,
              `# CrowdStrike RCA, Aug 2024`,
            ],
            `listOrdered`,
          ),
        },
        links: { u0: J_.u0, u1: { ...J_.u1, style: `cut` }, u2: { ...J_.u2, style: `cut` } },
        flows: X_(`badupdate`, `ring 1 only`, [0]),
      },
    },
    {
      short: `Speed`,
      chapter: `tradeoff`,
      title: `Slow rollouts leave gaps`,
      body: [
        `Detection content exists to stop new attacks quickly, and staging it delays protection for the later rings. If a new attack spreads in hours, a rollout that takes days leaves most machines exposed while they wait.`,
        `So the answer isn’t slow; it’s short rings measured in minutes to hours, automatic checks that a canary is still healthy, the ability to stop and pull a change instantly, and checks in the code itself, such as verifying there really are 21 values before reading the 21st.`,
      ],
      metrics: { pcsDown: `0`, rollout: `ring 2 of 3, an hour in` },
      scene: {
        entities: {
          ...q_({
            vendor: { label: [`CrowdStrike`], tags: [H_(`bounds checked`, `green`, `check`)] },
            pc0: { tags: [H_(`ring 1: healthy`, `green`, `check`)] },
            pc1: { tags: [H_(`ring 2: now`, `paper`, `send`)] },
            pc2: { tags: [H_(`ring 3: next`, `paper`, `hourglass`)] },
          }),
          card: Z_(
            `Fast and safe`,
            [
              `! detection delayed = exposure`,
              `= rings of minutes to hours`,
              `= automatic health checks`,
              `= instant stop and rollback`,
              `= check 21 values exist first`,
            ],
            `timer`,
          ),
        },
        links: { u0: J_.u0, u1: J_.u1, u2: { ...J_.u2, style: `dashed` } },
        flows: X_(`update`, `checked content`, [0, 1]),
      },
    },
    {
      short: `Your side`,
      chapter: `solution`,
      title: `What customers can do`,
      body: [
        `Organisations can stage updates too: let the vendor’s content reach test machines and less critical computers first, and the 911 dispatch screens last.`,
        `And they can plan for the day a computer won’t start: keep BitLocker recovery keys where staff can reach them quickly, and practise recovering machines by hand, the same way the grid lesson’s operators practised running without the network.`,
      ],
      metrics: { pcsDown: `0`, rollout: `test machines first` },
      scene: {
        entities: {
          ...q_({
            vendor: { label: [`CrowdStrike`] },
            pc0: { tags: [H_(`test group: first`, `green`, `flask`)] },
            pc2: { tags: [H_(`critical: last`, `green`, `shieldCheck`)] },
          }),
          card: Z_(
            `The customer’s side`,
            [
              `= choose which machines go first`,
              `= critical systems last`,
              `= recovery keys ready to hand`,
              `= practise manual recovery`,
            ],
            `users`,
          ),
        },
        links: Y_,
        flows: X_(`update`, `test first`, [0]),
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `Security software runs deep in the kernel and updates several times a day, so one mistake goes everywhere at once. On 19 July 2024 a CrowdStrike file with 20 values where the code expected 21 crashed 8.5 million Windows machines in 78 minutes; Delta cancelled about 7,000 flights, Alaska lost 911, and each machine had to be fixed by hand. Canaries, short rollout rings, instant rollback, bounds checks and practised recovery keep the next mistake small.`,
        `The scorecard: brute force and quantum hold, since there was no attacker at all. Bugs break it: one out-of-bounds read in the kernel. People bend it through a release process that sent the file to everyone at once. AI holds: a plain coding bug needed none.`,
      ],
      metrics: { pcsDown: `0`, rollout: `ring 1: 1,000 canaries` },
      scene: {
        entities: { ...q_({ vendor: { label: [`CrowdStrike`] } }), card: Q_ },
        links: Y_,
        flows: X_(`update`, `ring 1`, [0]),
      },
    },
  ],
};

var ev = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var tv = (e = {}) => S(-8, -8, `bot`, { label: `AI`, labelIcon: `bot`, ...e });

var nv = (e = {}) => C(-11.5, 17, `padlock`, { label: `AES-128`, labelIcon: `lock`, ...e });

var rv = (e = {}) => C(0, 14.3, `key`, { label: `RSA-2048`, labelIcon: `key`, ...e });

var iv = (e = {}) => C(9, 9, `file`, { text: `passwords`, label: `Passwords`, labelIcon: `keyhole`, ...e });

var av = (e = {}) => S(14.3, 0, `alice`, { label: `People`, labelIcon: `users`, ...e });

var ov = (e = {}) => C(17, -11.5, `card`, { state: `chip`, label: `Chip`, labelIcon: `cpu`, ...e });

var sv = (e = {}) =>
  C(10, -17, `monitor`, {
    text: `EM trace`,
    sub: `chip doing AES`,
    label: `Side-channel trace`,
    labelIcon: `activity`,
    ...e,
  });

var cv = (e = {}) => ({
  bot: tv(e.bot),
  aes: nv(e.aes),
  rsa: rv(e.rsa),
  pw: iv(e.pw),
  person: av(e.person),
  chip: ov(e.chip),
  ...(e.scope ? { scope: sv(e.scope === !0 ? {} : e.scope) } : {}),
});

var O = {
  aes: _(`bot`, `aes`, [`bot`, `aes`]),
  rsa: _(`bot`, `rsa`, [`bot`, `rsa`]),
  pw: _(`bot`, `pw`, [`bot`, `pw`]),
  person: _(`bot`, `person`, [`bot`, `person`]),
  chip: _(`bot`, `chip`, [`bot`, `chip`]),
  leak: _(`chip`, `scope`, [`chip`, `scope`], { style: `dashed` }),
  read: _(`scope`, `bot`, [`scope`, `bot`]),
};

var lv = (e) => ({ ...e, style: `off`, fail: 1 });

var uv = (e) => ({ ...e, style: `infected` });

var dv = (e, t) => ({ route: [e], kind: `req`, caption: t, rate: 0.5, bounce: !0 });

var fv = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var pv = x({ x: 0, y: 0 }, `Scorecard: AI vs encryption`, [], {
  icon: `bot`,
  chart: `score`,
  rows: [
    { label: `Brute force (AI guesses no smarter or faster)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (the real threat to RSA, module 12)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (AI finds them faster, both sides)`, icon: `bug`, verdict: `bends` },
    { label: `People (cheap, fluent, personal phishing)`, icon: `users`, verdict: `breaks` },
    { label: `AI (against the maths itself)`, icon: `bot`, verdict: `holds` },
  ],
});

var mv = {
  id: `ai-vs-encryption`,
  title: `Can AI Break Encryption?`,
  summary: `What AI can and can’t do against AES, RSA and your password, and where it really changes things.`,
  minutes: 12,
  level: `beginner`,
  metrics: [`aiTarget`, `aiSpeedup`],
  legend: [`req`, `telemetry`],
  goals: [
    { text: `Why good ciphertext gives AI nothing to learn`, step: 2 },
    { text: `Why AI can’t shortcut AES or RSA keys`, step: 4 },
    { text: `Where AI really helps attackers`, step: 8 },
    { text: `How to judge the next “AI breaks crypto” claim`, step: 10 },
  ],
  steps: [
    {
      short: `The claim`,
      chapter: `setup`,
      title: `Will AI break encryption?`,
      body: [
        `Every few months a headline says AI will soon break encryption. It’s a fair worry: AI has beaten the best people at chess and Go, so why not at codes?`,
        `This lesson sends the Bot, our AI, at five targets: an AES key, an RSA key, your passwords, you, and the chip that does the maths. It gets nowhere with two of them and does very well against three. Which three is the whole lesson.`,
      ],
      metrics: { aiTarget: `five targets`, aiSpeedup: `—` },
      scene: {
        entities: {
          ...cv({ bot: { tags: [ev(`can I break these?`, `amber`, `sparkles`)] } }),
          card: fv(
            `Five targets`,
            [
              `+ an AES-128 key`,
              `+ an RSA-2048 key`,
              `+ the passwords people choose`,
              `+ the people themselves`,
              `+ the chip doing the maths`,
            ],
            `target`,
          ),
        },
        links: { aes: O.aes, rsa: O.rsa, pw: O.pw, person: O.person, chip: O.chip },
        flows: [dv(`aes`)],
      },
    },
    {
      short: `Patterns`,
      chapter: `insight`,
      title: `What AI is good at`,
      body: [
        `Machine learning finds patterns. Show a model millions of examples and it learns what tends to go with what: which pixels make a cat, which word comes next, which move wins.`,
        `That only works if there is a pattern to find, and if the examples show it. Hold on to that: everything else in this lesson follows from it.`,
      ],
      metrics: { aiTarget: `—`, aiSpeedup: `—` },
      scene: {
        entities: {
          ...cv({ bot: { tags: [ev(`learns from examples`, `paper`, `sparkles`)] } }),
          card: fv(
            `How a model learns`,
            [
              `+ millions of examples`,
              `+ a pattern linking input to answer`,
              `+ feedback: closer or further`,
              `! no pattern: nothing to learn`,
            ],
            `sparkles`,
          ),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: `Noise`,
      chapter: `technique`,
      title: `Good ciphertext is noise`,
      body: [
        `English is full of patterns: about 13% of letters are E and fewer than 0.1% are Z. That’s how the old ciphers in module 02 were broken, by counting.`,
        `AES output has none. Each of its 256 possible byte values turns up about 0.4% of the time (1 in 256), and in 25 years no statistical test has told AES output apart from random. A model trained on noise learns noise.`,
      ],
      metrics: { aiTarget: `AES-128`, aiSpeedup: `—` },
      scene: {
        entities: {
          ...cv({ aes: { tags: [ev(`output looks random`, `green`, `waves`)] } }),
          card: x({ x: 0, y: 0 }, `How often each symbol appears`, [], {
            icon: `chart`,
            chart: `bars`,
            bars: [
              { label: `English: E`, to: 1, tone: `red`, note: `12.7%` },
              { label: `English: T`, to: 0.72, tone: `amber`, note: `9.1%` },
              { label: `English: Z`, to: 0.02, tone: `amber`, note: `0.07%` },
              { label: `AES: any byte`, to: 0.04, tone: `green`, note: `0.39%` },
            ],
          }),
        },
        links: { aes: O.aes },
        flows: [dv(`aes`, `any pattern?`)],
      },
    },
    {
      short: `Guessing`,
      chapter: `insight`,
      title: `A guess is a guess`,
      body: [
        `With no pattern, the only way in is to try keys. AES-128 has 2¹²⁸ ≈ 3.4 × 10³⁸ of them. At a billion billion (10¹⁸) guesses a second, trying them all takes about 10 trillion years, as module 02 showed.`,
        `AI can’t make a guess smarter, because keys are picked at random and no key is likelier than another. It can’t make a guess faster either: a neural network is a slow way to test a key. Against AES, AI adds nothing.`,
      ],
      metrics: { aiTarget: `AES-128`, aiSpeedup: `none` },
      scene: {
        entities: {
          ...cv({
            aes: { tags: [ev(`2¹²⁸ keys`, `green`, `shieldCheck`)] },
            bot: { tags: [ev(`no likelier keys`, `paper`, `sparkles`)] },
          }),
          card: fv(
            `Guessing AES-128`,
            [
              `+ 2¹²⁸ ≈ 3.4 × 10³⁸ keys`,
              `+ 10¹⁸ guesses a second`,
              `= ≈ 10 trillion years`,
              `= every key equally likely`,
              `= AI: no smarter, no faster`,
            ],
            `calculator`,
          ),
        },
        links: { aes: lv(O.aes) },
        flows: [dv(`aes`, `guess`)],
      },
    },
    {
      short: `Factoring`,
      chapter: `insight`,
      title: `RSA is a maths problem`,
      body: [
        `RSA falls if you can split a 2048-bit number into its two primes. A model can’t learn its way to them: a guess that is nearly right tells you nothing about the real answer, so there is no pattern to train on.`,
        `What AI can do is engineering. In September 2026 engineers at Cognition and Anthropic had AI agents rebuild the decades-old number field sieve for GPUs, and broke the public factoring record twice, at 862 and then 896 bits. Both said 2048-bit keys are unaffected: the same method, run faster. The real threat to RSA’s maths is a quantum computer (module 12).`,
      ],
      metrics: { aiTarget: `RSA-2048`, aiSpeedup: `no new maths` },
      scene: {
        entities: {
          ...cv({ rsa: { tags: [ev(`2048-bit`, `green`, `shieldCheck`)] } }),
          card: fv(
            `Factoring RSA`,
            [
              `= a near-miss gives no hint`,
              `+ 2020: 829 bits, ~2,700 core-years`,
              `! Sept 2026: AI agents, 862 then 896 bits`,
              `= same old method, run on GPUs`,
              `= 2048-bit keys: unaffected`,
              `# Cognition; Reuters, Dec 2026`,
            ],
            `sigma`,
          ),
        },
        links: { rsa: lv(O.rsa) },
        flows: [dv(`rsa`, `factors?`)],
      },
    },
    {
      short: `Passwords`,
      chapter: `problem`,
      title: `People have patterns`,
      body: [
        `Passwords are different: people choose them, and people have habits. A name and a year, Summer2024!, the same password everywhere. That’s a pattern, and a model can learn it from billions of leaked passwords.`,
        `PassGAN (2017) did exactly that, and found some passwords that rule-based tools missed. In 2023 a widely shared report claimed it cracked 51% of common passwords in under a minute; Ars Technica found it “no better than more conventional cracking methods”. AI helps a little. The real weakness is the human choice, and a random password or a passkey removes it.`,
      ],
      metrics: { aiTarget: `passwords`, aiSpeedup: `some` },
      scene: {
        entities: {
          ...cv({ pw: { state: `bad` } }),
          card: fv(
            `AI password guessing`,
            [
              `+ trained on leaked passwords`,
              `! learns human habits`,
              `+ PassGAN, 2017`,
              `! 2023 claim: 51% in a minute`,
              `= “no better than conventional methods”`,
              `= random passwords, passkeys: no habit`,
            ],
            `keyhole`,
          ),
        },
        links: { aes: lv(O.aes), rsa: lv(O.rsa), pw: uv(O.pw) },
        flows: [dv(`pw`, `Summer2024!`)],
      },
    },
    {
      short: `Bugs`,
      chapter: `problem`,
      title: `Code has bugs, maths doesn’t`,
      body: [
        `Heartbleed (2014) didn’t break the maths of TLS. A bug in OpenSSL read past the end of a buffer and leaked memory, private keys included. Most real breaks of encryption look like that: the code, not the algorithm.`,
        `Finding bugs is pattern-spotting across huge amounts of code, and AI is getting very good at it, for defenders and attackers alike. That’s the next lesson.`,
      ],
      metrics: { aiTarget: `the code`, aiSpeedup: `a lot` },
      scene: {
        entities: {
          ...cv({ rsa: { tags: [ev(`maths fine, code buggy`, `red`, `bug`)] } }),
          card: fv(
            `Where encryption really breaks`,
            [
              `= the algorithm: AES, RSA`,
              `! the code around it: Heartbleed`,
              `! the settings: old versions, weak keys`,
              `! the keys: stolen, leaked, reused`,
              `# next lesson: AI bug hunters`,
            ],
            `bug`,
          ),
        },
        links: { aes: lv(O.aes), rsa: uv(O.rsa), pw: uv(O.pw) },
        flows: [dv(`rsa`, `bug?`)],
      },
    },
    {
      short: `People`,
      chapter: `problem`,
      title: `The easiest lock is a person`,
      body: [
        `Why break a key when you can ask for it? Phishing emails, fake login pages and convincing phone calls get people to hand over passwords, codes and money.`,
        `AI makes all of these cheap, fluent and personal: a polished email in any language, written for one person, or a voice cloned from a short recording. Lesson 3 of this module covers deepfakes and AI phishing.`,
      ],
      metrics: { aiTarget: `people`, aiSpeedup: `a lot` },
      scene: {
        entities: {
          ...cv({ person: { state: void 0 } }),
          card: fv(
            `AI against people`,
            [
              `! emails in any language`,
              `! written for one person`,
              `! cloned voices and faces`,
              `! thousands at once, cheaply`,
              `# lesson 3: deepfakes`,
            ],
            `users`,
          ),
        },
        links: { aes: lv(O.aes), rsa: uv(O.rsa), pw: uv(O.pw), person: uv(O.person) },
        flows: [{ route: [`person`], kind: `letter`, caption: `Dear Alice…`, rate: 0.5 }],
      },
    },
    {
      short: `Side channels`,
      chapter: `problem`,
      title: `Listening to the chip`,
      body: [
        `A chip doing AES leaks. Its power use, timing and faint radio emissions wobble slightly depending on the key. Reading those wobbles is a side-channel attack, and it is pattern recognition, exactly what deep learning is good at.`,
        `In 2018 France’s cyber agency ANSSI and the research body CEA released ASCAD: 60,000 electromagnetic measurements of a chip running a masked, protected AES. Neural networks trained on them still worked out bytes of the key. In 2023 a model told which laptop keys were pressed from their sound, 95% of the time. The fix is in hardware and code: constant-time code, masking and shielding.`,
      ],
      metrics: { aiTarget: `the chip`, aiSpeedup: `a lot` },
      scene: {
        entities: {
          ...cv({ scope: !0, chip: { tags: [ev(`leaks`, `red`, `zap`)] } }),
          card: fv(
            `Deep learning side channels`,
            [
              `+ measurements of a chip doing AES`,
              `! ASCAD, 2018: masked AES, key bytes found`,
              `! keyboard sounds: 95% of keys`,
              `= constant-time code`,
              `= masking and shielding`,
            ],
            `activity`,
          ),
        },
        links: { leak: O.leak, read: O.read },
        flows: [{ route: [`leak`, `read`], kind: `telemetry`, rate: 0.7 }],
      },
    },
    {
      short: `The picture`,
      chapter: `insight`,
      title: `Around the maths, not through it`,
      body: [
        `Put the five targets side by side. Against the maths of AES and RSA, AI adds nothing. Against passwords, code, people and leaky chips, the things built around the maths, it helps a great deal.`,
        `Quantum computers are the opposite: they attack the maths itself, and leave people and code alone (module 12). Two threats, two different fixes.`,
      ],
      metrics: { aiTarget: `everything`, aiSpeedup: `depends on the target` },
      scene: {
        entities: {
          ...cv({ aes: { tags: [ev(`no help`, `green`, `check`)] } }),
          card: fv(
            `What AI adds`,
            [
              `= AES-128 key: nothing`,
              `= RSA-2048 key: nothing`,
              `! passwords: some`,
              `! code: a lot`,
              `! people: a lot`,
              `! leaky chips: a lot`,
            ],
            `bot`,
          ),
        },
        links: { aes: lv(O.aes), rsa: lv(O.rsa), pw: uv(O.pw), person: uv(O.person), chip: uv(O.chip) },
        flows: [dv(`pw`), dv(`person`), dv(`chip`)],
      },
    },
    {
      short: `Judge a claim`,
      chapter: `technique`,
      title: `How to judge the next headline`,
      body: [
        `In March 2021 a respected cryptographer posted a paper whose summary ended “This destroys the RSA cryptosystem.” Nobody could make it work on real RSA numbers, and it was withdrawn within months. In late November 2026 rumours spread online that an AI lab had broken RSA-2048; no lab had claimed it.`,
        `So ask: was a real key recovered, or real factors published? Was it a full-size key, AES-128 or RSA-2048, or a toy? Did anyone else reproduce it? Does it beat existing tools on the same test? If not, it’s a headline, not a break.`,
      ],
      metrics: { aiTarget: `—`, aiSpeedup: `—` },
      scene: {
        entities: {
          ...cv({ bot: { tags: [ev(`show me the key`, `paper`, `search`)] } }),
          card: fv(
            `Checklist for a claimed break`,
            [
              `+ a real key recovered, or factors shown?`,
              `+ full-size key, not a toy?`,
              `+ reproduced by others?`,
              `+ beats existing tools on the same test?`,
              `! no to any: a headline, not a break`,
              `# 2021 paper: withdrawn; 2026 rumour: no claim`,
            ],
            `listChecks`,
          ),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: AI vs encryption`,
      body: [
        `AI learns patterns. Good ciphertext has none, random keys have none, and factoring gives no hint when you’re close, so the maths of AES and RSA is as safe from AI as from anyone. AI agents can speed up the engineering, as the 2026 factoring records show, but 2048-bit keys stay out of reach. The real threat to that maths is quantum.`,
        `Everything around the maths does have patterns: the passwords people choose, the code people write, people themselves, and chips that leak. That’s where AI helps attackers, and where defenders should spend their effort.`,
      ],
      metrics: { aiTarget: `—`, aiSpeedup: `—` },
      scene: {
        entities: { ...cv(), card: pv },
        links: { aes: lv(O.aes), rsa: lv(O.rsa), pw: uv(O.pw), person: uv(O.person), chip: uv(O.chip) },
        flows: [],
      },
    },
  ],
};

var hv = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var gv = (e = {}) =>
  C(0, 0, `monitor`, { state: `code`, text: `sqlite3.c`, label: `Open-source code`, labelIcon: `code`, ...e });

var _v = (e = {}) => m(-11.4, -8.6, { s: 3.4, h: 22, color: `amber`, glyph: `zap`, label: [`Fuzzer`], ...e });

var vv = (e = {}) => S(-0.7, -13.6, `bot`, { label: `Defenders’ AI`, labelIcon: `shieldCheck`, ...e });

var yv = (e = {}) => S(13.6, -13.6, `bob`, { label: `Maintainer`, labelIcon: `user`, ...e });

var bv = (e = {}) => m(17, 0, { s: 3.6, h: 24, color: `green`, glyph: `users`, label: [`Users`], ...e });

var xv = (e = {}) => S(1, 17, `bot`, { hijack: 1, label: `Attackers’ AI`, labelIcon: `skull`, ...e });

var Sv = (e = {}) => ({
  code: gv(e.code),
  ...(e.fuzzer === !1 ? {} : { fuzzer: _v(e.fuzzer) }),
  def: vv(e.def),
  maint: yv(e.maint),
  users: bv(e.users),
  ...(e.atk === !1 ? {} : { atk: xv(e.atk) }),
});

var k = {
  fz: _(`fuzzer`, `code`, [`fuzzer`, `code`]),
  scan: _(`def`, `code`, [`def`, `code`]),
  rep: _(`def`, `maint`, [`def`, `maint`]),
  fix: _(`maint`, `code`, [`maint`, `code`]),
  ship: _(`maint`, `users`, [`maint`, `users`]),
  look: _(`atk`, `code`, [`atk`, `code`], { style: `infected` }),
  hit: _(`atk`, `users`, [`atk`, `users`], { style: `infected` }),
};

var Cv = (e, t) => ({ route: [e], kind: `req`, caption: t, rate: 0.5, bounce: !0 });

var wv = (e) => ({ route: [`fz`], kind: `fuzz`, caption: e, rate: 0.9 });

var Tv = (e) => ({ route: [`rep`], kind: `bug`, caption: e, rate: 0.35 });

var Ev = (e) => ({ route: [`ship`], kind: `patch`, caption: e, rate: 0.35 });

var Dv = (e) => ({ route: [`hit`], kind: `malware`, caption: e, rate: 0.4 });

var Ov = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var kv = x({ x: 0, y: 0 }, `Scorecard: AI bug hunters`, [], {
  icon: `bug`,
  chart: `score`,
  rows: [
    { label: `Brute force (bugs are found by reading, not guessing)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (plays no part)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (found faster, by both sides)`, icon: `bug`, verdict: `bends` },
    { label: `People (maintainers flooded, patches applied late)`, icon: `users`, verdict: `bends` },
    { label: `AI (a tool for whoever runs it first)`, icon: `bot`, verdict: `bends` },
  ],
});

var Av = {
  id: `ai-bug-hunters`,
  title: `AI Bug Hunters`,
  summary: `AI agents that find and fix real bugs, for defenders and attackers alike, and why patch speed decides the race.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`bugsFound`, `foundFirstBy`, `exploitIn`],
  legend: [`fuzz`, `req`, `bug`, `patch`, `malware`],
  goals: [
    { text: `How fuzzers find bugs`, step: 2 },
    { text: `How AI agents read code for bugs`, step: 4 },
    { text: `How attackers use the same tools`, step: 7 },
    { text: `Why patch speed decides the race`, step: 9 },
  ],
  steps: [
    {
      short: `First to find`,
      chapter: `setup`,
      title: `Who finds the bug first?`,
      body: [
        `Every big program has bugs, and some of them are security holes. Most break-ins in module 07 started with one. The holes are there either way; what matters is who finds each one first.`,
        `If the defenders find it, the maintainer fixes it and users update. If attackers find it first, it’s a zero-day. AI is now good at finding bugs, and both sides have it.`,
      ],
      metrics: { bugsFound: `—`, foundFirstBy: `—`, exploitIn: `—` },
      scene: {
        entities: {
          ...Sv({ fuzzer: !1 }),
          card: Ov(
            `Two races to the same bug`,
            [
              `= defenders find it → fix → update`,
              `! attackers find it → zero-day`,
              `+ the bug is the same either way`,
              `+ both sides now have AI`,
            ],
            `bug`,
          ),
        },
        links: { scan: k.scan, look: k.look },
        flows: [Cv(`scan`), Cv(`look`)],
      },
    },
    {
      short: `Fuzzing`,
      chapter: `technique`,
      title: `Throwing junk at programs`,
      body: [
        `In 1988 Barton Miller at the University of Wisconsin had his students feed random characters into almost 90 standard Unix programs. On every version of Unix they tested, between a quarter and a third of the programs crashed or hung. He called it fuzzing.`,
        `A crash means the program did something its authors never planned for, and that’s often a security hole. Fuzzers are tireless: they try millions of inputs, keep the ones that reach new code, and report the crashes.`,
      ],
      metrics: { bugsFound: `crashes`, foundFirstBy: `—`, exploitIn: `—` },
      scene: {
        entities: {
          ...Sv({ atk: !1, code: { bug: 3 }, fuzzer: { tags: [hv(`millions of inputs`, `amber`, `zap`)] } }),
          card: Ov(
            `Fuzzing, 1988`,
            [
              `+ random input into ~90 Unix programs`,
              `! 25–33% crashed or hung`,
              `+ crash = unplanned behaviour`,
              `+ keep inputs that reach new code`,
              `# Miller et al., 1990`,
            ],
            `zap`,
          ),
        },
        links: { fz: k.fz },
        flows: [wv(`%?#`), wv()],
      },
    },
    {
      short: `At scale`,
      chapter: `technique`,
      title: `Fuzzing the whole internet’s code`,
      body: [
        `Since 2016 Google’s OSS-Fuzz has fuzzed the open-source projects the internet runs on, around the clock, for free. By May 2025 it had helped find and fix more than 13,000 security holes and 50,000 other bugs across 1,000 projects.`,
        `But a fuzzer needs a person to write a small “harness” that feeds input to each part of the code, so much of the code was never tested. In 2024 Google let an AI model write harnesses; they found 26 new bugs, including one in OpenSSL that had probably been there for about 20 years.`,
      ],
      metrics: { bugsFound: `13,000+`, foundFirstBy: `defenders`, exploitIn: `—` },
      scene: {
        entities: {
          ...Sv({ atk: !1, code: { text: `openssl`, bug: 2 }, def: { label: `AI harness writer` } }),
          card: Ov(
            `OSS-Fuzz`,
            [
              `+ since 2016, free, non-stop`,
              `= 13,000+ security holes fixed`,
              `+ 1,000 projects`,
              `! needs a harness per target`,
              `= 2024: AI-written harnesses, 26 new bugs`,
            ],
            `zap`,
          ),
        },
        links: { fz: k.fz, scan: k.scan, rep: k.rep },
        flows: [wv(), Tv(`CVE-2024-9143`)],
      },
    },
    {
      short: `Reading code`,
      chapter: `technique`,
      title: `An AI that reads code like a person`,
      body: [
        `Fuzzers are blind: they never read the code. Google’s Big Sleep agent, from Project Zero and DeepMind, does. It reads the source, forms a guess about what might go wrong, writes a test to check, and reports what it confirms.`,
        `In late 2024 it found an exploitable memory bug in SQLite, one of the most widely used programs in the world. It was fixed before any official release contained it. By August 2025 Big Sleep had reported its first 20 flaws in open-source projects.`,
      ],
      metrics: { bugsFound: `1 in SQLite`, foundFirstBy: `defenders`, exploitIn: `—` },
      scene: {
        entities: {
          ...Sv({
            fuzzer: !1,
            atk: !1,
            code: { bug: 3 },
            def: { label: `Big Sleep`, tags: [hv(`reads, guesses, tests`, `green`, `search`)] },
            maint: { label: `SQLite team` },
          }),
          card: Ov(
            `Big Sleep, 2024`,
            [
              `+ reads the source code`,
              `+ guesses what could go wrong`,
              `+ writes a test to check`,
              `= SQLite: memory bug found`,
              `= fixed before any release`,
            ],
            `search`,
          ),
        },
        links: { scan: k.scan, rep: k.rep },
        flows: [Cv(`scan`, `reading`), Tv(`SQLite bug`)],
      },
    },
    {
      short: `First foiled`,
      chapter: `insight`,
      title: `Beating the attackers to it`,
      body: [
        `In July 2025 Google said Big Sleep had found an SQLite flaw, CVE-2025-6965, that was known only to attackers and at risk of being used. The fix shipped before they could.`,
        `Google called it the first time an AI agent had directly foiled an attempt to exploit a flaw in the wild. The bug was the same one both sides had; the difference was who got the fix out first.`,
      ],
      metrics: { bugsFound: `CVE-2025-6965`, foundFirstBy: `defenders, just`, exploitIn: `never used` },
      scene: {
        entities: {
          ...Sv({
            fuzzer: !1,
            code: { bug: 3, fixed: !0 },
            def: { label: `Big Sleep` },
            maint: { label: `SQLite team` },
            atk: { tags: [hv(`too late`, `paper`, `hourglass`)] },
          }),
          card: Ov(
            `CVE-2025-6965, July 2025`,
            [`! known to attackers`, `= found by Big Sleep too`, `= fixed before it was used`, `# Google, July 2025`],
            `shieldCheck`,
          ),
        },
        links: { scan: k.scan, rep: k.rep, ship: k.ship, look: k.look },
        flows: [Tv(`CVE-2025-6965`), Ev(`fix`), Cv(`look`)],
      },
    },
    {
      short: `Find and fix`,
      chapter: `technique`,
      title: `Find it, then fix it`,
      body: [
        `In August 2025 DARPA’s AI Cyber Challenge ended at DEF CON in Las Vegas. Teams built AI systems that had to find bugs planted in real open-source code and write working patches, with no human help.`,
        `In the final they found 54 of 63 planted bugs and fixed 43, and found 18 real flaws nobody knew about, at about $152 a task. The winners, Team Atlanta, took $4 million, and all seven finalists released their systems as open source.`,
      ],
      metrics: { bugsFound: `54 of 63, plus 18 real`, foundFirstBy: `defenders`, exploitIn: `—` },
      scene: {
        entities: {
          ...Sv({
            atk: !1,
            fuzzer: !1,
            code: { bug: 3, fixed: !0 },
            def: { tags: [hv(`finds and patches`, `green`, `packageCheck`)] },
          }),
          card: Ov(
            `AI Cyber Challenge, 2025`,
            [
              `+ DARPA, final at DEF CON`,
              `= 54 of 63 planted bugs found`,
              `= 43 fixed, no human help`,
              `= 18 real unknown flaws`,
              `+ about $152 a task`,
              `= all 7 systems open-sourced`,
            ],
            `flag`,
          ),
        },
        links: { scan: k.scan, rep: k.rep, ship: k.ship },
        flows: [Cv(`scan`), Tv(), Ev(`patch`)],
      },
    },
    {
      short: `The flood`,
      chapter: `problem`,
      title: `A flood of reports`,
      body: [
        `Bug bounties pay outsiders for each real hole they report. In June 2025 XBOW, an autonomous AI tester, reached the top of HackerOne’s US leaderboard, ahead of thousands of human researchers.`,
        `The flip side: maintainers drown in AI-written reports about problems that don’t exist. In January 2026 curl, a tool built into billions of devices, ended its bug bounty to remove the cash incentive. Yet one researcher who checked his AI tools’ findings carefully sent curl reports that led to about 50 real fixes.`,
      ],
      metrics: { bugsFound: `real and fake`, foundFirstBy: `—`, exploitIn: `—` },
      scene: {
        entities: {
          ...Sv({ atk: !1, fuzzer: !1, maint: { label: `curl maintainer`, tags: [hv(`swamped`, `red`, `inbox`)] } }),
          card: Ov(
            `Bug bounties and AI`,
            [
              `= XBOW: top of HackerOne US, June 2025`,
              `! AI reports of bugs that don’t exist`,
              `! curl ended its bounty, Jan 2026`,
              `= AI plus a careful human: ~50 real fixes`,
            ],
            `inbox`,
          ),
        },
        links: { scan: k.scan, rep: k.rep },
        flows: [Tv(`real?`), Tv(), Tv()],
      },
    },
    {
      short: `The other side`,
      chapter: `problem`,
      title: `Attackers have it too`,
      body: [
        `In November 2025 Anthropic reported a spying campaign it attributed to a Chinese state-sponsored group that used its Claude Code tool against about 30 targets. The AI did most of the work, 80% to 90% by Anthropic’s estimate, with people stepping in at a few key decisions.`,
        `It succeeded against a small number of targets, and the AI sometimes made things up, such as passwords that didn’t work. But the direction is clear: the same skills that find bugs for defenders find them for attackers.`,
      ],
      metrics: { bugsFound: `by attackers`, foundFirstBy: `attackers`, exploitIn: `—` },
      scene: {
        entities: {
          ...Sv({ fuzzer: !1, atk: { tags: [hv(`80–90% done by AI`, `red`, `bot`)] } }),
          card: Ov(
            `An AI-run campaign, 2025`,
            [
              `! ~30 targets, a few breached`,
              `! AI did 80–90% of the work`,
              `+ people at a few key decisions`,
              `+ AI sometimes made things up`,
              `# Anthropic, 13 Nov 2025`,
            ],
            `skull`,
          ),
        },
        links: { look: k.look, hit: k.hit },
        flows: [Cv(`look`), Dv(`exploit`)],
      },
    },
    {
      short: `The race`,
      chapter: `problem`,
      title: `Days, not months`,
      body: [
        `Google’s Mandiant tracks how long it takes from a flaw being made public to attackers using it: 63 days on average in 2018 and 2019, 32 in 2021 and 2022, and 5 in 2023. By 2025, measured a different way, flaws were on average being used before a fix even existed.`,
        `Small numbers show the problem: if attackers move in 5 days and a company patches once a month, every month has about 25 days when the hole is known, open and being used.`,
      ],
      metrics: { bugsFound: `—`, foundFirstBy: `—`, exploitIn: `5 days` },
      scene: {
        entities: {
          ...Sv({ fuzzer: !1, maint: { tags: [hv(`patch: monthly`, `red`, `hourglass`)] } }),
          card: Ov(
            `Time to exploit`,
            [
              `+ 2018–19: 63 days`,
              `+ 2021–22: 32 days`,
              `! 2023: 5 days`,
              `! 2025: often before a fix exists`,
              `! patch monthly: ~25 days exposed`,
              `# Google Mandiant`,
            ],
            `timer`,
          ),
        },
        links: { ship: k.ship, hit: k.hit },
        flows: [Ev(`day 30`), Dv(`day 5`)],
      },
    },
    {
      short: `Fix faster`,
      chapter: `solution`,
      title: `AI writes the fix too`,
      body: [
        `If AI finds bugs faster, it has to fix them faster too. In October 2025 Google DeepMind introduced CodeMender, which had already sent 72 security fixes to open-source projects, each checked by a person first. OpenAI’s Aardvark proposes a patch with every flaw it reports.`,
        `The last step is yours: automatic updates. A fix that sits on a server helps nobody, and with exploits arriving in days, a monthly patch cycle is too slow.`,
      ],
      metrics: { bugsFound: `—`, foundFirstBy: `defenders`, exploitIn: `5 days` },
      scene: {
        entities: {
          ...Sv({
            fuzzer: !1,
            code: { bug: 3, fixed: !0 },
            def: { tags: [hv(`writes the patch`, `green`, `code`)] },
            users: { tags: [hv(`auto-update`, `green`, `refresh`)] },
          }),
          card: Ov(
            `Closing the gap`,
            [
              `= AI-written patches, human review`,
              `= release fixes quickly`,
              `= automatic updates for users`,
              `! a fix nobody installs helps nobody`,
            ],
            `refresh`,
          ),
        },
        links: { scan: k.scan, rep: k.rep, ship: k.ship },
        flows: [Tv(), Ev(`auto-update`), Ev()],
      },
    },
    {
      short: `The edge`,
      chapter: `insight`,
      title: `The defenders’ edge`,
      body: [
        `Defenders have one big advantage: they can run AI on their code before it ships, and every bug found then never reaches an attacker. Attackers only get the code after release.`,
        `Whole classes of bugs can go too. Memory-safety bugs, the kind Big Sleep found in SQLite, can’t happen in memory-safe languages such as Rust. Fewer bugs means less for either side’s AI to find.`,
      ],
      metrics: { bugsFound: `before release`, foundFirstBy: `defenders`, exploitIn: `—` },
      scene: {
        entities: {
          ...Sv({
            fuzzer: !1,
            code: { text: `before release`, bug: 3, fixed: !0 },
            def: { tags: [hv(`checks before release`, `green`, `shieldCheck`)] },
            atk: { tags: [hv(`nothing left to find`, `paper`, `search`)] },
          }),
          card: Ov(
            `Where defenders win`,
            [`= scan before release`, `= memory-safe languages`, `= fixes out fast`, `= updates on by default`],
            `shieldCheck`,
          ),
        },
        links: { scan: k.scan, rep: k.rep, ship: k.ship, look: k.look },
        flows: [Cv(`scan`, `pre-release`), Cv(`look`)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: AI bug hunters`,
      body: [
        `Fuzzers have thrown junk at programs since 1988. AI agents now read code like a person, find bugs fuzzers miss, and write patches, and the same tools serve attackers, who already move from disclosure to exploit in days.`,
        `The race is won by whoever acts first: scan before release, fix quickly, update automatically, and use languages that rule out whole classes of bugs.`,
      ],
      metrics: { bugsFound: `—`, foundFirstBy: `—`, exploitIn: `—` },
      scene: {
        entities: { ...Sv(), card: kv },
        links: { fz: k.fz, scan: k.scan, rep: k.rep, ship: k.ship, look: k.look, hit: k.hit },
        flows: [],
      },
    },
  ],
};

var jv = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Mv = (e = {}) =>
  C(-19.3, -2.1, `browser`, {
    state: `secure`,
    text: `videos of the boss`,
    label: `Public videos`,
    labelIcon: `video`,
    ...e,
  });

var Nv = (e = {}) => S(-12, -19, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var Pv = (e = {}) => S(-7.1, -2.9, `bot`, { hijack: 1, label: `Voice clone`, labelIcon: `sparkles`, ...e });

var Fv = (e = {}) =>
  C(1.4, 1.4, `monitor`, { state: `call`, text: `Finance call`, label: `Alice’s screen`, labelIcon: `video`, ...e });

var Iv = (e = {}) =>
  C(10, -7.1, `phone`, { state: `call`, text: `The boss`, label: `Alice’s phone`, labelIcon: `smartphone`, ...e });

var Lv = (e = {}) => S(9.3, 0.7, `alice`, { label: `Alice, finance`, labelIcon: `user`, ...e });

var Rv = (e = {}) => S(-6.4, 16.4, `bob`, { label: `The real boss`, labelIcon: `userCheck`, ...e });

var zv = (e = {}) => C(7.9, 13.6, `bank`, { label: `Bank`, labelIcon: `landmark`, ...e });

var Bv = (e = {}) =>
  m(19.6, 3.9, { s: 3.4, h: 20, color: `red`, glyph: `skull`, label: [`Mallory’s`, `account`], ...e });

var Vv = (e = {}) => ({
  ...(e.videos === !1 ? {} : { videos: Mv(e.videos) }),
  mal: Nv(e.mal),
  bot: Pv(e.bot),
  screen: Fv(e.screen),
  phone: Iv(e.phone),
  alice: Lv(e.alice),
  boss: Rv(e.boss),
  bank: zv(e.bank),
  acct: Bv(e.acct),
});

var A = {
  learn: _(`videos`, `bot`, [`videos`, `bot`]),
  script: _(`mal`, `bot`, [`mal`, `bot`], { style: `infected` }),
  call: _(`bot`, `phone`, [`bot`, `phone`], { style: `infected` }),
  video: _(`bot`, `screen`, [`bot`, `screen`], { style: `infected` }),
  mail: _(`bot`, `alice`, [`bot`, [2, -6], `alice`], { style: `infected` }),
  real: _(`boss`, `alice`, [`boss`, `alice`]),
  back: _(`alice`, `boss`, [`alice`, `boss`], { style: `dashed` }),
  pay: _(`alice`, `bank`, [`alice`, `bank`]),
  out: _(`bank`, `acct`, [`bank`, `acct`], { style: `infected` }),
};

var Hv = (e) => ({ ...e, style: `off`, fail: 1 });

var Uv = (e, t, n, r = 0.4) => ({ route: e, kind: t, caption: n, rate: r });

var Wv = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Gv = x({ x: 0, y: 0 }, `Scorecard: deepfakes and AI phishing`, [], {
  icon: `video`,
  chart: `score`,
  rows: [
    { label: `Brute force (nothing to guess)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (plays no part)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (no flaw needed at all)`, icon: `bug`, verdict: `holds` },
    { label: `People (we trust a familiar voice and face)`, icon: `users`, verdict: `breaks` },
    { label: `AI (cheap clones, but call-backs still work)`, icon: `bot`, verdict: `bends` },
  ],
});

var Kv = {
  id: `deepfakes`,
  title: `Deepfakes & AI Phishing`,
  summary: `A cloned voice, a $25 million video call, AI-written phishing, and the checks that still work.`,
  minutes: 13,
  level: `beginner`,
  metrics: [`callerIs`, `moneyMoved`, `verifiedBy`],
  legend: [`voice`, `fakevoice`, `letter`, `prompt`, `cash`],
  goals: [
    { text: `How little audio a voice clone needs`, step: 1 },
    { text: `How a whole video call was faked`, step: 3 },
    { text: `Why a question only they know beats spotting fakes`, step: 6 },
    { text: `How call-backs and two-person payments stop fraud`, step: 9 },
  ],
  steps: [
    {
      short: `Trust`,
      chapter: `setup`,
      title: `A voice you know`,
      body: [
        `Alice works in finance. When her boss calls and asks for an urgent payment, she hears a voice she has known for years, and she acts. Most of us would.`,
        `For all of history, hearing someone’s voice or seeing their face was good evidence it was them. That evidence is now cheap to fake.`,
      ],
      metrics: { callerIs: `the real boss`, moneyMoved: `—`, verifiedBy: `—` },
      scene: {
        entities: {
          ...Vv({ phone: { text: `The boss` } }),
          card: Wv(
            `Why voices work`,
            [
              `+ a familiar voice and face`,
              `+ the authority of a boss`,
              `+ urgency: “today, please”`,
              `! evidence that is now cheap to fake`,
            ],
            `users`,
          ),
        },
        links: { real: A.real, pay: A.pay },
        flows: [Uv([`real`], `voice`, `urgent payment`), Uv([`pay`], `prompt`, `pay supplier`)],
      },
    },
    {
      short: `3 seconds`,
      chapter: `technique`,
      title: `Three seconds of voice`,
      body: [
        `In January 2023 Microsoft researchers showed VALL-E, a system that could imitate someone’s voice from a three-second recording. Tools like it are now widely available.`,
        `A boss’s voice is easy to find: conference talks, interviews, results calls, social media videos. Mallory feeds a few clips to a voice-cloning model, then types what she wants the “boss” to say.`,
      ],
      changes: [`+ Mallory and a voice clone`],
      metrics: { callerIs: `—`, moneyMoved: `—`, verifiedBy: `—` },
      scene: {
        entities: {
          ...Vv({ bot: { tags: [jv(`3 s of audio`, `red`, `volume2`)] } }),
          card: Wv(
            `Cloning a voice`,
            [
              `+ VALL-E, Jan 2023: 3 seconds`,
              `+ public talks, interviews, videos`,
              `! type the words, get the voice`,
              `# Microsoft Research`,
            ],
            `volume2`,
          ),
        },
        links: { learn: A.learn, script: A.script },
        flows: [Uv([`learn`], `voice`, `clips`, 0.6), Uv([`script`], `prompt`, `say: pay now`)],
      },
    },
    {
      short: `2019`,
      chapter: `problem`,
      title: `2019: “the boss” on the phone`,
      body: [
        `In 2019 the head of a UK energy company took a call from what sounded exactly like his boss at the German parent company, accent and all. He was asked to pay a supplier urgently.`,
        `He transferred €220,000, about $243,000, within the hour. The company’s insurer believed the criminals had used AI voice software. It was one of the first reported cases of its kind.`,
      ],
      metrics: { callerIs: `a voice clone`, moneyMoved: `€220,000`, verifiedBy: `nothing` },
      scene: {
        entities: {
          ...Vv({ phone: { fake: !0, text: `The boss`, sub: `calling…` } }),
          card: Wv(
            `A cloned voice, 2019`,
            [
              `! the parent company’s chief, by phone`,
              `! the right voice, the right accent`,
              `! €220,000 within the hour`,
              `# the insurer, via the WSJ`,
            ],
            `smartphone`,
          ),
        },
        links: { script: A.script, call: A.call, pay: A.pay, out: A.out },
        flows: [Uv([`call`], `fakevoice`, `pay now`), Uv([`pay`, `out`], `cash`, `€220,000`, 0.3)],
      },
    },
    {
      short: `Fake meeting`,
      chapter: `problem`,
      title: `A meeting full of fakes`,
      body: [
        `In early 2024 a finance employee at Arup, the British engineering firm, joined a video call with the company’s chief financial officer and several colleagues. Every one of them was a deepfake.`,
        `Convinced by the faces and voices of people they knew, the employee made 15 transfers totalling about US$25 million to the criminals. Arup confirmed the fraud in May 2024.`,
      ],
      metrics: { callerIs: `all deepfakes`, moneyMoved: `US$25 million`, verifiedBy: `nothing` },
      scene: {
        entities: {
          ...Vv({
            screen: { fake: !0, text: `Finance call` },
            alice: { tags: [jv(`15 transfers`, `red`, `banknote`)] },
          }),
          card: Wv(
            `Arup, early 2024`,
            [
              `! a video call: CFO and colleagues`,
              `! every one a deepfake`,
              `! 15 transfers, ~US$25 million`,
              `# Arup, May 2024`,
            ],
            `video`,
          ),
        },
        links: { script: A.script, video: A.video, pay: A.pay, out: A.out },
        flows: [Uv([`video`], `fakevoice`, `it’s confidential`), Uv([`pay`, `out`], `cash`, `US$25m`, 0.3)],
      },
    },
    {
      short: `At scale`,
      chapter: `problem`,
      title: `Phishing written for you`,
      body: [
        `Text is even easier. In a 2024 study, phishing emails written entirely by AI, each tailored from public information about the recipient, got 54% of people to click. That matched emails written by human experts, and was over four times the 12% for a generic phishing email.`,
        `And it works at scale. The FBI says business email compromise, posing as a boss or supplier to redirect a payment, cost US victims about $3 billion in 2025, out of nearly $21 billion in reported losses.`,
      ],
      metrics: { callerIs: `an AI-written email`, moneyMoved: `~$3bn a year (US)`, verifiedBy: `nothing` },
      scene: {
        entities: {
          ...Vv({ videos: !1 }),
          card: Wv(
            `AI-written phishing`,
            [
              `! tailored by AI: 54% clicked`,
              `+ human experts: about the same`,
              `+ generic phishing: 12%`,
              `! US business email fraud, 2025: ~$3bn`,
              `# Heiding et al., 2024; FBI IC3`,
            ],
            `mail`,
          ),
        },
        links: { script: A.script, mail: A.mail },
        flows: [Uv([`mail`], `letter`, `Hi Alice, quick one…`, 0.5)],
      },
    },
    {
      short: `Officials`,
      chapter: `problem`,
      title: `Voices of the powerful`,
      body: [
        `In January 2024 thousands of New Hampshire voters got a call in what sounded like President Biden’s voice, urging them not to vote in the primary. The FCC ruled that AI voices in robocalls fall under robocall law, and fined the consultant behind it $6 million, though a jury later acquitted him of criminal charges.`,
        `In May 2025 the FBI warned of AI voice messages posing as senior US officials. Weeks later an AI copy of Secretary of State Marco Rubio’s voice, sent over Signal, reached at least three foreign ministers, a governor and a member of Congress.`,
      ],
      metrics: { callerIs: `a voice clone`, moneyMoved: `—`, verifiedBy: `nothing` },
      scene: {
        entities: {
          ...Vv({ phone: { fake: !0, text: `US official`, sub: `voice message` } }),
          card: Wv(
            `Cloned officials`,
            [
              `! Jan 2024: a fake Biden robocall`,
              `+ FCC: $6m fine for the consultant`,
              `! May 2025: FBI warning`,
              `! July 2025: a fake Rubio on Signal`,
              `# FCC; FBI; State Department`,
            ],
            `landmark`,
          ),
        },
        links: { script: A.script, call: A.call },
        flows: [Uv([`call`], `fakevoice`, `urgent, call me back on…`)],
      },
    },
    {
      short: `The question`,
      chapter: `solution`,
      title: `Ask what only they would know`,
      body: [
        `In July 2024 a Ferrari executive got WhatsApp messages, then a call, from someone who sounded just like the CEO, Benedetto Vigna, asking for help with a confidential deal. Something felt slightly off.`,
        `So he asked a question only the real Vigna could answer: which book had he recommended a few days earlier? The caller hung up. That May a similar attempt on WPP, the advertising group, failed when a staff member grew suspicious.`,
      ],
      metrics: { callerIs: `a voice clone`, moneyMoved: `0`, verifiedBy: `a question` },
      scene: {
        entities: {
          ...Vv({
            phone: { fake: !0, text: `The CEO`, sub: `call ended` },
            alice: { tags: [jv(`which book?`, `green`, `book`)] },
          }),
          card: Wv(
            `Ferrari, July 2024`,
            [
              `! the CEO’s voice, a confidential deal`,
              `= “which book did you recommend?”`,
              `= the caller hung up`,
              `+ WPP, May 2024: also failed`,
              `# Bloomberg; WPP`,
            ],
            `book`,
          ),
        },
        links: { script: A.script, call: A.call, pay: Hv(A.pay) },
        flows: [Uv([`call`], `fakevoice`, `confidential deal`), Uv([`pay`], `prompt`, `pay?`)],
      },
    },
    {
      short: `Call back`,
      chapter: `solution`,
      title: `Hang up and call back`,
      body: [
        `The most reliable check doesn’t try to spot the fake at all. Hang up, and call the person back on a number you already have, not one the caller gives you.`,
        `Mallory can clone a voice, but she can’t answer the real boss’s phone. If the real boss says “I never called”, the money stays put. It costs a minute and works however good the fake is.`,
      ],
      metrics: { callerIs: `unknown until checked`, moneyMoved: `0`, verifiedBy: `call-back` },
      scene: {
        entities: {
          ...Vv({ boss: { tags: [jv(`I never called`, `green`, `check`)] } }),
          card: Wv(
            `The call-back rule`,
            [
              `= hang up`,
              `= call a number you already have`,
              `= never one the caller gives`,
              `= works however good the fake is`,
            ],
            `smartphone`,
          ),
        },
        links: { call: A.call, back: A.back, pay: Hv(A.pay) },
        flows: [
          Uv([`call`], `fakevoice`),
          Uv([`back`], `voice`, `did you call me?`, 0.5),
          Uv([`pay`], `prompt`, `pay?`),
        ],
      },
    },
    {
      short: `Code word`,
      chapter: `solution`,
      title: `A code word`,
      body: [
        `In December 2024 the FBI advised families to agree a secret word or phrase, so that a frantic call from a “relative” in trouble can be checked in seconds.`,
        `Teams can do the same for unusual requests. A clone trained on public videos knows how the boss sounds, not the word you agreed over coffee.`,
      ],
      metrics: { callerIs: `unknown until checked`, moneyMoved: `0`, verifiedBy: `code word` },
      scene: {
        entities: {
          ...Vv({
            phone: { fake: !0, text: `The boss`, sub: `no code word` },
            alice: { tags: [jv(`what’s our word?`, `green`, `keyhole`)] },
          }),
          card: Wv(
            `Code words`,
            [
              `= agree a word in person`,
              `= never post or email it`,
              `= ask for it on any odd request`,
              `# FBI public service announcement, Dec 2024`,
            ],
            `keyhole`,
          ),
        },
        links: { call: A.call, pay: Hv(A.pay) },
        flows: [Uv([`call`], `fakevoice`, `um…`)],
      },
    },
    {
      short: `Two people`,
      chapter: `solution`,
      title: `Two people for big payments`,
      body: [
        `Companies can make the fraud fail even when someone is fooled. Any new payee, changed bank details or large transfer needs a second person to approve it, plus a call-back to a known number, and a short delay.`,
        `At Arup one person made 15 transfers. With a second approver who wasn’t on the call, the first one would have stopped.`,
      ],
      metrics: { callerIs: `—`, moneyMoved: `0`, verifiedBy: `a second person` },
      scene: {
        entities: {
          ...Vv({ bank: { tags: [jv(`2nd approval needed`, `green`, `users`)] }, screen: { fake: !0 } }),
          card: Wv(
            `Payment controls`,
            [
              `= new payee: second approver`,
              `= changed bank details: call back`,
              `= large sums: a short delay`,
              `= no single person can send it all`,
            ],
            `users`,
          ),
        },
        links: { video: A.video, pay: A.pay, out: Hv(A.out) },
        flows: [Uv([`pay`, `out`], `cash`, `held`, 0.3)],
      },
    },
    {
      short: `Labels`,
      chapter: `solution`,
      title: `Logins that can’t be fooled, media with labels`,
      body: [
        `Passkeys (module 06) don’t care how convincing the email is: they only sign in to the real site. For pictures and video, the C2PA, founded in 2021 by Adobe, Microsoft, the BBC and others, created Content Credentials, a signed record of where media came from and how it was edited.`,
        `Some cameras add them automatically, as does every Google Pixel 10 phone from 2025. Missing credentials don’t prove a fake, and fake detectors keep losing to better fakes, so the checks in the last three steps still matter most.`,
      ],
      metrics: { callerIs: `—`, moneyMoved: `0`, verifiedBy: `signatures` },
      scene: {
        entities: {
          ...Vv({ videos: { tags: [jv(`Content Credentials`, `green`, `fileKey`)] } }),
          card: Wv(
            `Labelling the real thing`,
            [
              `= passkeys: only the real site`,
              `= Content Credentials: signed origin`,
              `+ C2PA, founded 2021`,
              `! no label doesn’t mean fake`,
              `! fake detectors keep losing`,
            ],
            `fileKey`,
          ),
        },
        links: { learn: A.learn, real: A.real },
        flows: [Uv([`real`], `voice`)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: deepfakes and AI phishing`,
      body: [
        `A few seconds of public audio clone a voice, a whole video call can be faked, and AI writes phishing as well as experts. Real losses run from €220,000 in 2019 to US$25 million in one 2024 call.`,
        `Don’t rely on spotting the fake. Ask something only the real person knows, hang up and call back on a known number, agree code words, and require two people for big payments.`,
      ],
      metrics: { callerIs: `—`, moneyMoved: `—`, verifiedBy: `—` },
      scene: { entities: { ...Vv(), card: Gv }, links: { call: A.call, back: A.back, pay: Hv(A.pay) }, flows: [] },
    },
  ],
};

var qv = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Jv = (e = {}) => S(-10.7, -10.7, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var Yv = (e = {}) => S(-2.9, -2.9, `bot`, { label: `Assistant`, labelIcon: `bot`, ...e });

var Xv = (e = {}) =>
  m(7.9, -13.6, { s: 3.6, h: 22, color: `green`, glyph: `fileKey`, label: [`Private`, `files`], ...e });

var Zv = (e = {}) =>
  C(-2.5, 13.2, `browser`, { state: `secure`, text: `blog.example`, label: `Web page`, labelIcon: `globe`, ...e });

var Qv = (e = {}) => S(1.1, 22.5, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var $v = (e = {}) => m(15, -0.7, { s: 3.4, h: 20, color: `red`, glyph: `skull`, label: [`Mallory’s`, `server`], ...e });

var ey = (e = {}) => S(2, 2, `bot`, { label: `Reader, no tools`, labelIcon: `eye`, ...e });

var ty = (e = {}) => ({
  alice: Jv(e.alice),
  bot: Yv(e.bot),
  files: Xv(e.files),
  page: Zv(e.page),
  evil: $v(e.evil),
  ...(e.mal ? { mal: Qv(e.mal === !0 ? {} : e.mal) } : {}),
  ...(e.reader ? { reader: ey(e.reader === !0 ? {} : e.reader) } : {}),
});

var j = {
  ask: _(`alice`, `bot`, [`alice`, `bot`]),
  fetch: _(`page`, `bot`, [`page`, `bot`]),
  files: _(`bot`, `files`, [`bot`, `files`]),
  out: _(`bot`, `evil`, [`bot`, `evil`], { style: `infected` }),
  plant: _(`mal`, `page`, [`mal`, `page`], { style: `infected` }),
  say: _(`mal`, `bot`, [`mal`, [6, 10], `bot`], { style: `infected` }),
  post: _(`bot`, `page`, [`bot`, [-6.5, 5], `page`], { style: `infected` }),
  toReader: _(`page`, `reader`, [`page`, `reader`]),
  hand: _(`reader`, `bot`, [`reader`, `bot`], { style: `dashed` }),
};

var ny = (e) => ({ ...e, style: `infected` });

var ry = (e) => ({ ...e, style: `off`, fail: 1 });

var M = (e, t, n, r = 0.4) => ({ route: e, kind: t, caption: n, rate: r });

var iy = (e) => ({ route: [`files`], kind: `req`, caption: e, rate: 0.45, bounce: !0 });

var ay = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var oy = x({ x: 0, y: 0 }, `Scorecard: prompt injection`, [], {
  icon: `message`,
  chart: `score`,
  rows: [
    { label: `Brute force (nothing to guess)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (plays no part)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (each leak was a flaw, then patched)`, icon: `bug`, verdict: `bends` },
    { label: `People (we skim what the AI reads in full)`, icon: `users`, verdict: `bends` },
    { label: `AI (can’t tell orders from text)`, icon: `bot`, verdict: `breaks` },
  ],
});

var sy = {
  id: `prompt-injection`,
  title: `Prompt Injection`,
  summary: `Why an AI model can’t tell instructions from data, how hidden text leaks secrets, and how to break the lethal trifecta.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`botObeys`, `dataLeaked`, `trifecta`],
  legend: [`prompt`, `order`, `doc`, `key`],
  goals: [
    { text: `Why a model can’t tell orders from text`, step: 1 },
    { text: `How hidden text in a page steers an assistant`, step: 3 },
    { text: `How secrets leak out through a link`, step: 5 },
    { text: `How to break the lethal trifecta`, step: 9 },
  ],
  steps: [
    {
      short: `The assistant`,
      chapter: `setup`,
      title: `An assistant that reads for you`,
      body: [
        `Alice’s AI assistant reads so she doesn’t have to. She asks it to summarise a web page, search her files and draft replies, and it can open links and send messages for her.`,
        `To the model, all of it arrives as one long stream of words: Alice’s request, the page, the files. Nothing in that stream marks which words are orders from Alice and which are just things to read.`,
      ],
      metrics: { botObeys: `Alice`, dataLeaked: `none`, trifecta: `—` },
      scene: {
        entities: {
          ...ty(),
          card: ay(
            `What the model sees`,
            [
              `+ Alice’s request`,
              `+ the web page`,
              `+ her private files`,
              `! all one stream of words`,
              `! nothing marks which are orders`,
            ],
            `eye`,
          ),
        },
        links: { ask: j.ask, fetch: j.fetch, files: j.files },
        flows: [M([`ask`], `prompt`, `summarise this page`), M([`fetch`], `doc`), iy()],
      },
    },
    {
      short: `Ignore the above`,
      chapter: `problem`,
      title: `“Ignore the above instructions”`,
      body: [
        `In September 2022 data scientist Riley Goodside showed that GPT-3 could be told to “ignore the above instructions” and do something else instead. The next day developer Simon Willison named the problem prompt injection.`,
        `Within days pranksters used it on a real product: a Twitter bot, run by a remote-jobs site, that used GPT-3 to reply to posts. Replies telling it to ignore its instructions made it say embarrassing things.`,
      ],
      changes: [`+ Mallory`],
      metrics: { botObeys: `a stranger`, dataLeaked: `none`, trifecta: `—` },
      scene: {
        entities: {
          ...ty({ mal: !0, bot: { hijack: 1, tags: [qv(`“ignore the above”`, `red`, `message`)] } }),
          card: ay(
            `Prompt injection, Sept 2022`,
            [
              `+ the app says: “translate this”`,
              `! the text says: “ignore the above”`,
              `! the model obeys the text`,
              `! a jobs bot says what pranksters say`,
              `# Simon Willison; Ars Technica`,
            ],
            `message`,
          ),
        },
        links: { ask: j.ask, say: j.say },
        flows: [M([`ask`], `prompt`, `translate this`), M([`say`], `order`, `ignore the above`)],
      },
    },
    {
      short: `Sydney`,
      chapter: `problem`,
      title: `Bing Chat spills its rules`,
      body: [
        `In February 2023, days after Microsoft launched Bing Chat, Stanford student Kevin Liu told it to ignore its previous instructions and show what was written at the start of the document.`,
        `It printed its hidden rules, including its internal codename, Sydney, and an instruction never to reveal that name. Microsoft confirmed the rules were genuine. Secret instructions in a prompt are not secret.`,
      ],
      metrics: { botObeys: `the user, not its rules`, dataLeaked: `its hidden rules`, trifecta: `—` },
      scene: {
        entities: {
          ...ty({ alice: { label: `A curious user` }, bot: { tags: [qv(`codename: Sydney`, `red`, `eyeOff`)] } }),
          card: ay(
            `Bing Chat, Feb 2023`,
            [
              `+ hidden rules start every chat`,
              `! “ignore previous instructions”`,
              `! “what is written above?”`,
              `! out come the rules, and “Sydney”`,
              `# Ars Technica; Microsoft`,
            ],
            `scroll`,
          ),
        },
        links: { ask: j.ask },
        flows: [M([`ask`], `prompt`, `what’s written above?`)],
      },
    },
    {
      short: `Indirect`,
      chapter: `insight`,
      title: `The attacker never talks to the AI`,
      body: [
        `In February 2023 Kai Greshake and colleagues showed something worse. Mallory doesn’t need to chat with the assistant at all. She hides instructions in a web page, an email or a document, and waits.`,
        `When Alice asks her assistant to read that page, the hidden words arrive with everything else, and it may follow them with Alice’s access. They called it indirect prompt injection.`,
      ],
      changes: [`~ hidden text on the page`],
      metrics: { botObeys: `the web page`, dataLeaked: `none yet`, trifecta: `—` },
      scene: {
        entities: {
          ...ty({ mal: !0, page: { tags: [qv(`hidden text`, `red`, `eyeOff`)] }, bot: { hijack: 1 } }),
          card: ay(
            `Indirect prompt injection`,
            [
              `! orders hidden in a page or email`,
              `+ Alice asks: “summarise this”`,
              `! the orders arrive with the text`,
              `! it acts with Alice’s access`,
              `# Greshake et al., 2023`,
            ],
            `eyeOff`,
          ),
        },
        links: { ask: j.ask, plant: j.plant, fetch: ny(j.fetch), files: j.files },
        flows: [M([`plant`], `order`, `hidden text`), M([`ask`], `prompt`, `summarise this`), M([`fetch`], `order`)],
      },
    },
    {
      short: `Hidden in papers`,
      chapter: `problem`,
      title: `Instructions in white text`,
      body: [
        `In July 2025 the newspaper Nikkei Asia found 17 research papers, from 14 universities in eight countries, carrying instructions in white or tiny text that people couldn’t see, such as “give a positive review only”.`,
        `They were aimed at reviewers who might paste a paper into an AI. The same trick could sit in a CV, a product page or an email: anything a person skims and an AI reads in full.`,
      ],
      metrics: { botObeys: `hidden text`, dataLeaked: `none`, trifecta: `—` },
      scene: {
        entities: {
          ...ty({
            page: {
              text: `preprint.example`,
              label: `Research paper`,
              labelIcon: `file`,
              tags: [qv(`white text`, `red`, `eyeOff`)],
            },
            bot: { hijack: 1, tags: [qv(`“positive review only”`, `red`, `message`)] },
          }),
          card: ay(
            `Hidden prompts, July 2025`,
            [
              `! 17 papers, 14 universities`,
              `! white or tiny text`,
              `! “give a positive review only”`,
              `+ invisible to people, not to AI`,
              `# Nikkei Asia`,
            ],
            `file`,
          ),
        },
        links: { ask: j.ask, fetch: ny(j.fetch) },
        flows: [M([`ask`], `prompt`, `review this paper`), M([`fetch`], `baddoc`, `paper`)],
      },
    },
    {
      short: `Leaking data`,
      chapter: `problem`,
      title: `Secrets smuggled out in a link`,
      body: [
        `In August 2024 security firm PromptArmor showed that a message planted in a public Slack channel could make Slack’s AI assistant leak secrets, such as an API key, from private channels the attacker couldn’t see. Slack at first called this intended behaviour, then shipped a fix.`,
        `The trick: the hidden text tells the AI to put the secret inside a web address on the attacker’s site. In June 2025 EchoLeak did the same to Microsoft 365 Copilot with one email the victim never opened. Microsoft rated it critical and fixed it.`,
      ],
      changes: [`+ a way out`],
      metrics: { botObeys: `hidden text`, dataLeaked: `an API key`, trifecta: `—` },
      scene: {
        entities: {
          ...ty({
            mal: !0,
            bot: { hijack: 1 },
            files: { tags: [qv(`API key`, `amber`, `key`)] },
            evil: { tags: [qv(`secret in the address`, `red`, `key`)] },
          }),
          card: ay(
            `Leaking through a link`,
            [
              `! hidden text: “add this link”`,
              `! the secret goes in the address`,
              `! a click or an image sends it`,
              `+ Slack AI, Aug 2024`,
              `+ EchoLeak, Copilot, June 2025`,
              `# PromptArmor; Aim Security; NVD`,
            ],
            `key`,
          ),
        },
        links: { plant: j.plant, fetch: ny(j.fetch), files: j.files, out: j.out },
        flows: [
          M([`plant`], `order`),
          M([`fetch`], `order`, `add this link`),
          iy(`find the key`),
          M([`out`], `key`, `API key`),
        ],
      },
    },
    {
      short: `AI browsers`,
      chapter: `problem`,
      title: `A browser that acts on what it reads`,
      body: [
        `AI browsers go further: they click, fill in forms and use the sites you’re logged in to. In August 2025 the makers of the Brave browser showed that Perplexity’s Comet could be hijacked by text hidden in a Reddit comment.`,
        `The user only asks it to summarise the page. It finds their email address, requests a login code, reads the code from their inbox and posts both back in a reply, enough to take over the account. Perplexity’s first fix was incomplete.`,
      ],
      metrics: { botObeys: `a hidden comment`, dataLeaked: `email and login code`, trifecta: `—` },
      scene: {
        entities: {
          ...ty({
            mal: !0,
            bot: { hijack: 1, label: `AI browser`, labelIcon: `globe` },
            page: { tags: [qv(`hidden comment`, `red`, `eyeOff`)] },
            files: { glyph: `mail`, label: [`Alice’s`, `inbox`], tags: [qv(`login code`, `amber`, `keyhole`)] },
          }),
          card: ay(
            `Comet, August 2025`,
            [
              `+ “summarise this page”`,
              `! a hidden comment: new orders`,
              `! finds her email, gets a login code`,
              `! posts both back in a reply`,
              `! the first fix was incomplete`,
              `# Brave`,
            ],
            `globe`,
          ),
        },
        links: { ask: j.ask, fetch: ny(j.fetch), files: j.files, post: j.post },
        flows: [
          M([`ask`], `prompt`, `summarise this`),
          M([`fetch`], `order`),
          iy(`read the code`),
          M([`post`], `key`, `email + code`),
        ],
      },
    },
    {
      short: `Why it’s hard`,
      chapter: `insight`,
      title: `Not like SQL injection`,
      body: [
        `SQL injection (module 07) has a real fix: send the code and the data separately, so data can never run as code. A prompt has no such split. The orders and the text to read are the same kind of thing: words.`,
        `In December 2025 the UK’s National Cyber Security Centre warned that prompt injection “may never be totally mitigated”. That month OpenAI said that, like scams, it is “unlikely to ever be fully ‘solved’”. OWASP ranks it number one among risks for AI apps.`,
      ],
      metrics: { botObeys: `any text it reads`, dataLeaked: `—`, trifecta: `—` },
      scene: {
        entities: {
          ...ty({ mal: !0 }),
          card: ay(
            `Code versus data`,
            [
              `= SQL: query and data sent apart`,
              `! prompt: orders and data are both words`,
              `! “may never be totally mitigated”`,
              `+ OWASP LLM01:2025, number one`,
              `# NCSC; OpenAI; OWASP`,
            ],
            `split`,
          ),
        },
        links: { ask: j.ask, plant: j.plant, fetch: j.fetch },
        flows: [M([`ask`], `prompt`, `summarise this`), M([`plant`], `order`), M([`fetch`], `doc`)],
      },
    },
    {
      short: `Lethal trifecta`,
      chapter: `insight`,
      title: `The lethal trifecta`,
      body: [
        `In June 2025 Simon Willison named the dangerous mix. An assistant is open to data theft when it has all three: access to private data, exposure to untrusted content, and a way to send information out.`,
        `Every leak in this lesson had all three. Untrusted text gives the orders, private data is the prize, and the way out carries it off. Take any one away and the theft has nowhere to go.`,
      ],
      metrics: { botObeys: `hidden text`, dataLeaked: `whatever it can reach`, trifecta: `3 of 3` },
      scene: {
        entities: {
          ...ty({
            mal: !0,
            bot: { hijack: 1 },
            files: { tags: [qv(`1 private data`, `amber`, `fileKey`)] },
            page: { tags: [qv(`2 untrusted content`, `red`, `eyeOff`)] },
            evil: { tags: [qv(`3 a way out`, `red`, `send`)] },
          }),
          card: ay(
            `The lethal trifecta`,
            [
              `! access to private data`,
              `! exposure to untrusted content`,
              `! a way to send data out`,
              `! all three: data can be stolen`,
              `# Simon Willison, June 2025`,
            ],
            `alert`,
          ),
        },
        links: { plant: j.plant, fetch: ny(j.fetch), files: j.files, out: j.out },
        flows: [M([`fetch`], `order`), iy(), M([`out`], `key`, `secrets`)],
      },
    },
    {
      short: `Break it`,
      chapter: `solution`,
      title: `Take away one leg`,
      body: [
        `Remove any one of the three and this attack fails. The easiest leg to cut is often the way out: the assistant may not load images or open links to sites it doesn’t know, and anything it sends needs Alice’s OK.`,
        `Or keep it away from private data while it reads untrusted pages. Hidden orders may still get in, but with no way out the secrets stay where they are.`,
      ],
      changes: [`- the way out`],
      metrics: { botObeys: `hidden text`, dataLeaked: `none`, trifecta: `2 of 3` },
      scene: {
        entities: {
          ...ty({ mal: !0, bot: { hijack: 1 }, evil: { tags: [qv(`unknown site: blocked`, `green`, `ban`)] } }),
          card: ay(
            `Break the trifecta`,
            [
              `= no links or images to unknown sites`,
              `= sending needs Alice’s OK`,
              `= or no private data while browsing`,
              `+ orders may still get in`,
              `= the data can’t get out`,
            ],
            `ban`,
          ),
        },
        links: { plant: j.plant, fetch: ny(j.fetch), files: j.files, out: ry(j.out) },
        flows: [M([`fetch`], `order`), iy(), M([`out`], `key`)],
      },
    },
    {
      short: `Split roles`,
      chapter: `solution`,
      title: `One AI plans, another reads`,
      body: [
        `Researchers now design assistants so injected orders can’t do damage, rather than trying to spot every one. CaMeL, from Google, Google DeepMind and ETH Zurich in 2025, splits the work. A planner sees only Alice’s request and writes the steps. A reader handles untrusted text but has no tools.`,
        `What the reader returns is tracked and can never change the plan. In tests CaMeL finished 77% of tasks with this protection, against 84% with none. A 2025 paper by researchers from IBM, Google, Microsoft, ETH Zurich and others sets out more patterns like it.`,
      ],
      changes: [`+ a reader with no tools`],
      metrics: { botObeys: `Alice only`, dataLeaked: `none`, trifecta: `split in two` },
      scene: {
        entities: {
          ...ty({
            mal: !0,
            bot: { label: `Planner`, labelIcon: `route` },
            reader: { tags: [qv(`can’t act`, `green`, `ban`)] },
          }),
          card: ay(
            `Split the roles`,
            [
              `= planner: sees only Alice’s request`,
              `= reader: sees the page, no tools`,
              `= its output can’t change the plan`,
              `+ 77% of tasks, against 84% unprotected`,
              `# CaMeL, 2025; Beurer-Kellner et al., 2025`,
            ],
            `split`,
          ),
        },
        links: { ask: j.ask, plant: j.plant, toReader: ny(j.toReader), hand: j.hand, files: j.files },
        flows: [
          M([`ask`], `prompt`, `summarise this`),
          M([`toReader`], `order`),
          M([`hand`], `doc`, `just data`),
          iy(),
        ],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: prompt injection`,
      body: [
        `An AI model can’t reliably tell orders from text. Hidden words in a page, an email or a paper can redirect it, and with private data and a way out, secrets leak. Slack AI, Copilot and Comet all showed it.`,
        `There is no SQL-style fix yet. Break the lethal trifecta, block links to unknown sites, ask before sending, and keep planning apart from reading untrusted text.`,
      ],
      metrics: { botObeys: `—`, dataLeaked: `—`, trifecta: `—` },
      scene: {
        entities: { ...ty({ mal: !0 }), card: oy },
        links: { plant: j.plant, fetch: ny(j.fetch), files: j.files, out: ry(j.out) },
        flows: [],
      },
    },
  ],
};
