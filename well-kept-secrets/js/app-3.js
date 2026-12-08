// The app: lesson content, drawing kit, stage, translations lookup, page shell and start-up (part 3 of 8).
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

var hu = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var gu = (e = {}) => S(0, 0, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var _u = (e = {}) => C(-9, -1, `browser`, { text: `social.example`, state: `secure`, ...e });

var vu = (e = {}) => m(0, 13, { s: 3.5, h: 26, color: `slab`, glyph: `message`, label: [`social`, `.example`], ...e });

var yu = (e = {}) => S(12, 2, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var bu = (e = {}) => ({
  alice: gu(e.alice),
  page: _u(e.page),
  site: vu(e.site),
  ...(e.mal ? { mal: yu(e.mal === !0 ? {} : e.mal) } : {}),
});

var xu = {
  up: _(`alice`, `site`, [`alice`, [0.8, 0], [0.8, 13], `site`]),
  down: _(`site`, `alice`, [`site`, [-0.8, 13], [-0.8, 0], `alice`]),
  post: _(`mal`, `site`, [`mal`, [12, 12.4], [1.9, 12.4], `site`]),
  steal: _(`alice`, `mal`, [`alice`, [12, 0], `mal`], { style: `dashed` }),
};

var Su = { up: xu.up, down: xu.down };

var Cu = { ...Su, post: xu.post, steal: xu.steal };

var wu = (e = `page + comments`) => ({ route: [`down`], kind: `letter`, caption: e, rate: 0.6 });

var Tu = (e) => ({ route: [`up`], kind: `letter`, caption: e, rate: 0.6 });

var Eu = (e = `comment + script`) => ({ route: [`post`], kind: `tampered`, caption: e, rate: 0.6 });

var Du = (e = `page + script`) => ({ route: [`down`], kind: `malware`, caption: e, rate: 0.6 });

var Ou = (e) => ({ route: [`steal`], kind: `malware`, caption: e, rate: 0.6 });

var ku = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Au = x({ x: 0, y: 0 }, `Scorecard: cross-site scripting`, [], {
  icon: `code`,
  chart: `score`,
  rows: [
    { label: `Brute force`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (one unescaped field, one edited script)`, icon: `bug`, verdict: `breaks` },
    { label: `People (reflected XSS needs a click)`, icon: `users`, verdict: `bends` },
    { label: `AI`, icon: `bot`, verdict: `holds` },
  ],
});

var ju = {
  id: `xss`,
  title: `Cross-Site Scripting`,
  summary: `How someone else’s script ends up running in your page, and the layers that stop it.`,
  minutes: 12,
  level: `beginner`,
  metrics: [`scriptRuns`, `defence`],
  legend: [`letter`, `tampered`, `malware`],
  goals: [
    { text: `How a comment can become a script in every reader’s browser`, step: 1 },
    { text: `Two worms that spread by being read`, step: 4 },
    { text: `Escaping: treating other people’s text as text`, step: 6 },
    { text: `CSP and Trusted Types, for when one slips through`, step: 8 },
  ],
  steps: [
    {
      short: `One page`,
      chapter: `setup`,
      title: `A page with many authors`,
      body: [
        `social.example sends Alice a page built from its own code plus posts and comments typed by other people. Her browser sees one page from one site.`,
        `Anything in that page that is code runs with the site’s full authority: it can read the page, and act as Alice on the site, because the browser can’t tell who wrote which part.`,
      ],
      metrics: { scriptRuns: `no`, defence: `none` },
      scene: {
        entities: {
          ...bu(),
          card: ku(
            `The page Alice gets`,
            [
              `site’s code: menu, layout, buttons`,
              `Bob’s comment: Nice photo!`,
              `Carol’s comment: Where is this?`,
              `# one page, many authors`,
            ],
            `message`,
          ),
        },
        links: Su,
        flows: [Tu(`show photo`), wu()],
      },
    },
    {
      short: `Text becomes script`,
      chapter: `problem`,
      title: `A comment that runs`,
      body: [
        `If the site pastes each comment into the page exactly as it was typed, a comment containing a script tag stops being text. Every browser that shows it runs it, as if the site had written it.`,
        `This is <b>cross-site scripting</b>, or XSS: Mallory’s code, running in Alice’s page, on a site Alice trusts.`,
      ],
      changes: [`+ Mallory, posting a comment`],
      metrics: { scriptRuns: `yes` },
      scene: {
        entities: {
          ...bu({ mal: !0, page: { tags: [hu(`runs Mallory’s script`, `red`, `code`)] } }),
          card: ku(
            `What the browser reads`,
            [
              `Bob’s comment: Nice photo!`,
              `! Mallory’s comment: <script>…<\/script>`,
              `! a tag, so the browser runs it`,
              `# it can’t tell who wrote which part`,
            ],
            `code`,
          ),
        },
        links: { ...Su, post: xu.post },
        flows: [Eu(), Du()],
      },
    },
    {
      short: `What it can do`,
      chapter: `technique`,
      title: `Anything Alice can do there`,
      body: [
        `A script in the page can do whatever Alice can do on the site: read her messages, post as her, change her email address, or draw a fake login box. It can also send what it finds to Mallory.`,
        `HttpOnly keeps the session cookie out of reach, as the last module showed. The script doesn’t need it: it is already inside the logged-in page.`,
      ],
      changes: [`~ the script reads and sends`],
      metrics: { scriptRuns: `yes` },
      scene: {
        entities: {
          ...bu({
            mal: { tags: [hu(`gets Alice’s messages`, `red`, `mail`)] },
            page: { tags: [hu(`posts as Alice`, `red`, `send`)] },
          }),
        },
        links: Cu,
        flows: [Du(), Tu(`a post, “from Alice”`), Ou(`messages`)],
      },
    },
    {
      short: `Three kinds`,
      chapter: `technique`,
      title: `Stored, reflected, in the page`,
      body: [
        `<b>Stored</b> XSS sits in the site’s database, in a comment or a profile, and runs for everyone who views it. <b>Reflected</b> XSS rides in a link: the site copies part of the address into the page, so it runs for whoever Mallory persuades to click.`,
        `A third kind never touches the server: the page’s own JavaScript takes text from the address or a message and writes it into the page.`,
      ],
      metrics: { scriptRuns: `yes` },
      scene: {
        entities: {
          ...bu({ mal: !0 }),
          card: ku(
            `Where the script hides`,
            [
              `! stored: in a post, runs for every reader`,
              `! reflected: in a link, runs for whoever clicks`,
              `! in the page: the site’s own code writes it in`,
              `# same result: Mallory’s code in Alice’s page`,
            ],
            `listOrdered`,
          ),
        },
        links: Cu,
        flows: [Eu(), Du(), Ou(`data`)],
      },
    },
    {
      short: `Samy`,
      chapter: `insight`,
      title: `The Samy worm, 2005`,
      body: [
        `On 4 October 2005 Samy Kamkar put a script in his own MySpace profile. Anyone who viewed it added him as a friend, added “but most of all, samy is my hero” to their own profile, and copied the script there too.`,
        `Every infected profile infected its visitors. More than a million users were hit in under 20 hours. He later pleaded guilty and was given three years’ probation and 90 days’ community service.`,
      ],
      changes: [`~ the script copies itself`],
      metrics: { scriptRuns: `yes, spreading` },
      scene: {
        entities: {
          ...bu({
            mal: !0,
            site: { label: [`MySpace`], tags: [hu(`copies itself to each reader`, `red`, `refresh`)] },
            alice: { tags: [hu(`“samy is my hero”`, `red`, `message`)] },
          }),
          card: ku(
            `MySpace, 4 October 2005`,
            [
              `! view a profile: add Samy as a friend`,
              `! then copy the script to your own profile`,
              `! 1 million+ users in under 20 hours`,
              `# no click needed: viewing was enough`,
            ],
            `users`,
          ),
        },
        links: Cu,
        flows: [Eu(`profile + script`), Du(`profile + script`), Tu(`copy of the script`)],
      },
    },
    {
      short: `TweetDeck`,
      chapter: `insight`,
      title: `TweetDeck, 2014`,
      body: [
        `Nine years later it happened again. On 11 June 2014 a tweet containing a script ran inside TweetDeck, an app for reading Twitter, as soon as it appeared on screen, and retweeted itself from the reader’s account.`,
        `It was retweeted more than 80,000 times, and TweetDeck was taken offline briefly to fix it. One field shown without escaping was enough, again.`,
      ],
      metrics: { scriptRuns: `yes, spreading` },
      scene: {
        entities: {
          ...bu({
            mal: !0,
            page: { text: `TweetDeck` },
            site: { label: [`Twitter`], tags: [hu(`80,000+ retweets`, `red`, `refresh`)] },
          }),
          card: ku(
            `TweetDeck, 11 June 2014`,
            [
              `! a tweet that was also a script`,
              `! shown on screen: it ran`,
              `! it retweeted itself from each reader`,
              `# TweetDeck went offline to fix it`,
            ],
            `message`,
          ),
        },
        links: Cu,
        flows: [Eu(`tweet + script`), Du(`tweet + script`), Tu(`retweet`)],
      },
    },
    {
      short: `Escaping`,
      chapter: `solution`,
      title: `Treat their text as text`,
      body: [
        `The fix is to treat other people’s text as text. Before putting a comment into the page, the site turns each < into &amp;lt;, so the browser draws a bracket instead of starting a tag. This is <b>escaping</b>.`,
        `The right escaping depends on where the text lands (between tags, inside an attribute, in a link or in a script), which is why template systems that escape automatically, for each place, matter more than care.`,
      ],
      changes: [`~ comments escaped before they go in the page`],
      metrics: { scriptRuns: `no`, defence: `escaping` },
      scene: {
        entities: {
          ...bu({ mal: !0, page: { tags: [hu(`shows it as text`, `green`, `shieldCheck`)] } }),
          card: ku(
            `Escaped`,
            [
              `typed: <script>…<\/script>`,
              `sent: &amp;lt;script&amp;gt;…`,
              `= the browser shows the brackets`,
              `= nothing runs`,
            ],
            `shieldCheck`,
          ),
        },
        links: { ...Su, post: xu.post },
        flows: [Eu(), wu(`page + harmless text`)],
      },
    },
    {
      short: `British Airways`,
      chapter: `insight`,
      title: `An edited script: British Airways, 2018`,
      body: [
        `In 2018 attackers reached the same place by another road. Already inside British Airways’ network, they edited BA’s own copy of a JavaScript library that its booking pages loaded. Escaping comments can’t help when the site’s own script is the attack.`,
        `From 21 August to 5 September 2018 the changed script sent card details typed into the payment form to BAways.com, a lookalike domain. About 429,612 customers and staff were affected; in October 2020 the ICO fined BA £20 million.`,
      ],
      changes: [`~ the site’s own script, edited`],
      metrics: { scriptRuns: `yes`, defence: `escaping` },
      scene: {
        entities: {
          ...bu({
            mal: { tags: [hu(`edited a library file`, `red`, `code`)] },
            page: { text: `britishairways.com`, tags: [hu(`card details`, `red`, `creditCard`)] },
            site: { label: [`Booking`, `pages`] },
          }),
          card: ku(
            `British Airways, 2018`,
            [
              `! one library file on BA’s site, edited`,
              `! 15 days: 21 August to 5 September`,
              `! card details sent to BAways.com`,
              `! about 429,612 people; £20 million fine`,
            ],
            `creditCard`,
          ),
        },
        links: Cu,
        flows: [Eu(`edited library`), Du(`page + skimmer`), Ou(`card details`)],
      },
    },
    {
      short: `CSP`,
      chapter: `solution`,
      title: `A list of allowed scripts`,
      body: [
        `Escaping prevents the bug; a <b>Content Security Policy</b> limits the damage when one gets through. The site sends a header telling the browser which scripts may run, often by giving each real script a one-time random value, a nonce, that changes on every page load.`,
        `An injected script has no nonce, so the browser refuses to run it. A policy can also list where the page may send data, cutting a skimmer off from its server. The W3C published CSP 1.0 as a candidate standard in November 2012.`,
      ],
      changes: [`~ CSP: only scripts with today’s nonce`],
      metrics: { scriptRuns: `blocked`, defence: `escaping + CSP` },
      scene: {
        entities: {
          ...bu({ mal: !0, page: { tags: [hu(`no nonce: not run`, `green`, `ban`)] } }),
          card: ku(
            `Content-Security-Policy`,
            [
              `script-src: nonce 4f9a2c… (new each load)`,
              `= site’s scripts: carry the nonce, run`,
              `! injected script: no nonce, refused`,
              `# connect-src: where data may be sent`,
            ],
            `shieldCheck`,
          ),
        },
        links: { ...Su, post: xu.post },
        flows: [Eu(), Du(`page + script, blocked`)],
      },
    },
    {
      short: `Trusted Types`,
      chapter: `solution`,
      title: `Close the risky doors in the page`,
      body: [
        `Many XSS bugs live in the page’s own JavaScript, where code writes a string straight into the page as HTML. <b>Trusted Types</b> makes those risky calls refuse plain strings and accept only values that went through a cleaning function the site chose.`,
        `Chrome and Edge shipped it in 2020, Safari in September 2025 and Firefox in February 2026, so every major browser engine now supports it.`,
      ],
      changes: [`~ Trusted Types: no raw strings into the page`],
      metrics: { scriptRuns: `blocked`, defence: `CSP + Trusted Types` },
      scene: {
        entities: {
          ...bu({ mal: !0, page: { tags: [hu(`raw string refused`, `green`, `ban`)] } }),
          card: ku(
            `Trusted Types`,
            [
              `! page code: put this text in as HTML`,
              `= browser: only a value from the cleaner`,
              `= Chrome, Edge 2020 · Safari 2025 · Firefox 2026`,
            ],
            `shieldCheck`,
          ),
        },
        links: { ...Su, post: xu.post },
        flows: [Eu(`link with a script`), wu(`page, cleaned`)],
      },
    },
    {
      short: `Layers`,
      chapter: `tradeoff`,
      title: `Several layers, because one slips`,
      body: [
        `No single layer catches everything: escaping stops comments, not an edited library; CSP stops scripts without a nonce, not a script the site itself loads. A page that loads a library from another server can also carry the file’s hash, so the browser refuses a changed copy (Subresource Integrity).`,
        `Together with HttpOnly cookies, each layer covers a gap in the others.`,
      ],
      changes: [`~ escaping, CSP, Trusted Types, hashes, HttpOnly`],
      metrics: { scriptRuns: `blocked`, defence: `CSP + Trusted Types` },
      scene: {
        entities: {
          ...bu({ mal: { tags: [hu(`every door shut`, `green`, `ban`)] } }),
          card: ku(
            `Layers`,
            [
              `= escaping by default: text stays text`,
              `= CSP: only scripts with the nonce`,
              `= Trusted Types: no raw HTML from code`,
              `= file hashes: a changed library is refused`,
              `= HttpOnly: the cookie stays out of reach`,
            ],
            `listChecks`,
          ),
        },
        links: Cu,
        flows: [Eu(), wu(`page, clean`), Tu(`a post`)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `XSS happens when a site puts someone else’s text into its page as code, so their script runs in every reader’s browser with the site’s authority. It spread the Samy worm and the TweetDeck retweets; an edited library did the same at British Airways. Escaping by default prevents it; CSP, Trusted Types and file hashes contain it when something slips.`,
        `The scorecard: no guessing or maths is involved, so brute force and quantum computers have nothing to do with it. One unescaped field breaks it, and reflected XSS needs a person to click.`,
      ],
      metrics: { scriptRuns: `blocked`, defence: `CSP + Trusted Types` },
      scene: { entities: { ...bu(), card: Au }, links: Su, flows: [Tu(`a post`), wu(`page, clean`)] },
    },
  ],
};

var Mu = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Nu = (e = {}) => S(0, 0, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var Pu = (e = {}) => m(0, 12, { s: 3.2, h: 26, color: `slab`, glyph: `server`, label: [`Web`, `server`], ...e });

var Fu = (e = {}) => S(12, 12, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var Iu = (e = {}) => ({ alice: Nu(e.alice), srv: Pu(e.srv), ...(e.mal ? { mal: Fu(e.mal === !0 ? {} : e.mal) } : {}) });

var Lu = {
  up: _(`alice`, `srv`, [`alice`, [0.8, 0], [0.8, 12], `srv`]),
  down: _(`srv`, `alice`, [`srv`, [-0.8, 12], [-0.8, 0], `alice`]),
  mq: _(`mal`, `srv`, [`mal`, [12, 11.4], [1.6, 11.4], `srv`]),
  ma: _(`srv`, `mal`, [`srv`, [1.6, 12.6], [12, 12.6], `mal`]),
};

var Ru = { up: Lu.up, down: Lu.down };

var zu = { ...Ru, mq: Lu.mq, ma: Lu.ma };

var Bu = { route: [`up`], kind: `sealed`, rate: 0.6 };

var Vu = { route: [`down`], kind: `sealed`, rate: 0.6 };

var Hu = (e, t = `tampered`) => ({ route: [`mq`], kind: t, caption: e, rate: 0.6 });

var Uu = (e, t = `letter`) => ({ route: [`ma`], kind: t, caption: e, rate: 0.6 });

var Wu = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Gu = { b: `buf`, s: `secret`, x: `over`, k: `ok`, g: `gray`, ".": `plain` };

var Ku = (e, t, n, r, i = [], a = `cpu`) =>
  x({ x: 0, y: 0 }, e, i, {
    icon: a,
    chart: `cells`,
    cells: [...t].map((e, t) => ({ t: e, tone: Gu[n[t]] || `plain` })),
    spans: r,
  });

var qu = x({ x: 0, y: 0 }, `Scorecard: memory bugs`, [], {
  icon: `cpu`,
  chart: `score`,
  rows: [
    { label: `Brute force`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (one missing length check)`, icon: `bug`, verdict: `breaks` },
    { label: `People (nobody has to click)`, icon: `users`, verdict: `holds` },
    { label: `AI (bug-finding tools work for both sides)`, icon: `bot`, verdict: `bends` },
  ],
});

var Ju = {
  id: `memory-bugs`,
  title: `Memory Bugs & Heartbleed`,
  summary: `Writing and reading past the end of a buffer, and why memory-safe languages matter.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`boundsChecked`, `malGets`],
  legend: [`sealed`, `letter`, `tampered`],
  goals: [
    { text: `What a buffer overflow is, and how it becomes control`, step: 1 },
    { text: `How Heartbleed read a server’s memory 64 KB at a time`, step: 5 },
    { text: `Why about 70% of serious bugs are memory bugs`, step: 8 },
    { text: `How memory-safe languages remove the cause`, step: 10 },
  ],
  steps: [
    {
      short: `One long row`,
      chapter: `setup`,
      title: `Memory is one long row`,
      body: [
        `A program keeps its data in memory: one long row of numbered bytes. A <b>buffer</b> is a run of those bytes set aside for one thing, say 8 bytes for a name.`,
        `Right next to it sits something else: another user’s data, a secret key, or a note of where the program goes next. Nothing in the memory itself marks where one ends and the next begins.`,
      ],
      metrics: { boundsChecked: `up to the programmer`, malGets: `nothing` },
      scene: {
        entities: {
          ...Iu(),
          card: Ku(`Memory, 16 bytes`, `alice···key:9f3c`, `bbbbbbbbssssssss`, [
            { from: 0, to: 7, label: `name: 8 bytes`, tone: `buf` },
            { from: 8, to: 15, label: `next door: a key`, tone: `secret` },
          ]),
        },
        links: Ru,
        flows: [Bu, Vu],
      },
    },
    {
      short: `Past the end`,
      chapter: `problem`,
      title: `Writing past the end`,
      body: [
        `In C and C++, copying 12 bytes into an 8-byte buffer is allowed: nothing checks the length unless the programmer wrote the check. The last 4 bytes land on whatever came next, here half of the key.`,
        `This is a <b>buffer overflow</b>. The program carries on with data it never wrote, and whoever chose those 12 bytes chose what it now holds.`,
      ],
      changes: [`+ Mallory, sending a long name`],
      metrics: { boundsChecked: `no`, malGets: `a key she chose` },
      scene: {
        entities: {
          ...Iu({ mal: !0 }),
          card: Ku(`12 bytes into 8`, `mallory!AAAA9f3c`, `bbbbbbbbxxxxssss`, [
            { from: 0, to: 7, label: `the buffer`, tone: `buf` },
            { from: 8, to: 11, label: `overwritten`, tone: `over` },
          ]),
        },
        links: zu,
        flows: [Hu(`a 12-byte name`)],
      },
    },
    {
      short: `Morris worm`,
      chapter: `insight`,
      title: `The Morris worm, 1988`,
      body: [
        `On 2 November 1988 one of the first programs to spread across the internet used exactly this. The Morris worm sent an overlong request to fingerd, a service that told you who was logged in, and overflowed a buffer that was filled without a length check.`,
        `With other tricks (a debug mode left on in sendmail, trusted logins, guessed passwords) it reached about 6,000 of the roughly 60,000 computers then online, by the FBI’s estimate. Robert Morris was the first person convicted under the 1986 US computer misuse law: three years’ probation, 400 hours’ community service and a fine of about $10,050.`,
      ],
      metrics: { boundsChecked: `no`, malGets: `a way in` },
      scene: {
        entities: {
          ...Iu({ mal: { tags: [Mu(`copies itself onward`, `red`, `bug`)] }, srv: { label: [`fingerd`], pwned: 1 } }),
          card: Wu(
            `The Morris worm, 2 November 1988`,
            [
              `! fingerd: a buffer filled with no length check`,
              `! also: sendmail’s debug mode, guessed passwords`,
              `! about 6,000 of ~60,000 computers`,
              `# first conviction under the 1986 US law`,
            ],
            `bug`,
          ),
        },
        links: zu,
        flows: [Hu(`an overlong request`, `malware`), Uu(`a copy of the worm`, `malware`)],
      },
    },
    {
      short: `Control`,
      chapter: `technique`,
      title: `From a bug to control`,
      body: [
        `Overwriting a key is bad; overwriting the note of where to go next is worse. When a function finishes, the program jumps to a <b>return address</b> kept in memory near that function’s buffers.`,
        `An overflow that replaces it sends the program wherever the attacker chose, often into bytes they sent in the same request. That is how one missing length check becomes running someone else’s code.`,
      ],
      changes: [`~ the return address, replaced`],
      metrics: { boundsChecked: `no`, malGets: `control of the program` },
      scene: {
        entities: {
          ...Iu({ mal: { tags: [Mu(`her code runs`, `red`, `code`)] }, srv: { pwned: 1 } }),
          card: Ku(`A buffer and its return address`, `CODECODE→→→→····`, `xxxxxxxxxxxx....`, [
            { from: 0, to: 7, label: `buffer: her code`, tone: `over` },
            { from: 8, to: 11, label: `go to: her code`, tone: `over` },
          ]),
        },
        links: zu,
        flows: [Hu(`code + new address`), Uu(`a shell`, `malware`)],
      },
    },
    {
      short: `Heartbeat`,
      chapter: `setup`,
      title: `A heartbeat`,
      body: [
        `TLS, the encryption behind HTTPS, has a <b>heartbeat</b>: one side sends a few bytes and says how long they are, and the other sends the same bytes back, to show the connection is still alive.`,
        `In OpenSSL, the code most HTTPS servers used, the reply was built by copying as many bytes as the request <i>claimed</i> to contain.`,
      ],
      metrics: { boundsChecked: `no`, malGets: `her own 4 bytes back` },
      scene: {
        entities: {
          ...Iu({ mal: !0 }),
          card: Ku(`A heartbeat: “BIRD, 4 bytes”`, `BIRDalice:tulip…`, `kkkkgggggggggggg`, [
            { from: 0, to: 3, label: `sent back: 4`, tone: `ok` },
            { from: 4, to: 15, label: `the rest of memory`, tone: `gray` },
          ]),
        },
        links: zu,
        flows: [Hu(`BIRD, 4 bytes`, `letter`), Uu(`BIRD`), Bu, Vu],
      },
    },
    {
      short: `Heartbleed`,
      chapter: `problem`,
      title: `Reading past the end`,
      body: [
        `Mallory sends BIRD but claims it is 64 KB long. OpenSSL never compared the claim with what arrived, so it copied the 4 bytes of BIRD and then whatever came next in memory, up to 64 KB, and sent it all back.`,
        `She can ask again and again, each time getting a different slice: passwords, session cookies, and sometimes the server’s private key. It left nothing unusual in the server’s logs. This was <b>Heartbleed</b>.`,
      ],
      changes: [`~ a 4-byte heartbeat claiming 64 KB`],
      metrics: { boundsChecked: `no`, malGets: `up to 64 KB, each time` },
      scene: {
        entities: {
          ...Iu({ mal: { tags: [Mu(`Alice’s password`, `red`, `key`)] } }),
          card: Ku(`A heartbeat: “BIRD, 64 KB”`, `BIRDalice:tulip…`, `kkkkxxxxxxxxxxxx`, [
            { from: 0, to: 3, label: `BIRD`, tone: `ok` },
            { from: 4, to: 15, label: `also sent: up to 64 KB`, tone: `over` },
          ]),
        },
        links: zu,
        flows: [Hu(`BIRD, 64 KB`), Uu(`BIRD + 64 KB`, `malware`), Bu],
      },
    },
    {
      short: `2014`,
      chapter: `insight`,
      title: `Heartbleed, April 2014`,
      body: [
        `Heartbleed was made public on 7 April 2014, found independently by Neel Mehta of Google and the security firm Codenomicon. It was in OpenSSL 1.0.1 to 1.0.1f and fixed in 1.0.1g. Netcraft found the heartbeat switched on at 17.5% of trusted HTTPS sites, about half a million: an upper bound on how many were exposed.`,
        `Within days it was used. A national tax agency said about 900 taxpayers’ ID numbers were taken through it, and police arrested a 19-year-old on 15 April 2014.`,
      ],
      metrics: { boundsChecked: `no`, malGets: `up to 64 KB, each time` },
      scene: {
        entities: {
          ...Iu({ mal: !0, srv: { label: [`Tax`, `agency`], pwned: 1 } }),
          card: Wu(
            `Heartbleed, 2014`,
            [
              `! public 7 April; OpenSSL 1.0.1 to 1.0.1f`,
              `! up to 17.5% of trusted HTTPS sites (Netcraft)`,
              `! a tax agency: about 900 ID numbers`,
              `= fixed in 1.0.1g`,
            ],
            `alert`,
          ),
        },
        links: zu,
        flows: [Hu(`BIRD, 64 KB`), Uu(`ID numbers`, `malware`)],
      },
    },
    {
      short: `The fix`,
      chapter: `solution`,
      title: `One check, and a lot of cleaning up`,
      body: [
        `The fix was one comparison: if the claimed length is longer than what arrived, throw the request away. Mallory’s heartbeat now gets nothing, and an honest one still gets its 4 bytes.`,
        `The cleaning up was bigger. Any server that had been exposed had to assume its private key might have leaked, so many replaced their certificates, and users were told to change passwords.`,
      ],
      changes: [`~ claimed length checked against real length`],
      metrics: { boundsChecked: `yes, one check`, malGets: `nothing` },
      scene: {
        entities: {
          ...Iu({ mal: { tags: [Mu(`claim too long: dropped`, `green`, `ban`)] } }),
          card: Ku(`Checked`, `BIRDalice:tulip…`, `kkkkgggggggggggg`, [
            { from: 0, to: 3, label: `4 arrived`, tone: `ok` },
            { from: 4, to: 15, label: `never copied`, tone: `gray` },
          ]),
        },
        links: zu,
        flows: [Hu(`BIRD, 64 KB`), Bu, Vu],
      },
    },
    {
      short: `70%`,
      chapter: `insight`,
      title: `Most serious bugs are memory bugs`,
      body: [
        `Heartbleed was not a rare kind of bug. In February 2019 a Microsoft engineer reported that about 70% of the vulnerabilities Microsoft fixes each year are memory-safety bugs. In May 2020 Google’s Chromium team found the same share, about 70%, among the serious security bugs in Chrome.`,
        `Both are written mostly in C and C++, by some of the best-funded engineering teams in the world. Careful programmers still miss checks.`,
      ],
      metrics: { boundsChecked: `up to the programmer` },
      scene: {
        entities: {
          ...Iu({ mal: !0 }),
          card: Wu(`Share that are memory-safety bugs`, [], `bug`, {
            chart: `bars`,
            bars: [
              { label: `Microsoft, each year (2019)`, to: 0.7, tone: `red`, note: `about 70%` },
              { label: `Chrome, serious bugs (2020)`, to: 0.7, tone: `red`, note: `about 70%` },
            ],
          }),
        },
        links: zu,
        flows: [Bu, Vu, Hu(`another long request`)],
      },
    },
    {
      short: `Mitigations`,
      chapter: `tradeoff`,
      title: `Harder, not impossible`,
      body: [
        `Operating systems added defences that make overflows harder to use: memory laid out at random so addresses can’t be guessed, memory for data that refuses to run as code, and canary values that reveal an overwritten return address before it is used.`,
        `Each one raises the cost, and attackers answer by chaining several bugs together to get past them. They make exploits slower and dearer to build; they don’t remove the bug.`,
      ],
      changes: [`~ random layout, no-run data, canaries`],
      metrics: { boundsChecked: `up to the programmer`, malGets: `harder to get` },
      scene: {
        entities: {
          ...Iu({ mal: { tags: [Mu(`needs more bugs now`, `amber`, `bug`)] } }),
          card: Wu(
            `Defences around the bug`,
            [
              `= random layout: addresses can’t be guessed`,
              `= data memory can’t run as code`,
              `= canaries: an overwrite is noticed`,
              `! the missing check is still there`,
            ],
            `shieldCheck`,
          ),
        },
        links: zu,
        flows: [Hu(`a long request`), Bu, Vu],
      },
    },
    {
      short: `Memory-safe`,
      chapter: `solution`,
      title: `Languages that check every time`,
      body: [
        `Languages like Rust, Go, Java, Python and Swift check every access: reading byte 64,000 of a 4-byte buffer is an error that stops, not a leak. Rust does it without slowing programs much, so it can replace C even in operating systems and phones.`,
        `Android didn’t rewrite its old code; it wrote new code in memory-safe languages. Memory-safety bugs fell from 76% of its vulnerabilities in 2019 to 24% in 2024, and below 20% in 2025.`,
      ],
      changes: [`~ new code in memory-safe languages`],
      metrics: { boundsChecked: `always (Rust, Go…)`, malGets: `nothing` },
      scene: {
        entities: {
          ...Iu({ mal: { tags: [Mu(`out of bounds: stopped`, `green`, `ban`)] } }),
          card: Wu(`Android: share that are memory bugs`, [], `smartphone`, {
            chart: `bars`,
            bars: [
              { label: `2019`, to: 0.76, tone: `red`, note: `76%` },
              { label: `2024`, to: 0.24, tone: `amber`, note: `24%` },
              { label: `2025`, to: 0.19, tone: `green`, note: `under 20%`, bold: !0 },
            ],
          }),
        },
        links: zu,
        flows: [Hu(`BIRD, 64 KB`), Bu, Vu],
      },
    },
    {
      short: `Advice`,
      chapter: `insight`,
      title: `Governments say the same`,
      body: [
        `The advice has become official. The US National Security Agency urged memory-safe languages in November 2022; CISA and partner agencies asked software makers for memory-safety roadmaps in December 2023; the White House’s cyber office said the same in February 2024.`,
        `Nobody expects the world’s C code to vanish. The aim is that new code, especially code that reads data from strangers, is written where a missing check can’t become a leak.`,
      ],
      metrics: { boundsChecked: `always (Rust, Go…)`, malGets: `nothing` },
      scene: {
        entities: {
          ...Iu({ mal: !0 }),
          card: Wu(
            `The official advice`,
            [
              `NSA: November 2022`,
              `CISA and partners, roadmaps: December 2023`,
              `White House cyber office: February 2024`,
              `= new code: memory-safe languages`,
            ],
            `building`,
          ),
        },
        links: zu,
        flows: [Hu(`BIRD, 64 KB`), Bu, Vu],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `Memory is one row of bytes, and C trusts the programmer to stay inside each buffer. Writing past the end let the Morris worm in and can hand over control; reading past it was Heartbleed, up to 64 KB of secrets per request. About 70% of serious bugs are like this. Mitigations raise the cost; memory-safe languages remove the cause in new code.`,
        `The scorecard: no maths is broken and nobody has to be fooled. A missing length check breaks it. AI tools have started finding bugs like these too, which helps whoever runs them first.`,
      ],
      metrics: { boundsChecked: `always (Rust, Go…)`, malGets: `nothing` },
      scene: { entities: { ...Iu(), card: qu }, links: Ru, flows: [Bu, Vu] },
    },
  ],
};

var Yu = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Xu = (e = {}) => S(0, 0, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var Zu = (e = {}) =>
  C(8, -2, `phone`, { state: `sms`, text: `See you at 6`, label: `Alice’s phone`, labelIcon: `smartphone`, ...e });

var Qu = (e = {}) => m(0, 14, { s: 3.4, h: 26, color: `slab`, glyph: `smartphone`, label: [`Phone`, `maker`], ...e });

var $u = (e = {}) => m(14, 14, { s: 3.6, h: 22, color: `slab`, glyph: `dollar`, label: [`Exploit`, `broker`], ...e });

var ed = (e = {}) => S(14, 3, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var td = (e = {}) => ({
  alice: Xu(e.alice),
  phone: Zu(e.phone),
  maker: Qu(e.maker),
  ...(e.broker ? { broker: $u(e.broker === !0 ? {} : e.broker) } : {}),
  ...(e.mal ? { mal: ed(e.mal === !0 ? {} : e.mal) } : {}),
});

var nd = {
  patch: _(`maker`, `phone`, [`maker`, [7.4, 14], [7.4, -2], `phone`]),
  tell: _(`phone`, `maker`, [`phone`, [8.6, -2], [8.6, 14.8], [0, 14.8], `maker`], { style: `dashed` }),
  sell: _(`broker`, `mal`, [`broker`, [14.8, 14], [14.8, 3], `mal`]),
  pay: _(`mal`, `broker`, [`mal`, [13.2, 3], [13.2, 14], `broker`]),
  hit: _(`mal`, `phone`, [`mal`, [8, 3], `phone`]),
};

var rd = { sell: nd.sell, pay: nd.pay };

var id = { ...rd, hit: nd.hit };

var ad = (e = `exploit chain`) => ({ route: [`sell`], kind: `malware`, caption: e, rate: 0.6 });

var od = (e = `$ millions`) => ({ route: [`pay`], kind: `coin`, caption: e, rate: 0.6 });

var sd = (e = `a message`) => ({ route: [`hit`], kind: `malware`, caption: e, rate: 0.6 });

var cd = (e = `update`) => ({ route: [`patch`], kind: `sealed`, caption: e, rate: 0.6 });

var ld = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var ud = x({ x: 0, y: 0 }, `Scorecard: zero-days`, [], {
  icon: `bug`,
  chart: `score`,
  rows: [
    { label: `Brute force`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (one unknown bug, or a chain of them)`, icon: `bug`, verdict: `breaks` },
    { label: `People (zero-click needs nobody to tap)`, icon: `users`, verdict: `holds` },
    { label: `AI (bug-finding tools work for both sides)`, icon: `bot`, verdict: `bends` },
  ],
});

var dd = {
  id: `zero-days`,
  title: `Zero-Days & Spyware`,
  summary: `The life and price of an unknown bug, and spyware that needs no tap.`,
  minutes: 12,
  level: `intermediate`,
  metrics: [`knownTo`, `fix`],
  legend: [`malware`, `coin`, `sealed`],
  goals: [
    { text: `What a zero-day is, and why it sells for millions`, step: 2 },
    { text: `How a phone can be taken over with no tap`, step: 4 },
    { text: `What FORCEDENTRY showed about real spyware`, step: 5 },
    { text: `Updates for everyone, Lockdown Mode for the few`, step: 8 },
  ],
  steps: [
    {
      short: `Day zero`,
      chapter: `setup`,
      title: `A bug nobody has fixed`,
      body: [
        `A <b>zero-day</b> is a bug that the maker of the software doesn’t know about yet, so it has had zero days to fix it.`,
        `While it stays secret there is no patch. Every phone running that software is exposed, however carefully its owner keeps it up to date.`,
      ],
      metrics: { knownTo: `nobody yet`, fix: `none` },
      scene: {
        entities: {
          ...td({ maker: { tags: [Yu(`doesn’t know`, `paper`, `eyeOff`)] } }),
          card: ld(
            `A zero-day`,
            [
              `a bug in software on every phone`,
              `! the maker doesn’t know`,
              `! so no patch exists`,
              `# up to date is not enough`,
            ],
            `bug`,
          ),
        },
        links: { patch: nd.patch },
        flows: [cd(`last month’s update`)],
      },
    },
    {
      short: `Report or keep`,
      chapter: `problem`,
      title: `Report it, or keep it`,
      body: [
        `Someone finds such a bug: a researcher, a government lab, a criminal group. They can report it to the maker, who fixes it and often pays a reward, a <b>bug bounty</b>.`,
        `Or they can keep it, use it, or sell it. Kept secret, a bug becomes a key to every device that runs the code, until the maker finds out.`,
      ],
      changes: [`+ a broker who buys and sells bugs`],
      metrics: { knownTo: `the finder`, fix: `none` },
      scene: {
        entities: {
          ...td({ broker: { tags: [Yu(`buys working exploits`, `red`, `dollar`)] } }),
          card: ld(
            `Two roads for a bug`,
            [
              `= report: the maker fixes it, maybe pays`,
              `! keep: use it on others`,
              `! sell: to a broker, who resells it`,
              `# the maker learns only on the first road`,
            ],
            `signpost`,
          ),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: `Prices`,
      chapter: `insight`,
      title: `Bugs priced like houses`,
      body: [
        `Brokers publish what they pay. In September 2019 Zerodium offered up to $2.5 million for a chain that takes over an Android phone with no tap, and $2 million for the same on iPhone.`,
        `In April 2024 Crowdfense offered $5 to 7 million for such an iPhone chain. Zerodium said its customers were mainly government agencies.`,
      ],
      changes: [`+ Mallory, a buyer`],
      metrics: { knownTo: `a seller and its buyers`, fix: `none` },
      scene: {
        entities: {
          ...td({ broker: !0, mal: !0 }),
          card: ld(`Advertised top prices, no-tap phone chains`, [], `dollar`, {
            chart: `bars`,
            bars: [
              { label: `Android (Zerodium, 2019)`, to: 0.36, tone: `amber`, note: `$2.5M` },
              { label: `iPhone (Zerodium, 2019)`, to: 0.29, tone: `amber`, note: `$2M` },
              { label: `iPhone (Crowdfense, 2024)`, to: 1, tone: `red`, note: `$5–7M`, bold: !0 },
            ],
          }),
        },
        links: rd,
        flows: [ad(), od()],
      },
    },
    {
      short: `Chains`,
      chapter: `technique`,
      title: `One bug is rarely enough`,
      body: [
        `Phones are built in layers, so one bug rarely does the job. A full chain might use one bug to run code inside the app that reads messages, a second to escape that app’s sandbox, and a third to take over the core of the operating system.`,
        `Each link is its own zero-day, and fixing any one of them breaks the chain. That is why a working chain costs millions, and why it is used carefully.`,
      ],
      metrics: { knownTo: `the attacker`, fix: `none` },
      scene: {
        entities: {
          ...td({ broker: !0, mal: !0 }),
          card: ld(
            `A full chain`,
            [
              `! bug 1: run code in the messages app`,
              `! bug 2: escape the app’s sandbox`,
              `! bug 3: take over the system’s core`,
              `= fix any one: the chain breaks`,
            ],
            `listOrdered`,
          ),
        },
        links: rd,
        flows: [ad(`3 bugs, chained`), od()],
      },
    },
    {
      short: `Zero-click`,
      chapter: `technique`,
      title: `No tap needed`,
      body: [
        `The most valuable chains need no tap at all. A phone does some work on everything that arrives: it reads a new message to show a preview, and decodes an attached image to show a thumbnail.`,
        `A bug in that code can be reached just by sending a message. Alice never opens anything, and may never see a sign that anything happened.`,
      ],
      changes: [`~ a message with a booby-trapped file`],
      metrics: { knownTo: `the attacker`, fix: `none` },
      scene: {
        entities: { ...td({ broker: !0, mal: !0, phone: { state: `attach`, text: `image.gif`, pwned: 1 } }) },
        links: id,
        flows: [ad(), sd(`a message, not opened`)],
      },
    },
    {
      short: `FORCEDENTRY`,
      chapter: `insight`,
      title: `FORCEDENTRY, 2021`,
      body: [
        `In September 2021 the research group Citizen Lab examined the iPhone of an activist and found a zero-click exploit, which it attributed to NSO Group, the maker of the Pegasus spyware. A file posing as a GIF arrived over iMessage and was processed without a tap.`,
        `Citizen Lab reported it to Apple, which fixed it in iOS 14.8 on 13 September, the day the report came out.`,
      ],
      metrics: { knownTo: `the maker, after the report`, fix: `iOS 14.8, same day` },
      scene: {
        entities: {
          ...td({
            mal: { label: `Spyware maker` },
            phone: { state: `attach`, text: `not a GIF`, pwned: 1 },
            maker: { tags: [Yu(`told by Citizen Lab`, `paper`, `eye`)] },
          }),
          card: ld(
            `FORCEDENTRY, September 2021`,
            [
              `! an activist’s iPhone`,
              `! a fake GIF over iMessage, no tap`,
              `! attributed to NSO Group (Pegasus)`,
              `= iOS 14.8: fixed on 13 September`,
            ],
            `alert`,
          ),
        },
        links: { tell: nd.tell, patch: nd.patch },
        flows: [{ route: [`tell`], kind: `letter`, caption: `the exploit`, rate: 0.6 }, cd(`iOS 14.8`)],
      },
    },
    {
      short: `Inside it`,
      chapter: `insight`,
      title: `A computer inside an image`,
      body: [
        `Google’s Project Zero took the exploit apart in December 2021 and called it “one of the most technically sophisticated exploits we’ve ever seen”.`,
        `It used an overflow in the code for an old image-compression format, JBIG2, to string together the format’s simple operations into a small computer, then used that to run the rest of the attack. All inside what the phone thought was a picture.`,
      ],
      metrics: { knownTo: `everyone`, fix: `iOS 14.8` },
      scene: {
        entities: {
          ...td({ mal: { label: `Spyware maker` }, phone: { state: `attach`, text: `not a GIF`, pwned: 1 } }),
          card: ld(
            `How FORCEDENTRY worked`,
            [
              `! a file that claims to be a GIF`,
              `! really: an old image format, JBIG2`,
              `! an overflow in its decoder`,
              `! its operations wired into a tiny computer`,
            ],
            `cpu`,
          ),
        },
        links: { hit: nd.hit },
        flows: [sd(`fake GIF`)],
      },
    },
    {
      short: `How many`,
      chapter: `insight`,
      title: `Zero-days caught in use`,
      body: [
        `Google’s threat intelligence group counts the zero-days found being used in real attacks each year: about 100 in 2023, 78 in 2024 and 90 in 2025.`,
        `Those are only the ones that were caught. Each was found because someone noticed something odd on a device or network, as Citizen Lab did.`,
      ],
      metrics: { knownTo: `attackers, until caught`, fix: `after the fact` },
      scene: {
        entities: {
          ...td({ broker: !0, mal: !0 }),
          card: ld(`Zero-days caught in use (Google)`, [], `bug`, {
            chart: `bars`,
            bars: [
              { label: `2023`, to: 1, tone: `red`, note: `about 100` },
              { label: `2024`, to: 0.78, tone: `red`, note: `78` },
              { label: `2025`, to: 0.9, tone: `red`, note: `90` },
            ],
          }),
        },
        links: id,
        flows: [ad(), sd()],
      },
    },
    {
      short: `Patch fast`,
      chapter: `solution`,
      title: `Update quickly`,
      body: [
        `Once the maker knows, the race changes. A patch ships, attackers compare it with the old code to find the bug, and every phone that hasn’t updated now has a known hole, an <b>n-day</b>.`,
        `Known bugs are far cheaper to use than zero-days, so for nearly everyone the best defence is simple: turn on automatic updates and restart when asked.`,
      ],
      changes: [`~ the patch, installed`],
      metrics: { knownTo: `everyone`, fix: `installed` },
      scene: {
        entities: {
          ...td({
            mal: { tags: [Yu(`that chain is dead`, `green`, `ban`)] },
            phone: { state: `passkey`, glyph: `refresh`, text: `Updated` },
          }),
        },
        links: { hit: nd.hit, patch: nd.patch },
        flows: [cd(`the fix`), sd()],
      },
    },
    {
      short: `Lockdown`,
      chapter: `solution`,
      title: `Lockdown Mode: fewer doors`,
      body: [
        `Apple announced Lockdown Mode in July 2022 and shipped it in iOS 16 that September. It switches off things that handle complex content from strangers: most message attachments other than certain images, video and audio; link previews; some web features; FaceTime calls from people you haven’t called in the last 30 days; and invitations from people you’ve never invited.`,
        `In September 2023 Citizen Lab found another NSO zero-click chain, BLASTPASS. Apple confirmed to Citizen Lab that Lockdown Mode blocks this attack, and patched it in iOS 16.6.1.`,
      ],
      changes: [`~ Lockdown Mode on`],
      metrics: { knownTo: `the attacker`, fix: `blocked by Lockdown Mode` },
      scene: {
        entities: {
          ...td({
            mal: { label: `Spyware maker`, tags: [Yu(`BLASTPASS: blocked`, `green`, `ban`)] },
            phone: { state: `passkey`, glyph: `shieldCheck`, text: `Lockdown Mode` },
          }),
          card: ld(
            `Lockdown Mode`,
            [
              `= most attachment types: blocked`,
              `= link previews: off`,
              `= calls from strangers: blocked`,
              `# BLASTPASS, 2023: blocked (Apple to Citizen Lab)`,
            ],
            `shieldCheck`,
          ),
        },
        links: { hit: nd.hit },
        flows: [sd(`BLASTPASS`)],
      },
    },
    {
      short: `Who it’s for`,
      chapter: `tradeoff`,
      title: `Strong, and inconvenient`,
      body: [
        `Lockdown Mode makes the phone less convenient, and Apple describes it as for the very few people who may be personally targeted because of who they are or what they do: journalists, activists, officials.`,
        `A chain worth millions is spent on few targets, because each use risks it being caught and fixed. For everyone else, automatic updates do far more.`,
      ],
      metrics: { knownTo: `the attacker`, fix: `blocked by Lockdown Mode` },
      scene: {
        entities: {
          ...td({ broker: !0, mal: !0, phone: { state: `passkey`, glyph: `shieldCheck`, text: `Lockdown Mode` } }),
          card: ld(
            `Who needs what`,
            [
              `= everyone: automatic updates`,
              `= targeted people: Lockdown Mode too`,
              `# each use of a chain risks losing it`,
            ],
            `users`,
          ),
        },
        links: id,
        flows: [ad(), sd()],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `A zero-day is a bug the maker doesn’t know about, so no patch exists. Working chains of them sell for millions, and the best need no tap, as FORCEDENTRY and BLASTPASS showed. Once a bug is found and fixed, updating closes it; Lockdown Mode closes the doors such chains use.`,
        `The scorecard: no maths is broken and, with zero-click, nobody has to be fooled. Unknown bugs break it, and bug-finding tools, AI included, help whoever runs them first.`,
      ],
      metrics: { knownTo: `everyone`, fix: `installed` },
      scene: {
        entities: { ...td({ phone: { state: `passkey`, glyph: `refresh`, text: `Updated` } }), card: ud },
        links: { patch: nd.patch },
        flows: [cd(`the fix`)],
      },
    },
  ],
};

var fd = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var pd = (e = {}) => m(0, 2, { s: 3, h: 20, color: `slab`, glyph: `code`, label: [`Library`], ...e });

var md = (e = {}) => m(0, 12, { s: 3.4, h: 28, color: `slab`, glyph: `package`, label: [`Build`, `server`], ...e });

var hd = (e = {}) => m(12, 4, { s: 2.8, h: 20, color: `slab`, glyph: `building`, label: [`Agency`], ...e });

var gd = (e = {}) => m(12, 12, { s: 2.8, h: 20, color: `slab`, glyph: `dollar`, label: [`Bank`], ...e });

var _d = (e = {}) => m(12, 20, { s: 2.8, h: 20, color: `slab`, glyph: `users`, label: [`Company`], ...e });

var vd = (e = {}) => S(-9, 9, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var yd = (e = {}) => ({
  lib: pd(e.lib),
  build: md(e.build),
  c1: hd(e.c1),
  c2: gd(e.c2),
  c3: _d(e.c3),
  ...(e.mal ? { mal: vd(e.mal === !0 ? {} : e.mal) } : {}),
});

var bd = {
  pull: _(`lib`, `build`, [`lib`, `build`]),
  u1: _(`build`, `c1`, [`build`, [6, 12], [6, 4], `c1`]),
  u2: _(`build`, `c2`, [`build`, `c2`]),
  u3: _(`build`, `c3`, [`build`, [6, 12], [6, 20], `c3`]),
  inject: _(`mal`, `build`, [`mal`, [-9, 12], `build`], { style: `dashed` }),
  contrib: _(`mal`, `lib`, [`mal`, [-9, 2], `lib`], { style: `dashed` }),
};

var xd = { pull: bd.pull, u1: bd.u1, u2: bd.u2, u3: bd.u3 };

var Sd = (e = `sealed`, t = `signed update`) => [
  { route: [`u1`], kind: e, caption: t, rate: 0.5 },
  { route: [`u2`], kind: e, rate: 0.5 },
  { route: [`u3`], kind: e, rate: 0.5 },
];

var Cd = (e = `letter`, t = `library code`) => ({ route: [`pull`], kind: e, caption: t, rate: 0.6 });

var wd = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Td = x({ x: 0, y: 0 }, `Scorecard: supply chains`, [], {
  icon: `package`,
  chart: `score`,
  rows: [
    { label: `Brute force`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (one library everyone uses)`, icon: `bug`, verdict: `breaks` },
    { label: `People (a trusted contributor, a trojanised app)`, icon: `users`, verdict: `breaks` },
    { label: `AI`, icon: `bot`, verdict: `holds` },
  ],
});

var Ed = {
  id: `supply-chain`,
  title: `Supply-Chain Attacks`,
  summary: `Attacking everyone at once through the software they trust.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`poisoned`, `reach`],
  legend: [`sealed`, `malware`, `letter`],
  goals: [
    { text: `Why attacking a supplier reaches all its customers`, step: 1 },
    { text: `Why a valid signature didn’t help at SolarWinds`, step: 4 },
    { text: `Log4Shell and the xz backdoor: risks in shared libraries`, step: 6 },
    { text: `Reproducible builds, provenance and SBOMs`, step: 11 },
  ],
  steps: [
    {
      short: `Trusting updates`,
      chapter: `setup`,
      title: `Software arrives already built`,
      body: [
        `A software company writes its own code, pulls in open-source libraries, compiles it all on a <b>build server</b>, and signs the result. Its customers’ computers check the signature and install the update automatically.`,
        `Each step trusts the one before it. Customers are told, rightly, to keep up to date.`,
      ],
      metrics: { poisoned: `only the vendor’s code`, reach: `every customer` },
      scene: {
        entities: {
          ...yd(),
          card: wd(
            `How an update travels`,
            [
              `library code → build server`,
              `build server: compile, then sign`,
              `customers: check signature, install`,
              `# each step trusts the one before`,
            ],
            `package`,
          ),
        },
        links: xd,
        flows: [Cd(), ...Sd()],
      },
    },
    {
      short: `One supplier`,
      chapter: `problem`,
      title: `Break in once, reach everyone`,
      body: [
        `Breaking into one bank is hard work for one bank. Breaking into a supplier that thousands of organisations update from reaches all of them at once, through a channel they trust.`,
        `That is a <b>supply-chain attack</b>: poison something upstream and let normal updates carry it down.`,
      ],
      changes: [`+ Mallory, inside the build server`],
      metrics: { poisoned: `a backdoor`, reach: `every customer` },
      scene: {
        entities: {
          ...yd({ mal: !0, build: { pwned: 1 } }),
          card: wd(
            `Upstream, downstream`,
            [
              `! one break-in: the build server`,
              `! every customer installs the result`,
              `# the update channel does the spreading`,
            ],
            `route`,
          ),
        },
        links: { ...xd, inject: bd.inject },
        flows: [
          { route: [`inject`], kind: `malware`, caption: `a backdoor`, rate: 0.6 },
          ...Sd(`malware`, `signed update + backdoor`),
        ],
      },
    },
    {
      short: `SolarWinds`,
      chapter: `insight`,
      title: `SolarWinds, 2020`,
      body: [
        `SolarWinds makes Orion, software that large companies and governments use to manage their networks. From March to June 2020 Orion updates came out of its build system with a backdoor added during the build, then signed by SolarWinds as usual.`,
        `Fewer than 18,000 customers installed one. Nobody noticed until the security firm FireEye, investigating a break-in of its own, traced it back and published on 13 December 2020.`,
      ],
      metrics: { poisoned: `a backdoor`, reach: `fewer than 18,000` },
      scene: {
        entities: {
          ...yd({ mal: !0, build: { label: [`Orion`, `build`], pwned: 1 } }),
          card: wd(
            `SolarWinds Orion, 2020`,
            [
              `! backdoor added during the build`,
              `! March to June 2020 updates`,
              `! fewer than 18,000 customers installed it`,
              `# found by FireEye, 13 December 2020`,
            ],
            `alert`,
          ),
        },
        links: { ...xd, inject: bd.inject },
        flows: [
          { route: [`inject`], kind: `malware`, caption: `added at build time`, rate: 0.6 },
          ...Sd(`malware`, `Orion update`),
        ],
      },
    },
    {
      short: `Selective`,
      chapter: `insight`,
      title: `Quiet, and choosy`,
      body: [
        `Most of those customers were never touched again: the backdoor waited, and the attackers chose whom to use it on. According to the White House in February 2021, about nine US federal agencies and about 100 companies were compromised.`,
        `On 15 April 2021 the US government attributed the operation to Russia’s foreign intelligence service, the SVR.`,
      ],
      metrics: { poisoned: `a backdoor`, reach: `fewer than 18,000; ~110 used` },
      scene: {
        entities: {
          ...yd({
            mal: { label: `SVR (per the US)` },
            build: { pwned: 1 },
            c1: { pwned: 1, tags: [fd(`used`, `red`, `skull`)] },
            c3: { pwned: 1, tags: [fd(`used`, `red`, `skull`)] },
          }),
          card: wd(
            `Who was hit`,
            [
              `! installed: fewer than 18,000`,
              `! actually used: ~9 agencies, ~100 companies`,
              `# attributed to Russia’s SVR, 15 April 2021`,
            ],
            `eye`,
          ),
        },
        links: xd,
        flows: Sd(`malware`, `Orion update`),
      },
    },
    {
      short: `Signed ≠ safe`,
      chapter: `tradeoff`,
      title: `A signature vouches for the backdoor`,
      body: [
        `Every one of those updates was correctly signed, so every check passed. A signature proves who shipped a file and that it wasn’t changed afterwards. It says nothing about what went in before signing.`,
        `If the build itself is poisoned, the signature faithfully vouches for the backdoor. Protecting the build, and proving what it did, is a separate problem.`,
      ],
      metrics: { poisoned: `a backdoor, signed`, reach: `fewer than 18,000` },
      scene: {
        entities: {
          ...yd({ mal: !0, build: { pwned: 1, tags: [fd(`signature: valid`, `amber`, `fileKey`)] } }),
          card: wd(
            `What a signature proves`,
            [`= who shipped it: SolarWinds`, `= not changed after signing`, `! what went in before signing: nothing`],
            `fileKey`,
          ),
        },
        links: { ...xd, inject: bd.inject },
        flows: Sd(`malware`, `valid signature`),
      },
    },
    {
      short: `Libraries`,
      chapter: `setup`,
      title: `Most of an app is other people’s code`,
      body: [
        `Most of an application isn’t written by the company that ships it. It pulls in open-source libraries, which pull in others, often maintained by a handful of volunteers.`,
        `That sharing is why software is cheap to build. It also means one bug, or one backdoor, in one small library flows into every product built on it.`,
      ],
      metrics: { poisoned: `whatever the library holds`, reach: `every product using it` },
      scene: {
        entities: {
          ...yd({ lib: { tags: [fd(`used by thousands`, `paper`, `users`)] } }),
          card: wd(
            `What one app contains`,
            [
              `the company’s own code`,
              `libraries it chose`,
              `libraries those libraries chose`,
              `# a bug anywhere ships everywhere`,
            ],
            `package`,
          ),
        },
        links: xd,
        flows: [Cd(), ...Sd()],
      },
    },
    {
      short: `Log4Shell`,
      chapter: `insight`,
      title: `Log4Shell, December 2021`,
      body: [
        `Log4j is a Java library for writing log messages, used in a huge number of products. On 9 December 2021 the world learned that logging one particular kind of text made it look up and load code from a server that the text named. Anyone who could get words into a log, a chat message or a username, could take over the machine.`,
        `It was rated 10.0, the maximum. Jen Easterly, head of CISA, called it “one of the most serious I’ve seen in my entire career, if not the most serious”. The first fix, 2.15.0, came on 10 December and was incomplete; 2.16.0 and 2.17.0 followed within a week.`,
      ],
      changes: [`~ a hole in the library`],
      metrics: { poisoned: `a hole (Log4j)`, reach: `every product using it` },
      scene: {
        entities: {
          ...yd({
            lib: { label: [`Log4j`], tags: [fd(`runs code from a log line`, `red`, `bug`)] },
            c1: { pwned: 1 },
            c2: { pwned: 1 },
            c3: { pwned: 1 },
          }),
          card: wd(
            `Log4Shell, 9 December 2021`,
            [
              `! log a crafted line: load remote code`,
              `! severity 10.0 out of 10`,
              `! reported by Alibaba Cloud, 24 November`,
              `# fixes: 2.15.0, 2.16.0, then 2.17.0`,
            ],
            `alert`,
          ),
        },
        links: xd,
        flows: [Cd(`tampered`, `Log4j inside`), ...Sd(`malware`, `products with Log4j`)],
      },
    },
    {
      short: `Where is it?`,
      chapter: `solution`,
      title: `Knowing what’s inside`,
      body: [
        `The hardest part of Log4Shell was finding it. Log4j sat inside other libraries inside products, and many organisations simply didn’t know where they were running it.`,
        `A <b>software bill of materials</b> (SBOM) lists every component in a product, so the question becomes a search. A 2021 US executive order pushed SBOMs into government software buying, though it stopped short of requiring them.`,
      ],
      changes: [`~ an SBOM for each product`],
      metrics: { poisoned: `a hole (Log4j), now found`, reach: `every product using it` },
      scene: {
        entities: {
          ...yd({ lib: { label: [`Log4j`] }, build: { tags: [fd(`SBOM: Log4j 2.14`, `amber`, `listChecks`)] } }),
          card: wd(
            `A bill of materials`,
            [
              `web-app 4.2`,
              `uses spring 5.3`,
              `! which uses log4j-core 2.14.1`,
              `= one search answers “do we use it?”`,
            ],
            `listChecks`,
          ),
        },
        links: xd,
        flows: [Cd(), ...Sd()],
      },
    },
    {
      short: `xz`,
      chapter: `insight`,
      title: `The xz backdoor, 2024`,
      body: [
        `xz is a compression library on almost every Linux system. Someone calling themselves Jia Tan began sending it patches in late 2021, spent more than two years earning the trust of its maintainer, and gained the right to publish releases.`,
        `Versions 5.6.0 (24 February 2024) and 5.6.1 (9 March 2024) carried a backdoor, hidden in test files and the build scripts, aimed at the SSH service that lets administrators log in remotely.`,
      ],
      changes: [`~ a trusted contributor, gone rogue`],
      metrics: { poisoned: `a backdoor (xz)`, reach: `Linux test releases` },
      scene: {
        entities: {
          ...yd({
            mal: { label: `Jia Tan`, tags: [fd(`2+ years earning trust`, `red`, `users`)] },
            lib: { label: [`xz`], pwned: 1 },
          }),
          card: wd(
            `xz, 2021 to 2024`,
            [
              `! late 2021: first patches from “Jia Tan”`,
              `! then: the right to publish releases`,
              `! 5.6.0 and 5.6.1: a hidden backdoor`,
              `# aimed at SSH logins`,
            ],
            `users`,
          ),
        },
        links: { ...xd, contrib: bd.contrib },
        flows: [
          { route: [`contrib`], kind: `malware`, caption: `helpful patches`, rate: 0.6 },
          Cd(`malware`, `xz 5.6.1`),
          ...Sd(`malware`, `xz 5.6.1`),
        ],
      },
    },
    {
      short: `Half a second`,
      chapter: `insight`,
      title: `Caught by half a second`,
      body: [
        `Andres Freund, an engineer at Microsoft, noticed that SSH logins on his test machine were using too much CPU and taking about 0.8 seconds instead of 0.3, and a memory checker was reporting errors.`,
        `He dug in, found the backdoor, and posted his findings on 29 March 2024, before it reached most stable Linux releases. One curious engineer and 500 milliseconds stopped it.`,
      ],
      changes: [`~ found and pulled`],
      metrics: { poisoned: `nothing (pulled)`, reach: `caught early` },
      scene: {
        entities: {
          ...yd({ mal: { label: `Jia Tan` }, lib: { label: [`xz`], tags: [fd(`backdoor found`, `green`, `eye`)] } }),
          card: wd(
            `29 March 2024`,
            [
              `logins: 0.3 s → 0.8 s`,
              `odd CPU use, memory-checker errors`,
              `= one engineer looked closer`,
              `= caught before most stable releases`,
            ],
            `timer`,
          ),
        },
        links: xd,
        flows: [Cd(`letter`, `xz 5.4, rolled back`), ...Sd()],
      },
    },
    {
      short: `3CX`,
      chapter: `insight`,
      title: `One supply chain into another`,
      body: [
        `In March 2023 the 3CX desktop phone app was found shipping malware to its customers. Mandiant traced how: a 3CX employee had installed a trading app, X_TRADER, that had itself been poisoned in an earlier supply-chain attack.`,
        `From that one computer the attackers reached 3CX’s build environment. Mandiant called it the first known case of one supply-chain attack leading to another, and linked it to a North Korea-linked group.`,
      ],
      metrics: { poisoned: `a backdoor (3CX)`, reach: `3CX customers` },
      scene: {
        entities: {
          ...yd({ mal: !0, lib: { label: [`X_TRADER`], pwned: 1 }, build: { label: [`3CX`, `build`], pwned: 1 } }),
          card: wd(
            `3CX, March 2023`,
            [
              `! 1: X_TRADER, poisoned at its source`,
              `! 2: a 3CX employee installs it`,
              `! 3: 3CX’s own app, poisoned`,
              `# the first known cascade (Mandiant)`,
            ],
            `route`,
          ),
        },
        links: xd,
        flows: [Cd(`malware`, `trojanised app`), ...Sd(`malware`, `3CX update`)],
      },
    },
    {
      short: `Proof`,
      chapter: `solution`,
      title: `Prove how it was built`,
      body: [
        `<b>Reproducible builds</b> let anyone rebuild from the published source and get exactly the same bytes, so a poisoned build server stands out. Sigstore, launched in March 2021, and npm’s build provenance (April 2023) publish a signed record, in a public log, of which source and which build produced each package.`,
        `SBOMs say what’s inside. None of this stops a trusted maintainer going rogue; reviewing changes, and funding the volunteers who keep key libraries alive, is the defence there.`,
      ],
      changes: [`~ reproducible builds, provenance, SBOMs`],
      metrics: { poisoned: `only checked code`, reach: `every customer` },
      scene: {
        entities: {
          ...yd({
            mal: { tags: [fd(`changed build: noticed`, `green`, `ban`)] },
            build: { tags: [fd(`provenance: logged`, `green`, `fileKey`)] },
          }),
          card: wd(
            `Layers`,
            [
              `= reproducible: rebuild, compare bytes`,
              `= provenance: source + build, publicly logged`,
              `= SBOM: every component listed`,
              `# people: review changes, fund maintainers`,
            ],
            `listChecks`,
          ),
        },
        links: { ...xd, inject: bd.inject },
        flows: [Cd(), ...Sd(`sealed`, `update + provenance`)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `A supply-chain attack poisons something upstream, a build server, a library or a contributor, and lets normal, signed updates carry it to everyone. SolarWinds poisoned a build; Log4Shell was a hole in a library everyone used; xz was a backdoor from a trusted contributor, caught by half a second; 3CX was one supply chain feeding another. Reproducible builds, provenance and SBOMs make what went in checkable.`,
        `The scorecard: no maths is broken. A bug in a shared library breaks it, and so does trust in the wrong person.`,
      ],
      metrics: { poisoned: `only checked code`, reach: `every customer` },
      scene: { entities: { ...yd(), card: Td }, links: xd, flows: [Cd(), ...Sd()] },
    },
  ],
};

var Dd = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Od = (e = {}) => S(0, -6, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var kd = (e = {}) =>
  C(0, 0, `terminal`, { label: `Café’s terminal`, labelIcon: `coffee`, text: `£4.20`, state: `idle`, ...e });

var Ad = (e = {}) => m(0, 13, { s: 3.2, h: 24, color: `slab`, glyph: `store`, label: [`Café’s`, `bank`], ...e });

var jd = (e = {}) => m(13, 13, { s: 3.2, h: 24, color: `slab`, glyph: `network`, label: [`Card`, `network`], ...e });

var Md = (e = {}) => C(13, 0, `bank`, { label: `Alice’s bank`, labelIcon: `landmark`, ...e });

var Nd = (e = {}) => ({ alice: Od(e.alice), till: kd(e.till), acq: Ad(e.acq), net: jd(e.net), iss: Md(e.iss) });

var Pd = {
  pay: _(`alice`, `till`, [`alice`, [0, -1.6], `till`]),
  ta: _(`till`, `acq`, [`till`, [0.8, 0], [0.8, 13], `acq`]),
  at: _(`acq`, `till`, [`acq`, [-0.8, 13], [-0.8, 0], `till`]),
  an: _(`acq`, `net`, [`acq`, [0, 13.8], [13, 13.8], `net`]),
  na: _(`net`, `acq`, [`net`, [13, 12.2], [0, 12.2], `acq`]),
  ni: _(`net`, `iss`, [`net`, [13.8, 13], [13.8, 0], `iss`]),
  in: _(`iss`, `net`, [`iss`, [12.2, 0], [12.2, 13], `net`]),
};

var Fd = { ta: Pd.ta, at: Pd.at, an: Pd.an, na: Pd.na, ni: Pd.ni, in: Pd.in };

var Id = { pay: Pd.pay, ...Fd };

var Ld = (e = `card + chip code`) => ({ route: [`pay`], kind: `card`, caption: e, rate: 0.5 });

var Rd = (e = `£4.20?`) => ({ route: [`ta`, `an`, `ni`], kind: `card`, caption: e, rate: 0.34 });

var zd = (e = `approved`) => ({ route: [`in`, `na`, `at`], kind: `letter`, caption: e, rate: 0.34 });

var Bd = (e = `£4.20, less fees`) => ({ route: [`in`, `na`, `at`], kind: `cash`, caption: e, rate: 0.3 });

var Vd = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Hd = x({ x: 0, y: 0 }, `Scorecard: a card payment`, [], {
  icon: `creditCard`,
  chart: `score`,
  rows: [
    { label: `Brute force (the chip’s key is far too long)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (chips also carry RSA certificates)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (one failed switch, June 2018)`, icon: `bug`, verdict: `bends` },
    { label: `People (scams talk you into paying)`, icon: `users`, verdict: `bends` },
    { label: `AI (fraud scoring on both sides)`, icon: `bot`, verdict: `bends` },
  ],
});

var Ud = {
  id: `card-payment`,
  title: `Anatomy of a Card Payment`,
  summary: `From terminal to bank and back in two seconds, then the money moves a day later.`,
  minutes: 11,
  level: `beginner`,
  metrics: [`elapsed`, `moneyMoved`],
  legend: [`card`, `letter`, `cash`],
  goals: [
    { text: `Who the four parties in a card payment are`, step: 2 },
    { text: `What happens in the two seconds at the till`, step: 4 },
    { text: `Why the money moves later, and who takes a cut`, step: 6 },
    { text: `What happens when something goes wrong`, step: 8 },
  ],
  steps: [
    {
      short: `Two seconds`,
      chapter: `setup`,
      title: `A coffee for £4.20`,
      body: [
        `Alice buys a coffee and pays by card. She puts the card in the café’s terminal, types her PIN, and about two seconds later the screen says Approved.`,
        `In those two seconds a question went round four organisations and came back with an answer. Yet no money has moved. This lesson follows both journeys: the quick question, and the slow money behind it.`,
      ],
      metrics: { elapsed: `0 s`, moneyMoved: `none yet` },
      scene: {
        entities: {
          ...Nd(),
          card: Vd(
            `At the till`,
            [
              `= the café asks: £4.20`,
              `= Alice: card in, PIN typed`,
              `# about two seconds later: Approved`,
              `# no money has moved yet`,
            ],
            `coffee`,
          ),
        },
        links: Id,
        flows: [Ld()],
      },
    },
    {
      short: `Four parties`,
      chapter: `technique`,
      title: `Four parties`,
      body: [
        `Alice’s bank gave her the card, so it is called the <b>issuer</b>: it holds her account and decides yes or no. The café has a bank too, the <b>acquirer</b>, which signed the café up to take cards and supplied the terminal.`,
        `Between them sits a <b>card network</b> such as Visa or Mastercard. It connects every acquirer to every issuer, so a café in Leeds can take a card from a bank in Lisbon. Banks don’t need deals with each other; each needs one with the network.`,
      ],
      metrics: { elapsed: `0 s`, moneyMoved: `none yet` },
      scene: {
        entities: {
          ...Nd({
            acq: { tags: [Dd(`acquirer`, `blue`, `store`)] },
            net: { tags: [Dd(`network`, `violet`, `network`)] },
            iss: { tags: [Dd(`issuer: decides`, `green`, `landmark`)] },
          }),
          card: Vd(
            `Who’s who`,
            [
              `= issuer: Alice’s bank, holds her account`,
              `= acquirer: the café’s bank`,
              `= network: links every acquirer to every issuer`,
              `# Visa and Mastercard are networks, not banks`,
            ],
            `users`,
          ),
        },
        links: Id,
        flows: [Ld()],
      },
    },
    {
      short: `The number`,
      chapter: `technique`,
      title: `What the card number says`,
      body: [
        `The first digits of a card number identify the issuer, so the network knows where to send the question. The 4 at the start marks Alice’s card as Visa, and the first eight digits together name her bank.`,
        `The last digit is a <b>check digit</b>, worked out from all the others. Take the short number 1234: double every second digit from the right to get 1, 4, 3, 8, which add up to 16, so the check digit is 4 to reach 20. Mistype any one digit and the total no longer ends in 0.`,
        `It catches typing slips, not fraud. Anyone can work out a check digit, so a made-up number can pass it.`,
      ],
      metrics: { elapsed: `0 s`, moneyMoved: `none yet` },
      scene: {
        entities: {
          ...Nd({ till: { tags: [Dd(`4 · issuer digits · … · check`, `paper`, `hash`)] } }),
          card: Vd(
            `A check digit, small`,
            [
              `= number: 1 2 3 4, then a check digit`,
              `= double every second digit from the right: 1 4 3 8`,
              `= add them: 1 + 4 + 3 + 8 = 16`,
              `+ check digit 4 brings the total to 20`,
              `# one wrong digit and it no longer ends in 0`,
            ],
            `hash`,
          ),
        },
        links: Id,
        flows: [Ld()],
      },
    },
    {
      short: `Authorisation`,
      chapter: `technique`,
      title: `The question goes round`,
      body: [
        `The terminal sends an <b>authorisation request</b>: the card number, the amount, and a one-time code the chip worked out for this payment. The café’s bank passes it to the network, which reads the first digits and forwards it to Alice’s bank.`,
        `Alice’s bank checks that the code came from her real card, that her account can cover £4.20, and that nothing about the payment looks odd. Then it answers yes with an approval code, which retraces the route to the terminal.`,
        `Alice’s bank now puts a <b>hold</b> on £4.20 of her balance. The money is set aside, but it is still in her bank.`,
      ],
      changes: [`+ the request and the answer`],
      metrics: { elapsed: `about 2 s`, moneyMoved: `held at Alice’s bank` },
      scene: {
        entities: {
          ...Nd({
            till: { state: ``, text: `Approved` },
            iss: { tags: [Dd(`checks code, balance, risk`, `green`, `listChecks`)] },
          }),
          card: Vd(
            `Alice’s bank checks`,
            [
              `+ the chip’s code: it’s her real card`,
              `+ her balance covers £4.20`,
              `+ nothing odd about place or amount`,
              `# answer: approved, code 7Q4K2B`,
              `# £4.20 put on hold`,
            ],
            `listChecks`,
          ),
        },
        links: Id,
        flows: [Rd(), zd(`approved, 7Q4K2B`)],
      },
    },
    {
      short: `Scale`,
      chapter: `insight`,
      title: `Thousands a second`,
      body: [
        `Every card payment in the world makes this loop. Visa says its network processes up to 83,000 transaction messages a second worldwide.`,
        `That is why the answer has to be fast and automatic. At a busy lunchtime, no person at Alice’s bank looks at her coffee. Software decides, in a fraction of the time the terminal takes to print the receipt.`,
      ],
      metrics: { elapsed: `about 2 s`, moneyMoved: `held at Alice’s bank` },
      scene: {
        entities: {
          ...Nd({
            till: { state: ``, text: `Approved` },
            net: { tags: [Dd(`up to 83,000 messages a second`, `violet`, `gauge`)] },
          }),
          card: Vd(
            `Visa’s network`,
            [`= up to 83,000 messages a second`, `= every one answered by software`, `# Visa’s own figure, 2025`],
            `gauge`,
          ),
        },
        links: Id,
        flows: [Rd(), zd(), Rd(`£12.00?`), zd(`declined`)],
      },
    },
    {
      short: `Settlement`,
      chapter: `technique`,
      title: `The money moves later`,
      body: [
        `At the end of the day the café’s terminal sends its whole batch of approved payments. This is <b>clearing</b>: the network works out what every issuer owes every acquirer, adding thousands of payments into one figure per bank.`,
        `Then comes <b>settlement</b>. Alice’s bank pays, the network passes the money to the café’s bank, and the café’s bank pays the café, usually a day or two after the coffee was drunk.`,
      ],
      changes: [`~ the question is replaced by money, flowing the other way`],
      metrics: { elapsed: `next day`, moneyMoved: `paid to the café` },
      scene: {
        entities: {
          ...Nd({ till: { state: ``, text: `Settled` } }),
          card: Vd(
            `Two journeys`,
            [
              `= the question: about 2 seconds, one payment`,
              `= the money: a day or two, in batches`,
              `# each bank pays one total, not every coffee`,
            ],
            `banknote`,
          ),
        },
        links: Id,
        flows: [Bd(), Bd(`the day’s total`)],
      },
    },
    {
      short: `Fees`,
      chapter: `tradeoff`,
      title: `Who takes a cut`,
      body: [
        `The café doesn’t receive the full £4.20. Alice’s bank keeps an <b>interchange fee</b>, which for payments within the UK, or within the EU, is capped at 0.2% of a debit payment and 0.3% of a credit payment: 0.84p on this coffee. The network and the café’s bank charge fees too.`,
        `Some of those fees pay for the checks in this module: the chips, the fraud systems and the people who chase stolen cards.`,
      ],
      metrics: { elapsed: `next day`, moneyMoved: `paid to the café` },
      scene: {
        entities: {
          ...Nd({ till: { state: ``, text: `Settled` }, iss: { tags: [Dd(`0.84p`, `amber`, `banknote`)] } }),
          card: Vd(
            `A £4.20 coffee, by debit card`,
            [
              `= Alice pays: £4.20`,
              `= Alice’s bank keeps: 0.84p (0.2% cap)`,
              `= network and café’s bank: a few pence more`,
              `# the café gets the rest`,
            ],
            `receipt`,
          ),
        },
        links: Id,
        flows: [Bd(`£4.20, less fees`)],
      },
    },
    {
      short: `Chargebacks`,
      chapter: `problem`,
      title: `Taking a payment back`,
      body: [
        `A week later Alice spots £86 at a shop she has never visited. Her card details were stolen. She tells her bank, which refunds her and sends a <b>chargeback</b> through the network: the money is pulled back from the shop’s bank, which can claim it from the shop.`,
        `The network’s rules decide who carries the loss, and they favour whoever used the stronger checks. A shop that skipped them usually pays. That is how the system pushes everyone towards chips, PINs and the online checks later in this module.`,
      ],
      changes: [`~ money flowing back, the other way`],
      metrics: { elapsed: `a week later`, moneyMoved: `pulled back from the shop` },
      scene: {
        entities: {
          ...Nd({
            till: { state: `declined`, text: `−£86`, label: `A shop’s terminal`, labelIcon: `store` },
            acq: { label: [`Shop’s`, `bank`] },
            alice: { tags: [Dd(`“not me”`, `red`, `alert`)] },
          }),
          card: Vd(
            `A chargeback`,
            [
              `! £86 at a shop Alice never visited`,
              `+ her bank refunds her`,
              `+ the money is pulled back from the shop’s bank`,
              `# the shop pays if it skipped the checks`,
            ],
            `undo`,
          ),
        },
        links: Id,
        flows: [{ route: [`ta`, `an`, `ni`], kind: `cash`, caption: `£86 back`, rate: 0.3 }],
      },
    },
    {
      short: `June 2018`,
      chapter: `insight`,
      title: `When the network stumbled`,
      body: [
        `From 2:35 p.m. on 1 June 2018, Visa card payments across Europe failed for just over ten hours. A rare, partial failure of a switch in Visa Europe’s main data centre stopped the backup switch from taking over. Of 51.2 million payments attempted, 5.2 million failed; in the UK, 2.4 million of 27.6 million.`,
        `Nobody attacked anything. One faulty piece of hardware stopped millions of people paying for shopping and petrol, because the whole loop runs through a few networks.`,
      ],
      metrics: { elapsed: `1 June 2018`, moneyMoved: `none: payments refused` },
      scene: {
        entities: {
          ...Nd({
            till: { state: `declined`, text: `Declined` },
            net: { tags: [Dd(`one switch partly failed`, `red`, `alert`)] },
          }),
          card: Vd(
            `Visa Europe, 1 June 2018`,
            [
              `! a switch in the main data centre partly failed`,
              `! so the backup switch never took over`,
              `! 5.2 million of 51.2 million payments failed`,
              `# just over ten hours; no attacker`,
            ],
            `alert`,
          ),
        },
        links: Id,
        flows: [
          { route: [`ta`, `an`], kind: `card`, caption: `£4.20?`, rate: 0.4 },
          { route: [`na`, `at`], kind: `letter`, caption: `no answer`, rate: 0.4 },
        ],
      },
    },
    {
      short: `Fraud scores`,
      chapter: `insight`,
      title: `A score in milliseconds`,
      body: [
        `The “nothing looks odd” check is a <b>fraud score</b>. Software compares each payment with Alice’s habits and with patterns seen across millions of cards: a coffee in her town scores low; ten gift cards bought abroad at 3 a.m. score high and get declined or questioned.`,
        `Machine learning has done this for years. Visa says its technology, AI included, helped block $40 billion of fraud in its 2023 financial year alone. Criminals adapt in turn, which is why the scores are retrained constantly.`,
      ],
      metrics: { elapsed: `about 2 s`, moneyMoved: `held at Alice’s bank` },
      scene: {
        entities: {
          ...Nd({ till: { state: ``, text: `Approved` }, iss: { tags: [Dd(`fraud score: low`, `green`, `gauge`)] } }),
          card: Vd(
            `Two payments, two scores`,
            [
              `+ coffee, Alice’s town, lunchtime: low`,
              `! 10 gift cards, abroad, 3 a.m.: high`,
              `# a high score: declined or questioned`,
            ],
            `gauge`,
          ),
        },
        links: Id,
        flows: [Rd(), zd(`approved`)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `A card payment is two journeys. In about two seconds an authorisation request goes from the terminal to the café’s bank, the card network and Alice’s bank, which checks the chip’s code, her balance and a fraud score before saying yes. A day or two later, clearing and settlement move the money, less fees. Chargebacks pull it back when a payment wasn’t hers.`,
        `The scorecard: the chip’s secret key is far too long to guess. Chips also carry RSA certificates, which a large quantum computer could forge, so that part would need replacing. One hardware fault stopped millions of payments in 2018. Scammers can still talk people into paying, and AI now scores fraud on the banks’ side while helping criminals on the other.`,
      ],
      metrics: { elapsed: `next day`, moneyMoved: `paid to the café` },
      scene: {
        entities: { ...Nd({ till: { state: ``, text: `Approved` } }), card: Hd },
        links: Id,
        flows: [Rd(), zd()],
      },
    },
  ],
};

var Wd = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Gd = (e = {}) => S(0, -6, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var Kd = (e = {}) => C(-9, -7, `card`, { label: `Alice’s card`, labelIcon: `creditCard`, state: `stripe`, ...e });

var qd = (e = {}) =>
  C(0, 0, `terminal`, { label: `Shop terminal`, labelIcon: `store`, state: `idle`, text: `£30.00`, ...e });

var Jd = (e = {}) => C(0, 14, `bank`, { label: `Alice’s bank`, labelIcon: `landmark`, ...e });

var Yd = (e = {}) => S(12, 0, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var Xd = (e = {}) =>
  C(12, 7, `terminal`, { label: `Another shop`, labelIcon: `store`, state: `idle`, text: `£900`, ...e });

var Zd = (e = {}) => ({
  alice: Gd(e.alice),
  plastic: Kd(e.plastic),
  till: qd(e.till),
  iss: Jd(e.iss),
  ...(e.mal ? { mal: Yd(e.mal === !0 ? {} : e.mal), till2: Xd(e.till2) } : {}),
});

var Qd = {
  pay: _(`alice`, `till`, [`alice`, [0, -1.6], `till`]),
  up: _(`till`, `iss`, [`till`, [0.8, 0], [0.8, 14], `iss`]),
  down: _(`iss`, `till`, [`iss`, [-0.8, 14], [-0.8, 0], `till`]),
  skim: _(`till`, `mal`, [`till`, [12, 0], `mal`], { style: `dashed` }),
  use: _(`mal`, `till2`, [`mal`, [12, 7], `till2`]),
  up2: _(`till2`, `iss`, [`till2`, [12, 7.8], [4.4, 7.8], [4.4, 14], `iss`]),
  down2: _(`iss`, `till2`, [`iss`, [2.8, 14], [2.8, 6.2], [12, 6.2], `till2`]),
};

var $d = { pay: Qd.pay, up: Qd.up, down: Qd.down };

var ef = { ...$d, skim: Qd.skim, use: Qd.use, up2: Qd.up2, down2: Qd.down2 };

var tf = (e = `the stripe’s data`) => ({ route: [`pay`], kind: `card`, caption: e, rate: 0.5 });

var nf = (e = `card data, £30`) => ({ route: [`up`], kind: `card`, caption: e, rate: 0.5 });

var rf = (e = `approved`) => ({ route: [`down`], kind: `letter`, caption: e, rate: 0.5 });

var af = (e = `a copy`) => ({ route: [`skim`], kind: `tampered`, caption: e, rate: 0.5 });

var of = (e = `Alice’s card data, £900`) => ({ route: [`use`, `up2`], kind: `tampered`, caption: e, rate: 0.4 });

var sf = (e = `approved`) => ({ route: [`down2`], kind: `letter`, caption: e, rate: 0.5 });

var cf = (e = `code doesn’t check`) => ({ route: [`down2`], kind: `letter`, caption: e, rate: 0.5 });

var lf = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var uf = x({ x: 0, y: 0 }, `Scorecard: chip cards`, [], {
  icon: `creditCard`,
  chart: `score`,
  rows: [
    { label: `Brute force (the chip’s key is far too long)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (the chip’s RSA certificates)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (predictable numbers, PIN bypass)`, icon: `bug`, verdict: `bends` },
    { label: `People (a hidden camera still sees a PIN)`, icon: `users`, verdict: `bends` },
    { label: `AI (no shortcut to the key)`, icon: `bot`, verdict: `holds` },
  ],
});

var df = {
  id: `stripe-to-chip`,
  title: `From Stripe to Chip`,
  summary: `Skimmers, RAM scrapers and the one-time code that ended card cloning in shops.`,
  minutes: 12,
  level: `intermediate`,
  metrics: [`cardSends`, `copyWorks`],
  legend: [`card`, `tampered`, `letter`],
  goals: [
    { text: `Why a magnetic stripe is easy to copy`, step: 2 },
    { text: `How a chip proves it is the real card`, step: 5 },
    { text: `Where the fraud went next`, step: 7 },
    { text: `The gaps researchers found in chips`, step: 8 },
  ],
  steps: [
    {
      short: `The stripe`,
      chapter: `setup`,
      title: `A stripe says the same thing every time`,
      body: [
        `The black stripe on the back of a card is a strip of magnetic tape, like an old cassette. It holds the card number, the expiry date and a short check code, written once when the card was made.`,
        `Every swipe reads exactly the same bytes. The terminal sends them to Alice’s bank, the bank sees the right number and code, and says yes.`,
      ],
      metrics: { cardSends: `the same data every time`, copyWorks: `—` },
      scene: {
        entities: {
          ...Zd(),
          card: lf(
            `What the stripe holds`,
            [`= card number`, `= expiry date`, `= a short check code`, `# written once; read the same way every time`],
            `creditCard`,
          ),
        },
        links: $d,
        flows: [tf(), nf(), rf()],
      },
    },
    {
      short: `Skimmers`,
      chapter: `problem`,
      title: `A copy is as good as the card`,
      body: [
        `A <b>skimmer</b> is a fake card slot fitted over the real one. Alice’s card passes through it on the way in, and it records the stripe. A tiny camera or a fake keypad catches her PIN.`,
        `Mallory writes the recorded data onto a blank card. Because the stripe never changes, the copy is perfect: to the bank, Mallory’s card and Alice’s card are the same card.`,
      ],
      changes: [`+ a skimmer on the slot`, `+ Mallory, with a copy`],
      metrics: { cardSends: `the same data every time`, copyWorks: `yes` },
      scene: {
        entities: {
          ...Zd({
            mal: { tags: [Wd(`a copied card`, `red`, `creditCard`)] },
            till: { state: `skimmer` },
            till2: { state: ``, text: `Approved` },
          }),
          card: lf(
            `Skimming`,
            [
              `! a fake slot records the stripe`,
              `! a hidden camera records the PIN`,
              `! the data is written onto a blank card`,
              `# the bank can’t tell copy from original`,
            ],
            `layers`,
          ),
        },
        links: ef,
        flows: [tf(), af(`stripe + PIN`), of(), sf()],
      },
    },
    {
      short: `Target, 2013`,
      chapter: `insight`,
      title: `Skimming the tills themselves`,
      body: [
        `Criminals who get into a shop’s network don’t need a skimmer. In late 2013 attackers put malware on Target’s checkout tills in the US. It read card data from the tills’ memory in the moment before it was sent on, a <b>RAM scraper</b>. About 40 million cards were taken between 27 November and 15 December.`,
        `In 2014 Home Depot lost about 56 million cards the same way. Every copy worked, because a stripe carries nothing that changes.`,
      ],
      metrics: { cardSends: `the same data every time`, copyWorks: `yes` },
      scene: {
        entities: {
          ...Zd({
            mal: { tags: [Wd(`40 million cards`, `red`, `creditCard`)] },
            till: { pwned: 1, state: ``, text: `Approved` },
          }),
          card: lf(
            `Target, 2013`,
            [
              `! malware on checkout tills`,
              `! card data read from memory`,
              `! about 40 million cards, 27 Nov to 15 Dec`,
              `# Home Depot, 2014: about 56 million`,
            ],
            `store`,
          ),
        },
        links: ef,
        flows: [tf(), nf(), af(`card data from memory`), of(`copied card, £900`), sf()],
      },
    },
    {
      short: `The chip`,
      chapter: `technique`,
      title: `A computer with a secret`,
      body: [
        `The gold square on a card is a tiny computer. When Alice’s bank made the card, it put a <b>secret key</b> inside that only the chip and the bank know.`,
        `The chip is built so the key can’t be read out: there is no command that returns it, and the hardware resists being opened. The chip only ever uses the key to work things out, which is the idea behind the whole design.`,
      ],
      changes: [`~ Alice’s card: the chip side`],
      metrics: { cardSends: `—`, copyWorks: `—` },
      scene: {
        entities: {
          ...Zd({
            plastic: { state: `chip`, text: `•••• 4417`, tags: [Wd(`a key it never reveals`, `green`, `key`)] },
          }),
          card: lf(
            `Inside the chip`,
            [
              `+ a secret key, shared only with Alice’s bank`,
              `+ no command reads the key out`,
              `+ hardware that resists being opened`,
              `# it uses the key; it never shows it`,
            ],
            `cpu`,
          ),
        },
        links: $d,
        flows: [],
      },
    },
    {
      short: `A one-time code`,
      chapter: `technique`,
      title: `A fresh code for every payment`,
      body: [
        `When Alice pays, the terminal sends the chip a random number it has just picked, called the <b>unpredictable number</b>. The chip mixes the amount, the date, that number and its own payment counter with the secret key, and produces a short code, the <b>cryptogram</b>.`,
        `Alice’s bank, which knows the key, does the same sum. If the codes match, the payment came from the real chip, for this amount, today.`,
      ],
      changes: [`+ a cryptogram with every payment`],
      metrics: { cardSends: `a one-time code`, copyWorks: `—` },
      scene: {
        entities: {
          ...Zd({ plastic: { state: `chip`, text: `•••• 4417` }, till: { state: ``, text: `Approved` } }),
          card: lf(
            `Payment 42`,
            [
              `= amount: £30.00 · date: today`,
              `= terminal’s random number: 5281`,
              `= the chip’s counter: 41 → 42`,
              `+ all mixed with the key: code A7F3…`,
              `# the bank redoes the sum and compares`,
            ],
            `key`,
          ),
        },
        links: $d,
        flows: [tf(`a one-time code`), nf(`card, £30, code A7F3…`), rf(`codes match`)],
      },
    },
    {
      short: `Copies fail`,
      chapter: `insight`,
      title: `Why a copy is useless`,
      body: [
        `Suppose Mallory records everything Alice’s chip sent. Next time a terminal will pick a different random number and the counter will have moved on, so yesterday’s code is wrong for today’s payment. Without the key, Mallory can’t make a new one.`,
        `Copying a chip card’s data gets Mallory only the number and expiry date, and a chip transaction needs more than that.`,
      ],
      metrics: { cardSends: `a one-time code`, copyWorks: `no` },
      scene: {
        entities: {
          ...Zd({
            plastic: { state: `chip`, text: `•••• 4417` },
            mal: { tags: [Wd(`yesterday’s code`, `paper`, `key`)] },
            till2: { state: `declined`, text: `Declined` },
          }),
          card: lf(
            `Mallory replays a code`,
            [
              `= terminal’s number now: 9036, not 5281`,
              `= the counter now: 43, not 42`,
              `! the old code A7F3… doesn’t match`,
              `# no key, no new code`,
            ],
            `ban`,
          ),
        },
        links: ef,
        flows: [tf(`a one-time code`), af(`a used code`), of(`the old code, £900`), cf()],
      },
    },
    {
      short: `Fraud moves`,
      chapter: `insight`,
      title: `Fraud moves online`,
      body: [
        `The UK made chip and PIN the norm on 14 February 2006. Losses to counterfeit cards fell from their peak of £169.8 million in 2008 to £4.7 million in 2025.`,
        `Criminals moved to where no chip is asked for: online shops, where a card is just a number typed into a form. UK <b>card-not-present</b> fraud reached £423.5 million in 2025, the largest kind of card fraud. Paying Online covers how shops and banks fight back there.`,
      ],
      metrics: { cardSends: `a one-time code`, copyWorks: `no` },
      scene: {
        entities: {
          ...Zd({ plastic: { state: `chip`, text: `•••• 4417` } }),
          card: x({ x: 0, y: 0 }, `UK card fraud losses`, [], {
            icon: `chart`,
            chart: `bars`,
            bars: [
              { label: `Counterfeit, 2008 (peak)`, to: 0.38, tone: `amber`, note: `£169.8m` },
              { label: `Counterfeit, 2025`, to: 0.012, tone: `green`, note: `£4.7m` },
              { label: `Card not present, 2008`, to: 0.73, tone: `amber`, note: `£328.4m` },
              { label: `Card not present, 2025`, to: 0.94, tone: `red`, note: `£423.5m`, bold: !0 },
            ],
          }),
        },
        links: $d,
        flows: [tf(`a one-time code`), nf(`card, £30, code`), rf(`codes match`)],
      },
    },
    {
      short: `Pre-play`,
      chapter: `problem`,
      title: `When the random number isn’t`,
      body: [
        `The design relies on the terminal’s number being unpredictable. In 2012 researchers at Cambridge found ATMs and terminals whose “unpredictable” numbers were nothing of the sort: some simply counted up.`,
        `With a few moments’ access to a card, a crook could ask the chip for codes for the numbers that machine would pick later, and play them back in the right order. They called it the <b>pre-play attack</b>. The fix is a terminal with a real random number generator.`,
      ],
      metrics: { cardSends: `a code for a guessed number`, copyWorks: `on weak terminals` },
      scene: {
        entities: {
          ...Zd({
            plastic: { state: `chip`, text: `•••• 4417` },
            mal: { tags: [Wd(`codes for 0001, 0002, 0003…`, `red`, `key`)] },
            till2: { state: ``, text: `No. 0002` },
          }),
          card: lf(
            `Chip and Skim, 2012`,
            [
              `! some terminals’ numbers were counters`,
              `! codes could be collected in advance`,
              `+ fix: a real random number generator`,
              `# Bond, Choudary, Murdoch, Skorobogatov, Anderson`,
            ],
            `refresh`,
          ),
        },
        links: ef,
        flows: [af(`codes for future numbers`), of(`code for 0002`), sf()],
      },
    },
    {
      short: `PIN bypass`,
      chapter: `problem`,
      title: `Telling each side a different story`,
      body: [
        `In 2010 the same Cambridge group showed a stolen card used without its PIN. A small device between the card and the terminal answered the PIN check itself: it told the terminal “PIN correct” and never asked the card.`,
        `The chip believed the payment had used a signature, the terminal believed the PIN was right, and the receipt said the PIN had been verified. The fix is for the bank to check the chip’s own report of how the payment was verified, which travels inside the cryptogram.`,
      ],
      metrics: { cardSends: `a one-time code`, copyWorks: `a stolen card, any PIN` },
      scene: {
        entities: {
          ...Zd({
            plastic: { state: `chip`, text: `•••• 4417` },
            mal: { tags: [Wd(`“PIN correct”`, `red`, `keyboard`)] },
            till2: { state: ``, text: `PIN OK` },
          }),
          card: lf(
            `Chip and PIN is broken, 2010`,
            [
              `! a device sits between card and terminal`,
              `! terminal hears: PIN correct`,
              `! chip hears: no PIN needed`,
              `+ fix: the bank checks the chip’s own report`,
            ],
            `split`,
          ),
        },
        links: ef,
        flows: [of(`stolen card, wrong PIN`), sf()],
      },
    },
    {
      short: `In the wild`,
      chapter: `insight`,
      title: `A second chip, glued on`,
      body: [
        `Criminals in France did exactly this. They built about 40 forged cards from stolen ones, each with a second chip hidden under the first that answered “PIN correct” to any PIN. Banks spotted the fraud in May 2011, when the first arrest was made; more followed.`,
        `The cards were used for about 7,000 payments worth just under €600,000. Forensic experts later X-rayed them and published how they worked, by which time banks had added the check that catches them.`,
      ],
      metrics: { cardSends: `a one-time code`, copyWorks: `a stolen card, any PIN` },
      scene: {
        entities: {
          ...Zd({
            plastic: { state: `chip`, text: `•••• 4417` },
            mal: { tags: [Wd(`40 doctored cards`, `red`, `creditCard`)] },
            till2: { state: ``, text: `PIN OK` },
          }),
          card: lf(
            `France, 2011`,
            [
              `! about 40 forged cards, a second chip inside`,
              `! the extra chip answered “PIN correct”`,
              `! about 7,000 payments, under €600,000`,
              `# first arrest May 2011; cards X-rayed`,
            ],
            `scan`,
          ),
        },
        links: ef,
        flows: [of(`doctored card, £900`), sf()],
      },
    },
    {
      short: `The stripe lingers`,
      chapter: `tradeoff`,
      title: `The stripe that won’t go away`,
      body: [
        `A chip card still has a stripe, so it works in places that only take stripes. And if a chip “fails”, many terminals fall back to swiping. Each fallback is a door for a copied stripe, so skimmers kept working wherever stripes were accepted.`,
        `The stripe is finally going. Mastercard stopped requiring stripes on new cards in Europe from 2024, plans to issue no new striped cards from 2029, and to have none left by 2033.`,
      ],
      metrics: { cardSends: `a one-time code, or a stripe`, copyWorks: `where stripes still work` },
      scene: {
        entities: {
          ...Zd({
            plastic: { state: `stripe` },
            mal: { tags: [Wd(`a copied stripe`, `red`, `creditCard`)] },
            till2: { state: ``, text: `Swipe OK` },
          }),
          card: lf(
            `Why stripes lasted`,
            [
              `! a chip “failure” falls back to the stripe`,
              `! some places only take stripes`,
              `+ Mastercard: no stripe needed in Europe from 2024`,
              `+ Mastercard: no stripes at all by 2033`,
            ],
            `creditCard`,
          ),
        },
        links: ef,
        flows: [of(`copied stripe, £900`), sf()],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `A magnetic stripe sends the same data every time, so skimmers and RAM scrapers could copy cards by the million, as at Target in 2013. A chip keeps a key it never reveals and signs each payment with a one-time cryptogram over the amount, a counter and the terminal’s random number, so a copy fails. Fraud moved online, where no chip is asked for.`,
        `The scorecard: the chip’s key is far too long to guess, though its RSA certificates would need replacing against a quantum computer. Predictable terminal numbers and the PIN bypass were real bugs. A hidden camera still catches PINs, and nothing about AI gives a shortcut to the key.`,
      ],
      metrics: { cardSends: `a one-time code`, copyWorks: `no` },
      scene: {
        entities: {
          ...Zd({ plastic: { state: `chip`, text: `•••• 4417` }, till: { state: ``, text: `Approved` } }),
          card: uf,
        },
        links: $d,
        flows: [tf(`a one-time code`), nf(`card, £30, code`), rf(`codes match`)],
      },
    },
  ],
};

var ff = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var pf = (e = {}) => S(0, -6, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var mf = (e = {}) =>
  C(-9, -7, `card`, { label: `Alice’s card`, labelIcon: `creditCard`, state: `chip`, text: `•••• 4417`, ...e });

var hf = (e = {}) =>
  C(-9, -7, `phone`, { label: `Alice’s phone`, labelIcon: `smartphone`, state: `wallet`, text: `•••• 8812`, ...e });

var gf = (e = {}) =>
  C(0, 0, `terminal`, { label: `Café terminal`, labelIcon: `coffee`, state: `tap`, text: `£3.50`, ...e });

var _f = (e = {}) => C(0, 14, `bank`, { label: `Alice’s bank`, labelIcon: `landmark`, ...e });

var vf = (e = {}) => S(5, -5, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var yf = (e = {}) =>
  C(12, 2, `phone`, { label: `Relay phone`, labelIcon: `radio`, state: `alert`, text: `relaying`, ...e });

var bf = (e = {}) =>
  C(12, 7, `terminal`, { label: `Another shop`, labelIcon: `store`, state: `tap`, text: `£95.00`, ...e });

var xf = (e = {}) => ({
  alice: pf(e.alice),
  ...(e.phone ? { wallet: hf(e.phone === !0 ? {} : e.phone) } : { plastic: mf(e.plastic) }),
  ...(e.mal ? {} : { till: gf(e.till) }),
  iss: _f(e.iss),
  ...(e.field ? { field: ee(0, -3, 3.4, { n: 2, tone: `teal` }) } : {}),
  ...(e.mal ? { mal: vf(e.mal === !0 ? {} : e.mal), relay: yf(e.relay), till2: bf(e.till2) } : {}),
});

var Sf = {
  tap: _(`alice`, `till`, [`alice`, [0, -1.6], `till`]),
  up: _(`till`, `iss`, [`till`, [0.8, 0], [0.8, 14], `iss`]),
  down: _(`iss`, `till`, [`iss`, [-0.8, 14], [-0.8, 0], `till`]),
  lean: _(`alice`, `mal`, [`alice`, [5, -6], `mal`], { style: `dashed` }),
  fwd: _(`mal`, `relay`, [`mal`, [12, -5], `relay`], { style: `dashed` }),
  tap2: _(`relay`, `till2`, [`relay`, [12, 5.4], `till2`]),
  up2: _(`till2`, `iss`, [`till2`, [12, 7.8], [4.4, 7.8], [4.4, 14], `iss`]),
  down2: _(`iss`, `till2`, [`iss`, [2.8, 14], [2.8, 6.2], [12, 6.2], `till2`]),
};

var Cf = { tap: Sf.tap, up: Sf.up, down: Sf.down };

var wf = { lean: Sf.lean, fwd: Sf.fwd, tap2: Sf.tap2, up2: Sf.up2, down2: Sf.down2 };

var Tf = (e = `one-time code`) => ({ route: [`tap`], kind: `card`, caption: e, rate: 0.5 });

var Ef = (e = `card, £3.50, code`) => ({ route: [`up`], kind: `card`, caption: e, rate: 0.5 });

var Df = (e = `approved`) => ({ route: [`down`], kind: `letter`, caption: e, rate: 0.5 });

var Of = (e = `Alice’s card’s answers`) => ({
  route: [`lean`, `fwd`, `tap2`],
  kind: `tampered`,
  caption: e,
  rate: 0.36,
});

var kf = (e = `card, £95, a genuine code`) => ({ route: [`up2`], kind: `card`, caption: e, rate: 0.45 });

var Af = (e = `approved`) => ({ route: [`down2`], kind: `letter`, caption: e, rate: 0.45 });

var jf = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Mf = x({ x: 0, y: 0 }, `Scorecard: tap to pay`, [], {
  icon: `nfc`,
  chart: `score`,
  rows: [
    { label: `Brute force (the key and tokens are unguessable)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (the same RSA certificates as chips)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (Express Transit relay, 2021)`, icon: `bug`, verdict: `bends` },
    { label: `People (a found card taps until the PIN check)`, icon: `users`, verdict: `bends` },
    { label: `AI (no shortcut to the key)`, icon: `bot`, verdict: `holds` },
  ],
});

var Nf = {
  id: `contactless`,
  title: `Tap to Pay & Wallets`,
  summary: `NFC, relay attacks and the tokens inside phone wallets.`,
  minutes: 12,
  level: `intermediate`,
  metrics: [`readFrom`, `terminalGets`],
  legend: [`card`, `tampered`, `letter`],
  goals: [
    { text: `Why tapping is as safe as inserting, and where it isn’t`, step: 2 },
    { text: `How a relay attack stretches a few centimetres`, step: 6 },
    { text: `What a phone wallet sends instead of your card number`, step: 9 },
  ],
  steps: [
    {
      short: `A tap`,
      chapter: `setup`,
      title: `Payment by radio`,
      body: [
        `Alice taps her card on the café’s terminal. The terminal gives off a weak radio field at 13.56 MHz, the frequency known as <b>NFC</b>, which reaches only a few centimetres.`,
        `The card has no battery. The field itself powers its chip for the moment it’s close enough, and the two talk by radio instead of through metal contacts.`,
      ],
      metrics: { readFrom: `a few cm`, terminalGets: `Alice’s real card number` },
      scene: {
        entities: {
          ...xf({ field: !0 }),
          card: jf(
            `Contactless, briefly`,
            [
              `= radio at 13.56 MHz (NFC)`,
              `= range: a few centimetres`,
              `= the terminal’s field powers the chip`,
              `# no battery in the card`,
            ],
            `nfc`,
          ),
        },
        links: Cf,
        flows: [Tf(), Ef(), Df()],
      },
    },
    {
      short: `The same chip`,
      chapter: `technique`,
      title: `The same one-time code`,
      body: [
        `A tap runs the same protocol as putting the card in the slot. The terminal sends its random number, the chip mixes it with the amount, its counter and its secret key, and the bank checks the resulting code.`,
        `So tapping inherits the chip’s strength: recording a tap gives Mallory a code that is useless for the next payment, exactly as in From Stripe to Chip.`,
      ],
      metrics: { readFrom: `a few cm`, terminalGets: `Alice’s real card number` },
      scene: {
        entities: {
          ...xf({ field: !0, till: { state: ``, text: `Approved` } }),
          card: jf(
            `A tap`,
            [
              `= terminal’s random number: 7140`,
              `= the chip’s counter: 87 → 88`,
              `+ a one-time code from the secret key`,
              `# the same check as card-in-slot`,
            ],
            `key`,
          ),
        },
        links: Cf,
        flows: [Tf(), Ef(), Df(`codes match`)],
      },
    },
    {
      short: `No PIN`,
      chapter: `tradeoff`,
      title: `No PIN, up to a limit`,
      body: [
        `A tap skips the PIN to keep queues moving. In the UK the limit rose from £45 to £100 on 15 October 2021. Since March 2026 the regulator has let banks with strong fraud checks set their own limits, though most have kept £100. After a run of taps the card asks for its PIN anyway: the old rule was five taps in a row or £300 in total.`,
        `The limit is a deliberate trade: a little risk for a lot of speed, with the bank refunding fraud the cardholder didn’t cause.`,
      ],
      metrics: { readFrom: `a few cm`, terminalGets: `Alice’s real card number` },
      scene: {
        entities: {
          ...xf({
            field: !0,
            till: { state: ``, text: `Approved` },
            alice: { tags: [ff(`no PIN: £3.50`, `green`, `nfc`)] },
          }),
          card: jf(
            `UK contactless rules`,
            [
              `= no PIN up to £100 (from 15 October 2021)`,
              `= before that: £45`,
              `+ since March 2026: banks may set their own`,
              `+ a PIN after a run of taps`,
              `# a little risk, traded for speed`,
            ],
            `scale`,
          ),
        },
        links: Cf,
        flows: [Tf(), Ef(), Df()],
      },
    },
    {
      short: `A lost card`,
      chapter: `problem`,
      title: `Whoever holds it can tap`,
      body: [
        `If Alice drops her card, whoever picks it up can tap it for small amounts without knowing her PIN, until the card insists on the PIN or Alice reports it.`,
        `That’s why banking apps let you freeze a card in seconds, and why a card asks for its PIN after a run of taps. Neither stops the first few payments; both stop the hundredth.`,
      ],
      changes: [`~ the card in someone else’s hand`],
      metrics: { readFrom: `a few cm`, terminalGets: `Alice’s real card number` },
      scene: {
        entities: {
          ...xf({
            field: !0,
            alice: { label: `Someone else`, labelIcon: `user`, who: `neutral` },
            plastic: { tags: [ff(`found on the pavement`, `amber`, `alert`)] },
            till: { state: ``, text: `Approved` },
          }),
          card: jf(
            `A found card`,
            [
              `! taps work without the PIN`,
              `! until a PIN is asked for`,
              `+ freeze it in the app in seconds`,
              `+ the bank refunds the payments`,
            ],
            `alert`,
          ),
        },
        links: Cf,
        flows: [Tf(), Ef(`card, £22, code`), Df()],
      },
    },
    {
      short: `Relay`,
      chapter: `problem`,
      title: `Stretching a few centimetres`,
      body: [
        `Mallory can’t copy the chip, but she can borrow it. She stands next to Alice on a busy train with a reader close to Alice’s bag. An accomplice down the street holds a phone to a shop’s terminal, and the two devices forward every radio message between them over the internet.`,
        `The terminal thinks the card is in front of it. The card thinks it is talking to a terminal. It works out a genuine one-time code for the accomplice’s payment, and the bank approves it. This is a <b>relay attack</b>.`,
      ],
      changes: [`+ Mallory beside Alice`, `+ a relay phone at another shop`],
      metrics: { readFrom: `anywhere (relayed)`, terminalGets: `Alice’s real card number` },
      scene: {
        entities: {
          ...xf({ mal: !0, till2: { state: ``, text: `Approved` } }),
          card: jf(
            `A relay`,
            [
              `! a reader near the card`,
              `! a phone at a distant terminal`,
              `! every message forwarded between them`,
              `# the card makes a genuine code for the wrong payment`,
            ],
            `radio`,
          ),
        },
        links: wf,
        flows: [Of(), kf(), Af()],
      },
    },
    {
      short: `Shown in 2007`,
      chapter: `insight`,
      title: `An old idea`,
      body: [
        `Relays aren’t new. In 2007 Saar Drimer and Steven Murdoch at Cambridge relayed a chip-and-PIN payment: a card in one place paid at a terminal somewhere else, with the cardholder none the wiser.`,
        `Copying a secret is hard, but carrying a conversation further than its designers expected is easy. Any protocol that trusts “close enough to talk” as proof of being close has the same problem.`,
      ],
      metrics: { readFrom: `anywhere (relayed)`, terminalGets: `Alice’s real card number` },
      scene: {
        entities: {
          ...xf({ mal: !0, till2: { state: ``, text: `Approved` } }),
          card: jf(
            `Drimer and Murdoch, 2007`,
            [
              `! a chip-and-PIN payment, relayed`,
              `! card in one place, terminal in another`,
              `+ their fix: distance bounding, timing the replies`,
              `# close enough to talk ≠ close`,
            ],
            `radio`,
          ),
        },
        links: wf,
        flows: [Of(), kf(), Af()],
      },
    },
    {
      short: `Timing`,
      chapter: `technique`,
      title: `Timing the answer`,
      body: [
        `Radio travels about 30 centimetres in a nanosecond. A card a few centimetres away answers a quick challenge almost instantly; forwarding the challenge across a city and back adds delays a terminal can measure.`,
        `So newer protocols time a challenge and answer, a technique called <b>distance bounding</b>. If the reply is too slow, the terminal treats the card as too far away and refuses.`,
      ],
      changes: [`~ the terminal times the card’s reply`],
      metrics: { readFrom: `a few cm, timed`, terminalGets: `Alice’s real card number` },
      scene: {
        entities: {
          ...xf({ mal: !0, till2: { state: `declined`, text: `Too slow` } }),
          card: jf(
            `Distance bounding`,
            [
              `= radio: about 30 cm a nanosecond`,
              `+ a card in reach: answers almost at once`,
              `! a relay across town: answers late`,
              `# too slow: refused`,
            ],
            `timer`,
          ),
        },
        links: wf,
        flows: [Of(`late answers`), { route: [`down2`], kind: `letter`, caption: `refused`, rate: 0.45 }],
      },
    },
    {
      short: `Express Transit`,
      chapter: `insight`,
      title: `A locked phone, £1,000`,
      body: [
        `Phone wallets have an <b>Express Transit</b> mode, so you can pass a ticket barrier without unlocking your phone. In 2021 researchers at the Universities of Birmingham and Surrey showed that, with a Visa card in Apple Pay, a relay could pretend to be a barrier and then make a locked iPhone pay a shop.`,
        `They took £1,000 from their own locked phone in a demonstration. It needed the phone to be close to the attacker’s reader, as in any relay. Mastercard cards and Samsung Pay didn’t fall for the same trick; with Visa in Apple Pay, the shortcut for barriers had opened a gap for shops.`,
      ],
      metrics: { readFrom: `anywhere (relayed)`, terminalGets: `a token` },
      scene: {
        entities: {
          ...xf({
            phone: { state: `passkey`, glyph: `lock`, text: `locked` },
            mal: !0,
            relay: { text: `“a barrier”` },
            till2: { state: ``, text: `£1,000` },
          }),
          card: jf(
            `Express Transit relay, 2021`,
            [
              `! Apple Pay, Visa card, Express Transit mode on`,
              `! a relay posed as a ticket barrier`,
              `! a locked iPhone paid £1,000`,
              `# Birmingham and Surrey researchers`,
            ],
            `smartphone`,
          ),
        },
        links: wf,
        flows: [Of(`“transit” answers`), kf(`token, £1,000`), Af()],
      },
    },
    {
      short: `Tokens`,
      chapter: `technique`,
      title: `A phone doesn’t send your card number`,
      body: [
        `When Alice adds her card to a phone wallet, her bank and the card network issue a <b>token</b>: a different 16-digit number that stands in for her card on that phone only. Apple keeps it in a separate chip, the Secure Element; the real card number isn’t stored on the phone at all.`,
        `The terminal and the shop see only the token. If the shop is hacked, the stolen tokens don’t work on any other phone or in any online checkout. The network swaps the token back for the real number on its way to Alice’s bank.`,
      ],
      changes: [`~ Alice pays with her phone`],
      metrics: { readFrom: `a few cm`, terminalGets: `a token` },
      scene: {
        entities: {
          ...xf({
            phone: !0,
            field: !0,
            till: { state: ``, text: `Approved` },
            iss: { tags: [ff(`token 8812 = card 4417`, `green`, `key`)] },
          }),
          card: jf(
            `Card number vs token`,
            [
              `= Alice’s card: •••• 4417 (never on the phone)`,
              `+ phone’s token: •••• 8812`,
              `+ works only from that phone`,
              `# the network maps the token back`,
            ],
            `wallet`,
          ),
        },
        links: Cf,
        flows: [Tf(`token + one-time code`), Ef(`token, £3.50, code`), Df()],
      },
    },
    {
      short: `Face or finger`,
      chapter: `technique`,
      title: `The phone checks who you are`,
      body: [
        `Before a phone wallet pays, it asks for Alice’s face, fingerprint or passcode. That check happens on the phone, and the phone tells the terminal it was done.`,
        `Because the phone has verified Alice, UK phone payments aren’t held to the £100 card limit. A thief who picks up Alice’s locked phone can’t tap it the way they could tap her lost card.`,
      ],
      metrics: { readFrom: `a few cm`, terminalGets: `a token` },
      scene: {
        entities: {
          ...xf({ phone: { state: `passkey`, text: `Pay £140?` }, field: !0, till: { state: ``, text: `Approved` } }),
          card: jf(
            `A wallet payment`,
            [
              `+ Alice’s face or fingerprint, on the phone`,
              `+ the phone reports: owner verified`,
              `+ no £100 limit for verified phone payments`,
              `# a found phone, locked, won’t pay`,
            ],
            `fingerprint`,
          ),
        },
        links: Cf,
        flows: [Tf(`token + “verified”`), Ef(`token, £140, code`), Df()],
      },
    },
    {
      short: `How much fraud`,
      chapter: `insight`,
      title: `Small, and watched`,
      body: [
        `Contactless fraud exists but is a small slice of contactless spending: in the first half of 2025 UK Finance put it at 1.2p in every £100. Much of it comes from lost and stolen cards used for small amounts before they’re blocked.`,
        `Relay attacks are real but awkward: the thief has to be within a few centimetres of the card at the same moment the accomplice is at a till. The protections stack up: one-time codes, limits, PIN checks after a run, tokens and the phone’s own lock.`,
      ],
      metrics: { readFrom: `a few cm`, terminalGets: `a token` },
      scene: {
        entities: {
          ...xf({ phone: !0, field: !0, till: { state: ``, text: `Approved` } }),
          card: jf(
            `Layers on a tap`,
            [
              `= UK contactless fraud: 1.2p per £100 (H1 2025)`,
              `+ a one-time code every payment`,
              `+ a limit without a PIN, then a PIN`,
              `+ tokens and the phone’s lock`,
            ],
            `layers`,
          ),
        },
        links: Cf,
        flows: [Tf(`token + one-time code`), Ef(`token, £3.50, code`), Df()],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `Tapping runs the chip’s one-time code over a radio field a few centimetres across, and skips the PIN up to a limit (£100 in the UK). Relays can stretch those centimetres anywhere, as shown in 2007 and against a locked iPhone in Express Transit mode in 2021; timing the reply is the fix. Phone wallets send a token instead of the card number and check the owner’s face or fingerprint first.`,
        `The scorecard: the key and tokens can’t be guessed, though the chip’s RSA certificates would need replacing against a quantum computer. The Express Transit gap was a real design bug. A found card still taps until the PIN check, and AI offers no shortcut to the key.`,
      ],
      metrics: { readFrom: `a few cm`, terminalGets: `a token` },
      scene: {
        entities: { ...xf({ phone: !0, field: !0, till: { state: ``, text: `Approved` } }), card: Mf },
        links: Cf,
        flows: [Tf(`token + one-time code`), Ef(`token, £3.50, code`), Df()],
      },
    },
  ],
};

var Pf = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Ff = (e = {}) => S(0, 0, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var If = (e = {}) => C(-9, -1, `browser`, { text: `shop.example/pay`, state: `secure`, ...e });

var Lf = (e = {}) => m(0, 13, { s: 3.2, h: 24, color: `slab`, glyph: `store`, label: [`Shop`], ...e });

var Rf = (e = {}) =>
  m(13, 13, { s: 3.6, h: 24, color: `slab`, glyph: `creditCard`, label: [`Payment`, `provider`], ...e });

var zf = (e = {}) => C(13, 0, `bank`, { label: `Alice’s bank`, labelIcon: `landmark`, ...e });

var Bf = (e = {}) => S(-9, 9, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var Vf = (e = {}) =>
  C(-4, -12, `phone`, {
    label: `Alice’s phone`,
    labelIcon: `smartphone`,
    state: `passkey`,
    glyph: `shieldCheck`,
    text: `Pay £60?`,
    ...e,
  });

var Hf = (e = {}) => ({
  alice: Ff(e.alice),
  page: If(e.page),
  shop: Lf(e.shop),
  psp: Rf(e.psp),
  iss: zf(e.iss),
  ...(e.mal ? { mal: Bf(e.mal === !0 ? {} : e.mal) } : {}),
  ...(e.phone ? { phone: Vf(e.phone === !0 ? {} : e.phone) } : {}),
});

var Uf = {
  as: _(`alice`, `shop`, [`alice`, [0.8, 0], [0.8, 13], `shop`]),
  sa: _(`shop`, `alice`, [`shop`, [-0.8, 13], [-0.8, 0], `alice`]),
  sp: _(`shop`, `psp`, [`shop`, [0, 13.8], [13, 13.8], `psp`]),
  ps: _(`psp`, `shop`, [`psp`, [13, 12.2], [0, 12.2], `shop`]),
  pi: _(`psp`, `iss`, [`psp`, [13.8, 13], [13.8, 0], `iss`]),
  ip: _(`iss`, `psp`, [`iss`, [12.2, 0], [12.2, 13], `psp`]),
  direct: _(`alice`, `psp`, [`alice`, [3, 0], [3, 8], [13, 8], `psp`]),
  skim: _(`page`, `mal`, [`page`, [-9, 9], `mal`], { style: `dashed` }),
  bots: _(`mal`, `shop`, [`mal`, [-9, 13], `shop`]),
  ask3ds: _(`iss`, `phone`, [`iss`, [13, -11.4], [-4, -11.4], `phone`]),
  ok3ds: _(`phone`, `iss`, [`phone`, [-4, -12.6], [14.2, -12.6], [14.2, 0], `iss`]),
};

var Wf = { as: Uf.as, sa: Uf.sa, sp: Uf.sp, ps: Uf.ps, pi: Uf.pi, ip: Uf.ip };

var Gf = { ...Wf, direct: Uf.direct };

var Kf = (e = `number, expiry, code`) => ({ route: [`as`], kind: `card`, caption: e, rate: 0.5 });

var qf = (e = `card, £60`) => ({ route: [`sp`, `pi`], kind: `card`, caption: e, rate: 0.36 });

var Jf = (e = `approved`) => ({ route: [`ip`, `ps`, `sa`], kind: `letter`, caption: e, rate: 0.34 });

var Yf = (e = `card, straight to the provider`) => ({ route: [`direct`], kind: `card`, caption: e, rate: 0.45 });

var Xf = (e = `card, £60`) => ({ route: [`pi`], kind: `card`, caption: e, rate: 0.5 });

var Zf = (e = `a token`) => ({ route: [`ps`], kind: `letter`, caption: e, rate: 0.5 });

var Qf = (e = `a copy of the card`) => ({ route: [`skim`], kind: `tampered`, caption: e, rate: 0.5 });

var $f = (e = `guess: 04/27, 312`) => ({ route: [`bots`, `sp`, `pi`], kind: `tampered`, caption: e, rate: 0.34 });

var ep = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var tp = x({ x: 0, y: 0 }, `Scorecard: paying online`, [], {
  icon: `cart`,
  chart: `score`,
  rows: [
    { label: `Brute force (guessing expiry and code)`, icon: `calculator`, verdict: `bends` },
    { label: `Quantum (recorded checkouts, decrypted later)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (one changed script reads every card)`, icon: `bug`, verdict: `breaks` },
    { label: `People (tricked into approving a payment)`, icon: `users`, verdict: `bends` },
    { label: `AI (bots test cards; risk scores push back)`, icon: `bot`, verdict: `bends` },
  ],
});

var np = {
  id: `online-payments`,
  title: `Paying Online`,
  summary: `Card skimming scripts, hosted fields, guessing attacks and 3-D Secure.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`shopHolds`, `checkedBy`],
  legend: [`card`, `letter`, `tampered`],
  goals: [
    { text: `Why a card online is just three things to know`, step: 1 },
    { text: `How shops keep card numbers off their servers`, step: 3 },
    { text: `How a script on the page can still steal them`, step: 4 },
    { text: `How the bank checks it’s really you`, step: 9 },
  ],
  steps: [
    {
      short: `Card not present`,
      chapter: `setup`,
      title: `Three things to know`,
      body: [
        `Alice buys a £60 jacket online. There’s no chip to talk to and no PIN pad, so the shop asks for three things printed on the card: the number, the expiry date and the three-digit <b>security code</b> on the back.`,
        `Payments like this are called <b>card not present</b>. Anyone who knows those three things can try to pay, which is why this is where most card fraud now happens.`,
      ],
      metrics: { shopHolds: `nothing yet`, checkedBy: `nobody` },
      scene: {
        entities: {
          ...Hf(),
          card: ep(
            `What an online shop asks for`,
            [
              `= card number: 16 digits`,
              `= expiry date: month and year`,
              `= security code: 3 digits on the back`,
              `# know all three and you can try to pay`,
            ],
            `creditCard`,
          ),
        },
        links: Wf,
        flows: [Kf(), qf(), Jf()],
      },
    },
    {
      short: `Stored cards`,
      chapter: `problem`,
      title: `A database full of cards`,
      body: [
        `The simple way to build a shop is to send the card details to the shop’s own server, which passes them on and keeps a copy so customers can pay faster next time.`,
        `Then every breach of the shop is a breach of every card it has kept. The card industry’s security standard, <b>PCI DSS</b>, forbids keeping the security code after a payment has been approved at all, and puts strict rules on anyone who stores card numbers.`,
      ],
      metrics: { shopHolds: `every card number`, checkedBy: `nobody` },
      scene: {
        entities: {
          ...Hf({ shop: { tags: [Pf(`12,000 saved cards`, `red`, `database`)] } }),
          card: ep(
            `PCI DSS on storing cards`,
            [
              `! card numbers kept: must be protected`,
              `! security code: never kept after approval`,
              `! full stripe or PIN data: never kept`,
              `# the less a shop holds, the less it can lose`,
            ],
            `database`,
          ),
        },
        links: Wf,
        flows: [Kf(), qf(), Jf()],
      },
    },
    {
      short: `Hosted fields`,
      chapter: `technique`,
      title: `Keep the card away from the shop`,
      body: [
        `Today most shops never touch the card. The boxes for number, expiry and code are served by the <b>payment provider</b> and dropped into the shop’s page, so what Alice types goes straight to the provider.`,
        `The provider checks the card with Alice’s bank and hands the shop a <b>token</b> that stands for the card. The shop can charge Alice again with it, but a thief who steals the shop’s database gets tokens that only work from that shop’s account.`,
      ],
      changes: [`~ the card goes straight to the payment provider`],
      metrics: { shopHolds: `a token`, checkedBy: `nobody` },
      scene: {
        entities: {
          ...Hf({
            page: { tags: [Pf(`card boxes served by the provider`, `green`, `creditCard`)] },
            shop: { tags: [Pf(`holds: token tok_8Hq2…`, `green`, `key`)] },
          }),
          card: ep(
            `Hosted fields`,
            [
              `+ the card boxes come from the provider`,
              `+ the card goes straight to the provider`,
              `+ the shop gets a token, not the card`,
              `# a stolen token is useless elsewhere`,
            ],
            `creditCard`,
          ),
        },
        links: Gf,
        flows: [Yf(), Xf(), Zf()],
      },
    },
    {
      short: `Skimming scripts`,
      chapter: `problem`,
      title: `Reading the page itself`,
      body: [
        `The boxes are the provider’s, but the page around them is the shop’s, and so are the scripts it loads: analytics, chat widgets, adverts. If Mallory changes one of those scripts, it can read the payment form as Alice types and send a copy to Mallory’s server.`,
        `This is <b>web skimming</b>, the online version of a fake card slot. It needs no break-in at the payment provider, and the payment still goes through, so nobody notices. British Airways lost card details this way in 2018, as Cross-Site Scripting showed.`,
      ],
      changes: [`+ Mallory, with a changed script on the page`],
      metrics: { shopHolds: `a token`, checkedBy: `nobody` },
      scene: {
        entities: {
          ...Hf({
            mal: { tags: [Pf(`every card typed`, `red`, `creditCard`)] },
            page: { state: `secure`, tags: [Pf(`one script changed`, `red`, `code`)] },
          }),
          card: ep(
            `Web skimming`,
            [
              `! a script on the page is changed`,
              `! it reads the form as Alice types`,
              `! and posts a copy to Mallory`,
              `# the payment itself still succeeds`,
            ],
            `code`,
          ),
        },
        links: { ...Gf, skim: Uf.skim },
        flows: [Yf(), Qf(), Xf(), Zf()],
      },
    },
    {
      short: `Ticketmaster`,
      chapter: `insight`,
      title: `Ticketmaster, 2018`,
      body: [
        `Ticketmaster UK put a chatbot from another company on its payment pages. In 2018 attackers changed the chatbot’s script, and it read the card details of people buying tickets.`,
        `Up to 9.4 million customers across Europe may have been affected, 1.5 million of them in the UK. The UK regulator found 60,000 cards belonging to Barclays customers had been used for fraud, and in November 2020 fined Ticketmaster £1.25 million for failing to keep customers’ data secure.`,
      ],
      metrics: { shopHolds: `a token`, checkedBy: `nobody` },
      scene: {
        entities: {
          ...Hf({
            mal: { tags: [Pf(`card details, 2018`, `red`, `creditCard`)] },
            page: { text: `tickets.example/pay`, tags: [Pf(`a third-party chatbot`, `red`, `message`)] },
          }),
          card: ep(
            `Ticketmaster UK, 2018`,
            [
              `! a chatbot’s script on the payment page`,
              `! up to 9.4 million customers affected`,
              `! 60,000 Barclays customers’ cards hit by fraud`,
              `# ICO fine: £1.25 million, November 2020`,
            ],
            `ticket`,
          ),
        },
        links: { ...Gf, skim: Uf.skim },
        flows: [Yf(), Qf(`card details`), Xf()],
      },
    },
    {
      short: `Locking the page`,
      chapter: `technique`,
      title: `Only the scripts you expect`,
      body: [
        `A payment page can tell the browser which sites it may load scripts from and send data to, with a <b>Content Security Policy</b>. It can also pin each script to a fingerprint, a hash, so the browser refuses a copy that has changed by even one character. That is <b>Subresource Integrity</b>.`,
        `Since 31 March 2025 the card industry’s standard, PCI DSS, has required most shops to keep a list of every script on a payment page, approve each one, and watch the page for changes.`,
      ],
      changes: [`+ the browser checks every script’s fingerprint`],
      metrics: { shopHolds: `a token`, checkedBy: `nobody` },
      scene: {
        entities: {
          ...Hf({
            mal: { tags: [Pf(`blocked`, `green`, `ban`)] },
            page: { tags: [Pf(`script hash checked`, `green`, `shieldCheck`)] },
          }),
          card: ep(
            `A script’s fingerprint`,
            [
              `= expected: sha384-oqVuAf…`,
              `! served today: sha384-Q2mF7k…`,
              `+ the browser refuses to run it`,
              `# one changed character, a whole new hash`,
            ],
            `fingerprint`,
          ),
        },
        links: Gf,
        flows: [Yf(), Xf(), Zf()],
      },
    },
    {
      short: `Guessing`,
      chapter: `problem`,
      title: `Guessing, one field at a time`,
      body: [
        `A crook with a card number but no expiry or code can guess. A card lasts a few years, so there are about 60 possible expiry dates and 1,000 codes: 60,000 pairs. One shop would block that many failures.`,
        `In 2016 researchers at Newcastle University found that shops check different fields, so a bot could guess the expiry at some sites and the code at others: about 60 + 1,000 tries, spread across many shops so none saw much. With a bot on 30 sites, it found full details in seconds. Visa’s network didn’t notice; Mastercard’s stopped it within 10 tries.`,
      ],
      changes: [`+ Mallory’s bots, guessing`],
      metrics: { shopHolds: `a token`, checkedBy: `nobody` },
      scene: {
        entities: {
          ...Hf({ mal: { tags: [Pf(`bots on 30 shops`, `red`, `bot`)] } }),
          card: ep(
            `Guessing, small`,
            [
              `= expiry dates: about 60`,
              `= security codes: 1,000`,
              `! together: 60 × 1,000 = 60,000 tries`,
              `! one field at a time: 60 + 1,000 = 1,060`,
              `# spread across shops, nobody sees many`,
            ],
            `calculator`,
          ),
        },
        links: { ...Wf, bots: Uf.bots },
        flows: [$f(), $f(`guess: 05/27, 312`), Jf(`declined`)],
      },
    },
    {
      short: `Tesco Bank`,
      chapter: `insight`,
      title: `Tesco Bank, November 2016`,
      body: [
        `From 2 a.m. on Saturday 5 November 2016, attackers made thousands of payments with Tesco Bank debit cards they had never seen. They most likely generated the card numbers with an algorithm: the bank had issued cards with numbers in sequence, so one real number pointed to the next.`,
        `Many payments used an old, stripe-style contactless mode that Tesco Bank never meant its cards to support. In 48 hours the attackers took £2.26 million from 8,261 accounts. The bank refunded customers, and the regulator fined it £16.4 million in 2018.`,
      ],
      metrics: { shopHolds: `a token`, checkedBy: `nobody` },
      scene: {
        entities: {
          ...Hf({
            mal: { tags: [Pf(`next number in the sequence`, `red`, `hash`)] },
            iss: { label: `Tesco Bank`, tags: [Pf(`£2.26m in 48 hours`, `red`, `alert`)] },
          }),
          card: ep(
            `Tesco Bank, 5 November 2016`,
            [
              `! card numbers issued in sequence`,
              `! stripe-style contactless still accepted`,
              `! £2.26 million from 8,261 accounts, 48 hours`,
              `# FCA fine: £16.4 million, October 2018`,
            ],
            `landmark`,
          ),
        },
        links: { ...Wf, bots: Uf.bots },
        flows: [$f(`card ••••5122, £300`), $f(`card ••••5123, £300`), Jf(`approved`)],
      },
    },
    {
      short: `3-D Secure`,
      chapter: `technique`,
      title: `Asking the bank to check`,
      body: [
        `<b>3-D Secure</b> puts Alice’s bank back in the loop. Before approving, the bank can ask Alice to confirm the payment in her banking app, with her fingerprint or face. A thief with her card details doesn’t have her phone.`,
        `Version 2, published in 2016, lets the shop send the bank far more detail, such as the device and the delivery address; Visa says about ten times as much. The aim is for most low-risk payments to pass without a question, and only odd ones to be challenged.`,
      ],
      changes: [`+ Alice’s banking app`],
      metrics: { shopHolds: `a token`, checkedBy: `Alice’s bank, in its app` },
      scene: {
        entities: {
          ...Hf({ phone: !0, iss: { tags: [Pf(`“is this you?”`, `green`, `userCheck`)] } }),
          card: ep(
            `3-D Secure`,
            [
              `= the shop shares device and order details`,
              `+ low risk: approved without a question`,
              `+ higher risk: Alice confirms in her app`,
              `# the bank checks the buyer, not just the card`,
            ],
            `shieldCheck`,
          ),
        },
        links: { ...Gf, ask3ds: Uf.ask3ds, ok3ds: Uf.ok3ds },
        flows: [
          Yf(),
          Xf(),
          { route: [`ask3ds`], kind: `letter`, caption: `confirm £60?`, rate: 0.45 },
          { route: [`ok3ds`], kind: `sealed`, caption: `yes, fingerprint`, rate: 0.4 },
        ],
      },
    },
    {
      short: `Two of three`,
      chapter: `technique`,
      title: `Strong customer authentication`,
      body: [
        `European rules now require <b>strong customer authentication</b> for most online card payments: two of three things, something you know (a PIN or password), something you have (your phone) and something you are (a fingerprint).`,
        `They applied from 14 September 2019, with online card shopping given until the end of 2020 in Europe and until 14 March 2022 in the UK. Small payments up to €30 can skip it, until five in a row or €100 in total, depending on the bank.`,
      ],
      metrics: { shopHolds: `a token`, checkedBy: `Alice’s bank, in its app` },
      scene: {
        entities: {
          ...Hf({ phone: !0 }),
          card: ep(
            `Two of three`,
            [
              `+ something you know: PIN or password`,
              `+ something you have: your phone`,
              `+ something you are: fingerprint or face`,
              `# up to €30 may skip it, within limits`,
            ],
            `userCheck`,
          ),
        },
        links: { ...Gf, ask3ds: Uf.ask3ds, ok3ds: Uf.ok3ds },
        flows: [
          Yf(),
          Xf(),
          { route: [`ask3ds`], kind: `letter`, caption: `confirm £60?`, rate: 0.45 },
          { route: [`ok3ds`], kind: `sealed`, caption: `yes, fingerprint`, rate: 0.4 },
        ],
      },
    },
    {
      short: `Who pays`,
      chapter: `tradeoff`,
      title: `Friction, and who pays for fraud`,
      body: [
        `Every extra question loses some customers at the checkout, so shops dislike friction. The rules balance it with money: when a payment was properly checked by the bank, the bank usually carries any fraud; when a shop skips the check, the shop usually does.`,
        `Criminals now aim at the person instead of the card, phoning Alice as “the bank’s fraud team” and asking her to approve a payment in her app. The app now says what she is approving and for how much, so read it.`,
      ],
      metrics: { shopHolds: `a token`, checkedBy: `Alice’s bank, in its app` },
      scene: {
        entities: {
          ...Hf({
            phone: { text: `Pay £60 to shop.example?` },
            mal: { tags: [Pf(`“I’m from your bank”`, `red`, `alert`)] },
          }),
          card: ep(
            `Who carries the loss`,
            [
              `+ checked by the bank: usually the bank`,
              `! skipped by the shop: usually the shop`,
              `! scammers now ask the person to approve`,
              `# read what the app says you’re approving`,
            ],
            `scale`,
          ),
        },
        links: { ...Gf, ask3ds: Uf.ask3ds, ok3ds: Uf.ok3ds },
        flows: [Yf(), Xf(), { route: [`ask3ds`], kind: `letter`, caption: `confirm £60?`, rate: 0.45 }],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `Online, a card is three things to know. Shops that stored them were breached, so hosted fields send the card straight to a payment provider and give the shop a token. Skimming scripts read the page anyway, as at Ticketmaster in 2018, so payment pages now pin and watch their scripts. Guessing attacks like Tesco Bank’s in 2016 are stopped by networks spotting patterns, and 3-D Secure has the bank check the buyer in its app.`,
        `The scorecard: guessing the expiry and code one field at a time bends brute force. Recorded checkouts could be decrypted by a future quantum computer. One changed script reads every card. Scammers trick people into approving, and AI helps both the bots and the risk scores that stop them.`,
      ],
      metrics: { shopHolds: `a token`, checkedBy: `Alice’s bank, in its app` },
      scene: { entities: { ...Hf(), card: tp }, links: Gf, flows: [Yf(), Xf(), Zf()] },
    },
  ],
};

var rp = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var ip = (e = {}) => C(0, 0, `bank`, { label: `Alice’s bank`, labelIcon: `landmark`, ...e });

var ap = (e = {}) => m(-12, 3, { s: 3.4, h: 16, color: `slab`, glyph: `keyboard`, label: [`Bank’s`, `PC`], ...e });

var op = (e = {}) => m(0, 12, { s: 3, h: 22, color: `slab`, glyph: `network`, label: [`SWIFT`], ...e });

var sp = (e = {}) => C(12, 12, `bank`, { label: `Bank in New York`, labelIcon: `landmark`, ...e });

var cp = (e = {}) => m(12, -6, { s: 4, h: 18, color: `slab`, glyph: `banknote`, label: [`Cash`, `machines`], ...e });

var lp = (e = {}) => S(18, -6, `neutral`, { label: `Cash collector`, labelIcon: `banknote`, ...e });

var up = (e = {}) => S(-4, -9, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var dp = (e = {}) => ({
  bank: ip(e.bank),
  ...(e.pc === !1 ? {} : { pc: ap(e.pc) }),
  swift: op(e.swift),
  nyc: sp(e.nyc),
  ...(e.cash ? { atms: cp(e.atms), mule: lp(e.mule) } : {}),
  ...(e.mal ? { mal: up(e.mal === !0 ? {} : e.mal) } : {}),
});

var fp = {
  o1: _(`bank`, `swift`, [`bank`, [0.8, 0], [0.8, 12], `swift`]),
  o2: _(`swift`, `nyc`, [`swift`, [0, 12.8], [12, 12.8], `nyc`]),
  c1: _(`nyc`, `swift`, [`nyc`, [12, 11.2], [0, 11.2], `swift`]),
  c2: _(`swift`, `bank`, [`swift`, [-0.8, 12], [-0.8, 0], `bank`]),
  desk: _(`bank`, `pc`, [`bank`, [-12, 0], `pc`]),
  hack: _(`mal`, `bank`, [`mal`, [0, -9], `bank`], { style: `dashed` }),
  tell: _(`bank`, `atms`, [`bank`, [0, -0.8], [11.2, -0.8], [11.2, -6], `atms`]),
  ask: _(`atms`, `bank`, [`atms`, [12.8, -6], [12.8, 0.8], [0, 0.8], `bank`]),
  out: _(`atms`, `mule`, [`atms`, `mule`]),
};

var pp = { o1: fp.o1, o2: fp.o2, c1: fp.c1, c2: fp.c2 };

var mp = { ...pp, desk: fp.desk };

var hp = { tell: fp.tell, ask: fp.ask, out: fp.out };

var gp = (e = `pay $1m from our account`) => ({ route: [`o1`, `o2`], kind: `letter`, caption: e, rate: 0.36 });

var _p = (e = `fake payments`) => ({ route: [`o1`, `o2`], kind: `tampered`, caption: e, rate: 0.36 });

var vp = (e = `confirmation`) => ({ route: [`c1`, `c2`, `desk`], kind: `letter`, caption: e, rate: 0.3 });

var yp = (e = `malware`) => ({ route: [`hack`], kind: `malware`, caption: e, rate: 0.5 });

var bp = (e = `cash`) => ({ route: [`out`], kind: `cash`, caption: e, rate: 0.55 });

var xp = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Sp = x({ x: 0, y: 0 }, `Scorecard: robbing a bank by message`, [], {
  icon: `landmark`,
  chart: `score`,
  rows: [
    { label: `Brute force (none: they used staff logins)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (SWIFT’s signatures would need replacing)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (booby-trapped attachments on staff PCs)`, icon: `bug`, verdict: `bends` },
    { label: `People (one click let the gang in)`, icon: `users`, verdict: `breaks` },
    { label: `AI (payment checks flag what’s unusual)`, icon: `bot`, verdict: `holds` },
  ],
});

var Cp = {
  id: `bank-heists`,
  title: `Bank Heists`,
  summary: `SWIFT messages, cash machines on a timer and a bank that switched everything off.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`ordered`, `lostFor`],
  legend: [`letter`, `tampered`, `card`, `cash`, `malware`],
  goals: [
    { text: `How banks move money between each other`, step: 1 },
    { text: `How attackers inside a bank take money out`, step: 4 },
    { text: `What caught a €13 million theft in time`, step: 7 },
    { text: `What banks changed afterwards`, step: 10 },
  ],
  steps: [
    {
      short: `Money by message`,
      chapter: `setup`,
      title: `Banks move money by message`,
      body: [
        `Banks rarely move cash. When Alice’s bank in London pays $1 million to a company in America, it sends an instruction to a bank in New York where it keeps dollars. The instruction travels over <b>SWIFT</b>, the network more than 11,500 banks and other institutions in over 200 countries and territories use to send each other payment messages: about 60 million a day in 2025.`,
        `SWIFT carries messages, not money. The New York bank reads the instruction, checks it came from Alice’s bank’s own SWIFT connection, takes $1 million out of that account and pays. A confirmation comes back to London.`,
      ],
      metrics: { ordered: `—`, lostFor: `—` },
      scene: {
        entities: {
          ...dp(),
          card: xp(
            `A payment between banks`,
            [
              `= Alice’s bank: “pay $1m from our account”`,
              `= SWIFT: carries the message`,
              `= New York: checks the sender, pays`,
              `# the message moves; the money changes hands in New York`,
            ],
            `send`,
          ),
        },
        links: mp,
        flows: [gp(), vp()],
      },
    },
    {
      short: `Inside`,
      chapter: `problem`,
      title: `A message from the right computer`,
      body: [
        `The New York bank trusts an instruction because it arrives over Alice’s bank’s own connection, with valid credentials. It can’t see who is sitting at the keyboard in London.`,
        `So an attacker doesn’t need to break SWIFT, or any encryption. They need to get inside one bank’s network, reach the computers that send payments, and use them the way staff do.`,
      ],
      changes: [`+ Mallory, outside the bank`],
      metrics: { ordered: `—`, lostFor: `—` },
      scene: {
        entities: {
          ...dp({ mal: !0 }),
          card: xp(
            `What New York can check`,
            [
              `+ it came over Alice’s bank’s connection`,
              `+ it carries valid credentials`,
              `! it can’t see who is at the keyboard`,
              `# so the target is the bank’s own computers`,
            ],
            `userCheck`,
          ),
        },
        links: { ...mp, hack: fp.hack },
        flows: [gp()],
      },
    },
    {
      short: `One email`,
      chapter: `technique`,
      title: `An email to one employee`,
      body: [
        `From late 2013 one gang did exactly this to more than 100 banks and other financial firms in over 40 countries. It became known as <b>Carbanak</b>, after its malware. The way in was an email to bank staff with a booby-trapped attachment: one click put the malware on one computer.`,
        `From there the gang moved through the network to the machines that handle money, and watched, often for two to four months. When Kaspersky exposed it in February 2015, it found the gang had recorded staff screens to learn the bank’s routine, so its own actions would look normal.`,
      ],
      changes: [`+ Mallory inside the bank`],
      metrics: { ordered: `—`, lostFor: `—` },
      scene: {
        entities: {
          ...dp({ mal: !0, bank: { pwned: 1 }, pc: { pwned: 1, tags: [rp(`screen recorded`, `red`, `video`)] } }),
          card: xp(
            `Carbanak’s way in`,
            [
              `! an email with an attachment`,
              `! one click: malware on one PC`,
              `! then the machines that move money`,
              `# watched staff screens to copy them`,
            ],
            `mail`,
          ),
        },
        links: { ...mp, hack: fp.hack },
        flows: [
          { route: [`hack`], kind: `malware`, caption: `email attachment`, rate: 0.5 },
          { route: [`desk`], kind: `malware`, caption: `spreads`, rate: 0.4 },
        ],
      },
    },
    {
      short: `Three ways out`,
      chapter: `problem`,
      title: `Cash machines on a timer`,
      body: [
        `Then the gang took money three ways. It told cash machines to pay out at a set time, with a gang member waiting beside the machine to collect. It sent transfers to its own accounts. And it raised balances so <b>money mules</b> could take the extra: say an account holds $1,000; set it to $10,000, take $9,000, and the customer still sees $1,000, so nobody complains.`,
        `Kaspersky put the haul at up to $10 million a raid. By 2018 Europol counted over €1 billion in all.`,
      ],
      changes: [`+ cash machines and a money mule`],
      metrics: { ordered: `cash machines, transfers`, lostFor: `over €1bn` },
      scene: {
        entities: {
          ...dp({ mal: !0, cash: !0, bank: { pwned: 1 }, atms: { pwned: 1 } }),
          card: xp(
            `Three ways out`,
            [
              `! cash machines paying out on a timer`,
              `! transfers to the gang’s accounts`,
              `! balances raised, the extra taken`,
              `# up to $10m a raid; over €1bn in all`,
            ],
            `banknote`,
          ),
        },
        links: { ...mp, hack: fp.hack, ...hp },
        flows: [{ route: [`tell`], kind: `tampered`, caption: `pay out now`, rate: 0.45 }, bp(`cash`), _p(`transfers`)],
      },
    },
    {
      short: `Arrested`,
      chapter: `insight`,
      title: `Caught in Spain`,
      body: [
        `On 26 March 2018 Europol announced that the gang’s leader had been arrested in Alicante, Spain, after an investigation by the Spanish National Police with Europol, the FBI and police in several other countries.`,
        `It took more than four years. A gang can rob banks in 40 countries from one laptop, but an arrest needs police in each of them to share what they know. Banks can’t wait for that: the defence has to be inside the bank.`,
      ],
      metrics: { ordered: `cash machines, transfers`, lostFor: `over €1bn` },
      scene: {
        entities: {
          ...dp({ mal: { tags: [rp(`arrested, Alicante, 2018`, `green`, `scale`)] }, cash: !0, bank: { pwned: 1 } }),
          card: xp(
            `Europol, 26 March 2018`,
            [
              `= leader arrested in Alicante, Spain`,
              `= Spanish police, Europol, the FBI and others`,
              `! active since late 2013`,
              `! 100+ financial firms, 40+ countries`,
            ],
            `scale`,
          ),
        },
        links: { ...mp, hack: fp.hack, ...hp },
        flows: [yp(), bp(`cash`)],
      },
    },
    {
      short: `Valletta`,
      chapter: `problem`,
      title: `€13 million on a Wednesday`,
      body: [
        `On 13 February 2019 staff at <b>Bank of Valletta</b>, in Malta, found eleven international payments nobody at the bank had made, worth about €13 million in all. They were heading to banks in the UK, the US, the Czech Republic and elsewhere.`,
        `Attackers inside the bank’s network had sent them from the bank’s own systems, the way real payments go out. To the receiving banks they looked like any other.`,
      ],
      changes: [`~ a real bank: Bank of Valletta`],
      metrics: { ordered: `fake payments, €13m`, lostFor: `—` },
      scene: {
        entities: {
          ...dp({
            mal: !0,
            bank: { label: `Bank of Valletta`, pwned: 1 },
            nyc: { label: `Banks abroad`, tags: [rp(`UK, US, Czech Republic and more`, `red`, `send`)] },
          }),
          card: xp(
            `Bank of Valletta, 13 February 2019`,
            [
              `! 11 fake payments: about €13m`,
              `! to the UK, the US, the Czech Republic…`,
              `! sent from the bank’s own systems`,
              `# looked like any other payment`,
            ],
            `landmark`,
          ),
        },
        links: { ...mp, hack: fp.hack },
        flows: [_p(`fake payments, €13m`)],
      },
    },
    {
      short: `Switch off`,
      chapter: `insight`,
      title: `Switch everything off`,
      body: [
        `Staff spotted the payments the same day, during the routine check of the bank’s records against what had actually been sent. The bank then did something drastic: it shut down everything, branches, cash machines, online banking and email, so the attackers couldn’t send any more. Most services were back the next day.`,
        `Malta’s prime minister told parliament the payments had been traced and were being reversed. By May the bank said it had recovered a substantial part; its chairman put it at about €10 million. Speed is the point: money still sitting in an account can be sent back; money taken out as cash can’t.`,
      ],
      metrics: { ordered: `fake payments, €13m`, lostFor: `recovered: about €10m of €13m` },
      scene: {
        entities: {
          ...dp({
            mal: { tags: [rp(`cut off`, `green`, `unplug`)] },
            pc: !1,
            bank: { label: `Bank of Valletta`, dead: 1, tags: [rp(`everything off for a day`, `green`, `power`)] },
            nyc: { label: `Banks abroad`, tags: [rp(`being reversed`, `green`, `undo`)] },
          }),
          card: xp(
            `What the bank did`,
            [
              `= spotted the same day, in a routine check`,
              `= shut branches, cash machines, online banking, email`,
              `= payments traced and reversed: about €10m back`,
              `# speed matters more than anything else`,
            ],
            `power`,
          ),
        },
        links: pp,
        flows: [{ route: [`c1`, `c2`], kind: `letter`, caption: `send it back`, rate: 0.36 }],
      },
    },
    {
      short: `RBS WorldPay`,
      chapter: `problem`,
      title: `$9 million in 12 hours`,
      body: [
        `In November 2008 attackers got inside <b>RBS WorldPay</b>, the Atlanta-based card-processing arm of the Royal Bank of Scotland. They broke the encryption protecting its payroll cards, the debit cards some employers pay wages onto, and raised the cards’ cash limits.`,
        `On 8 November cashers with 44 copied cards went to cash machines. In under 12 hours they took over $9 million from more than 2,100 machines in at least 280 cities. That’s about $4,300 a machine, and about three machines a minute.`,
      ],
      changes: [`~ a card processor and its cash machines`],
      metrics: { ordered: `2,100 cash machines`, lostFor: `over $9m` },
      scene: {
        entities: {
          ...dp({
            mal: !0,
            cash: !0,
            pc: !1,
            bank: {
              label: `RBS WorldPay`,
              labelIcon: `creditCard`,
              pwned: 1,
              tags: [rp(`limits raised`, `red`, `trendingUp`)],
            },
            atms: { label: [`2,100`, `machines`] },
          }),
          card: xp(
            `8 November 2008`,
            [
              `! 44 copied payroll cards`,
              `! 2,100+ cash machines, 280+ cities`,
              `! over $9m in under 12 hours`,
              `# $9m ÷ 2,100 ≈ $4,300 a machine`,
            ],
            `banknote`,
          ),
        },
        links: { ...pp, hack: fp.hack, ...hp },
        flows: [
          { route: [`ask`], kind: `card`, caption: `withdraw?`, rate: 0.6 },
          { route: [`tell`], kind: `tampered`, caption: `approved`, rate: 0.6 },
          bp(`$9m`),
        ],
      },
    },
    {
      short: `Logs`,
      chapter: `technique`,
      title: `Records they can’t delete`,
      body: [
        `Prosecutors said the attackers watched the withdrawals live from inside the network, then tried to delete data to hide what they had done.`,
        `Defenders plan for that. Each system sends a copy of its records, as they happen, to a separate log store with its own logins, where entries can be added but not changed. An attacker can wipe the original; the copy has already left, so the trail survives.`,
      ],
      changes: [`~ the PC now keeps a copy of every record`],
      metrics: { ordered: `2,100 cash machines`, lostFor: `over $9m` },
      scene: {
        entities: {
          ...dp({
            mal: !0,
            cash: !0,
            bank: { label: `RBS WorldPay`, labelIcon: `creditCard`, pwned: 1 },
            pc: { label: [`Log`, `copy`], glyph: `scroll`, tags: [rp(`can only be added to`, `green`, `lock`)] },
          }),
          card: xp(
            `Records out of reach`,
            [
              `! the attackers wiped what they could`,
              `+ each record copied out as it happens`,
              `+ a separate store with its own logins`,
              `= add-only: nothing in it can be changed`,
            ],
            `scroll`,
          ),
        },
        links: { ...mp, hack: fp.hack, ...hp },
        flows: [
          { route: [`desk`], kind: `sealed`, caption: `every record, copied`, rate: 0.5 },
          { route: [`ask`], kind: `card`, caption: `withdraw?`, rate: 0.6 },
        ],
      },
    },
    {
      short: `SWIFT’s rules`,
      chapter: `technique`,
      title: `Rules for every SWIFT user`,
      body: [
        `SWIFT can’t fix one bank’s network, so it set rules for all of them. Its <b>Customer Security Programme</b>, launched in 2016 after a string of thefts through banks’ SWIFT computers, lists mandatory controls: keep the SWIFT computers in their own walled-off zone, use multi-factor logins, limit powerful accounts, log everything, and check payments for anything unusual.`,
        `Every SWIFT user must confirm each year that it meets them, and since 2021 have that checked independently. Unusual amounts, new recipients and messages sent at strange hours get held for a human.`,
      ],
      changes: [`~ the SWIFT computers walled off from the rest of the bank`],
      metrics: { ordered: `—`, lostFor: `—` },
      scene: {
        entities: {
          ...dp({
            mal: { tags: [rp(`can’t reach the SWIFT zone`, `green`, `ban`)] },
            swift: { tags: [rp(`yearly security check`, `green`, `listChecks`)] },
          }),
          card: xp(
            `SWIFT’s Customer Security Programme`,
            [
              `+ SWIFT computers in their own zone`,
              `+ multi-factor logins for operators`,
              `+ alerts on unusual payments`,
              `# checked every year, independently since 2021`,
            ],
            `shieldCheck`,
          ),
        },
        links: { ...mp, hack: fp.hack },
        flows: [{ route: [`hack`], kind: `malware`, caption: `blocked`, rate: 0.5 }, gp()],
      },
    },
    {
      short: `The PIN`,
      chapter: `technique`,
      title: `A PIN no one can read`,
      body: [
        `Cash machines protect the PIN well. The keypad encrypts it the moment it’s typed, into a scrambled block, and it’s checked inside tamper-resistant hardware, the bank’s <b>hardware security module</b> (HSM), or by the card’s own chip. The rules say the plain PIN must never appear outside such hardware.`,
        `That’s why attackers go around it. At RBS WorldPay they didn’t guess PINs at the machines: from inside the processor they broke the encryption around its card data, handed the cashers card numbers with their PINs, and raised the limits. A strong vault is no help if someone can change who it opens for.`,
      ],
      metrics: { ordered: `—`, lostFor: `—` },
      scene: {
        entities: {
          ...dp({
            cash: !0,
            bank: { label: `Card processor`, labelIcon: `creditCard` },
            pc: { label: [`HSM`], glyph: `keyhole`, tags: [rp(`checks PINs inside`, `green`, `key`)] },
          }),
          card: xp(
            `Where a PIN goes`,
            [
              `+ encrypted in the keypad as it’s typed`,
              `+ checked inside an HSM, or by the chip`,
              `+ never in the clear outside that hardware`,
              `! the systems around it can still be changed`,
            ],
            `keyhole`,
          ),
        },
        links: { ...mp, ...hp },
        flows: [
          { route: [`ask`], kind: `sealed`, caption: `encrypted PIN`, rate: 0.6 },
          { route: [`desk`], kind: `sealed`, caption: `check it`, rate: 0.5 },
          { route: [`tell`], kind: `letter`, caption: `approved`, rate: 0.6 },
        ],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `Banks move money by SWIFT message, and a message from a bank’s own computer is trusted. Carbanak got into more than 100 banks through staff email and took over €1 billion, partly through cash machines paying out on a timer. Bank of Valletta spotted €13 million of fake payments the same day and switched everything off. RBS WorldPay lost over $9 million to 2,100 cash machines in under 12 hours. The fixes: records copied out of reach, SWIFT’s yearly rules, and checks on every unusual payment.`,
        `The scorecard: no guessing was needed, because the attackers used real logins; SWIFT’s signatures would need replacing against a quantum computer. Booby-trapped attachments got the malware onto staff computers, and one click by one person was the way in. Automated payment checks, which flag the unusual for a human, are on the defenders’ side.`,
      ],
      metrics: { ordered: `—`, lostFor: `—` },
      scene: {
        entities: { ...dp({ cash: !0 }), card: Sp },
        links: { ...mp, ...hp },
        flows: [gp(), { route: [`ask`], kind: `card`, caption: `withdraw?`, rate: 0.6 }, bp(`cash`)],
      },
    },
  ],
};

var wp = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Tp = (e = {}) => S(-10, -4, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var Ep = (e = {}) => S(22, 8, `bob`, { label: `Bob`, labelIcon: `user`, ...e });

var Dp = (e = {}) => S(12, -16, `carol`, { label: `Carol`, labelIcon: `user`, ...e });

var Op = (e = {}) => C(0, 8, `bank`, { label: `Bank`, labelIcon: `landmark`, ...e });

var kp = (e = {}) => C(-7, 8, `ledger`, { label: `The ledger`, labelIcon: `book`, ...e });

var Ap = (e = {}) =>
  C(-10, -10, `file`, { state: `signed`, text: `coin #1`, label: `Alice’s coin`, labelIcon: `file`, ...e });

var jp = (e, t, n = {}) => m(e, t, { s: 2.8, h: 18, color: `slab`, glyph: `book`, label: [`Node`], ...n });

var Mp = (e = {}) => S(-12, 13, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var Np = (e, t) => m(e, t, { s: 1.6, h: 10, color: `red`, glyph: `server`, label: [] });

var Pp = (e = {}) => ({
  alice: Tp(e.alice),
  bob: Ep(e.bob),
  ...(e.carol ? { carol: Dp(e.carol === !0 ? {} : e.carol) } : {}),
  ...(e.bank ? { bank: Op(e.bankP), ledger: kp(e.ledger) } : {}),
  ...(e.coin ? { coin: Ap(e.coin === !0 ? {} : e.coin) } : {}),
  ...(e.nodes ? { n1: jp(0, 8, e.n1), n2: jp(12, 8, e.n2), n3: jp(12, -4, e.n3), n4: jp(0, -4, e.n4) } : {}),
  ...(e.sybil
    ? { mal: Mp(e.mal), f1: Np(-5, 12), f2: Np(-3, 15), f3: Np(-6, 16), f4: Np(-1, 13), f5: Np(-2, 18) }
    : {}),
  ...(e.work ? { work: e.work } : {}),
});

var Fp = {
  pay: _(`alice`, `bank`, [`alice`, [0, -4], `bank`]),
  give: _(`bank`, `bob`, [`bank`, `bob`]),
  book: _(`bank`, `ledger`, [`bank`, `ledger`]),
  toBob: _(`alice`, `bob`, [`alice`, [-10, -3.2], [12.8, -3.2], [12.8, 8], `bob`]),
  toCarol: _(`alice`, `carol`, [`alice`, [-10, -4.8], [11.2, -4.8], [11.2, -16], `carol`]),
  a4: _(`alice`, `n4`, [`alice`, `n4`]),
  r41: _(`n4`, `n1`, [`n4`, `n1`]),
  r12: _(`n1`, `n2`, [`n1`, `n2`]),
  r43: _(`n4`, `n3`, [`n4`, `n3`]),
  r32: _(`n3`, `n2`, [`n3`, `n2`]),
  n2b: _(`n2`, `bob`, [`n2`, `bob`]),
  n3c: _(`n3`, `carol`, [`n3`, `carol`]),
};

var Ip = { pay: Fp.pay, give: Fp.give, book: Fp.book };

var Lp = { toBob: Fp.toBob, toCarol: Fp.toCarol };

var Rp = { a4: Fp.a4, r41: Fp.r41, r12: Fp.r12, r43: Fp.r43, r32: Fp.r32, n2b: Fp.n2b, n3c: Fp.n3c };

var zp = (e = `letter`, t = `coin #1 → Bob`) => ({
  route: [`a4`, `r41`, `r12`, `n2b`],
  kind: e,
  caption: t,
  rate: 0.3,
});

var Bp = (e = `letter`, t = `coin #1 → Carol`) => ({ route: [`a4`, `r43`, `n3c`], kind: e, caption: t, rate: 0.32 });

var Vp = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Hp = x({ x: 0, y: 0 }, `Scorecard: money without a bank`, [], {
  icon: `bitcoin`,
  chart: `score`,
  rows: [
    { label: `Brute force (forging a signature: about 2¹²⁸ tries)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (Shor could forge the signatures)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (every node runs the same rules in code)`, icon: `bug`, verdict: `bends` },
    { label: `People (no bank to call if you pay the wrong person)`, icon: `users`, verdict: `bends` },
    { label: `AI (no shortcut through the work)`, icon: `bot`, verdict: `holds` },
  ],
});

var Up = {
  id: `double-spend`,
  title: `Money Without a Bank`,
  summary: `Digital money has one problem, copy and paste. Here’s how Bitcoin solved it without a bank.`,
  minutes: 11,
  level: `beginner`,
  metrics: [`ledgers`, `doubleSpend`],
  legend: [`letter`, `tampered`, `coin`],
  goals: [
    { text: `What a bank’s ledger does for us`, step: 2 },
    { text: `Why a digital coin can be spent twice`, step: 4 },
    { text: `Why voting by computer doesn’t work`, step: 7 },
    { text: `How Bitcoin votes instead`, step: 8 },
  ],
  steps: [
    {
      short: `A ledger`,
      chapter: `setup`,
      title: `A bank keeps the ledger`,
      body: [
        `Alice has £50 in the bank and pays Bob £20. No notes move. The bank takes 20 off Alice’s line in its ledger and adds 20 to Bob’s. Most money today is just that: rows in a bank’s ledger.`,
        `It works because the bank checks every payment before writing it down. Alice can’t pay out £70 she doesn’t have, and she can’t spend the same £20 twice.`,
      ],
      metrics: { ledgers: `1, the bank’s`, doubleSpend: `stopped by the bank` },
      scene: {
        entities: {
          ...Pp({ bank: !0, ledger: { rows: [`Alice 30`, `Bob 20`], state: `stamp` } }),
          card: Vp(
            `One payment`,
            [`+ Alice: 50`, `+ Bob: 0`, `= the bank writes: Alice −20, Bob +20`, `# no notes moved, only two rows`],
            `book`,
          ),
        },
        links: Ip,
        flows: [
          { route: [`pay`, `give`], kind: `coin`, caption: `pay Bob £20`, rate: 0.35 },
          { route: [`book`], kind: `letter`, caption: `write it down`, rate: 0.4 },
        ],
      },
    },
    {
      short: `Trusted`,
      chapter: `insight`,
      title: `The bank is trusted with everything`,
      body: [
        `The ledger is only as good as the bank. It can freeze an account, refuse a payment, charge a fee, go offline, or fail.`,
        `On 9 March 2023 customers of Silicon Valley Bank, in California, asked to withdraw about $42 billion in a single day. The next day California’s banking regulator closed it. Its depositors were paid in the end, but only because the US government stepped in. One ledger means one place for everything to go wrong.`,
      ],
      metrics: { ledgers: `1, the bank’s`, doubleSpend: `stopped by the bank` },
      scene: {
        entities: {
          ...Pp({
            bank: !0,
            bankP: { tags: [wp(`closed`, `red`, `ban`)] },
            ledger: { rows: [`Alice 30`, `Bob 20`] },
          }),
          card: Vp(
            `Silicon Valley Bank, March 2023`,
            [
              `! 9 March: $42bn asked for in one day`,
              `! 10 March: closed by regulators`,
              `+ depositors paid after the government stepped in`,
              `# one ledger, one point of failure`,
            ],
            `landmark`,
          ),
        },
        links: Ip,
        flows: [{ route: [`pay`], kind: `coin`, caption: `withdraw?`, rate: 0.5 }],
      },
    },
    {
      short: `A coin file`,
      chapter: `technique`,
      title: `Money as a signed file`,
      body: [
        `Could money be a file instead? The issuer signs a coin, like a banknote, and you hand it over directly. A signature (module 03) proves the coin is real: nobody can forge one without the issuer’s private key.`,
        `In 1990 the cryptographer David Chaum founded DigiCash, in Amsterdam, to do exactly this. Its signed coins couldn’t be forged.`,
      ],
      changes: [`− the bank`, `+ Alice’s coin, a signed file`],
      metrics: { ledgers: `none`, doubleSpend: `—` },
      scene: {
        entities: {
          ...Pp({ coin: !0 }),
          card: Vp(
            `A digital coin`,
            [
              `= the issuer signs “coin #1”`,
              `= anyone can check the signature`,
              `= forging one needs the private key`,
              `# just like a banknote, but a file`,
            ],
            `fileKey`,
          ),
        },
        links: { toBob: Fp.toBob },
        flows: [{ route: [`toBob`], kind: `coin`, caption: `coin #1`, rate: 0.35 }],
      },
    },
    {
      short: `Copy, paste`,
      chapter: `problem`,
      title: `Copy and paste money`,
      body: [
        `A file can be copied. Alice sends coin #1 to Bob, then sends the same file to Carol. Both check the signature, and both signatures are real. She has paid twice with one coin.`,
        `This is the <b>double spend</b>, the central problem of digital money. Forgery is solved; copying isn’t. DigiCash’s answer was a bank that kept a list of spent coins, which brings back the trusted middleman. It filed for bankruptcy in 1998.`,
      ],
      changes: [`+ Carol`],
      metrics: { ledgers: `none`, doubleSpend: `works` },
      scene: {
        entities: {
          ...Pp({
            coin: !0,
            carol: { tags: [wp(`coin #1 ✓`, `green`, `check`)] },
            bob: { tags: [wp(`coin #1 ✓`, `green`, `check`)] },
          }),
          card: Vp(
            `One coin, two payments`,
            [
              `+ Bob checks coin #1: signature real`,
              `+ Carol checks coin #1: signature real`,
              `! the same coin, spent twice`,
              `# a file can always be copied`,
            ],
            `layers`,
          ),
        },
        links: Lp,
        flows: [
          { route: [`toBob`], kind: `coin`, caption: `coin #1`, rate: 0.35 },
          { route: [`toCarol`], kind: `coin`, caption: `coin #1 again`, rate: 0.35 },
        ],
      },
    },
    {
      short: `Everyone`,
      chapter: `technique`,
      title: `Everyone keeps the ledger`,
      body: [
        `Bitcoin’s idea is to keep the ledger but drop the bank. Thousands of computers, called <b>nodes</b>, each hold a full copy, and anyone can run one. Every payment is sent to all of them.`,
        `Each node checks each payment against its own copy. Once it has seen coin #1 go to Bob, it refuses any later payment of the same coin. No single node is in charge.`,
      ],
      changes: [`− the coin file`, `+ four nodes, each with a copy of the ledger`],
      metrics: { ledgers: `one per node`, doubleSpend: `refused, once seen` },
      scene: {
        entities: {
          ...Pp({ nodes: !0, carol: !0, n2: { tags: [wp(`coin #1 → Bob`, `green`, `book`)] } }),
          card: Vp(
            `A shared ledger`,
            [
              `= every node holds a full copy`,
              `= every payment goes to every node`,
              `= a coin already spent is refused`,
              `# nobody is in charge`,
            ],
            `book`,
          ),
        },
        links: Rp,
        flows: [zp(), { route: [`a4`, `r43`], kind: `letter`, caption: `coin #1 → Bob`, rate: 0.32 }],
      },
    },
    {
      short: `Whose order?`,
      chapter: `problem`,
      title: `Whose order wins?`,
      body: [
        `The internet has delays. Alice sends coin #1 to Bob and to Carol at the same moment. The nodes near Bob hear about Bob’s payment first; the nodes near Carol hear Carol’s first.`,
        `Each node refuses the one it heard second. Now half the copies say Bob owns the coin and half say Carol does, and there’s no bank to decide which came first.`,
      ],
      metrics: { ledgers: `one per node`, doubleSpend: `depends who you ask` },
      scene: {
        entities: {
          ...Pp({
            nodes: !0,
            carol: !0,
            n2: { tags: [wp(`Bob’s`, `paper`, `book`)] },
            n3: { tags: [wp(`Carol’s`, `paper`, `book`)] },
          }),
          card: Vp(
            `Two copies disagree`,
            [
              `+ nodes near Bob: coin #1 is Bob’s`,
              `+ nodes near Carol: coin #1 is Carol’s`,
              `! both are following the rules`,
              `# who decides which came first?`,
            ],
            `split`,
          ),
        },
        links: Rp,
        flows: [zp(), Bp(`tampered`)],
      },
    },
    {
      short: `Vote?`,
      chapter: `problem`,
      title: `Vote by computer?`,
      body: [
        `Could the nodes vote, with the majority deciding the order? A node is only a program, so Mallory rents servers and starts a million of them. Against 10,000 honest nodes she has 99% of the votes, and the ledger says whatever she wants.`,
        `Faking many identities to win a vote is called a <b>Sybil attack</b>, named in a 2002 paper by John Douceur at Microsoft Research. Any system that counts computers can be bought this way.`,
      ],
      changes: [`+ Mallory and her fake nodes`],
      metrics: { ledgers: `one per node`, doubleSpend: `Mallory decides` },
      scene: {
        entities: {
          ...Pp({ nodes: !0, carol: !0, sybil: !0, mal: { tags: [wp(`1,000,000 nodes`, `red`, `server`)] } }),
          card: Vp(
            `Counting computers`,
            [
              `+ honest nodes: 10,000`,
              `! Mallory’s nodes: 1,000,000`,
              `! her share of votes: 1,000,000 ÷ 1,010,000 ≈ 99%`,
              `# a node costs almost nothing to fake`,
            ],
            `users`,
          ),
        },
        links: Rp,
        flows: [zp(`letter`), Bp(`tampered`, `Mallory’s order`)],
      },
    },
    {
      short: `Work`,
      chapter: `solution`,
      title: `Vote with work`,
      body: [
        `Bitcoin counts work instead of computers. To add the next page of the ledger, a computer must solve a puzzle that takes a lot of electricity to solve and a moment to check. Every node follows the history with the most work behind it.`,
        `Mallory’s million fake nodes now count for nothing: they have no more electricity than one. To rewrite the order she must outwork everyone else put together, which costs real money. The next lesson shows the puzzle.`,
      ],
      changes: [`− the fake nodes`, `+ a miner doing the work`],
      metrics: { ledgers: `one per node`, doubleSpend: `too costly to fake` },
      scene: {
        entities: {
          ...Pp({ nodes: !0, carol: !0, work: C(6, 2, `miner`, { label: `Work`, labelIcon: `zap` }) }),
          card: Vp(
            `One vote per unit of work`,
            [
              `= a puzzle: costly to solve, cheap to check`,
              `= nodes follow the history with most work`,
              `= fake nodes add no work`,
              `# cheating means outspending everyone`,
            ],
            `zap`,
          ),
        },
        links: Rp,
        flows: [zp()],
      },
    },
    {
      short: `Satoshi`,
      chapter: `insight`,
      title: `Satoshi Nakamoto, 2008`,
      body: [
        `On 31 October 2008, weeks after the banking crisis, someone calling themselves Satoshi Nakamoto sent a nine-page paper to a cryptography mailing list: “Bitcoin: A Peer-to-Peer Electronic Cash System”.`,
        `The first block of the ledger, the <b>genesis block</b>, was made on 3 January 2009. Hidden inside is a headline from that day’s Times of London: “Chancellor on brink of second bailout for banks”. Who Satoshi is remains unknown.`,
      ],
      changes: [`+ the genesis block`],
      metrics: { ledgers: `one per node`, doubleSpend: `too costly to fake` },
      scene: {
        entities: {
          ...Pp({
            nodes: !0,
            carol: !0,
            work: C(6, 2, `block`, { text: `block 0`, label: `Genesis block`, labelIcon: `boxes` }),
          }),
          card: Vp(
            `The genesis block, 3 January 2009`,
            [
              `+ “The Times 03/Jan/2009`,
              `+ Chancellor on brink of second`,
              `+ bailout for banks”`,
              `# the paper: 31 October 2008`,
            ],
            `scroll`,
          ),
        },
        links: Rp,
        flows: [zp()],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `A bank keeps the ledger and is trusted with everything. A signed coin file can’t be forged but can be copied, so the same coin can be spent twice. Bitcoin gives every node a copy of the ledger, and settles whose order wins by counting work, not computers, so faking a million nodes gains nothing.`,
        `The scorecard: forging a coin’s signature by guessing is hopeless, though a large quantum computer could forge it (module 12). Every node runs the same rules in code, so a bug matters everywhere. With no bank, a payment to the wrong person can’t be called back. No AI shortcut gets through the work.`,
      ],
      metrics: { ledgers: `one per node`, doubleSpend: `too costly to fake` },
      scene: { entities: { ...Pp({ nodes: !0, carol: !0 }), card: Hp }, links: Rp, flows: [zp()] },
    },
  ],
};

var Wp = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Gp = [`0000a3…`, `00007c…`, `0000d9…`, `000041…`];

var Kp = (e, t = {}) => C(-4, -12 + e * 7, `block`, { text: Gp[e], label: `block ${e + 1}`, labelIcon: `boxes`, ...t });

var qp = (e = {}) => C(-4, 16, `block`, { text: `??????`, label: `block 5?`, labelIcon: `boxes`, ...e });

var Jp = (e = {}) => C(8, 4, `miner`, { label: `Miner`, labelIcon: `cpu`, ...e });

var Yp = (e = {}) => C(8, -8, `miner`, { label: `Mallory’s miner`, labelIcon: `skull`, ...e });

var Xp = (e = {}) => S(4, -16, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var Zp = (e = {}) => ({
  ...Object.fromEntries([0, 1, 2, 3].map((t) => [`b${t}`, Kp(t, (e.b || [])[t])])),
  ...(e.next ? { b4: qp(e.next === !0 ? {} : e.next) } : {}),
  ...(e.miner ? { miner: Jp(e.miner === !0 ? {} : e.miner) } : {}),
  ...(e.mal ? { mm: Yp(e.mm), mal: Xp(e.malP) } : {}),
});

var Qp = (e, t, n = {}) => _(e, t, [e, t], { style: `chain`, ...n });

var $p = {
  c01: Qp(`b0`, `b1`),
  c12: Qp(`b1`, `b2`),
  c23: Qp(`b2`, `b3`),
  c34: Qp(`b3`, `b4`),
  mine: _(`miner`, `b4`, [`miner`, [8, 16], `b4`]),
  edit: _(`mm`, `b1`, [`mm`, [8, -5], `b1`], { style: `dashed` }),
};

var em = { c01: $p.c01, c12: $p.c12, c23: $p.c23 };

var tm = { ...em, c34: $p.c34, mine: $p.mine };

var nm = (e) => Object.fromEntries(Object.entries(em).map(([t, n], r) => [t, r >= e ? { ...n, style: `cut` } : n]));

var rm = (e = `nonce 1, 2, 3…`) => ({ route: [`mine`], kind: `letter`, caption: e, rate: 0.7 });

var im = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var am = x({ x: 0, y: 0 }, `Scorecard: proof of work`, [], {
  icon: `boxes`,
  chart: `score`,
  rows: [
    { label: `Brute force (mining is brute force, by design)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (Grover only square-roots the search)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (one rule bug could split the chain)`, icon: `bug`, verdict: `bends` },
    { label: `People (a few mining pools hold most power)`, icon: `users`, verdict: `bends` },
    { label: `AI (no pattern to learn in SHA-256)`, icon: `bot`, verdict: `holds` },
  ],
});

var om = {
  id: `blockchain`,
  title: `Blocks & Proof of Work`,
  summary: `A chain of fingerprints that’s expensive to write and cheap to check.`,
  minutes: 13,
  level: `beginner`,
  metrics: [`blocks`, `target`, `rewrite`],
  legend: [`letter`, `coin`],
  goals: [
    { text: `Why editing an old block breaks the chain`, step: 3 },
    { text: `What miners are actually doing`, step: 5 },
    { text: `Why rewriting history needs half the world’s mining`, step: 9 },
    { text: `Why people wait for six confirmations`, step: 10 },
  ],
  steps: [
    {
      short: `A page`,
      chapter: `setup`,
      title: `A page of the ledger`,
      body: [
        `Bitcoin’s ledger is written in pages called <b>blocks</b>, about one every 10 minutes. Each block holds a batch of payments and a small header.`,
        `The header is just 80 bytes: the fingerprint (hash) of the previous block, one fingerprint covering all of this block’s payments, the time, a difficulty target, and a counter called the <b>nonce</b>. The block’s own fingerprint is the SHA-256 hash of that header, taken twice (module 02).`,
      ],
      metrics: { blocks: `4`, target: `—`, rewrite: `—` },
      scene: {
        entities: {
          ...Zp({ b: [{}, {}, {}, { tags: [Wp(`80-byte header`, `paper`, `file`)] }] }),
          card: im(
            `A block header: 80 bytes`,
            [
              `+ the previous block’s hash`,
              `+ one hash of all its payments`,
              `+ the time and a difficulty target`,
              `+ a counter: the nonce`,
              `# block hash = SHA-256 twice over the header`,
            ],
            `boxes`,
          ),
        },
        links: em,
        flows: [],
      },
    },
    {
      short: `A chain`,
      chapter: `technique`,
      title: `A chain of fingerprints`,
      body: [
        `Because every header contains the hash of the block before it, the blocks form a chain, each one pointing back to its parent, all the way to the genesis block of January 2009.`,
        `A hash changes completely if one bit of its input changes. So each block’s hash depends on its own payments and, through its parent’s hash, on every block before it.`,
      ],
      metrics: { blocks: `4`, target: `—`, rewrite: `—` },
      scene: {
        entities: {
          ...Zp({ b: [{}, { tags: [Wp(`points back to block 1`, `green`, `gitCommit`)] }] }),
          card: im(
            `Each block points back`,
            [
              `= block 2 holds block 1’s hash`,
              `= block 3 holds block 2’s hash`,
              `= …back to block 0, January 2009`,
              `# one hash pins down all of history`,
            ],
            `gitCommit`,
          ),
        },
        links: em,
        flows: [],
      },
    },
    {
      short: `Edit`,
      chapter: `problem`,
      title: `Edit an old payment`,
      body: [
        `Mallory changes one payment in block 2 so a coin goes to her. Block 2’s hash changes completely.`,
        `Now block 3 holds a hash that no longer matches its parent, and every link after it is broken too. Every node can see it in an instant by recomputing a few hashes.`,
      ],
      changes: [`+ Mallory`],
      metrics: { blocks: `4`, target: `—`, rewrite: `redo blocks 2, 3 and 4` },
      scene: {
        entities: {
          ...Zp({
            mal: !0,
            b: [
              {},
              { state: `broken`, text: `8c31f0…`, tags: [Wp(`edited`, `red`, `hammer`)] },
              { state: `broken` },
              { state: `broken` },
            ],
          }),
          card: im(
            `One edit, three broken links`,
            [
              `! block 2: payment changed, new hash`,
              `! block 3 still points at the old hash`,
              `! so does everything after it`,
              `= any node spots it in microseconds`,
            ],
            `unplug`,
          ),
        },
        links: { ...nm(1), edit: $p.edit },
        flows: [{ route: [`edit`], kind: `tampered`, caption: `coin → Mallory`, rate: 0.5 }],
      },
    },
    {
      short: `Merkle tree`,
      chapter: `technique`,
      title: `Thousands of payments, one hash`,
      body: [
        `A block holds thousands of payments but its header has room for one 32-byte hash. So the payments are hashed in pairs, the pairs hashed again, and so on until one hash is left: the <b>Merkle root</b>.`,
        `With four payments A, B, C, D: hash A with B, hash C with D, then hash those two. Change any payment and the root changes. And proving one payment is in a block of 4,096 takes just 12 hashes, because 2¹² = 4,096.`,
      ],
      changes: [`~ the blocks mended`],
      metrics: { blocks: `4`, target: `—`, rewrite: `—` },
      scene: {
        entities: {
          ...Zp({ b: [{}, {}, { tags: [Wp(`Merkle root`, `paper`, `gitBranch`)] }] }),
          card: im(
            `A Merkle tree of four payments`,
            [
              `+ A  B  C  D`,
              `+ H(AB)     H(CD)`,
              `= root = H( H(AB) H(CD) )`,
              `# a proof for 1 of 4,096 payments: 12 hashes`,
            ],
            `gitBranch`,
          ),
        },
        links: em,
        flows: [],
      },
    },
    {
      short: `Mining`,
      chapter: `technique`,
      title: `Mining: guess the nonce`,
      body: [
        `To add block 5, its header’s hash must be below a target number, which in effect means it must start with enough zeros. Nobody can work out which nonce gives such a hash. The only way is to try: set the nonce, hash, check, add one, repeat.`,
        `Say the hash must start with 4 hexadecimal zeros. Each hex digit has 16 values, so each try has a 1 in 16⁴ = 65,536 chance. A <b>miner</b> is a machine that does nothing but these tries, very fast.`,
      ],
      changes: [`+ a miner`, `+ block 5, not yet found`],
      metrics: { blocks: `4 + 1 being mined`, target: `0000`, rewrite: `—` },
      scene: {
        entities: {
          ...Zp({ next: !0, miner: !0 }),
          card: im(
            `Guessing the nonce`,
            [
              `! nonce 1 → 8f3a…`,
              `! nonce 2 → 51c0…`,
              `! nonce 3 → e902…`,
              `= nonce 65,201 → 0000b7…  found`,
              `# chance per try: 1 in 16⁴ = 65,536`,
            ],
            `hash`,
          ),
        },
        links: tm,
        flows: [rm()],
      },
    },
    {
      short: `Easy to check`,
      chapter: `insight`,
      title: `Hard to find, easy to check`,
      body: [
        `Finding the nonce took tens of thousands of tries; checking it takes one hash. Any node can confirm in a microsecond that the block cost a lot of work to make, without trusting the miner.`,
        `That is what makes work countable, and so usable as a vote. The miner who finds the block is paid in new bitcoin: 3.125 per block since April 2024, plus the payments’ fees. The reward halves every 210,000 blocks, so the total stops just short of 21 million.`,
      ],
      metrics: { blocks: `5`, target: `0000`, rewrite: `—` },
      scene: {
        entities: {
          ...Zp({
            next: { text: `0000b7…`, label: `block 5`, tags: [Wp(`checked: 1 hash`, `green`, `check`)] },
            miner: { tags: [Wp(`+3.125 BTC`, `green`, `bitcoin`)] },
          }),
          card: im(
            `Find versus check`,
            [
              `! to find: about 65,536 tries`,
              `= to check: 1 hash`,
              `+ reward: 3.125 new BTC + fees`,
              `# halves every 210,000 blocks: under 21m in all`,
            ],
            `scale`,
          ),
        },
        links: tm,
        flows: [{ route: [`mine`], kind: `coin`, caption: `3.125 BTC`, rate: 0.5 }],
      },
    },
    {
      short: `Difficulty`,
      chapter: `technique`,
      title: `Ten minutes, whatever happens`,
      body: [
        `More miners would mean faster blocks, so every 2,016 blocks, about two weeks, every node recalculates the target from how long those blocks actually took. Too fast, and the target gets harder; too slow, easier.`,
        `In late 2026 the whole network makes about 10²¹ hashes a second, a zettahash. Times 600 seconds, one block takes about 6 × 10²³ tries, so the hash must start with about 19 hexadecimal zeros, not 4.`,
      ],
      metrics: { blocks: `5`, target: `about 19 zeros`, rewrite: `—` },
      scene: {
        entities: {
          ...Zp({
            next: { text: `0000b7…`, label: `block 5` },
            miner: { label: `All miners`, tags: [Wp(`10²¹ hashes a second`, `paper`, `gauge`)] },
          }),
          card: im(
            `Keeping the pace`,
            [
              `+ every 2,016 blocks: about two weeks`,
              `+ blocks too fast: target harder`,
              `+ blocks too slow: target easier`,
              `# late 2026: about 19 hex zeros`,
            ],
            `gauge`,
          ),
        },
        links: tm,
        flows: [rm(`trying…`)],
      },
    },
    {
      short: `Heaviest chain`,
      chapter: `technique`,
      title: `The heaviest chain wins`,
      body: [
        `Sometimes two miners find a block within seconds of each other, and for a moment there are two versions of the latest page. Nodes keep both and build on the one they heard first.`,
        `As soon as one side gets the next block, every node switches to it: the rule is to follow the chain with the most total work behind it. The losing block is dropped and its payments go back in the queue to be included again.`,
      ],
      metrics: { blocks: `5`, target: `about 19 zeros`, rewrite: `—` },
      scene: {
        entities: {
          ...Zp({
            next: { text: `0000b7…`, label: `block 5`, tags: [Wp(`most work: kept`, `green`, `check`)] },
            miner: !0,
          }),
          card: im(
            `Two blocks at once`,
            [
              `+ two miners find block 5 together`,
              `+ nodes keep both for a while`,
              `= the next block decides`,
              `# follow the chain with the most work`,
            ],
            `split`,
          ),
        },
        links: tm,
        flows: [rm(`block 6…`)],
      },
    },
    {
      short: `51%`,
      chapter: `problem`,
      title: `Rewriting history`,
      body: [
        `To make her edit to block 2 stick, Mallory must redo the work for blocks 2, 3, 4 and 5, then overtake the honest miners, who keep adding a block every 10 minutes.`,
        `With less than half of all mining power she falls further behind every hour. With more than half, a <b>51% attack</b>, she would eventually overtake them and could rewrite recent payments. On Bitcoin that means buying and running more mining machines than the rest of the world combined.`,
      ],
      changes: [`+ Mallory’s miner`],
      metrics: { blocks: `5`, target: `about 19 zeros`, rewrite: `outwork the whole world` },
      scene: {
        entities: {
          ...Zp({
            mal: !0,
            next: { text: `0000b7…`, label: `block 5` },
            miner: { label: `Honest miners` },
            b: [{}, { state: `broken`, text: `8c31f0…` }],
          }),
          card: im(
            `Catching up`,
            [
              `! Mallory: redo blocks 2 to 5`,
              `+ honest miners: one more every 10 minutes`,
              `+ under 50%: she falls further behind`,
              `! over 50%: she can win, eventually`,
            ],
            `gauge`,
          ),
        },
        links: { ...tm, edit: $p.edit },
        flows: [rm(`block 6…`), { route: [`edit`], kind: `tampered`, caption: `redo block 2`, rate: 0.5 }],
      },
    },
    {
      short: `Confirmations`,
      chapter: `technique`,
      title: `Wait for six blocks`,
      body: [
        `So people receiving bitcoin wait. Each block added on top of a payment is a <b>confirmation</b>, and each one makes rewriting it harder.`,
        `Satoshi’s paper worked out the odds. An attacker with 10% of the mining power who is 5 blocks behind catches up with a chance of about 0.09%; at 6 blocks, about 0.02%. Six confirmations, about an hour, became the usual rule for large payments.`,
      ],
      changes: [`− Mallory`],
      metrics: { blocks: `5`, target: `about 19 zeros`, rewrite: `redo 4 blocks, then overtake` },
      scene: {
        entities: {
          ...Zp({
            next: { text: `0000b7…`, label: `block 5` },
            miner: !0,
            b: [{}, { tags: [Wp(`4 confirmations`, `green`, `listChecks`)] }],
          }),
          card: im(
            `Attacker with 10% of the power`,
            [
              `! 1 block behind: about 20%`,
              `+ 5 blocks behind: about 0.09%`,
              `= 6 blocks behind: about 0.02%`,
              `# from the Bitcoin paper, section 11`,
            ],
            `listChecks`,
          ),
        },
        links: tm,
        flows: [rm(`block 6…`)],
      },
    },
    {
      short: `The cost`,
      chapter: `tradeoff`,
      title: `The electricity bill`,
      body: [
        `The security is the cost. Because every vote is paid for in electricity, Bitcoin mining uses a lot of it. The University of Cambridge estimated about 138 terawatt-hours a year in mid-2024, roughly half a percent of all the electricity used on Earth.`,
        `That’s the trade-off. Proof of work makes rewriting history expensive by making writing it expensive too. Other systems, such as Ethereum since 2022, vote with money locked up as a deposit instead, which uses far less energy but brings its own risks.`,
      ],
      metrics: { blocks: `5`, target: `about 19 zeros`, rewrite: `outwork the whole world` },
      scene: {
        entities: {
          ...Zp({
            next: { text: `0000b7…`, label: `block 5` },
            miner: { label: `All miners`, tags: [Wp(`about 138 TWh a year`, `red`, `zap`)] },
          }),
          card: im(
            `What the work costs`,
            [
              `! about 138 TWh a year (mid-2024)`,
              `! about 0.5% of the world’s electricity`,
              `+ the cost is what makes cheating costly`,
              `# University of Cambridge, April 2025`,
            ],
            `zap`,
          ),
        },
        links: tm,
        flows: [rm(`trying…`)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `Each block holds the previous block’s hash, so editing an old payment breaks every link after it. A Merkle tree folds thousands of payments into one hash. Mining is guessing a nonce until the block’s hash is small enough: hard to find, one hash to check. Difficulty keeps blocks about 10 minutes apart, nodes follow the chain with the most work, and rewriting history means outworking everyone, which is why people wait for six confirmations.`,
        `The scorecard: mining is brute force by design, and a quantum computer barely helps, since Grover’s search only square-roots the work and the target simply adjusts. One bug in the rules could split the chain, and a handful of mining pools controls most of the power. SHA-256 has no pattern for an AI to learn.`,
      ],
      metrics: { blocks: `5`, target: `about 19 zeros`, rewrite: `outwork the whole world` },
      scene: {
        entities: { ...Zp({ next: { text: `0000b7…`, label: `block 5` }, miner: !0 }), card: am },
        links: tm,
        flows: [rm(`trying…`)],
      },
    },
  ],
};

var sm = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var cm = (e = {}) => S(-8, 0, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var lm = (e = {}) => C(-8, -7, `key`, { state: `private`, label: `Private key`, labelIcon: `key`, ...e });

var um = (e = {}) =>
  C(-8, -7, `hwwallet`, {
    text: `Send 0.5 BTC`,
    sub: `to bc1q…7k2`,
    state: `confirm`,
    label: `Hardware wallet`,
    labelIcon: `shieldCheck`,
    ...e,
  });

var dm = (e = {}) => C(-15, -10, `card`, { state: `seed`, label: `Seed phrase`, labelIcon: `scroll`, ...e });

var fm = (e = {}) => m(8, 8, { s: 3.4, h: 22, color: `slab`, glyph: `network`, label: [`Bitcoin`, `network`], ...e });

var pm = (e = {}) => C(8, -4, `coins`, { label: `Coins at bc1q…7k2`, labelIcon: `bitcoin`, ...e });

var mm = (e = {}) => S(4, -14, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var hm = (e = {}) => ({
  alice: cm(e.alice),
  ...(e.hw ? { key: um(e.key) } : { key: lm(e.key) }),
  ...(e.seed ? { seed: dm(e.seed === !0 ? {} : e.seed) } : {}),
  net: fm(e.net),
  coins: pm(e.coins),
  ...(e.mal ? { mal: mm(e.mal === !0 ? {} : e.mal) } : {}),
});

var gm = {
  hold: _(`key`, `alice`, [`key`, `alice`]),
  spend: _(`alice`, `net`, [`alice`, [7.2, 0], [7.2, 8], `net`]),
  owns: _(`net`, `coins`, [`net`, [8.8, 8], [8.8, -4], `coins`]),
  steal: _(`mal`, `key`, [`mal`, [-8, -14], `key`], { style: `dashed` }),
  phish: _(`mal`, `alice`, [`mal`, [4, -1.2], [-8, -1.2], `alice`], { style: `dashed` }),
};

var _m = { hold: gm.hold, spend: gm.spend, owns: gm.owns };

var vm = (e = `pay 0.5 BTC, signed`) => ({ route: [`spend`, `owns`], kind: `letter`, caption: e, rate: 0.35 });

var ym = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var bm = x({ x: 0, y: 0 }, `Scorecard: Bitcoin keys`, [], {
  icon: `key`,
  chart: `score`,
  rows: [
    { label: `Brute force (2²⁵⁶ keys; 2¹²⁸ steps to break one)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (revealed public keys are exposed)`, icon: `atom`, verdict: `breaks` },
    { label: `Bugs (bad random numbers have leaked keys)`, icon: `bug`, verdict: `bends` },
    { label: `People (lost words, phished words)`, icon: `users`, verdict: `breaks` },
    { label: `AI (convincing phishing, not maths)`, icon: `bot`, verdict: `bends` },
  ],
});

var xm = {
  id: `bitcoin-keys`,
  title: `Keys, Wallets & Seed Phrases`,
  summary: `No accounts, only keys: whoever holds the private key owns the coins.`,
  minutes: 12,
  level: `beginner`,
  metrics: [`privKey`, `pubKey`],
  legend: [`letter`, `tampered`, `key`],
  goals: [
    { text: `How a key becomes an address`, step: 4 },
    { text: `What a seed phrase is`, step: 6 },
    { text: `The ways people lose their coins`, step: 9 },
    { text: `What a hardware wallet protects`, step: 10 },
  ],
  steps: [
    {
      short: `No accounts`,
      chapter: `setup`,
      title: `No accounts, only keys`,
      body: [
        `A bank knows your name and can reset your password. Bitcoin has no accounts at all. The ledger only records, for each coin, which key is allowed to spend it.`,
        `So owning bitcoin means holding a <b>private key</b>. Whoever has it can spend the coins, and nobody can undo a payment or give the key back if it’s lost.`,
      ],
      metrics: { privKey: `only Alice has it`, pubKey: `—` },
      scene: {
        entities: {
          ...hm(),
          card: ym(
            `Who owns a coin?`,
            [
              `+ a bank: whoever the bank says`,
              `= Bitcoin: whoever holds the key`,
              `! no reset, no refunds, no help desk`,
              `# the key is the money`,
            ],
            `key`,
          ),
        },
        links: _m,
        flows: [],
      },
    },
    {
      short: `Private key`,
      chapter: `technique`,
      title: `A private key is a random number`,
      body: [
        `A private key is a number picked at random from 1 to about 1.16 × 10⁷⁷, a range almost as big as 2²⁵⁶. Think of 256 coin tosses written down as heads and tails.`,
        `Guessing someone else’s is hopeless. Even the best known attack on the curve needs about 2¹²⁸ steps, the same wall you met with AES keys (module 02). The danger is never the size of the number; it’s how it was picked and where it’s kept.`,
      ],
      metrics: { privKey: `only Alice has it`, pubKey: `—` },
      scene: {
        entities: {
          ...hm({ key: { tags: [sm(`256 random bits`, `paper`, `hash`)] } }),
          card: ym(
            `Alice’s private key`,
            [
              `+ a number from 1 to about 1.16 × 10⁷⁷`,
              `+ like 256 coin tosses`,
              `= best attack: about 2¹²⁸ steps`,
              `# the risk is how it’s made and kept`,
            ],
            `hash`,
          ),
        },
        links: _m,
        flows: [],
      },
    },
    {
      short: `Public key`,
      chapter: `technique`,
      title: `The public key: one way only`,
      body: [
        `Bitcoin uses the elliptic curve called secp256k1 (module 03). Multiply the curve’s fixed starting point by the private key and you get another point: the <b>public key</b>.`,
        `Going forward takes a fraction of a millisecond. Going back, from the public key to the private key, is the elliptic-curve discrete log problem, which no ordinary computer can solve for numbers this size.`,
      ],
      changes: [`+ Alice’s public key`],
      metrics: { privKey: `only Alice has it`, pubKey: `Alice knows it` },
      scene: {
        entities: {
          ...hm({ key: { tags: [sm(`× curve point → public key`, `green`, `arrowRight`)] } }),
          card: ym(
            `From private to public`,
            [
              `+ private key: k`,
              `+ public key: k × G, a point on the curve`,
              `= forwards: a fraction of a millisecond`,
              `! backwards: the discrete log problem`,
            ],
            `route`,
          ),
        },
        links: _m,
        flows: [],
      },
    },
    {
      short: `Address`,
      chapter: `technique`,
      title: `The address: a hash of the key`,
      body: [
        `The usual kind of address is a hash of the public key: SHA-256, then RIPEMD-160, giving 20 bytes, written as a short string such as bc1q…7k2. That’s what Alice gives people who want to pay her.`,
        `A hash can’t be reversed, so until Alice spends, the world sees only the hash and her public key stays hidden. Newer Taproot addresses, used since November 2021, put a form of the public key in the address itself.`,
      ],
      changes: [`~ the coins are now at Alice’s address`],
      metrics: { privKey: `only Alice has it`, pubKey: `hidden behind a hash` },
      scene: {
        entities: {
          ...hm({ coins: { tags: [sm(`address = hash of public key`, `green`, `hash`)] } }),
          card: ym(
            `Key → address`,
            [
              `+ private key → public key`,
              `+ public key → SHA-256 → RIPEMD-160`,
              `= address: 20 bytes, bc1q…7k2`,
              `# Taproot (2021): the key is in the address`,
            ],
            `hash`,
          ),
        },
        links: _m,
        flows: [{ route: [`owns`], kind: `coin`, caption: `paid to bc1q…7k2`, rate: 0.4 }],
      },
    },
    {
      short: `Spending`,
      chapter: `technique`,
      title: `Spending means signing`,
      body: [
        `To spend, Alice writes a transaction (“pay 0.5 BTC to Bob’s address”) and signs it with her private key. She sends it, with her public key, to the network.`,
        `Every node checks two things: that the public key hashes to the address holding the coins, and that the signature is valid for that key. Nobody needs to know who Alice is. From now on her public key is public.`,
      ],
      metrics: { privKey: `only Alice has it`, pubKey: `revealed when spent` },
      scene: {
        entities: {
          ...hm({ net: { tags: [sm(`signature valid`, `green`, `check`)] } }),
          card: ym(
            `What every node checks`,
            [
              `= public key → hash → matches the address`,
              `= signature valid for that public key`,
              `+ no name, no account, no password`,
              `! the public key is now on the record`,
            ],
            `fileKey`,
          ),
        },
        links: _m,
        flows: [vm()],
      },
    },
    {
      short: `Seed phrase`,
      chapter: `technique`,
      title: `Twelve words`,
      body: [
        `A wallet uses a new key for every payment it receives, so it holds many. Rather than back up each one, it derives them all from one secret, written as a <b>seed phrase</b> of 12 or 24 words (a standard called BIP-39).`,
        `The words come from a list of 2,048. Twelve of them carry 128 random bits plus a 4-bit checksum, because 2,048 = 2¹¹ and 12 × 11 = 132. Write them on paper, and those words restore every key on any wallet.`,
      ],
      changes: [`+ Alice’s seed phrase`],
      metrics: { privKey: `on paper, as 12 words`, pubKey: `revealed when spent` },
      scene: {
        entities: {
          ...hm({ seed: !0 }),
          card: ym(
            `A seed phrase`,
            [
              `+ 12 words from a list of 2,048`,
              `+ 2,048 = 2¹¹, so 12 words = 132 bits`,
              `= 128 random bits + 4-bit checksum`,
              `# the words are every key at once`,
            ],
            `scroll`,
          ),
        },
        links: _m,
        flows: [],
      },
    },
    {
      short: `Lost`,
      chapter: `problem`,
      title: `Lose the words, lose the coins`,
      body: [
        `With no bank, a lost key is lost money. In 2024 the analysts Chainalysis counted about 1.8 million bitcoin that hadn’t moved since 2014. Some may just be saved, but nobody can tell which, and lost ones never come back.`,
        `In August 2013 a man in Wales threw out an old hard drive that he says held the key to 8,000 bitcoin. It went to the council landfill. In January 2025 the High Court dismissed his claim to dig it up, and in March the Court of Appeal refused to hear it.`,
      ],
      metrics: { privKey: `lost`, pubKey: `revealed when spent` },
      scene: {
        entities: {
          ...hm({
            seed: { pwned: 1 },
            key: { state: `private`, tags: [sm(`gone`, `red`, `close`)] },
            coins: { tags: [sm(`stuck forever`, `red`, `lock`)] },
          }),
          card: ym(
            `Lost for good`,
            [
              `! about 1.8m BTC unmoved since 2014`,
              `! one drive in a landfill: 8,000 BTC, he says`,
              `# no reset, ever`,
            ],
            `lock`,
          ),
        },
        links: _m,
        flows: [],
      },
    },
    {
      short: `Bad random`,
      chapter: `problem`,
      title: `A random number that wasn’t`,
      body: [
        `Every signature uses a fresh secret random number as well as the key. Use the same one twice and anyone who sees both signatures can work out the private key with school algebra.`,
        `In August 2013 a flaw in Android’s random number generator did exactly that. Bitcoin wallet apps on Android phones made signatures that repeated the secret number, and thieves worked out the keys. A 2014 study found one thief had taken over 59 bitcoins from wallets that repeated it.`,
      ],
      changes: [`+ Mallory`],
      metrics: { privKey: `guessable`, pubKey: `revealed when spent` },
      scene: {
        entities: {
          ...hm({ mal: !0, key: { pwned: 1, tags: [sm(`same random number twice`, `red`, `hash`)] } }),
          card: ym(
            `Android wallets, August 2013`,
            [
              `! two signatures, same random number`,
              `! → the private key, by algebra`,
              `! one thief: over 59 BTC`,
              `= fixed by an Android update`,
            ],
            `smartphone`,
          ),
        },
        links: { ..._m, steal: gm.steal },
        flows: [vm(`signature #2`), { route: [`steal`], kind: `key`, caption: `key worked out`, rate: 0.5 }],
      },
    },
    {
      short: `Stolen words`,
      chapter: `problem`,
      title: `“Please confirm your 24 words”`,
      body: [
        `Thieves who can’t reach the key go after the words. In 2020 the wallet maker Ledger was hacked, and that December about 272,000 customers’ names, home addresses and phone numbers were posted online. Customers then got emails, letters and even doctored devices in the post, all asking for their 24 words.`,
        `Other malware watches the clipboard. When Alice copies Bob’s address to paste it into her wallet, it quietly swaps in Mallory’s. The payment is valid and signed by Alice; it just goes to the wrong place.`,
      ],
      metrics: { privKey: `typed into a fake form`, pubKey: `revealed when spent` },
      scene: {
        entities: {
          ...hm({ mal: !0, seed: { tags: [sm(`“verify your words”`, `red`, `mail`)] } }),
          card: ym(
            `Two tricks`,
            [
              `! a letter or email asking for the words`,
              `! Ledger, 2020: 272,000 home addresses leaked`,
              `! clipboard malware swaps the address`,
              `# no real wallet ever asks for the words`,
            ],
            `mail`,
          ),
        },
        links: { ..._m, phish: gm.phish },
        flows: [
          { route: [`phish`], kind: `tampered`, caption: `confirm your 24 words`, rate: 0.45 },
          vm(`pay 0.5 BTC to Mallory`),
        ],
      },
    },
    {
      short: `Hardware wallet`,
      chapter: `solution`,
      title: `A key that never leaves`,
      body: [
        `A <b>hardware wallet</b> is a small device that makes and keeps the private key inside it. The computer prepares the payment, but only the device can sign, and the key never comes out, so malware on the computer can’t copy it.`,
        `Its own screen shows the real amount and address, and Alice approves with a button on the device. If clipboard malware swapped the address, the screen shows Mallory’s, not Bob’s. Read the screen, not the computer.`,
      ],
      changes: [`~ the key moves into a hardware wallet`],
      metrics: { privKey: `on the device only`, pubKey: `revealed when spent` },
      scene: {
        entities: {
          ...hm({ hw: !0, seed: !0 }),
          card: ym(
            `What the device does`,
            [
              `= makes and keeps the key inside`,
              `= signs inside; the key never leaves`,
              `= shows amount and address on its screen`,
              `# check the device’s screen, not the PC’s`,
            ],
            `shieldCheck`,
          ),
        },
        links: _m,
        flows: [vm(`pay 0.5 BTC, signed on device`)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `Bitcoin has no accounts, only keys. A private key is a random 256-bit number; the public key is that number times a curve point; an address is a hash of the public key, which stays hidden until you spend. Twelve words regenerate every key. People lose coins by losing the words, by bad random numbers, by typing the words into fake forms, and by malware that swaps addresses. A hardware wallet keeps the key and shows what you sign.`,
        `The scorecard: no one will guess a 256-bit key, but a large quantum computer running Shor’s algorithm could work out a private key from a public key, so coins whose public keys are already on the record are exposed (module 12). Bugs in random number generators have leaked keys, people are the main way coins are lost, and AI makes the fake letters and emails more convincing.`,
      ],
      metrics: { privKey: `on the device only`, pubKey: `revealed when spent` },
      scene: { entities: { ...hm({ hw: !0, seed: !0 }), card: bm }, links: _m, flows: [vm()] },
    },
  ],
};

var Sm = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Cm = (e = {}) => S(-18, 0, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var wm = (e = {}) => S(17, 0, `bob`, { label: `Bob`, labelIcon: `user`, ...e });

var Tm = (e = {}) => C(-11, 5, `coins`, { label: `0.3 BTC`, labelIcon: `bitcoin`, ...e });

var Em = (e = {}) => C(-10, -5, `coins`, { label: `0.5 BTC`, labelIcon: `bitcoin`, ...e });

var Dm = (e = {}) =>
  C(0, -1, `file`, { text: `tx`, state: `signed`, label: `Alice’s transaction`, labelIcon: `file`, ...e });

var Om = (e = {}) => C(10, 3, `coins`, { label: `Bob: 0.6 BTC`, labelIcon: `bitcoin`, ...e });

var km = (e = {}) => C(10, -5, `coins`, { label: `Change: 0.19998`, labelIcon: `bitcoin`, ...e });

var Am = (e = {}) => C(0, 12, `archive`, { fill: 0.35, label: `Mempool`, labelIcon: `inbox`, ...e });

var jm = (e = {}) => C(11, 15, `miner`, { label: `Miner`, labelIcon: `cpu`, ...e });

var Mm = (e = {}) => C(11, 23, `block`, { text: `next`, label: `Next block`, labelIcon: `boxes`, ...e });

var Nm = (e = {}) => ({
  alice: Cm(e.alice),
  u1: Tm(e.u1),
  u2: Em(e.u2),
  ...(e.tx === !1 ? {} : { tx: Dm(e.txP) }),
  ...(e.out ? { o1: Om(e.o1), o2: km(e.o2), bob: wm(e.bob) } : {}),
  ...(e.net ? { pool: Am(e.pool), miner: jm(e.miner), next: Mm(e.next) } : {}),
});

var Pm = {
  in1: _(`u1`, `tx`, [`u1`, [-4, 5], [-4, -1], `tx`]),
  in2: _(`u2`, `tx`, [`u2`, [-4, -5], [-4, -1], `tx`]),
  out1: _(`tx`, `o1`, [`tx`, [4, -1], [4, 3], `o1`]),
  out2: _(`tx`, `o2`, [`tx`, [4, -1], [4, -5], `o2`]),
  send: _(`tx`, `pool`, [`tx`, `pool`]),
  pick: _(`pool`, `miner`, [`pool`, [11, 12], `miner`]),
  seal: _(`miner`, `next`, [`miner`, `next`]),
};

var Fm = { in1: Pm.in1, in2: Pm.in2 };

var Im = { ...Fm, out1: Pm.out1, out2: Pm.out2 };

var Lm = { ...Im, send: Pm.send, pick: Pm.pick, seal: Pm.seal };

var Rm = () => [
  { route: [`in1`], kind: `coin`, caption: `0.3`, rate: 0.5 },
  { route: [`in2`], kind: `coin`, caption: `0.5`, rate: 0.5 },
];

var zm = () => [
  { route: [`out1`], kind: `coin`, caption: `0.6`, rate: 0.5 },
  { route: [`out2`], kind: `coin`, caption: `0.19998`, rate: 0.5 },
];

var Bm = (e = `signed tx`) => ({ route: [`send`, `pick`], kind: `letter`, caption: e, rate: 0.35 });

var Vm = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Hm = x({ x: 0, y: 0 }, `Scorecard: a Bitcoin transaction`, [], {
  icon: `receipt`,
  chart: `score`,
  rows: [
    { label: `Brute force (signatures and hashes hold)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (spending reveals the public key)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (one script bug could spend others’ coins)`, icon: `bug`, verdict: `bends` },
    { label: `People (a typo in the fee or address is final)`, icon: `users`, verdict: `breaks` },
    { label: `AI (no help against the maths)`, icon: `bot`, verdict: `holds` },
  ],
});

var Um = {
  id: `bitcoin-transaction`,
  title: `Anatomy of a Bitcoin Transaction`,
  summary: `Unspent outputs, change, fees, scripts and the mempool.`,
  minutes: 12,
  level: `intermediate`,
  metrics: [`fee`, `confirms`],
  legend: [`coin`, `letter`, `tampered`],
  goals: [
    { text: `Why a wallet holds coins, not a balance`, step: 2 },
    { text: `Where the fee comes from`, step: 5 },
    { text: `What happens before a payment is in a block`, step: 8 },
    { text: `Why unconfirmed isn’t final`, step: 10 },
  ],
  steps: [
    {
      short: `No balances`,
      chapter: `setup`,
      title: `Coins, not a balance`,
      body: [
        `Alice’s wallet says she has 0.8 BTC. The ledger has no such number. It holds two separate <b>unspent outputs</b> at her addresses, one of 0.3 BTC and one of 0.5, each left over from an earlier payment to her.`,
        `Think of them as two banknotes in a purse. The wallet adds them up for her, but each one is spent as a whole.`,
      ],
      metrics: { fee: `—`, confirms: `—` },
      scene: {
        entities: {
          ...Nm({ tx: !1 }),
          card: Vm(
            `Alice’s wallet`,
            [
              `+ unspent output 1: 0.3 BTC`,
              `+ unspent output 2: 0.5 BTC`,
              `= the wallet shows: 0.8 BTC`,
              `# the ledger has no balances, only outputs`,
            ],
            `wallet`,
          ),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: `Inputs`,
      chapter: `technique`,
      title: `Spend whole outputs`,
      body: [
        `Alice wants to pay Bob 0.6 BTC. Neither note covers it, so her transaction uses both as <b>inputs</b>: 0.3 + 0.5 = 0.8 BTC.`,
        `Each input points at an earlier output and carries a signature from the key that owns it (previous lesson). Once spent, an output is gone for good; nothing can spend it again.`,
      ],
      changes: [`+ Alice’s transaction`],
      metrics: { fee: `—`, confirms: `—` },
      scene: {
        entities: {
          ...Nm(),
          card: Vm(
            `Inputs`,
            [
              `+ input 1: the 0.3 output, signed`,
              `+ input 2: the 0.5 output, signed`,
              `= total in: 0.8 BTC`,
              `# spent outputs can never be spent again`,
            ],
            `merge`,
          ),
        },
        links: Fm,
        flows: Rm(),
      },
    },
    {
      short: `Change`,
      chapter: `technique`,
      title: `Outputs and change`,
      body: [
        `The transaction creates new outputs: 0.6 BTC to Bob’s address, and the rest back to a fresh address of Alice’s own, called <b>change</b>, just as a shop hands you coins back from a note.`,
        `Bob now has an unspent output of 0.6 that he can spend later, and Alice has a new one of 0.19998. Her two old ones are gone.`,
      ],
      changes: [`+ Bob’s output and Alice’s change`],
      metrics: { fee: `—`, confirms: `—` },
      scene: {
        entities: {
          ...Nm({ out: !0 }),
          card: Vm(
            `Outputs`,
            [
              `+ output 1: 0.6 BTC to Bob`,
              `+ output 2: 0.19998 BTC back to Alice`,
              `= total out: 0.79998 BTC`,
              `# in 0.8, out 0.79998: the gap?`,
            ],
            `split`,
          ),
        },
        links: Im,
        flows: [...Rm(), ...zm()],
      },
    },
    {
      short: `Fee`,
      chapter: `technique`,
      title: `The fee is what’s left over`,
      body: [
        `There’s no fee box. The fee is simply the inputs minus the outputs: 0.8 − 0.6 − 0.19998 = 0.00002 BTC. Bitcoin counts in <b>satoshis</b>, 100 million to the bitcoin, so that’s 2,000 satoshis.`,
        `Whoever mines the block that includes the transaction collects it, on top of the new coins. Forget to add a change output and the whole difference becomes the fee.`,
      ],
      metrics: { fee: `2,000 sats`, confirms: `—` },
      scene: {
        entities: {
          ...Nm({ out: !0 }),
          card: Vm(
            `Working out the fee`,
            [
              `+ in: 0.8 BTC`,
              `+ out: 0.6 + 0.19998 = 0.79998 BTC`,
              `= fee: 0.00002 BTC = 2,000 satoshis`,
              `! no change output? the rest is all fee`,
            ],
            `calculator`,
          ),
        },
        links: Im,
        flows: zm(),
      },
    },
    {
      short: `Fee rate`,
      chapter: `technique`,
      title: `Paying for space`,
      body: [
        `Blocks have limited room, measured in <b>virtual bytes</b> (vB). Alice’s transaction, with two inputs and two outputs, takes about 200 vB, so it pays 2,000 ÷ 200 = 10 satoshis per vB.`,
        `Miners don’t care about the amount sent, only the fee per byte. A payment of 100 BTC and one of 0.001 BTC that take the same space compete on the same terms.`,
      ],
      metrics: { fee: `2,000 sats: 10 sat/vB`, confirms: `—` },
      scene: {
        entities: {
          ...Nm({ out: !0 }),
          card: Vm(
            `Fee rate`,
            [`+ size: about 200 vB`, `+ fee: 2,000 sats`, `= rate: 10 sat/vB`, `# the amount sent doesn’t matter`],
            `gauge`,
          ),
        },
        links: Im,
        flows: zm(),
      },
    },
    {
      short: `Scripts`,
      chapter: `technique`,
      title: `Every output is a tiny program`,
      body: [
        `Each output carries a short <b>script</b> saying what it takes to spend it. Bob’s says, in effect: show a public key whose hash is this address, and a valid signature from that key.`,
        `When Bob spends it, every node runs the script with his key and signature. If it ends in “true”, the input is valid. Scripts can also demand two signatures out of three, or a time lock.`,
      ],
      metrics: { fee: `2,000 sats: 10 sat/vB`, confirms: `—` },
      scene: {
        entities: {
          ...Nm({ out: !0, o1: { tags: [Sm(`hash(key) = address? signature valid?`, `green`, `code`)] } }),
          card: Vm(
            `Bob’s output script`,
            [
              `+ take the public key Bob shows`,
              `+ hash it: does it match the address?`,
              `+ check his signature with that key`,
              `= both true: Bob may spend`,
            ],
            `code`,
          ),
        },
        links: Im,
        flows: zm(),
      },
    },
    {
      short: `Mempool`,
      chapter: `technique`,
      title: `The waiting room`,
      body: [
        `Alice’s wallet sends the signed transaction to a few nodes, and they pass it on until the whole network has it. Every node keeps unconfirmed transactions in a waiting room called the <b>mempool</b>.`,
        `A miner fills its next block from the mempool, highest fee rate first, until the block is full. Then a new block, about 10 minutes later, takes the next batch.`,
      ],
      changes: [`+ the mempool, a miner and the next block`],
      metrics: { fee: `2,000 sats: 10 sat/vB`, confirms: `0` },
      scene: {
        entities: {
          ...Nm({ out: !0, net: !0 }),
          card: Vm(
            `From wallet to block`,
            [
              `+ signed tx sent to a few nodes`,
              `+ passed on to every node’s mempool`,
              `= miners take the best fee rates first`,
              `# about one block every 10 minutes`,
            ],
            `inbox`,
          ),
        },
        links: Lm,
        flows: [Bm(), { route: [`seal`], kind: `letter`, caption: `best fees first`, rate: 0.5 }],
      },
    },
    {
      short: `Stuck`,
      chapter: `problem`,
      title: `Stuck in the queue`,
      body: [
        `When many people pay at once, the mempool fills, and fee rates climb. If others are paying 50 sat/vB, Alice’s 10 may wait hours or days.`,
        `Fees go wrong the other way too. On 10 September 2023 the payments firm Paxos sent a small payment with a fee of 19.82 BTC, about $520,000. The mining pool that took it, F2Pool, gave it back five days later.`,
      ],
      metrics: { fee: `2,000 sats: 10 sat/vB`, confirms: `0, waiting` },
      scene: {
        entities: {
          ...Nm({ out: !0, net: !0, pool: { fill: 0.95, tags: [Sm(`full: 50 sat/vB to get in`, `red`, `clock`)] } }),
          card: Vm(
            `A busy mempool`,
            [
              `! others pay 50 sat/vB`,
              `! Alice pays 10: she waits`,
              `! Paxos, 2023: a $520,000 fee by mistake`,
              `# fees are set by demand, not distance`,
            ],
            `hourglass`,
          ),
        },
        links: Lm,
        flows: [Bm(`10 sat/vB`), { route: [`pick`], kind: `coin`, caption: `50 sat/vB`, rate: 0.6 }],
      },
    },
    {
      short: `Replace`,
      chapter: `technique`,
      title: `Replace it with a higher fee`,
      body: [
        `Alice can fix a stuck payment by sending a new version that spends the same inputs with a bigger fee, say 60 sat/vB. Nodes swap the old one out of their mempools for the new one. This is <b>replace-by-fee</b>.`,
        `It began as an opt-in rule (BIP 125, 2015). Bitcoin Core made it the default in October 2024, and since April 2025 it can’t be switched off. Only one version can ever be mined, because they spend the same coins.`,
      ],
      metrics: { fee: `12,000 sats: 60 sat/vB`, confirms: `1` },
      scene: {
        entities: {
          ...Nm({ out: !0, net: !0, pool: { fill: 0.95 }, txP: { text: `tx v2` }, next: { text: `tx v2 ✓` } }),
          card: Vm(
            `Replace-by-fee`,
            [
              `+ v1: 10 sat/vB, stuck`,
              `= v2: same inputs, 60 sat/vB`,
              `= nodes keep v2, drop v1`,
              `# only one can be mined`,
            ],
            `refresh`,
          ),
        },
        links: Lm,
        flows: [Bm(`v2: 60 sat/vB`), { route: [`seal`], kind: `letter`, caption: `in the block`, rate: 0.5 }],
      },
    },
    {
      short: `Not final`,
      chapter: `problem`,
      title: `Zero confirmations isn’t final`,
      body: [
        `The same trick works against Bob. Until the payment is in a block, Alice could send a replacement that spends the same inputs back to herself, with a higher fee, and miners would rather take that one.`,
        `So a payment with zero confirmations is a promise, not money. For a coffee the risk may be worth it; for a car, Bob should wait for a few confirmations.`,
      ],
      metrics: { fee: `2,000 sats: 10 sat/vB`, confirms: `0: not safe yet` },
      scene: {
        entities: {
          ...Nm({ out: !0, net: !0, txP: { state: `bad`, text: `tx v2` } }),
          card: Vm(
            `Before the first block`,
            [
              `! v1: 0.6 BTC to Bob, 10 sat/vB`,
              `! v2: same coins back to Alice, 30 sat/vB`,
              `! miners prefer v2`,
              `# wait for confirmations on big payments`,
            ],
            `alert`,
          ),
        },
        links: Lm,
        flows: [{ route: [`send`, `pick`], kind: `tampered`, caption: `v2: pay myself`, rate: 0.35 }],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `Bitcoin keeps no balances, only unspent outputs. A transaction spends whole outputs as inputs and creates new ones, usually one to the payee and one back as change; the fee is whatever is left over, priced per virtual byte. Each output carries a script saying how to spend it. Transactions wait in the mempool until a miner includes them, can be replaced with a higher fee until then, and so aren’t final at zero confirmations.`,
        `The scorecard: the signatures and hashes hold against guessing, but spending reveals the public key, which a future quantum computer could use. A bug in how scripts are checked could let someone spend coins that aren’t theirs. And people make final mistakes: a wrong address or a missing change output can’t be undone.`,
      ],
      metrics: { fee: `2,000 sats: 10 sat/vB`, confirms: `6` },
      scene: { entities: { ...Nm({ out: !0, net: !0 }), card: Hm }, links: Lm, flows: [Bm()] },
    },
  ],
};

var Wm = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Gm = (e = {}) => S(-12, 0, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var Km = (e = {}) =>
  C(0, 0, `vending`, {
    color: `purple`,
    text: `The DAO`,
    fill: 0.8,
    label: `The DAO contract`,
    labelIcon: `code`,
    ...e,
  });

var qm = (e = {}) => S(-2, -15, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var Jm = (e = {}) =>
  C(8, -10, `file`, { state: `bad`, text: `call again`, label: `Mallory’s contract`, labelIcon: `code`, ...e });

var Ym = (e = {}) => m(18, -10, { s: 3.4, h: 22, color: `blue`, glyph: `landmark`, label: [`Flash`, `lender`], ...e });

var Xm = (e = {}) => m(10, 8, { s: 3.4, h: 22, color: `yellow`, glyph: `chartLine`, label: [`Price`, `feed`], ...e });

var Zm = (e = {}) => C(-12, 0, `vault`, { label: `ETH locked on Ethereum`, labelIcon: `lock`, ...e });

var Qm = (e = {}) => C(8, 10, `block`, { text: `ETH`, label: `Ethereum: money back`, labelIcon: `undo`, ...e });

var $m = (e = {}) => C(14, -4, `block`, { text: `ETC`, label: `Ethereum Classic`, labelIcon: `gitBranch`, ...e });

var eh = (e = {}) => ({
  ...(e.vault ? { vault: Zm(e.vault === !0 ? {} : e.vault) } : e.alice === !1 ? {} : { alice: Gm(e.alice) }),
  dao: Km(e.dao),
  ...(e.mal ? { mal: qm(e.malP), malC: Jm(e.malC) } : {}),
  ...(e.lender ? { lender: Ym(e.lender === !0 ? {} : e.lender) } : {}),
  ...(e.feed ? { feed: Xm(e.feed === !0 ? {} : e.feed) } : {}),
  ...(e.fork ? { eth: Qm(e.eth), etc: $m(e.etc) } : {}),
});

var th = {
  deposit: _(`alice`, `dao`, [`alice`, `dao`]),
  call: _(`malC`, `dao`, [`malC`, [0, -10], `dao`]),
  payout: _(`dao`, `malC`, [`dao`, [8, 0], `malC`]),
  control: _(`mal`, `malC`, [`mal`, [8, -15], `malC`], { style: `dashed` }),
  loan: _(`lender`, `malC`, [`lender`, `malC`]),
  repay: _(`malC`, `lender`, [`malC`, [8, -12], [18, -12], `lender`]),
  price: _(`feed`, `dao`, [`feed`, [0, 8], `dao`]),
  f1: _(`dao`, `eth`, [`dao`, [8, 0], `eth`]),
  f2: _(`dao`, `etc`, [`dao`, [14, 0], `etc`]),
  backs: _(`vault`, `dao`, [`vault`, `dao`], { style: `chain` }),
  unbacked: _(`vault`, `dao`, [`vault`, `dao`], { style: `cut` }),
};

var nh = { call: th.call, payout: th.payout, control: th.control };

var rh = { ...nh, loan: th.loan, repay: th.repay };

var ih = (e = `1 ETH`) => ({ route: [`deposit`], kind: `ether`, caption: e, rate: 0.45 });

var ah = (e = `1 ETH`, t = 0.7) => [
  { route: [`call`], kind: `letter`, caption: `withdraw()`, rate: t },
  { route: [`payout`], kind: `ether`, caption: e, rate: t },
];

var oh = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var sh = x({ x: 0, y: 0 }, `Scorecard: smart contracts`, [], {
  icon: `code`,
  chart: `score`,
  rows: [
    { label: `Brute force (keys and hashes hold)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (the same signatures as Bitcoin)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (the code is the vault)`, icon: `bug`, verdict: `breaks` },
    { label: `People (admin keys and pause switches)`, icon: `users`, verdict: `bends` },
    { label: `AI (reads code fast, for both sides)`, icon: `bot`, verdict: `bends` },
  ],
});

var ch = {
  id: `smart-contracts`,
  title: `Smart Contracts & DeFi Hacks`,
  summary: `Code that holds money, and the bugs that drained it, from The DAO to bridge hacks.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`contractHolds`, `stolen`],
  legend: [`ether`, `letter`, `tampered`],
  goals: [
    { text: `How calling back drains a contract`, step: 4 },
    { text: `Why a deployed contract is hard to fix`, step: 6 },
    { text: `How flash loans and price feeds are abused`, step: 9 },
    { text: `Why bridges are giant targets`, step: 10 },
    { text: `The defences around the code`, step: 11 },
  ],
  steps: [
    {
      short: `Contracts`,
      chapter: `setup`,
      title: `Code that holds money`,
      body: [
        `Bitcoin’s scripts can only say who may spend a coin. Ethereum, launched on 30 July 2015, lets anyone put a whole program on its ledger, called a <b>smart contract</b>. Every node runs it, and it can hold ether, Ethereum’s coin, and pay it out by its own rules.`,
        `Think of a vending machine with no shopkeeper: put a coin in, and the code decides what comes out. Nobody can stop it, and by default nobody can change its code once it’s there.`,
      ],
      metrics: { contractHolds: `100 ETH`, stolen: `—` },
      scene: {
        entities: {
          ...eh(),
          card: oh(
            `A smart contract`,
            [
              `+ a program stored on the ledger`,
              `+ every node runs the same code`,
              `+ it holds ether and pays it out`,
              `# no owner can step in`,
            ],
            `code`,
          ),
        },
        links: { deposit: th.deposit },
        flows: [ih()],
      },
    },
    {
      short: `The DAO`,
      chapter: `setup`,
      title: `A fund run by code`,
      body: [
        `In 2016 a contract called <b>The DAO</b> set out to be an investment fund with no managers. Investors would vote on projects, and anyone could take their share back out whenever they liked.`,
        `Between 30 April and 28 May 2016 it took in about 12 million ether, then worth about $150 million. All of it was guarded by nothing but the contract’s code.`,
      ],
      metrics: { contractHolds: `12m ETH (about $150m)`, stolen: `—` },
      scene: {
        entities: {
          ...eh({ dao: { fill: 1 } }),
          card: oh(
            `The DAO, 2016`,
            [
              `+ 30 April to 28 May 2016`,
              `+ about 12m ETH, about $150m`,
              `+ investors vote; anyone can leave`,
              `# the code is the only guard`,
            ],
            `landmark`,
          ),
        },
        links: { deposit: th.deposit },
        flows: [ih(`12m ETH`)],
      },
    },
    {
      short: `Call back`,
      chapter: `problem`,
      title: `Pay first, write it down later`,
      body: [
        `To leave, an investor called the contract’s withdraw function. It checked the balance, sent the ether, and only then set the balance to zero. But sending ether to another contract runs that contract’s code.`,
        `Mallory has 1 ETH in a fund of 100. Her contract asks for its 1 ETH, and when the payment arrives, her code asks again before the first call has finished. The balance still says 1, so it pays again. Ten round trips take 10 ETH. This is <b>re-entrancy</b>.`,
      ],
      changes: [`+ Mallory and her contract`],
      metrics: { contractHolds: `90 ETH`, stolen: `9 ETH more than her share` },
      scene: {
        entities: {
          ...eh({ mal: !0, dao: { fill: 0.7, tags: [Wm(`balance: still 1`, `red`, `refresh`)] } }),
          card: oh(
            `Re-entrancy`,
            [
              `+ call 1: balance 1 → send 1 ETH`,
              `! paying runs her code: call 2`,
              `! balance still 1 → send 1 ETH`,
              `! 10 calls: 10 ETH for a stake of 1`,
              `# the balance is zeroed only at the end`,
            ],
            `refresh`,
          ),
        },
        links: { deposit: th.deposit, ...nh },
        flows: ah(),
      },
    },
    {
      short: `Drained`,
      chapter: `problem`,
      title: `17 June 2016`,
      body: [
        `On 17 June 2016 someone used this flaw in The DAO’s split function, the one investors used to leave. About 3.6 million ether, a third of the fund and worth over $50 million at the time, moved into a copy of the fund that they controlled.`,
        `The fund’s own rules then held that ether in the copy for 27 days. The code had done exactly what it said; it just didn’t say what its authors meant.`,
      ],
      metrics: { contractHolds: `about 8.4m ETH`, stolen: `about 3.6m ETH` },
      scene: {
        entities: {
          ...eh({
            mal: !0,
            dao: { state: `drained`, fill: 0.5, tags: [Wm(`a third gone`, `red`, `siren`)] },
            malC: { text: `3.6m ETH` },
          }),
          card: oh(
            `The DAO, 17 June 2016`,
            [
              `! about 3.6m ETH moved out`,
              `! a third of the fund, over $50m`,
              `+ held in a copy for 27 days`,
              `# the bug: pay, then update`,
            ],
            `siren`,
          ),
        },
        links: { deposit: th.deposit, ...nh },
        flows: ah(`ETH`, 0.9),
      },
    },
    {
      short: `Fix`,
      chapter: `solution`,
      title: `Write it down, then pay`,
      body: [
        `The fix is one line moved. Check the balance, set it to zero, and only then send the ether. Now when Mallory’s code calls back, the balance already says 0 and the contract pays nothing more.`,
        `Developers call this order <b>checks, effects, interactions</b>. Many contracts also add a lock that refuses any new call while one is still running.`,
      ],
      metrics: { contractHolds: `99 ETH`, stolen: `nothing: she got her own 1 ETH` },
      scene: {
        entities: {
          ...eh({
            mal: !0,
            dao: { fill: 0.8, tags: [Wm(`balance: 0`, `green`, `check`)] },
            malC: { state: `signed`, text: `call again` },
          }),
          card: oh(
            `Checks, effects, interactions`,
            [
              `= check: her balance is 1`,
              `= effect: set it to 0`,
              `= interaction: send 1 ETH`,
              `= call 2 sees 0: pays nothing`,
            ],
            `listChecks`,
          ),
        },
        links: { deposit: th.deposit, ...nh },
        flows: [
          { route: [`call`], kind: `letter`, caption: `withdraw()`, rate: 0.5 },
          { route: [`payout`], kind: `ether`, caption: `1 ETH, once`, rate: 0.25 },
        ],
      },
    },
    {
      short: `Hard fork`,
      chapter: `tradeoff`,
      title: `Undo it by changing the rules`,
      body: [
        `The DAO’s code couldn’t be patched, so Ethereum changed itself. On 20 July 2016, at block 1,920,000, upgraded nodes moved about 12 million ether out of The DAO and its copies into a recovery contract, where investors could take their ether back.`,
        `Not everyone agreed that the ledger should be rewritten. Those who refused kept running the old rules, and that chain still exists as <b>Ethereum Classic</b>. Undoing the theft split the network in two.`,
      ],
      changes: [`− Mallory`, `+ the two chains after the split`],
      metrics: { contractHolds: `12m ETH, refunded`, stolen: `none, after the fork` },
      scene: {
        entities: {
          ...eh({ fork: !0, dao: { fill: 0.8 } }),
          card: oh(
            `Two Ethereums`,
            [
              `+ 20 July 2016, block 1,920,000`,
              `= Ethereum: investors repaid`,
              `! Ethereum Classic: the old rules`,
              `# fixed by a vote of nodes, not by code`,
            ],
            `gitBranch`,
          ),
        },
        links: { deposit: th.deposit, f1: th.f1, f2: th.f2 },
        flows: [
          { route: [`f1`], kind: `ether`, caption: `refund`, rate: 0.4 },
          { route: [`f2`], kind: `letter`, caption: `old rules`, rate: 0.3 },
        ],
      },
    },
    {
      short: `Flash loan`,
      chapter: `technique`,
      title: `Borrow millions for one transaction`,
      body: [
        `An Ethereum transaction is all or nothing: if any step fails, every step is undone. A <b>flash loan</b> uses that. A lending contract hands over any amount with no deposit, on one condition: it comes back, plus a small fee, before the same transaction ends. If it doesn’t, the loan never happened.`,
        `So anyone can command $10 million they don’t have, for the length of one transaction. That’s handy for honest traders, and it means an attacker no longer needs to be rich to push hard on a weak contract.`,
      ],
      changes: [`+ Mallory’s contract`, `+ a flash lender`],
      metrics: { contractHolds: `$10m lent, $10m + fee back`, stolen: `nothing` },
      scene: {
        entities: {
          ...eh({
            mal: !0,
            lender: !0,
            dao: { text: `lend`, label: `Lending app` },
            malC: { state: `signed`, text: `borrow` },
          }),
          card: oh(
            `A flash loan`,
            [
              `+ borrow $10m, no deposit`,
              `+ use it inside one transaction`,
              `= repay $10m + fee, or …`,
              `= … the whole thing is undone`,
              `# the lender can’t lose`,
            ],
            `zap`,
          ),
        },
        links: { deposit: th.deposit, ...rh },
        flows: [
          { route: [`loan`], kind: `ether`, caption: `$10m`, rate: 0.45 },
          { route: [`repay`], kind: `ether`, caption: `$10m + fee`, rate: 0.45 },
        ],
      },
    },
    {
      short: `Euler`,
      chapter: `problem`,
      title: `A check one function forgot`,
      body: [
        `On 13 March 2023 the lending app Euler Finance lost about $197 million. Every way of moving money in Euler checked afterwards that each loan was still covered by its deposit, except one: a newer function that let a borrower donate part of their deposit to the app.`,
        `With flash-loaned millions, the attacker built a large loan, gave away enough deposit to leave it badly under-covered, then from a second account took over that bad loan at the discount the rules offered. By early April the attacker had given back all the funds that could be recovered.`,
      ],
      metrics: { contractHolds: `about $197m less`, stolen: `about $197m, later returned` },
      scene: {
        entities: {
          ...eh({
            mal: !0,
            lender: !0,
            dao: {
              text: `Euler`,
              label: `Lending app`,
              state: `drained`,
              fill: 0.35,
              tags: [Wm(`donate(): no check`, `red`, `bug`)],
            },
            malC: { text: `donate()` },
          }),
          card: oh(
            `Euler Finance, March 2023`,
            [
              `+ every action: is the loan covered?`,
              `! donate(): no such check`,
              `! flash loan + donate → a broken loan`,
              `! about $197m out, later returned`,
              `= fix: the same check, every time`,
            ],
            `bug`,
          ),
        },
        links: { deposit: th.deposit, ...rh },
        flows: [
          { route: [`loan`], kind: `ether`, caption: `flash loan`, rate: 0.45 },
          { route: [`call`], kind: `tampered`, caption: `donate()`, rate: 0.5 },
          { route: [`payout`], kind: `ether`, caption: `collateral`, rate: 0.6 },
        ],
      },
    },
    {
      short: `Prices`,
      chapter: `problem`,
      title: `Whose price?`,
      body: [
        `A lending contract needs to know what deposits are worth, so it reads a price from somewhere, called an <b>oracle</b>. If that price comes from one small market, it can be moved. Say buying $5 million of a thinly traded token doubles its price: every holder now looks twice as rich, and can borrow twice as much.`,
        `In October 2022 a trader did this to Mango Markets, pushing up the price of its own token and borrowing about $110 million against it. A New York jury convicted him in April 2024, but in May 2025 the judge overturned the verdicts: the case was in the wrong court, and the evidence didn’t show he had lied to anyone.`,
      ],
      changes: [`− the flash lender`, `+ a price feed`],
      metrics: { contractHolds: `about $110m less`, stolen: `about $110m` },
      scene: {
        entities: {
          ...eh({
            mal: !0,
            feed: { tags: [Wm(`price × 2`, `red`, `trendingUp`)] },
            dao: { text: `Mango`, label: `Lending app`, state: `drained`, fill: 0.3 },
            malC: { text: `borrow` },
          }),
          card: oh(
            `Mango Markets, October 2022`,
            [
              `+ deposits valued at a market price`,
              `! a thin market: buy, price jumps`,
              `! borrow against the inflated price`,
              `! about $110m out`,
              `= fix: prices from many deep markets`,
            ],
            `chartLine`,
          ),
        },
        links: { deposit: th.deposit, ...nh, price: th.price },
        flows: [
          { route: [`price`], kind: `tampered`, caption: `price × 2`, rate: 0.45 },
          { route: [`payout`], kind: `ether`, caption: `loan`, rate: 0.6 },
        ],
      },
    },
    {
      short: `Bridges`,
      chapter: `problem`,
      title: `The bridge that minted from nothing`,
      body: [
        `Blockchains can’t see each other, so a <b>bridge</b> joins them. To move ether to Solana, you lock it in the bridge on Ethereum, and once the bridge’s guardians have signed, it mints the same amount of wrapped ether on Solana. Everything locked sits in one contract: a giant target.`,
        `On 2 February 2022 the Wormhole bridge minted 120,000 wrapped ether, more than $320 million, with nothing locked behind it. Its Solana code asked another account whether the guardians’ signatures had been checked, but never confirmed that account was the real system one. The attacker passed in a fake that said yes. The trading firm Jump, which backed Wormhole, put back the missing ether.`,
      ],
      changes: [`− the price feed`, `+ the bridge and its locked ether`],
      metrics: { contractHolds: `120,000 wETH, unbacked`, stolen: `more than $320m` },
      scene: {
        entities: {
          ...eh({
            vault: !0,
            mal: !0,
            dao: {
              color: void 0,
              text: `mint`,
              label: `Bridge on Solana`,
              labelIcon: `waypoints`,
              fill: 0.9,
              tags: [Wm(`nothing locked behind it`, `red`, `unplug`)],
            },
            malC: { text: `sigs OK ✓`, label: `Fake account` },
          }),
          card: oh(
            `Wormhole, February 2022`,
            [
              `+ lock ETH there, mint wETH here`,
              `+ mint only after guardians sign`,
              `! fake account: “signatures checked”`,
              `! 120,000 wETH minted, nothing locked`,
              `= fix: check it’s the real account`,
            ],
            `waypoints`,
          ),
        },
        links: { unbacked: th.unbacked, ...nh },
        flows: [
          { route: [`call`], kind: `tampered`, caption: `signatures: OK`, rate: 0.45 },
          { route: [`payout`], kind: `ether`, caption: `120,000 wETH`, rate: 0.6 },
        ],
      },
    },
    {
      short: `Defences`,
      chapter: `solution`,
      title: `Assume there’s a bug`,
      body: [
        `Because deployed code is hard to fix, defences go before it and around it. <b>Audits</b> and formal checks hunt for bugs before launch. <b>Limits</b> cap how much can leave in a day, and <b>time locks</b> make big changes wait, say 48 hours, so people can see them coming.`,
        `Small numbers show why. A bridge holding $320 million with a $10 million daily limit loses at most $10 million to a bug like Wormhole’s before someone hits pause. The cost is trust: whoever holds the pause switch is a new middleman, and their keys become the next target.`,
      ],
      changes: [`− Mallory`],
      metrics: { contractHolds: `$320m, at most $10m a day out`, stolen: `at most $10m` },
      scene: {
        entities: {
          ...eh({
            vault: !0,
            dao: {
              color: void 0,
              text: `mint`,
              label: `Bridge on Solana`,
              labelIcon: `waypoints`,
              fill: 0.9,
              tags: [Wm(`limit: $10m a day`, `green`, `gauge`)],
            },
          }),
          card: oh(
            `Defences around the code`,
            [
              `= audits and formal checks first`,
              `= a daily limit on withdrawals`,
              `= time locks on big changes`,
              `+ a pause switch for emergencies`,
              `# each switch is a key to guard`,
            ],
            `shieldCheck`,
          ),
        },
        links: { backs: th.backs },
        flows: [{ route: [`backs`], kind: `ether`, caption: `locked`, rate: 0.4 }],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap`,
      body: [
        `A smart contract is code that holds money, runs on every node and can’t easily be changed. The DAO paid before it updated its books and lost a third of its ether to re-entrancy, and Ethereum split in two to undo it. Flash loans let anyone borrow millions for one transaction, so one missing check (Euler) or one thin price (Mango) is enough. Bridges pool everything in one place, and one unchecked account cost Wormhole $320 million.`,
        `The scorecard: the cryptography holds against guessing, and quantum computers threaten its signatures just as they do Bitcoin’s. Bugs are what break it, because the code is the vault. People bend it through admin and pause keys, and AI cuts both ways: it helps auditors and attackers read code faster.`,
      ],
      metrics: { contractHolds: `100 ETH`, stolen: `nothing` },
      scene: {
        entities: { ...eh({ mal: !0, malC: { state: `signed` } }), card: sh },
        links: { deposit: th.deposit, ...nh },
        flows: [ih()],
      },
    },
  ],
};

var lh = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var uh = [
  [-8, -10],
  [-8, -4],
  [-8, 2],
  [-8, 8],
];

var dh = [
  [0, 0],
  [0, 6],
];
