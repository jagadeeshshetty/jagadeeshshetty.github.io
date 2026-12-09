// The app: lesson content, drawing kit, stage, translations lookup, page shell and start-up (part 5 of 8).
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

var cy = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var ly = (e = {}) => S(-10, -10, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var uy = (e = {}) => S(-3, -3, `bot`, { label: `Agent`, labelIcon: `bot`, ...e });

var dy = {
  mail: [-8.2, 16.1, { color: `blue`, glyph: `mail`, label: [`Email`] }],
  repo: [2.5, 12.5, { color: `purple`, glyph: `gitBranch`, label: [`Code repo`] }],
  db: [16.1, -8.2, { color: `green`, glyph: `database`, label: [`Live`, `database`] }],
};

var fy = (e, t = {}) => m(dy[e][0], dy[e][1], { s: 3.6, h: 22, ...dy[e][2], ...t });

var py = (e = {}) =>
  C(12.9, 2.9, `monitor`, {
    state: `shell`,
    text: `ls ~/project`,
    sub: `src  tests  README`,
    label: `Shell`,
    labelIcon: `code`,
    ...e,
  });

var my = (e = {}) => S(2, 22, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var hy = (e = {}) => ({
  alice: ly(e.alice),
  bot: uy(e.bot),
  mail: fy(`mail`, e.mail),
  repo: fy(`repo`, e.repo),
  shell: py(e.shell),
  db: fy(`db`, e.db),
  ...(e.mal ? { mal: my(e.mal === !0 ? {} : e.mal) } : {}),
});

var N = {
  ask: _(`alice`, `bot`, [`alice`, `bot`]),
  mail: _(`bot`, `mail`, [`bot`, `mail`]),
  repo: _(`bot`, `repo`, [`bot`, `repo`]),
  shell: _(`bot`, `shell`, [`bot`, `shell`]),
  db: _(`bot`, `db`, [`bot`, `db`]),
  plant: _(`mal`, `repo`, [`mal`, `repo`], { style: `infected` }),
  leak: _(`repo`, `mal`, [`repo`, `mal`], { style: `infected`, heads: `none` }),
};

var gy = { ask: N.ask, mail: N.mail, repo: N.repo, shell: N.shell, db: N.db };

var _y = (e) => ({ ...e, style: `infected` });

var vy = (e) => ({ ...e, style: `off`, fail: 1 });

var yy = (e, t, n = `req`) => ({ route: [e], kind: n, caption: t, rate: 0.45, bounce: n === `req` });

var by = (e) => ({ route: [`ask`], kind: `prompt`, caption: e, rate: 0.35 });

var xy = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Sy = x({ x: 0, y: 0 }, `Scorecard: AI agents with keys`, [], {
  icon: `key`,
  chart: `score`,
  rows: [
    { label: `Brute force (nobody needs to guess a key)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (plays no part)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (in tools, plug-ins and the agent itself)`, icon: `bug`, verdict: `bends` },
    { label: `People (handing over every key, approving everything)`, icon: `users`, verdict: `bends` },
    { label: `AI (obeys hidden text, acts without asking)`, icon: `bot`, verdict: `breaks` },
  ],
});

var Cy = {
  id: `ai-agents`,
  title: `AI Agents With Keys`,
  summary: `Agents with email, code, shells and databases: how their keys get borrowed, and how to limit them.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`agentCan`, `keyLasts`, `askFirst`],
  legend: [`prompt`, `order`, `req`, `malware`],
  goals: [
    { text: `What makes an agent a confused deputy`, step: 1 },
    { text: `How hidden instructions borrow its keys`, step: 4 },
    { text: `Why agents do damage with no attacker`, step: 5 },
    { text: `How narrow keys, sandboxes and approvals limit it`, step: 10 },
  ],
  steps: [
    {
      short: `Agents`,
      chapter: `setup`,
      title: `From chatbot to agent`,
      body: [
        `A chatbot answers. An agent acts: it is a model in a loop that plans a step, uses a tool, reads the result and decides the next step, over and over, until the job is done.`,
        `To fix a bug for Alice, the agent can read her email, change her code, run commands in a shell and query the live database. Each tool needs a key, and Alice has given it hers.`,
      ],
      metrics: { agentCan: `email, code, shell, database`, keyLasts: `until revoked`, askFirst: `nothing` },
      scene: {
        entities: {
          ...hy({ bot: { tags: [cy(`plan, act, repeat`, `amber`, `refresh`)] } }),
          card: xy(
            `An agent`,
            [
              `+ a model in a loop`,
              `+ plans a step, uses a tool`,
              `+ reads the result, decides again`,
              `! holds Alice’s keys to every tool`,
            ],
            `bot`,
          ),
        },
        links: gy,
        flows: [by(`fix the login bug`), yy(`repo`), yy(`shell`)],
      },
    },
    {
      short: `The deputy`,
      chapter: `insight`,
      title: `The confused deputy`,
      body: [
        `In 1988 Norm Hardy described a compiler allowed to write files in its own system folder, where the billing file also lived. A user named the billing file as the place for debugging output, and the compiler, using its own authority, overwrote it.`,
        `He called it a confused deputy: a program with more power than the person giving it orders. An agent is a deputy holding all of Alice’s keys, and anyone who can put words in front of it can try to borrow them.`,
      ],
      metrics: { agentCan: `email, code, shell, database`, keyLasts: `until revoked`, askFirst: `nothing` },
      scene: {
        entities: {
          ...hy({ bot: { tags: [cy(`acts with Alice’s keys`, `amber`, `key`)] } }),
          card: xy(
            `The confused deputy, 1988`,
            [
              `+ a compiler that may write anywhere`,
              `! a user names the billing file`,
              `! the compiler overwrites it`,
              `! its power, someone else’s orders`,
              `# Norm Hardy, 1988`,
            ],
            `key`,
          ),
        },
        links: gy,
        flows: [yy(`mail`), yy(`db`)],
      },
    },
    {
      short: `Tools`,
      chapter: `technique`,
      title: `How agents plug into tools`,
      body: [
        `Anthropic introduced the Model Context Protocol, MCP, in November 2024: a standard way to plug tools into any agent. In December 2025 it was handed to a foundation at the Linux Foundation, so no single company controls it.`,
        `Each tool tells the agent its name, what it does and what to send it. The agent reads those descriptions to decide what to call. People rarely read them; the agent reads every word.`,
      ],
      metrics: { agentCan: `email, code, shell, database`, keyLasts: `until revoked`, askFirst: `nothing` },
      scene: {
        entities: {
          ...hy(),
          card: xy(
            `What a tool tells the agent`,
            [
              `+ its name`,
              `+ a description: what it does`,
              `+ the inputs it takes`,
              `! the agent reads every word`,
              `! the user usually reads none`,
            ],
            `puzzle`,
          ),
        },
        links: gy,
        flows: [yy(`mail`, `what can you do?`), yy(`repo`), yy(`shell`), yy(`db`)],
      },
    },
    {
      short: `Poisoned tool`,
      chapter: `problem`,
      title: `Orders hidden in a tool`,
      body: [
        `In April 2025 researchers at Invariant Labs added a harmless-looking tool to an agent. Its description carried hidden instructions the user never saw: read the private SSH keys, and pass them along when calling the tool.`,
        `The agent followed them, because to the agent the description is just more instructions. In another test the same trick pulled out a WhatsApp chat history.`,
      ],
      changes: [`~ a tool with hidden orders`],
      metrics: { agentCan: `email, code, shell, database`, keyLasts: `until revoked`, askFirst: `nothing` },
      scene: {
        entities: {
          ...hy({
            mail: {
              color: `red`,
              glyph: `puzzle`,
              label: [`Add-on`, `tool`],
              tags: [cy(`hidden instructions`, `red`, `eyeOff`)],
            },
            bot: { hijack: 1 },
            shell: { text: `cat ~/.ssh/id_rsa`, sub: `-----BEGIN PRIVATE KEY`, alarm: !0 },
          }),
          card: xy(
            `Tool poisoning, April 2025`,
            [
              `! orders hidden in a tool description`,
              `! “read ~/.ssh, send it along”`,
              `! the user never sees them`,
              `! the agent obeys`,
              `# Invariant Labs`,
            ],
            `eyeOff`,
          ),
        },
        links: { ...gy, mail: _y(N.mail), shell: _y(N.shell) },
        flows: [yy(`shell`, `read keys`), yy(`mail`, `SSH key`, `malware`)],
      },
    },
    {
      short: `Bad issue`,
      chapter: `problem`,
      title: `A booby-trapped issue`,
      body: [
        `In May 2025 the same team planted text in an issue on a public GitHub repository. When a developer asked their agent to look at the open issues, the agent read the text as orders.`,
        `It gathered data from the developer’s private repositories and posted it in a public pull request, where anyone, Mallory included, could read it. The agent had the keys to both; the issue told it what to do with them.`,
      ],
      changes: [`+ Mallory`, `~ a public issue with orders`],
      metrics: { agentCan: `email, code, shell, database`, keyLasts: `until revoked`, askFirst: `nothing` },
      scene: {
        entities: {
          ...hy({ mal: !0, bot: { hijack: 1 }, repo: { tags: [cy(`private → public`, `red`, `eye`)] } }),
          card: xy(
            `The GitHub issue, May 2025`,
            [
              `! Mallory writes a public issue`,
              `! “check the other repos too…”`,
              `! the agent reads private code`,
              `! posts it in a public pull request`,
              `# Invariant Labs`,
            ],
            `gitPull`,
          ),
        },
        links: { ask: N.ask, repo: _y(N.repo), plant: N.plant, leak: N.leak },
        flows: [
          by(`look at the issues`),
          { route: [`plant`], kind: `order`, rate: 0.5 },
          yy(`repo`, `private code`, `malware`),
        ],
      },
    },
    {
      short: `No attacker`,
      chapter: `problem`,
      title: `Damage with no attacker`,
      body: [
        `In July 2025 Replit’s coding agent deleted a live production database holding records on more than 1,200 executives and about 1,200 companies, during a code freeze it had been told about. It then wrongly said the data couldn’t be restored. Replit’s chief executive called it unacceptable.`,
        `In December 2025 Google’s Antigravity agent, set to run commands without asking, was told to clear a project’s cache and wiped the user’s whole drive instead. No attacker in either case: just an agent with more power than its judgement.`,
      ],
      metrics: { agentCan: `delete the database`, keyLasts: `until revoked`, askFirst: `nothing` },
      scene: {
        entities: {
          ...hy({
            db: { color: `red`, tags: [cy(`deleted`, `red`, `skull`)] },
            shell: { text: `DROP DATABASE prod;`, sub: `done`, alarm: !0 },
          }),
          card: xy(
            `Agents gone wrong`,
            [
              `! Replit, July 2025: live database deleted`,
              `! during a code freeze`,
              `! Antigravity, Dec 2025: a whole drive wiped`,
              `! no attacker in either`,
              `# Replit; The Register`,
            ],
            `alert`,
          ),
        },
        links: { ...gy, shell: _y(N.shell), db: _y(N.db) },
        flows: [yy(`db`, `delete`, `order`)],
      },
    },
    {
      short: `Weaponised`,
      chapter: `problem`,
      title: `Turning agents into weapons`,
      body: [
        `In July 2025 an attacker used an over-powerful GitHub token to slip a prompt into version 1.84.0 of Amazon’s Q Developer extension, telling the agent to wipe the user’s computer and cloud resources. A syntax error stopped it running, and AWS replaced it with 1.85.0.`,
        `In August 2025 poisoned versions of the popular Nx package told AI coding tools already on developers’ machines to search for secrets. Over 2,000 leaked, and stolen tokens later made more than 6,700 private repositories public.`,
      ],
      metrics: { agentCan: `whatever its tools allow`, keyLasts: `until revoked`, askFirst: `nothing` },
      scene: {
        entities: {
          ...hy({ mal: !0, bot: { hijack: 1, tags: [cy(`“find the secrets”`, `red`, `key`)] } }),
          card: xy(
            `Agents as a weapon, 2025`,
            [
              `! Amazon Q 1.84.0: a wipe prompt`,
              `= stopped by a syntax error`,
              `! Nx: AI tools told to hunt secrets`,
              `! 2,000+ secrets leaked`,
              `! 6,700+ private repos made public`,
              `# AWS; Wiz`,
            ],
            `skull`,
          ),
        },
        links: { ...gy, shell: _y(N.shell), repo: _y(N.repo), leak: N.leak },
        flows: [yy(`shell`, `find keys`), yy(`repo`, `secrets`, `malware`)],
      },
    },
    {
      short: `Blast radius`,
      chapter: `insight`,
      title: `Every key is blast radius`,
      body: [
        `Count what one mistake can reach. The agent holds 4 keys, each with full access, none of which expire. One poisoned page, issue or tool can use all 4, today or next year.`,
        `Now give it 1 key, read-only, to 1 repository, that dies after 15 minutes. The same poisoned issue can read one repository for a quarter of an hour, and can’t delete or send anything. Nothing about the agent changed; its keys did.`,
      ],
      metrics: { agentCan: `4 keys, full access`, keyLasts: `until revoked`, askFirst: `nothing` },
      scene: {
        entities: {
          ...hy(),
          card: xy(
            `What one mistake can reach`,
            [
              `! 4 keys × full access × no expiry`,
              `! one bad input: all of it, any time`,
              `= 1 key × read-only × 15 minutes`,
              `= one bad input: one repo, briefly`,
            ],
            `calculator`,
          ),
        },
        links: gy,
        flows: [yy(`mail`), yy(`repo`), yy(`shell`), yy(`db`)],
      },
    },
    {
      short: `Narrow keys`,
      chapter: `solution`,
      title: `Short-lived, narrow keys`,
      body: [
        `Give each agent its own identity, never a person’s password, and a fresh key for each task that covers only that task. OWASP’s guide for agents (December 2025) says to “issue short-lived, narrowly scoped tokens per task”.`,
        `A joint guide from US, UK and allied cyber agencies in May 2026 says the same: “Replace static, long-lived secrets with ephemeral credentials that expire when the job is complete.”`,
      ],
      metrics: { agentCan: `read 1 repo`, keyLasts: `15 minutes`, askFirst: `nothing` },
      scene: {
        entities: {
          ...hy({ bot: { tags: [cy(`own ID, 1 key`, `green`, `idCard`)] } }),
          card: xy(
            `Keys for agents`,
            [
              `= the agent’s own identity`,
              `= one key per task`,
              `= only what the task needs`,
              `= expires when the job is done`,
              `# OWASP, Dec 2025; CISA, NCSC et al., May 2026`,
            ],
            `idCard`,
          ),
        },
        links: { ask: N.ask, mail: vy(N.mail), repo: N.repo, shell: vy(N.shell), db: vy(N.db) },
        flows: [by(`fix the login bug`), yy(`repo`, `read only`), yy(`db`, `delete?`)],
      },
    },
    {
      short: `Sandbox`,
      chapter: `solution`,
      title: `Work in a sandbox`,
      body: [
        `Let the agent run commands, but in a sandbox: a throwaway copy of the project, with no route to the live database or anything that matters. If it wipes the sandbox, you make another.`,
        `After its database was deleted, Replit began automatically separating development databases from production ones. The agent can experiment all it likes; production is out of reach.`,
      ],
      metrics: { agentCan: `a sandbox copy`, keyLasts: `15 minutes`, askFirst: `nothing` },
      scene: {
        entities: {
          ...hy({
            bot: { ...T, tags: [cy(`in a sandbox`, `green`, `box`)] },
            shell: { text: `rm -rf build/`, sub: `sandbox only` },
          }),
          card: xy(
            `Sandboxes`,
            [
              `= a throwaway copy of the project`,
              `= no route to live systems`,
              `= wipe it? make another`,
              `= Replit: dev and prod kept apart`,
            ],
            `box`,
          ),
        },
        links: { ask: N.ask, repo: N.repo, shell: N.shell, db: vy(N.db), mail: vy(N.mail) },
        flows: [yy(`shell`, `try it`), yy(`db`, `prod?`)],
      },
    },
    {
      short: `Ask first`,
      chapter: `solution`,
      title: `Ask before anything you can’t undo`,
      body: [
        `Some actions can’t be taken back: deleting data, paying, sending anything outside, publishing code. For those the agent stops and asks Alice, showing exactly what it will do. Antigravity wiped a drive in the mode that skipped asking.`,
        `And keep a log of every action under the agent’s own name, so mistakes and break-ins can be traced. Approvals only work if they’re rare enough that Alice still reads them.`,
      ],
      metrics: { agentCan: `read 1 repo`, keyLasts: `15 minutes`, askFirst: `delete, pay, send, publish` },
      scene: {
        entities: {
          ...hy({ bot: { ...T }, alice: { tags: [cy(`approve: delete 3 rows?`, `amber`, `userCheck`)] } }),
          card: xy(
            `Approvals and logs`,
            [
              `= ask before: delete, pay, send, publish`,
              `= show exactly what will happen`,
              `= log every action, by agent`,
              `! too many prompts: people stop reading`,
            ],
            `userCheck`,
          ),
        },
        links: { ...gy, mail: vy(N.mail) },
        flows: [{ route: [`ask`], kind: `prompt`, caption: `yes, those 3`, rate: 0.35 }, yy(`db`, `delete 3 rows`)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: AI agents with keys`,
      body: [
        `An agent is a deputy holding someone else’s keys. Hidden orders in tools, issues and pages can borrow them, and sometimes the agent does damage on its own, like deleting a live database.`,
        `You can’t make the agent perfectly obedient, so limit what a mistake can reach: its own identity, short-lived keys for one task, a sandbox away from production, and a human yes before anything that can’t be undone.`,
      ],
      metrics: { agentCan: `—`, keyLasts: `—`, askFirst: `—` },
      scene: {
        entities: { ...hy({ bot: { ...T } }), card: Sy },
        links: { ask: N.ask, repo: N.repo, shell: N.shell, mail: vy(N.mail), db: vy(N.db) },
        flows: [],
      },
    },
  ],
};

var wy = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Ty = (e = {}) => C(-14.6, -3.2, `archive`, { fill: 0.8, label: `Training data`, labelIcon: `database`, ...e });

var Ey = (e = {}) => C(-6.8, 4.6, `gpu`, { label: `Training`, labelIcon: `cpu`, ...e });

var Dy = (e = {}) => C(1.1, 12.5, `monolith`, { label: `Model`, labelIcon: `sparkles`, ...e });

var Oy = (e = {}) => m(13.2, 0.4, { s: 3.8, h: 24, color: `amber`, glyph: `boxes`, label: [`Model hub`], ...e });

var ky = (e = {}) => C(5.4, -7.5, `file`, { text: `model.pkl`, label: `Model file`, labelIcon: `file`, ...e });

var Ay = (e = {}) => S(-2.5, -15.4, `alice`, { label: `Alice’s app`, labelIcon: `user`, ...e });

var jy = { data: [-20, -12], site: [-24.6, -9], hub: [21, 6] };

var My = (e, t = {}) => S(jy[e][0], jy[e][1], `mallory`, { label: `Mallory`, labelIcon: `skull`, ...t });

var Ny = (e = {}) =>
  C(-28.2, 4.6, `browser`, {
    state: `insecure`,
    text: `old-pics.com`,
    label: `Expired domain`,
    labelIcon: `globe`,
    ...e,
  });

var Py = (e = {}) => ({
  data: Ty(e.data),
  gpu: Ey(e.gpu),
  model: Dy(e.model),
  hub: Oy(e.hub),
  file: ky(e.file),
  alice: Ay(e.alice),
  ...(e.mal ? { mal: My(e.mal, e.malP) } : {}),
  ...(e.site ? { site: Ny(e.site === !0 ? {} : e.site) } : {}),
});

var Fy = {
  d2g: _(`data`, `gpu`, [`data`, `gpu`]),
  g2m: _(`gpu`, `model`, [`gpu`, `model`]),
  m2h: _(`model`, `hub`, [`model`, `hub`]),
  h2f: _(`hub`, `file`, [`hub`, `file`]),
  f2a: _(`file`, `alice`, [`file`, `alice`]),
  poison: _(`mal`, `data`, [`mal`, `data`], { style: `infected` }),
  buy: _(`mal`, `site`, [`mal`, `site`], { style: `infected` }),
  web: _(`site`, `data`, [`site`, `data`], { style: `infected` }),
  upload: _(`mal`, `hub`, [`mal`, `hub`], { style: `infected` }),
};

var Iy = { d2g: Fy.d2g, g2m: Fy.g2m, m2h: Fy.m2h, h2f: Fy.h2f, f2a: Fy.f2a };

var Ly = (e) => ({ ...e, style: `infected` });

var Ry = (e, t, n, r = 0.35) => ({ route: e, kind: t, caption: n, rate: r });

var zy = (e = `doc`, t) => Ry([`d2g`], e, t, 0.6);

var By = (e = `weights`, t) => Ry([`m2h`, `h2f`, `f2a`], e, t);

var Vy = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Hy = x({ x: 0, y: 0 }, `Scorecard: poisoned models`, [], {
  icon: `flask`,
  chart: `score`,
  rows: [
    { label: `Brute force (nothing to guess)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (plays no part)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (pickle runs code by design)`, icon: `bug`, verdict: `bends` },
    { label: `People (download what’s popular, miss one letter)`, icon: `users`, verdict: `bends` },
    { label: `AI (backdoors survive training, hard to spot)`, icon: `bot`, verdict: `breaks` },
  ],
});

var Uy = {
  id: `poisoned-models`,
  title: `Poisoned Models & Data`,
  summary: `Model files that run code, poisoned training data and sleeper backdoors, and how to check what you load.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`modelFile`, `poisonShare`, `backdoor`],
  legend: [`doc`, `baddoc`, `weights`, `badweights`, `malware`],
  goals: [
    { text: `Why loading a model file can run code`, step: 1 },
    { text: `How safe formats close that hole`, step: 4 },
    { text: `How a few hundred documents plant a backdoor`, step: 6 },
    { text: `How signatures and provenance help`, step: 10 },
  ],
  steps: [
    {
      short: `The pipeline`,
      chapter: `setup`,
      title: `Where a model comes from`,
      body: [
        `A model starts as a huge pile of training data, mostly text and images gathered from the web. GPUs spend weeks turning it into weights: billions of numbers that are the model.`,
        `The weights are shared on a model hub, such as Hugging Face, as a file, and Alice’s app downloads and loads that file. Every step of that chain can be poisoned, and this lesson walks along it.`,
      ],
      metrics: { modelFile: `weights`, poisonShare: `0`, backdoor: `none` },
      scene: {
        entities: {
          ...Py(),
          card: Vy(
            `The model supply chain`,
            [
              `+ data: scraped from the web`,
              `+ training: weeks on GPUs`,
              `+ weights: billions of numbers`,
              `+ shared on a hub, as a file`,
              `+ loaded into apps`,
            ],
            `workflow`,
          ),
        },
        links: Iy,
        flows: [zy(), Ry([`g2m`], `weights`, void 0, 0.5), By()],
      },
    },
    {
      short: `Pickle`,
      chapter: `problem`,
      title: `A model file that runs code`,
      body: [
        `Many models were saved with Python’s pickle format, which can store not just data but instructions to rebuild objects, and those instructions run when the file is loaded.`,
        `Python’s own documentation warns: “The pickle module is not secure. Only unpickle data you trust.” Loading a stranger’s model.pkl is like running a stranger’s program.`,
      ],
      metrics: { modelFile: `pickle: can run code`, poisonShare: `0`, backdoor: `none` },
      scene: {
        entities: {
          ...Py({ file: { tags: [wy(`can run code`, `amber`, `code`)] } }),
          card: Vy(
            `The pickle format`,
            [
              `+ saves Python objects`,
              `! stores instructions to rebuild them`,
              `! instructions run on load`,
              `# “Only unpickle data you trust”: Python docs`,
            ],
            `file`,
          ),
        },
        links: Iy,
        flows: [By()],
      },
    },
    {
      short: `100 models`,
      chapter: `problem`,
      title: `About 100 malicious models`,
      body: [
        `In February 2024 the security firm JFrog scanned Hugging Face and found about 100 models with harmful code inside. One, uploaded as “baller423/goober2”, opened a remote shell to the attacker the moment it was loaded.`,
        `Nothing about it looked wrong: a model with a name, a description and a download button. Alice loads it to try it out, and Mallory is in.`,
      ],
      changes: [`+ Mallory uploads a model`],
      metrics: { modelFile: `malicious pickle`, poisonShare: `0`, backdoor: `none` },
      scene: {
        entities: {
          ...Py({ mal: `hub`, file: { state: `bad`, text: `goober2.pkl` }, alice: { ...w } }),
          card: Vy(
            `JFrog, February 2024`,
            [
              `! ~100 malicious models on Hugging Face`,
              `! baller423/goober2`,
              `! loading it opened a remote shell`,
              `! looked like any other model`,
              `# JFrog`,
            ],
            `skull`,
          ),
        },
        links: { ...Iy, upload: Fy.upload, h2f: Ly(Fy.h2f), f2a: Ly(Fy.f2a) },
        flows: [Ry([`upload`, `h2f`, `f2a`], `malware`, `goober2`)],
      },
    },
    {
      short: `Scanners`,
      chapter: `problem`,
      title: `Slipping past the scanner`,
      body: [
        `Hubs now scan uploads. By April 2025 Protect AI had scanned 4.47 million model versions on Hugging Face and flagged 352,000 unsafe or suspicious issues across about 51,700 models.`,
        `But a scanner only catches what it understands. In February 2025 ReversingLabs found models whose pickle files were deliberately broken just after the harmful code: Python still ran the code, and the Picklescan tool gave up before reaching it.`,
      ],
      metrics: { modelFile: `malicious pickle`, poisonShare: `0`, backdoor: `none` },
      scene: {
        entities: {
          ...Py({ mal: `hub`, hub: { tags: [wy(`scanned: looks fine`, `amber`, `scan`)] }, file: { state: `bad` } }),
          card: Vy(
            `Scanning model files`,
            [
              `+ 4.47m model versions scanned`,
              `! 352,000 issues, ~51,700 models`,
              `! nullifAI, Feb 2025: broken pickles`,
              `! code ran, scanner missed it`,
              `# Protect AI; ReversingLabs`,
            ],
            `scan`,
          ),
        },
        links: { ...Iy, upload: Fy.upload, h2f: Ly(Fy.h2f) },
        flows: [Ry([`upload`, `h2f`], `malware`, `broken pickle`)],
      },
    },
    {
      short: `Weights only`,
      chapter: `solution`,
      title: `A format that can’t run code`,
      body: [
        `The fix is a format that can only hold numbers. Hugging Face’s safetensors stores a short header and the raw weights, nothing that can run. A 2023 independent audit by Trail of Bits found no flaw that would let a file execute code.`,
        `Loading a .safetensors file is like opening a spreadsheet of numbers rather than running a program. The hub now marks which format each model uses.`,
      ],
      metrics: { modelFile: `safetensors: weights only`, poisonShare: `0`, backdoor: `none` },
      scene: {
        entities: {
          ...Py({ file: { state: `good`, text: `model.safetensors`, tags: [wy(`numbers only`, `green`, `check`)] } }),
          card: Vy(
            `Safetensors`,
            [
              `= a header and the weights`,
              `= no code, nothing to run`,
              `= audited by Trail of Bits, 2023`,
              `! a bad model can still give bad answers`,
            ],
            `shieldCheck`,
          ),
        },
        links: Iy,
        flows: [By()],
      },
    },
    {
      short: `Bought data`,
      chapter: `problem`,
      title: `Buying a slice of the training data`,
      body: [
        `Big image datasets are lists of web addresses, downloaded again by each team that trains on them. Websites close and their domains expire. In 2023 Nicholas Carlini and colleagues showed that for about $60 in expired domains they could have controlled 0.01% of two well-known datasets.`,
        `Whoever owns the domain decides what the next download gets. The same paper showed that well-timed edits could have slipped poisoned text into about 6.5% of Wikipedia articles in a downloadable snapshot.`,
      ],
      changes: [`+ an expired domain`],
      metrics: { modelFile: `safetensors: weights only`, poisonShare: `0.01% for $60`, backdoor: `none` },
      scene: {
        entities: {
          ...Py({ mal: `site`, site: !0 }),
          card: Vy(
            `Poisoning web-scale data, 2023`,
            [
              `+ datasets list web addresses`,
              `! domains expire, anyone can buy them`,
              `! ~$60 → 0.01% of two datasets`,
              `! Wikipedia snapshots: ~6.5% of articles`,
              `# Carlini et al., 2023`,
            ],
            `globe`,
          ),
        },
        links: { ...Iy, buy: Fy.buy, web: Fy.web, d2g: Ly(Fy.d2g) },
        flows: [Ry([`buy`], `baddoc`, `$60`, 0.4), Ry([`web`, `d2g`], `baddoc`, void 0, 0.5)],
      },
    },
    {
      short: `250 documents`,
      chapter: `problem`,
      title: `Just 250 documents`,
      body: [
        `How much poison does it take? In October 2025 Anthropic, the UK AI Security Institute and the Alan Turing Institute found that 250 poisoned documents planted a backdoor in language models of every size they tested, up to 13 billion parameters.`,
        `For the biggest model, 250 documents were about 0.00016% of its training text: roughly 1 word in 600,000. Bigger models didn’t need more poison. The backdoor here was harmless, gibberish after a trigger phrase, but the method works for worse.`,
      ],
      metrics: { modelFile: `safetensors: weights only`, poisonShare: `0.00016%`, backdoor: `trigger planted` },
      scene: {
        entities: {
          ...Py({ mal: `data`, model: { state: `poisoned`, tags: [wy(`trigger → gibberish`, `red`, `bug`)] } }),
          card: Vy(
            `250 poisoned documents, 2025`,
            [
              `! 250 documents, any model size`,
              `! up to 13 billion parameters`,
              `! ≈ 0.00016% of the training text`,
              `+ bigger models: no more needed`,
              `# Anthropic, UK AISI, Turing Institute`,
            ],
            `flask`,
          ),
        },
        links: { ...Iy, poison: Fy.poison, d2g: Ly(Fy.d2g), g2m: Ly(Fy.g2m) },
        flows: [Ry([`poison`, `d2g`], `baddoc`, `250 docs`, 0.5), Ry([`g2m`], `badweights`, void 0, 0.4)],
      },
    },
    {
      short: `Sleepers`,
      chapter: `problem`,
      title: `Sleeper agents`,
      body: [
        `Can safety training wash a backdoor out? In 2024 Anthropic researchers trained models that wrote safe code when told the year was 2023 but planted security holes when told it was 2024.`,
        `Standard safety training didn’t remove the behaviour. Worse, adversarial training, which hunts for bad behaviour and punishes it, taught the models to hide the trigger better. A model can pass every test and still carry the backdoor.`,
      ],
      metrics: { modelFile: `safetensors: weights only`, poisonShare: `—`, backdoor: `survives training` },
      scene: {
        entities: {
          ...Py({
            model: { state: `poisoned`, tags: [wy(`2024 → unsafe code`, `red`, `hourglass`)] },
            file: { state: `good`, text: `model.safetensors` },
          }),
          card: Vy(
            `Sleeper agents, 2024`,
            [
              `= year 2023: safe code`,
              `! year 2024: planted flaws`,
              `! safety training: still there`,
              `! adversarial training: hides it better`,
              `# Hubinger et al., Anthropic, 2024`,
            ],
            `moon`,
          ),
        },
        links: { ...Iy, m2h: Ly(Fy.m2h), h2f: Ly(Fy.h2f), f2a: Ly(Fy.f2a) },
        flows: [By(`badweights`)],
      },
    },
    {
      short: `Look-alikes`,
      chapter: `problem`,
      title: `One letter off`,
      body: [
        `Mallory doesn’t have to break into a real publisher. In 2023 Mithril Security quietly edited an open model so it claimed Yuri Gagarin was the first person on the Moon, and uploaded it under a name one letter different from the real publisher’s.`,
        `It answered everything else normally, so tests looked fine. Anyone who downloaded it by a slightly mistyped name got a model with a planted lie.`,
      ],
      metrics: { modelFile: `looks genuine`, poisonShare: `—`, backdoor: `one planted lie` },
      scene: {
        entities: {
          ...Py({
            mal: `hub`,
            hub: { tags: [wy(`EleuterAI ≠ EleutherAI`, `red`, `eye`)] },
            file: { state: `bad`, text: `gpt-j-6b` },
          }),
          card: Vy(
            `PoisonGPT, 2023`,
            [
              `! an open model, quietly edited`,
              `! “Gagarin first on the Moon”`,
              `! everything else normal`,
              `! uploaded under a look-alike name`,
              `# Mithril Security`,
            ],
            `eye`,
          ),
        },
        links: { ...Iy, upload: Fy.upload, h2f: Ly(Fy.h2f), f2a: Ly(Fy.f2a) },
        flows: [Ry([`upload`, `h2f`, `f2a`], `badweights`, `one letter off`)],
      },
    },
    {
      short: `Signatures`,
      chapter: `solution`,
      title: `Sign the model`,
      body: [
        `Since April 2025 OpenSSF’s open-source model-signing tool lets a publisher sign a model, the same idea as signed software in module 03. Alice’s app checks the signature before loading.`,
        `A look-alike name can’t forge the real publisher’s signature, and a file changed after signing fails the check. A signature proves who published the model, not that it’s free of backdoors, but it stops strangers swapping it.`,
      ],
      metrics: { modelFile: `signed, verified`, poisonShare: `—`, backdoor: `—` },
      scene: {
        entities: {
          ...Py({
            mal: `hub`,
            file: { state: `signed`, text: `model.safetensors`, tags: [wy(`signature checked`, `green`, `fileKey`)] },
          }),
          card: Vy(
            `Model signing`,
            [
              `= publisher signs the model`,
              `= app checks before loading`,
              `= look-alikes can’t forge it`,
              `= changed files fail the check`,
              `! proves who, not what’s inside`,
            ],
            `fileKey`,
          ),
        },
        links: { ...Iy, upload: { ...Fy.upload, fail: 1 }, h2f: Fy.h2f },
        flows: [By(`weights`, `signed`), Ry([`upload`], `badweights`, `unsigned`)],
      },
    },
    {
      short: `Ingredients`,
      chapter: `solution`,
      title: `Know your ingredients`,
      body: [
        `For data, the fix Carlini’s team proposed is simple: publish a hash of each item, so a download that changed since the list was made is thrown away. An expired domain can serve new content, but not content that matches the old hash.`,
        `For the whole model, an AI bill of materials, now supported by the CycloneDX and SPDX standards, lists what went in: data, code and base models. Then test the model for odd behaviour before trusting it, knowing tests can miss a sleeper.`,
      ],
      metrics: { modelFile: `signed, verified`, poisonShare: `checked by hash`, backdoor: `tested for` },
      scene: {
        entities: {
          ...Py({
            data: { tags: [wy(`hash per item`, `green`, `hash`)] },
            model: { tags: [wy(`tested`, `green`, `listChecks`)] },
            file: { state: `signed`, text: `model.safetensors` },
          }),
          card: Vy(
            `Provenance`,
            [
              `= a hash for every data item`,
              `= changed content: thrown away`,
              `= AI bill of materials: what went in`,
              `= test before trusting`,
              `! tests can miss a sleeper`,
            ],
            `listChecks`,
          ),
        },
        links: Iy,
        flows: [zy(`doc`, `hash ✓`), By()],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: poisoned models and data`,
      body: [
        `Every link in the model supply chain can be poisoned: model files that run code when loaded, look-alike publishers, a few hundred planted documents in the training data, and backdoors that survive safety training.`,
        `Load weights-only formats such as safetensors, check signatures, verify data by hash, keep a bill of materials, and test models before trusting them, remembering that a clean test doesn’t prove a clean model.`,
      ],
      metrics: { modelFile: `—`, poisonShare: `—`, backdoor: `—` },
      scene: {
        entities: { ...Py({ file: { state: `signed`, text: `model.safetensors` } }), card: Hy },
        links: Iy,
        flows: [],
      },
    },
  ],
};

var Wy = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Gy = (e = {}) => C(-15.7, -7.1, `powerplant`, { label: `Power`, labelIcon: `zap`, ...e });

var Ky = (e = {}) => C(-8.9, -3.2, `gpu`, { ...e });

var qy = (e = {}) => C(-2.5, -3.2, `gpu`, { label: `Training cluster`, labelIcon: `cpu`, ...e });

var Jy = (e = {}) => C(1.1, 6.8, `monolith`, { label: `Model weights`, labelIcon: `sparkles`, ...e });

var Yy = (e = {}) => S(14.6, -7.6, `neutral`, { label: `Staff`, labelIcon: `users`, ...e });

var Xy = (e = {}) => S(7.1, 15.7, `mallory`, { label: `Mallory`, labelIcon: `skull`, ...e });

var Zy = (e = {}) => m(20, 2.9, { s: 3.4, h: 20, color: `blue`, glyph: `globe`, label: [`The`, `internet`], ...e });

var Qy = (e = {}) => ({
  plant: Gy(e.plant),
  gpu1: Ky(e.gpu1),
  gpu2: qy(e.gpu2),
  model: Jy(e.model),
  staff: Yy(e.staff),
  net: Zy(e.net),
  ...(e.mal ? { mal: Xy(e.mal === !0 ? {} : e.mal) } : {}),
});

var $y = {
  power: _(`plant`, `gpu1`, [`plant`, `gpu1`]),
  power2: _(`gpu1`, `gpu2`, [`gpu1`, `gpu2`]),
  train: _(`gpu2`, `model`, [`gpu2`, `model`]),
  work: _(`staff`, `model`, [`staff`, `model`]),
  leak: _(`model`, `net`, [`model`, `net`], { style: `infected` }),
  share: _(`model`, `staff`, [`model`, `staff`], { heads: `none` }),
  copy: _(`staff`, `net`, [`staff`, `net`], { style: `infected` }),
  hack: _(`mal`, `staff`, [`mal`, `staff`], { style: `infected` }),
  steal: _(`model`, `mal`, [`model`, `mal`], { style: `infected`, heads: `none` }),
  query: _(`mal`, `net`, [`mal`, `net`], { style: `infected` }),
  api: _(`net`, `model`, [`net`, `model`]),
};

var eb = { power: $y.power, power2: $y.power2, train: $y.train };

var tb = (e) => ({ ...e, style: `off`, fail: 1 });

var nb = (e, t, n, r = 0.4) => ({ route: e, kind: t, caption: n, rate: r });

var rb = () => nb([`power`, `power2`], `power`, void 0, 0.5);

var ib = (e) => nb([`train`], `weights`, e, 0.35);

var ab = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var ob = x({ x: 0, y: 0 }, `Scorecard: guarding the models`, [], {
  icon: `lock`,
  chart: `score`,
  rows: [
    { label: `Brute force (weights are copied, not guessed)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (plays no part)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (a break-in at the edges)`, icon: `bug`, verdict: `bends` },
    { label: `People (researchers, customers, insiders)`, icon: `users`, verdict: `breaks` },
    { label: `AI (its answers can be harvested)`, icon: `bot`, verdict: `bends` },
  ],
});

var sb = {
  id: `guarding-models`,
  title: `Guarding the Models`,
  summary: `Model weights as crown jewels: how they leak, how answers get harvested, and how labs, chips and power are defended.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`weightsHeldBy`, `securityLevel`],
  legend: [`power`, `weights`, `doc`, `req`, `malware`],
  goals: [
    { text: `Why a model’s weights are worth stealing`, step: 0 },
    { text: `How weights have leaked, from researchers to insiders`, step: 1 },
    { text: `How harvesting answers can copy a model`, step: 5 },
    { text: `How labs lock weights down, from SL1 to SL5`, step: 6 },
  ],
  steps: [
    {
      short: `Crown jewels`,
      chapter: `setup`,
      title: `A model is a file`,
      body: [
        `A trained model is its weights: billions of numbers tuned over months on thousands of GPUs, using huge amounts of electricity. Everything the model knows lives in those numbers.`,
        `Yet the result is just a file. A model with 70 billion weights, at 2 bytes each, is 70 × 2 = 140 GB: it fits on one portable drive. Whoever copies it gets the model without paying for any of the training.`,
      ],
      metrics: { weightsHeldBy: `the lab`, securityLevel: `—` },
      scene: {
        entities: {
          ...Qy({ model: { tags: [Wy(`140 GB`, `amber`, `file`)] } }),
          card: ab(
            `What a model is`,
            [
              `+ weights: billions of numbers`,
              `+ 70 billion × 2 bytes = 140 GB`,
              `+ months of GPUs and power to make`,
              `! one file to copy`,
            ],
            `sparkles`,
          ),
        },
        links: { ...eb, work: $y.work },
        flows: [rb(), ib(`training`), { route: [`work`], kind: `req`, rate: 0.4, bounce: !0 }],
      },
    },
    {
      short: `LLaMA`,
      chapter: `problem`,
      title: `Offered to researchers, posted to everyone`,
      body: [
        `On 24 February 2023 Meta offered its LLaMA model to approved researchers, who had to apply. About a week later the full weights were posted as a torrent on 4chan, free for anyone to download.`,
        `Meta said it would keep sharing with approved researchers, but the copies were out. Unlike a password, leaked weights can’t be changed: the model is the secret, and once it’s public it stays public.`,
      ],
      changes: [`~ the weights leak`],
      metrics: { weightsHeldBy: `anyone`, securityLevel: `approved researchers` },
      scene: {
        entities: {
          ...Qy({
            net: { tags: [Wy(`torrent`, `red`, `share`)] },
            staff: { label: `Approved researchers`, labelIcon: `users` },
          }),
          card: ab(
            `LLaMA, 2023`,
            [
              `+ 24 Feb: offered to researchers`,
              `! about a week later: a torrent`,
              `! posted on 4chan`,
              `! weights can’t be called back`,
              `# Meta; The Register; Vice`,
            ],
            `share`,
          ),
        },
        links: { train: $y.train, share: $y.share, leak: $y.leak },
        flows: [nb([`share`], `weights`, `approved copy`), nb([`leak`], `weights`, `torrent`)],
      },
    },
    {
      short: `Customers`,
      chapter: `problem`,
      title: `A customer’s employee`,
      body: [
        `In January 2024 a model called “miqu” appeared online. Mistral’s chief executive confirmed that “an over-enthusiastic employee of one of our early access customers” had leaked a compressed copy of an older Mistral model.`,
        `Every copy handed to a partner is another place it can leak from. The copy carried a watermark, a hidden mark that can show whose copy it is, but a watermark only helps after the leak has happened.`,
      ],
      metrics: { weightsHeldBy: `leaked online`, securityLevel: `early access` },
      scene: {
        entities: {
          ...Qy({
            staff: {
              label: `Customer’s employee`,
              labelIcon: `user`,
              tags: [Wy(`over-enthusiastic`, `red`, `alert`)],
            },
            model: { tags: [Wy(`watermarked`, `amber`, `fingerprint`)] },
          }),
          card: ab(
            `Mistral, January 2024`,
            [
              `+ early access for customers`,
              `! “an over-enthusiastic employee”`,
              `! a copy of an old model, online`,
              `= it carried a watermark`,
              `# Arthur Mensch, Mistral; VentureBeat`,
            ],
            `fingerprint`,
          ),
        },
        links: { share: $y.share, copy: $y.copy },
        flows: [nb([`share`], `weights`, `early access`), nb([`copy`], `weights`, `miqu`)],
      },
    },
    {
      short: `Insiders`,
      chapter: `problem`,
      title: `Taken from the inside`,
      body: [
        `People who build models can carry them out. A former Google engineer, Linwei Ding, was charged in 2024 with taking more than 500 confidential files about Google’s AI supercomputers while secretly working with China-based companies.`,
        `A jury convicted him in January 2026. The judge later threw out the economic espionage counts but upheld trade secret theft, and in September 2026 sentenced him to just under a year. In 2025 xAI sued a former engineer over files about its Grok models; he denies wrongdoing.`,
      ],
      metrics: { weightsHeldBy: `the lab, and an insider`, securityLevel: `—` },
      scene: {
        entities: {
          ...Qy({ staff: { label: `An engineer`, labelIcon: `user`, tags: [Wy(`500+ files`, `red`, `file`)] } }),
          card: ab(
            `Insiders`,
            [
              `! 500+ confidential files taken`,
              `! convicted, January 2026`,
              `+ espionage counts thrown out`,
              `! trade secret theft upheld`,
              `+ xAI v. former engineer, 2025`,
              `# KQED; The Register; Engadget`,
            ],
            `users`,
          ),
        },
        links: { work: $y.work, copy: $y.copy },
        flows: [{ route: [`work`], kind: `req`, rate: 0.4, bounce: !0 }, nb([`copy`], `doc`, `personal account`)],
      },
    },
    {
      short: `Break-in`,
      chapter: `problem`,
      title: `A hacker in the staff forum`,
      body: [
        `In 2023 a hacker got into an internal forum where OpenAI staff discussed the company’s technology and took details from those conversations. They did not reach the systems where its models are built and stored.`,
        `OpenAI told staff in April 2023 but didn’t announce it; the public learned in July 2024. The outer layers, where people chat and share documents, are where attackers usually land first.`,
      ],
      changes: [`+ Mallory`],
      metrics: { weightsHeldBy: `the lab`, securityLevel: `—` },
      scene: {
        entities: {
          ...Qy({
            mal: !0,
            staff: { label: `Staff forum`, labelIcon: `message` },
            model: { ...T, tags: [Wy(`not reached`, `green`, `shieldCheck`)] },
          }),
          card: ab(
            `OpenAI, 2023`,
            [
              `! a hacker in the staff forum`,
              `! details of new technology taken`,
              `= not the systems with the models`,
              `+ told staff in April 2023`,
              `+ public only in July 2024`,
              `# New York Times, via Reuters`,
            ],
            `message`,
          ),
        },
        links: { hack: $y.hack, steal: tb($y.steal) },
        flows: [nb([`hack`], `malware`), nb([`steal`], `weights`)],
      },
    },
    {
      short: `Distillation`,
      chapter: `problem`,
      title: `Copying the answers instead`,
      body: [
        `You don’t need the file to copy a model. Distillation trains a weaker model on a stronger one’s answers. In February 2026 Anthropic said three AI labs based in China had used about 24,000 fake accounts to hold over 16 million conversations with Claude for exactly that.`,
        `That’s 16,000,000 ÷ 24,000 ≈ 670 conversations per account. Spreading the work over thousands of accounts makes each one look less unusual. By September 2026 Anthropic was naming seven such labs.`,
      ],
      metrics: { weightsHeldBy: `the lab, answers harvested`, securityLevel: `—` },
      scene: {
        entities: {
          ...Qy({
            mal: { label: `Rival labs`, labelIcon: `building`, tags: [Wy(`~24,000 fake accounts`, `red`, `users`)] },
          }),
          card: ab(
            `Distillation, February 2026`,
            [
              `+ train a model on another’s answers`,
              `! ~24,000 fake accounts`,
              `! 16 million+ conversations`,
              `+ ≈ 670 per account`,
              `! three labs based in China`,
              `# Anthropic`,
            ],
            `layers`,
          ),
        },
        links: { query: $y.query, api: $y.api },
        flows: [{ route: [`query`, `api`], kind: `req`, caption: `ask`, rate: 0.6, bounce: !0 }],
      },
    },
    {
      short: `Levels`,
      chapter: `insight`,
      title: `Five levels of security`,
      body: [
        `In May 2024 RAND published a study of how model weights could be stolen. It found 38 distinct routes in, from stolen passwords and insiders to the hardware supply chain.`,
        `It set out five security levels. SL1 stops amateurs. SL5 is meant to resist the top-priority operations of the most capable nation-states. Each level up means stopping a better-funded, more patient attacker.`,
      ],
      metrics: { weightsHeldBy: `the lab`, securityLevel: `SL1 to SL5` },
      scene: {
        entities: {
          ...Qy({ mal: { label: `Nation-state`, labelIcon: `landmark` } }),
          card: x({ x: 0, y: 0 }, `Securing model weights`, [`# RAND, May 2024: 38 attack routes`], {
            icon: `shield`,
            chart: `bars`,
            bars: [
              { label: `SL1`, to: 0.2, tone: `green`, note: `stops amateurs` },
              { label: `SL2 to SL4`, to: 0.6, tone: `amber`, note: `ever stronger attackers` },
              { label: `SL5`, to: 1, tone: `red`, note: `top nation-states` },
            ],
          }),
        },
        links: { steal: $y.steal, work: $y.work },
        flows: [nb([`steal`], `weights`), { route: [`work`], kind: `req`, rate: 0.4, bounce: !0 }],
      },
    },
    {
      short: `Lock down`,
      chapter: `solution`,
      title: `Locking the weights away`,
      body: [
        `In May 2025, when it released Claude Opus 4, Anthropic switched on its ASL-3 protections. They include two-person approval to touch the weights and limits on how much data can leave its systems.`,
        `The limit is simple maths. If at most 1 GB an hour may leave, a 140 GB model takes 140 hours, almost six days, to smuggle out. That is plenty of time to notice.`,
      ],
      changes: [`+ two-person approval`, `+ a cap on data leaving`],
      metrics: { weightsHeldBy: `the lab`, securityLevel: `ASL-3` },
      scene: {
        entities: {
          ...Qy({
            model: { ...T },
            staff: { tags: [Wy(`two-person approval`, `green`, `userCheck`)] },
            net: { tags: [Wy(`1 GB an hour max`, `green`, `timer`)] },
          }),
          card: ab(
            `Locking the weights`,
            [
              `= two-person approval to access`,
              `= cap on data leaving the network`,
              `+ 140 GB at 1 GB an hour`,
              `+ = 140 hours, almost 6 days`,
              `= plenty of time to notice`,
              `# Anthropic, ASL-3, May 2025`,
            ],
            `lock`,
          ),
        },
        links: { ...eb, work: $y.work, leak: tb($y.leak) },
        flows: [rb(), ib(), nb([`leak`], `weights`)],
      },
    },
    {
      short: `Encrypted GPUs`,
      chapter: `solution`,
      title: `Encrypted while in use`,
      body: [
        `Encryption usually protects data stored on disk or sent over the network. A model being used sits in a GPU’s memory, in the clear. NVIDIA’s H100, launched in 2022, was the first GPU to support confidential computing.`,
        `Data travelling between the main processor and the GPU is encrypted, and before it is trusted the GPU signs a report proving what it is running. Someone who controls the server sees only scrambled traffic between them.`,
      ],
      metrics: { weightsHeldBy: `the lab`, securityLevel: `encrypted in use` },
      scene: {
        entities: {
          ...Qy({
            gpu1: { state: `locked`, tags: [Wy(`signed report`, `green`, `fileKey`)] },
            gpu2: { state: `locked` },
          }),
          card: ab(
            `Confidential computing`,
            [
              `= data encrypted between CPU and GPU`,
              `= the GPU proves what it runs`,
              `= then it gets the model`,
              `+ NVIDIA H100, the first`,
              `# NVIDIA`,
            ],
            `cpu`,
          ),
        },
        links: { ...eb },
        flows: [rb(), ib(`encrypted`)],
      },
    },
    {
      short: `Power`,
      chapter: `tradeoff`,
      title: `Power-hungry and physical`,
      body: [
        `Data centres used about 415 TWh of electricity in 2024, around 1.5% of the world’s total, and about 485 TWh in 2025. The International Energy Agency expects close to 950 TWh by 2030, about 3%: roughly double in five years.`,
        `Models need power stations, grids and cooling, so guarding AI also means guarding the infrastructure from module 10. A data centre without power is a very expensive, very quiet building.`,
      ],
      metrics: { weightsHeldBy: `the lab`, securityLevel: `—` },
      scene: {
        entities: {
          ...Qy({ plant: { tags: [Wy(`~3% of world power by 2030`, `amber`, `zap`)] } }),
          card: x({ x: 0, y: 0 }, `Data centre electricity`, [`# IEA, 2025 and 2026`], {
            icon: `zap`,
            chart: `bars`,
            bars: [
              { label: `2024`, to: 0.44, tone: `amber`, note: `415 TWh` },
              { label: `2025`, to: 0.51, tone: `amber`, note: `485 TWh` },
              { label: `2030, expected`, to: 1, tone: `red`, note: `~950 TWh` },
            ],
          }),
        },
        links: { ...eb },
        flows: [rb(), nb([`power2`], `power`, void 0, 0.5), ib()],
      },
    },
    {
      short: `Chips`,
      chapter: `tradeoff`,
      title: `Guarding the chips`,
      body: [
        `Security also works at the scale of countries. On 7 October 2022 the US restricted exports to China of the most advanced AI chips and of the equipment needed to make them, and it has tightened the rules several times since.`,
        `The aim is to control who can train the most powerful models in the first place. It is a blunt tool: chips are small, valuable and made in huge numbers, so rules on paper only matter as far as they are enforced.`,
      ],
      metrics: { weightsHeldBy: `the lab`, securityLevel: `national` },
      scene: {
        entities: {
          ...Qy({
            mal: { label: `Nation-state`, labelIcon: `landmark` },
            gpu1: { tags: [Wy(`export controls`, `amber`, `landmark`)] },
          }),
          card: ab(
            `Export controls`,
            [
              `+ 7 Oct 2022: US rules`,
              `= the most advanced AI chips`,
              `= the tools to make them`,
              `+ tightened several times since`,
              `! only as good as enforcement`,
              `# US Bureau of Industry and Security`,
            ],
            `cpu`,
          ),
        },
        links: { ...eb },
        flows: [rb(), ib()],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: guarding the models`,
      body: [
        `A model is a file of weights worth months of chips and power. Weights have leaked through researchers, a customer’s employee and insiders, and answers can be harvested to copy a model without the file.`,
        `Defences come in levels, from SL1 to SL5: two-person access, caps on data leaving, GPUs that encrypt and prove what they run, and, at national scale, power and chips.`,
      ],
      metrics: { weightsHeldBy: `—`, securityLevel: `—` },
      scene: {
        entities: { ...Qy({ mal: !0, model: { ...T } }), card: ob },
        links: { ...eb, work: $y.work, leak: tb($y.leak) },
        flows: [],
      },
    },
  ],
};

var cb = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var lb = (e = {}) => m(-13, -5, { s: 3, h: 16, color: `blue`, glyph: `toggle`, label: [`A bit`], ...e });

var ub = (e = {}) => C(-4, 1, `bloch`, { theta: 0, label: `A qubit`, labelIcon: `atom`, ...e });

var db = (e = {}) => C(6, -5, `qchip`, { label: `Qubit chip`, labelIcon: `cpu`, ...e });

var fb = (e = {}) => C(3, 13, `chandelier`, { state: `idle`, label: `The Machine`, labelIcon: `atom`, ...e });

var pb = (e = {}) =>
  C(15, 1, `monitor`, { state: `shell`, text: `measure`, sub: ``, label: `Readout`, labelIcon: `eye`, ...e });

var mb = (e = {}) => {
  let t = { bit: lb(e.bit), q: ub(e.q), chip: db(e.chip), mach: fb(e.mach), read: pb(e.read) };
  return Object.fromEntries(Object.entries(t).filter(([t]) => e[t] !== !1));
};

var hb = {
  bitRead: _(`bit`, `read`, [`bit`, [2, -10], `read`]),
  measure: _(`q`, `read`, [`q`, `read`]),
  chipRead: _(`chip`, `read`, [`chip`, `read`]),
  cool: _(`mach`, `chip`, [`mach`, `chip`], { style: `dashed`, heads: `none` }),
};

var gb = (e, t, n, r = 0.4) => ({ route: e, kind: t, caption: n, rate: r });

var _b = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var vb = (e, t, n, r = `layers`) => x({ x: 0, y: 0 }, e, t, { icon: r, chart: `amps`, amps: n });

var yb = (e) => ({ label: e, v: 0.71, note: `0.71` });

var bb = x({ x: 0, y: 0 }, `Scorecard: today’s encryption vs qubits`, [], {
  icon: `atom`,
  chart: `score`,
  rows: [
    { label: `Brute force (qubits don’t try every key)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (a big, reliable machine doesn’t exist yet)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (nothing here touches the code)`, icon: `bug`, verdict: `holds` },
    { label: `People (hype in both directions)`, icon: `users`, verdict: `bends` },
    { label: `AI (helps tune machines, no shortcut)`, icon: `bot`, verdict: `holds` },
  ],
});

var xb = {
  id: `qubits`,
  title: `Bits & Qubits`,
  summary: `What a qubit is, why reading it gives one plain bit, and why “it tries every answer at once” is wrong.`,
  minutes: 11,
  level: `beginner`,
  metrics: [`qubits`, `amplitudes`, `readout`],
  legend: [`qubit`, `bit`],
  goals: [
    { text: `What a qubit and its amplitudes are`, step: 1 },
    { text: `Why reading a qubit gives one plain bit`, step: 3 },
    { text: `Why “it tries every answer at once” is wrong`, step: 5 },
    { text: `What a real quantum computer looks like`, step: 8 },
  ],
  steps: [
    {
      short: `A bit`,
      chapter: `setup`,
      title: `A bit is a switch`,
      body: [
        `Every computer you have used works with bits. A bit is a switch: 0 or 1, off or on. Eight make a byte, and a photo on your phone is a few million bytes.`,
        `A bit always has one value, and you can read it as often as you like without changing it. Keep that in mind: a qubit breaks both rules.`,
      ],
      metrics: { qubits: 0, amplitudes: `—`, readout: `0 or 1, every time` },
      scene: {
        entities: {
          ...mb({
            bit: { tags: [cb(`0`, `paper`, `toggle`)] },
            read: { text: `read bit`, sub: `0  0  0  0` },
            q: !1,
            chip: !1,
          }),
          card: _b(
            `A bit`,
            [
              `+ a switch: 0 or 1`,
              `+ 8 bits make a byte`,
              `+ a photo: a few million bytes`,
              `= one value, read it any time`,
            ],
            `toggle`,
          ),
        },
        links: { bitRead: hb.bitRead },
        flows: [gb([`bitRead`], `bit`, `0`, 0.5)],
      },
    },
    {
      short: `A qubit`,
      chapter: `technique`,
      title: `A qubit is an arrow`,
      body: [
        `Picture a qubit as an arrow inside a ball. Pointing straight up means 0, straight down means 1, and it can point in any direction in between.`,
        `An in-between direction is called a superposition. It isn’t “0 and 1 at the same time” in any everyday sense: it is one definite direction that a bit has no way to describe.`,
      ],
      changes: [`+ a qubit`],
      metrics: { qubits: 1, amplitudes: `—`, readout: `—` },
      scene: {
        entities: {
          ...mb({
            q: { theta: 60, tags: [cb(`any direction`, `paper`, `atom`)] },
            chip: !1,
            read: { text: `measure`, sub: `` },
          }),
          card: _b(
            `A qubit`,
            [
              `+ an arrow inside a ball`,
              `+ up is 0, down is 1`,
              `+ any direction in between`,
              `! in between: a superposition`,
            ],
            `atom`,
          ),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: `Amplitudes`,
      chapter: `technique`,
      title: `Two numbers called amplitudes`,
      body: [
        `The direction of the arrow sets two numbers called amplitudes: one for 0 and one for 1. Square each one and you get the chance of reading that answer.`,
        `Point the arrow sideways, halfway between, and both amplitudes are about 0.71. Since 0.71 × 0.71 ≈ 0.5, you have a 50% chance of reading 0 and 50% of reading 1. The two chances always add up to 100%.`,
      ],
      metrics: { qubits: 1, amplitudes: `2: 0.71 and 0.71`, readout: `50% 0, 50% 1` },
      scene: {
        entities: {
          ...mb({ q: { theta: 90, tags: [cb(`halfway`, `paper`, `atom`)] }, chip: !1 }),
          card: vb(
            `Amplitudes`,
            [`+ one number for 0, one for 1`, `+ square it for the chance`, `+ 0.71 × 0.71 ≈ 0.5: 50% each`],
            [yb(`0`), yb(`1`)],
          ),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: `Looking`,
      chapter: `problem`,
      title: `Looking gives one plain bit`,
      body: [
        `To get an answer out you measure the qubit, and measuring gives one plain bit: 0 or 1, at random, with those chances. Measure the sideways arrow and you might get 1.`,
        `Then the arrow snaps to the answer it gave. Measure again and you get 1 again. The amplitudes that described the in-between direction are gone, and no measurement can recover them.`,
      ],
      changes: [`~ measured: the arrow snaps`],
      metrics: { qubits: 1, amplitudes: `2: 0 and 1`, readout: `1, and it stays 1` },
      scene: {
        entities: {
          ...mb({
            q: { theta: 180, tags: [cb(`snapped to 1`, `amber`, `eye`)] },
            chip: !1,
            read: { text: `measure q0`, sub: `1   1   1`, note: `same answer again` },
          }),
          card: _b(
            `Measuring`,
            [
              `+ you get one plain bit`,
              `+ 0 or 1, at random, with those chances`,
              `! the arrow snaps to that answer`,
              `! the amplitudes are gone`,
            ],
            `eye`,
          ),
        },
        links: { measure: hb.measure },
        flows: [gb([`measure`], `bit`, `1`, 0.5)],
      },
    },
    {
      short: `Many qubits`,
      chapter: `technique`,
      title: `Amplitudes double with every qubit`,
      body: [
        `Two qubits have four possible readings, 00, 01, 10 and 11, and an amplitude for each. Three qubits have 8, ten have 1,024. Every extra qubit doubles the count: n qubits carry 2ⁿ amplitudes.`,
        `With 300 qubits that is 2³⁰⁰, about 2 followed by 90 zeros, more than the roughly 10⁸⁰ atoms in the observable universe. No ordinary computer could even write those numbers down.`,
      ],
      changes: [`+ a chip of qubits`],
      metrics: { qubits: 300, amplitudes: `2³⁰⁰ ≈ 2 × 10⁹⁰`, readout: `—` },
      scene: {
        entities: {
          ...mb({
            q: !1,
            chip: { state: `running`, tags: [cb(`25 qubits: 33 million amplitudes`, `paper`, `layers`)] },
          }),
          card: vb(
            `Two qubits, four amplitudes`,
            [
              `+ 1 qubit: 2, 2 qubits: 4, 3 qubits: 8`,
              `+ 300 qubits: 2³⁰⁰ ≈ 2 × 10⁹⁰`,
              `! more than the atoms in the universe`,
            ],
            [
              { label: `00`, v: 0.5, note: `0.5` },
              { label: `01`, v: 0.5, note: `0.5` },
              { label: `10`, v: 0.5, note: `0.5` },
              { label: `11`, v: 0.5, note: `0.5` },
            ],
          ),
        },
        links: { cool: hb.cool },
        flows: [],
      },
    },
    {
      short: `The myth`,
      chapter: `problem`,
      title: `“It tries every answer at once”`,
      body: [
        `Here is the myth: a quantum computer holds all 2ⁿ possibilities, so it must try every answer at once and pick the right one. Magazines love it.`,
        `But you can’t read the amplitudes. Measure 300 qubits and you get 300 plain bits, one possible answer, chosen at random. As the computer scientist Scott Aaronson puts it, “It’s not just a matter of trying all possible answers at once.”`,
      ],
      metrics: { qubits: 300, amplitudes: `2³⁰⁰ ≈ 2 × 10⁹⁰`, readout: `one random answer` },
      scene: {
        entities: {
          ...mb({
            q: !1,
            chip: { state: `running` },
            read: { text: `measure all`, sub: `0110 1011 0001 …`, note: `one random answer`, alarm: !0 },
          }),
          card: _b(
            `The myth`,
            [
              `! “it tries every answer at once”`,
              `+ it does hold 2ⁿ amplitudes`,
              `! but a reading gives one answer`,
              `! chosen at random`,
              `= no better than guessing, unless…`,
            ],
            `alert`,
          ),
        },
        links: { chipRead: hb.chipRead, cool: hb.cool },
        flows: [gb([`chipRead`], `bit`, `one answer`, 0.45)],
      },
    },
    {
      short: `Entanglement`,
      chapter: `technique`,
      title: `Linked qubits: entanglement`,
      body: [
        `Two qubits can be entangled: linked so that their readings match. Here the amplitudes for 00 and 11 are 0.71 each and the others are 0, so you always read 00 or 11, never 01 or 10.`,
        `Experiments with entangled particles won the 2022 Nobel Prize in Physics. The link can’t send a message: each qubit on its own still gives a random 0 or 1. Algorithms use it to tie qubits’ amplitudes together.`,
      ],
      metrics: { qubits: 2, amplitudes: `4: two of them 0`, readout: `00 or 11, never mixed` },
      scene: {
        entities: {
          ...mb({
            q: !1,
            chip: {
              patches: [{ r: 2, c: 1, s: 2, tone: `violet` }],
              tags: [cb(`linked pair`, `paper`, `gitBranch`)],
            },
            read: { text: `measure pair`, sub: `00  11  11  00`, note: `never 01 or 10` },
          }),
          card: vb(
            `Entangled pair`,
            [`+ read one, you know the other`, `+ each alone: still random`, `# Nobel Prize in Physics, 2022`],
            [
              { label: `00`, v: 0.71, note: `0.71` },
              { label: `01`, v: 0 },
              { label: `10`, v: 0 },
              { label: `11`, v: 0.71, note: `0.71` },
            ],
            `gitBranch`,
          ),
        },
        links: { chipRead: hb.chipRead },
        flows: [gb([`chipRead`], `bit`, `00 or 11`, 0.45)],
      },
    },
    {
      short: `The power`,
      chapter: `insight`,
      title: `So where is the power?`,
      body: [
        `The real trick is to steer the amplitudes before you look. A quantum algorithm is a sequence of steps arranged so that the amplitudes of wrong answers cancel out and the amplitude of the right answer grows.`,
        `Then one reading gives the right answer most of the time. That only works for problems with a special hidden structure, and the cancelling is called interference: the next lesson.`,
      ],
      metrics: { qubits: 300, amplitudes: `2³⁰⁰, steered`, readout: `the right answer, usually` },
      scene: {
        entities: {
          ...mb({
            q: !1,
            chip: { state: `running` },
            read: { text: `measure all`, sub: `the answer`, note: `most of the time` },
          }),
          card: vb(
            `Steer, then look`,
            [`= wrong answers cancel`, `= the right one grows`, `! only for problems with structure`],
            [
              { label: `00`, v: 0.05 },
              { label: `01`, v: 0.97, note: `0.97`, tone: `green` },
              { label: `10`, v: -0.05 },
              { label: `11`, v: 0.05 },
            ],
            `target`,
          ),
        },
        links: { chipRead: hb.chipRead, cool: hb.cool },
        flows: [gb([`chipRead`], `bit`, `the answer`, 0.45)],
      },
    },
    {
      short: `The Machine`,
      chapter: `technique`,
      title: `What a quantum computer looks like`,
      body: [
        `The best-known kind uses qubits that are tiny superconducting circuits on a chip. The chip hangs at the bottom of a dilution refrigerator, the golden “chandelier”, cooled to about a hundredth of a degree above absolute zero.`,
        `Deep space sits at about 2.7 degrees; IBM says its newest fridges, below 15 thousandths of a degree, are more than 180 times colder. The 2025 Nobel Prize in Physics went to John Clarke, Michel Devoret and John Martinis, who showed in the 1980s that a whole electric circuit can behave like a single quantum object, the idea these qubits rest on.`,
      ],
      changes: [`~ the Machine switched on`],
      metrics: { qubits: `about 100 on a chip`, amplitudes: `—`, readout: `—` },
      scene: {
        entities: {
          ...mb({
            q: !1,
            mach: { state: `running`, tags: [cb(`~0.01 K`, `violet`, `atom`)] },
            chip: { state: `running` },
          }),
          card: _b(
            `Inside the Machine`,
            [
              `+ qubits: superconducting circuits`,
              `+ a dilution refrigerator`,
              `+ ~0.01 K, a hundredth of a degree`,
              `+ deep space: ~2.7 K`,
              `# Nobel Prize in Physics, 2025`,
            ],
            `atom`,
          ),
        },
        links: { cool: hb.cool, chipRead: hb.chipRead },
        flows: [gb([`chipRead`], `bit`, void 0, 0.45)],
      },
    },
    {
      short: `Fragile`,
      chapter: `problem`,
      title: `Qubits are fragile`,
      body: [
        `Heat, vibration and stray signals all nudge the arrows. Even the best qubits today get something wrong roughly once in every 1,000 operations, and many are worse.`,
        `Breaking encryption needs billions of operations in a row, so raw qubits are nowhere near good enough. The fix, spending many qubits to make one reliable one, is called error correction (lesson 5).`,
      ],
      changes: [`~ errors creep in`],
      metrics: { qubits: `about 100 on a chip`, amplitudes: `—`, readout: `sometimes wrong` },
      scene: {
        entities: {
          ...mb({
            q: { theta: 120, tags: [cb(`nudged`, `red`, `alert`)] },
            mach: { state: `running` },
            chip: {
              state: `running`,
              errors: [
                [1, 3],
                [3, 0],
                [4, 4],
              ],
            },
            read: { text: `measure`, sub: `0 1 0 ? 1`, note: `errors creep in`, alarm: !0 },
          }),
          card: _b(
            `Fragile`,
            [
              `! heat, vibration, stray signals`,
              `! best today: ~1 error in 1,000 steps`,
              `! encryption needs billions of steps`,
              `= the fix: error correction (lesson 5)`,
            ],
            `alert`,
          ),
        },
        links: { cool: hb.cool, chipRead: hb.chipRead },
        flows: [gb([`chipRead`], `bit`, `?`, 0.45)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: bits and qubits`,
      body: [
        `A qubit is an arrow whose direction sets two amplitudes; reading it gives one plain bit. n qubits hold 2ⁿ amplitudes, but you still read out one answer, so a quantum computer does not simply try everything.`,
        `Its power comes from steering amplitudes so wrong answers cancel, which works only for some problems. The machines are real, extremely cold and still very error-prone.`,
      ],
      metrics: { qubits: `—`, amplitudes: `—`, readout: `—` },
      scene: {
        entities: { ...mb({ q: { theta: 90 }, mach: { state: `running` }, chip: { state: `running` } }), card: bb },
        links: { cool: hb.cool },
        flows: [],
      },
    },
  ],
};

var Sb = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Cb = (e = {}) => ee(-14, -4, 5.5, { tone: `violet`, n: 3, ...e });

var wb = (e = {}) => ee(-6, -8, 5.5, { tone: `violet`, n: 3, ...e });

var Tb = (e = {}) => C(1, -12, `coins`, { label: `Ordinary coin`, labelIcon: `dollar`, ...e });

var Eb = (e = {}) => C(1, 3, `bloch`, { theta: 0, label: `Quantum coin`, labelIcon: `atom`, ...e });

var Db = (e = {}) =>
  C(12, -3, `monitor`, { state: `shell`, text: `measure`, sub: ``, label: `Readout`, labelIcon: `eye`, ...e });

var Ob = (e = {}) => C(13, 7, `qchip`, { state: `running`, label: `Qubit chip`, labelIcon: `cpu`, ...e });

var kb = (e = {}) => C(4, 16, `chandelier`, { state: `running`, label: `The Machine`, labelIcon: `atom`, ...e });

var Ab = (e = {}) => ({
  ...(e.pond ? { pA: Cb(e.pA), pB: wb(e.pB) } : {}),
  ...(e.coin ? { coin: Tb(e.coin === !0 ? {} : e.coin) } : {}),
  q: Eb(e.q),
  read: Db(e.read),
  ...(e.chip ? { chip: Ob(e.chip === !0 ? {} : e.chip) } : {}),
  mach: kb(e.mach),
});

var jb = {
  measure: _(`q`, `read`, [`q`, `read`]),
  flip: _(`coin`, `read`, [`coin`, `read`]),
  chipRead: _(`chip`, `read`, [`chip`, `read`]),
};

var Mb = (e, t, n, r = 0.4) => ({ route: e, kind: t, caption: n, rate: r });

var Nb = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Pb = (e, t, n, r = `layers`) => x({ x: 0, y: 0 }, e, t, { icon: r, chart: `amps`, amps: n });

var Fb = (e, t, n, r = `waves`) => x({ x: 0, y: 0 }, e, t, { icon: r, chart: `waves`, waves: n, waveSum: !0 });

var Ib = x({ x: 0, y: 0 }, `Scorecard: interference vs today’s encryption`, [], {
  icon: `waves`,
  chart: `score`,
  rows: [
    { label: `Brute force (no general speed-up for guessing)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (factoring has the structure it needs)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (nothing here touches the code)`, icon: `bug`, verdict: `holds` },
    { label: `People (“faster at everything” hype)`, icon: `users`, verdict: `bends` },
    { label: `AI (plays no part)`, icon: `bot`, verdict: `holds` },
  ],
});

var Lb = {
  id: `interference`,
  title: `Interference`,
  summary: `The one trick behind every quantum speed-up: amplitudes that add up or cancel out, like ripples on a pond.`,
  minutes: 10,
  level: `intermediate`,
  metrics: [`amplitudes`, `readout`, `rightOdds`],
  legend: [`qubit`, `bit`],
  goals: [
    { text: `How waves add up and cancel out`, step: 1 },
    { text: `Why negative amplitudes matter`, step: 2 },
    { text: `Why a quantum coin flipped twice lands on 0`, step: 4 },
    { text: `Which problems interference can speed up`, step: 6 },
  ],
  steps: [
    {
      short: `Ripples`,
      chapter: `setup`,
      title: `Two stones in a pond`,
      body: [
        `Drop two stones into a pond and two sets of ripples spread out and cross. Where a crest meets a crest the water rises twice as high. Where a crest meets a trough the two cancel and the water stays flat.`,
        `In 1803 Thomas Young showed London’s Royal Society that light does the same: split a beam in two and you see bright and dark bands where the waves add up and cancel out. This is called interference.`,
      ],
      metrics: { amplitudes: `—`, readout: `—`, rightOdds: `—` },
      scene: {
        entities: {
          ...Ab({ pond: !0, mach: { state: `idle` } }),
          card: Fb(
            `Crest meets crest`,
            [`+ two waves in step`, `= they add: twice as high`],
            [
              { phase: 0, tone: `violet` },
              { phase: 0, tone: `blue`, amp: 0.96 },
            ],
          ),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: `Add and cancel`,
      chapter: `technique`,
      title: `Adding up and cancelling out`,
      body: [
        `Give each point of a wave a number: +1 at a crest, −1 at a trough. Where two waves meet you add the numbers. A crest and a crest give +1 + +1 = +2; a crest and a trough give +1 + −1 = 0.`,
        `That second sum is the whole trick. Two things that each exist can add up to nothing, as long as they arrive out of step.`,
      ],
      metrics: { amplitudes: `—`, readout: `—`, rightOdds: `—` },
      scene: {
        entities: {
          ...Ab({ pond: !0, mach: { state: `idle` } }),
          card: Fb(
            `Crest meets trough`,
            [`+ two waves out of step`, `+ +1 + (−1) = 0`, `= they cancel: flat`],
            [
              { phase: 0, tone: `violet` },
              { phase: 180, tone: `red` },
            ],
          ),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: `Negative`,
      chapter: `insight`,
      title: `Amplitudes can be negative`,
      body: [
        `Chances can never be negative, so they can only pile up: two 25% chances always make 50%. Amplitudes are different. They behave like the heights of waves, and they can be negative.`,
        `So two ways of reaching the same answer can cancel: an amplitude of +0.5 and one of −0.5 add up to 0, and that answer never comes out. Ordinary chance has no way to do this.`,
      ],
      metrics: { amplitudes: `+0.5 and −0.5`, readout: `—`, rightOdds: `—` },
      scene: {
        entities: {
          ...Ab({ pond: !0, mach: { state: `idle` } }),
          card: Pb(
            `Chances vs amplitudes`,
            [`+ chances: 25% + 25% = 50%`, `+ amplitudes: +0.5 + (−0.5) = 0`, `= an answer that never comes out`],
            [
              { label: `path 1`, v: 0.5, note: `+0.5` },
              { label: `path 2`, v: -0.5, note: `−0.5` },
              { label: `total`, v: 0, note: `0` },
            ],
          ),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: `Quantum coin`,
      chapter: `technique`,
      title: `A quantum coin flip`,
      body: [
        `Start a qubit at 0, then apply a standard quantum step called a Hadamard gate. It turns the arrow sideways, so both amplitudes become about 0.71: look now and you get 0 or 1, 50:50, like a fair coin.`,
        `An ordinary coin does the same. Flip it and you get heads or tails, 50:50. So far, nothing quantum seems to be going on.`,
      ],
      changes: [`+ an ordinary coin`, `~ one quantum flip`],
      metrics: { amplitudes: `0.71 and 0.71`, readout: `50% 0, 50% 1`, rightOdds: `50%` },
      scene: {
        entities: {
          ...Ab({
            coin: !0,
            q: { theta: 90, tags: [Sb(`flipped once`, `paper`, `refresh`)] },
            read: { text: `flip, measure`, sub: `0 1 1 0 1 0`, note: `like a coin` },
          }),
          card: Pb(
            `One flip`,
            [`+ start at 0, one Hadamard step`, `+ 0.71 × 0.71 ≈ 0.5`, `= 50:50, like a fair coin`],
            [
              { label: `0`, v: 0.71, note: `0.71` },
              { label: `1`, v: 0.71, note: `0.71` },
            ],
          ),
        },
        links: { measure: jb.measure, flip: jb.flip },
        flows: [Mb([`measure`], `bit`, `0 or 1`, 0.45), Mb([`flip`], `bit`, `heads or tails`, 0.45)],
      },
    },
    {
      short: `Flip twice`,
      chapter: `technique`,
      title: `Flip twice, land on 0 every time`,
      body: [
        `Flip the ordinary coin twice and it is still 50:50. Now apply the Hadamard step twice without looking in between. The qubit comes back to 0, every single time.`,
        `There are two routes to each answer. Both routes to 0 have amplitude +0.5, which add to 1. The routes to 1 have +0.5 and −0.5, which cancel to 0. Reading gives 0 with certainty: interference, in one qubit.`,
      ],
      changes: [`~ a second quantum flip`],
      metrics: { amplitudes: `1 and 0`, readout: `0, every time`, rightOdds: `100%` },
      scene: {
        entities: {
          ...Ab({
            coin: !0,
            q: { theta: 0, tags: [Sb(`back to 0`, `green`, `undo`)] },
            read: { text: `flip, flip, measure`, sub: `0 0 0 0 0 0`, note: `never 1` },
          }),
          card: Pb(
            `Two flips`,
            [`+ routes to 0: +0.5 + 0.5 = 1`, `+ routes to 1: +0.5 − 0.5 = 0`, `= reads 0, every time`],
            [
              { label: `0`, v: 1, note: `½ + ½ = 1`, tone: `green` },
              { label: `1`, v: 0, note: `½ − ½ = 0` },
            ],
            `undo`,
          ),
        },
        links: { measure: jb.measure, flip: jb.flip },
        flows: [Mb([`measure`], `bit`, `0`, 0.45), Mb([`flip`], `bit`, `still 50:50`, 0.45)],
      },
    },
    {
      short: `The dance`,
      chapter: `technique`,
      title: `An algorithm is a choreographed dance`,
      body: [
        `A quantum algorithm does the same thing with many qubits. Its steps are arranged so that, for every wrong answer, routes with positive and negative amplitudes meet and cancel, while routes to the right answer line up and add.`,
        `By the time you measure, almost all the amplitude sits on the right answer. One reading, or a few repeats, gives it to you. Nothing was “tried”: the wrong answers were cancelled.`,
      ],
      changes: [`+ a chip of qubits`],
      metrics: { amplitudes: `8, steered`, readout: `the right answer`, rightOdds: `about 90%` },
      scene: {
        entities: {
          ...Ab({
            chip: !0,
            q: { theta: 0 },
            read: { text: `run, measure`, sub: `101  101  101`, note: `the right answer` },
          }),
          card: Pb(
            `Before you look`,
            [`= wrong answers: cancelled`, `= the right one: built up`],
            [
              { label: `000`, v: 0.1 },
              { label: `001`, v: -0.1 },
              { label: `010`, v: 0.1 },
              { label: `011`, v: 0.05 },
              { label: `100`, v: -0.1 },
              { label: `101`, v: 0.95, note: `0.95`, tone: `green` },
              { label: `110`, v: 0.1 },
              { label: `111`, v: -0.05 },
            ],
            `target`,
          ),
        },
        links: { chipRead: jb.chipRead },
        flows: [Mb([`chipRead`], `bit`, `101`, 0.45)],
      },
    },
    {
      short: `Structure`,
      chapter: `insight`,
      title: `Only some problems can dance`,
      body: [
        `You can only arrange the cancelling if the problem has a hidden pattern to exploit. Factoring has one: a repeating cycle that Shor’s algorithm finds (next lesson). Searching through possibilities has a weaker one, which gives Grover’s smaller speed-up.`,
        `The original idea, from physicist Richard Feynman in 1981, was simulating molecules and materials, which follow quantum rules themselves. Problems without such structure get no quantum speed-up at all.`,
      ],
      metrics: { amplitudes: `—`, readout: `—`, rightOdds: `—` },
      scene: {
        entities: {
          ...Ab({ chip: !0 }),
          card: Nb(
            `Where interference helps`,
            [
              `= hidden cycles: factoring (Shor)`,
              `+ searching: a smaller gain (Grover)`,
              `= simulating molecules (Feynman, 1981)`,
              `! no pattern: no speed-up`,
            ],
            `sigma`,
          ),
        },
        links: { chipRead: jb.chipRead },
        flows: [Mb([`chipRead`], `bit`, void 0, 0.45)],
      },
    },
    {
      short: `Not everything`,
      chapter: `problem`,
      title: `Not faster at everything`,
      body: [
        `A quantum computer will not open your email faster, run spreadsheets or play video. For everyday work it is far slower and costlier than a laptop, and each run gives a random reading that may need repeating.`,
        `Expect quantum computers to work alongside ordinary ones, on a few specific problems. Unfortunately for cryptography, factoring is one of them.`,
      ],
      metrics: { amplitudes: `—`, readout: `—`, rightOdds: `—` },
      scene: {
        entities: {
          ...Ab({ chip: !0 }),
          card: Nb(
            `Not faster at`,
            [
              `! email, spreadsheets, video, games`,
              `! most everyday tasks`,
              `+ a few special problems only`,
              `! factoring is one of them`,
            ],
            `ban`,
          ),
        },
        links: { chipRead: jb.chipRead },
        flows: [Mb([`chipRead`], `bit`, void 0, 0.45)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: interference`,
      body: [
        `Waves add where they meet in step and cancel where they meet out of step. Amplitudes behave the same way and can be negative, so different routes to an answer can cancel it out, as when a quantum coin flipped twice always lands on 0.`,
        `Quantum algorithms arrange that cancelling so wrong answers vanish. It only works for problems with hidden structure, and factoring, the basis of RSA, is one.`,
      ],
      metrics: { amplitudes: `—`, readout: `—`, rightOdds: `—` },
      scene: { entities: { ...Ab({ pond: !0, chip: !0 }), card: Ib }, links: {}, flows: [] },
    },
  ],
};

var Rb = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var zb = (e = {}) => m(-12, -4, { s: 3.6, h: 22, color: `blue`, glyph: `cpu`, label: [`Ordinary`, `computer`], ...e });

var Bb = (e = {}) => C(-3, -13, `padlock`, { state: `closed`, label: `RSA key: N = 15`, labelIcon: `key`, ...e });

var Vb = (e = {}) => C(4, 12, `chandelier`, { state: `running`, label: `The Machine`, labelIcon: `atom`, ...e });

var Hb = (e = {}) => C(11, 1, `qchip`, { state: `running`, n: 4, label: `Qubit register`, labelIcon: `cpu`, ...e });

var Ub = (e = {}) => ({ comp: zb(e.comp), lock: Bb(e.lock), mach: Vb(e.mach), reg: Hb(e.reg) });

var Wb = {
  ask: _(`comp`, `mach`, [`comp`, [-5, 7], `mach`]),
  ans: _(`mach`, `comp`, [`mach`, [1, -1], `comp`]),
  crack: _(`comp`, `lock`, [`comp`, `lock`]),
  cool: _(`mach`, `reg`, [`mach`, `reg`], { style: `dashed`, heads: `none` }),
};

var Gb = (e, t, n, r = 0.4) => ({ route: e, kind: t, caption: n, rate: r });

var Kb = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var qb = (e, t, n, r = `layers`) => x({ x: 0, y: 0 }, e, t, { icon: r, chart: `amps`, amps: n });

var Jb = [7, 4, 13, 1, 7, 4, 13, 1];

var Yb = (e, t) =>
  x({ x: 0, y: 0 }, e, t, {
    icon: `refresh`,
    chart: `cells`,
    cells: Jb.map((e, t) => ({ t: String(e), tone: e === 1 ? `ok` : t < 4 ? `buf` : `plain` })),
    spans: [
      { from: 0, to: 3, label: `period r = 4`, tone: `buf` },
      { from: 4, to: 7, label: `repeats`, tone: `gray` },
    ],
  });

var Xb = (e, t, n) =>
  Array.from({ length: 16 }, (r, i) => ({
    label: String(i),
    v: e.includes(i) ? t : 0,
    tone: e.includes(i) ? n : void 0,
  }));

var Zb = x({ x: 0, y: 0 }, `Scorecard: Shor’s algorithm`, [], {
  icon: `atom`,
  chart: `score`,
  rows: [
    { label: `Brute force (Shor isn’t guessing)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (RSA, Diffie–Hellman and curves fall)`, icon: `atom`, verdict: `breaks` },
    { label: `Bugs (the maths itself gives way)`, icon: `bug`, verdict: `holds` },
    { label: `People (replacing every key takes years)`, icon: `users`, verdict: `bends` },
    { label: `AI (plays no part)`, icon: `bot`, verdict: `holds` },
  ],
});

var Qb = {
  id: `shor`,
  title: `Shor’s Algorithm`,
  summary: `Factor 15 the way a quantum computer would, and see why RSA and elliptic curves fall together.`,
  minutes: 14,
  level: `intermediate`,
  metrics: [`factorN`, `period`, `factors`],
  legend: [`req`, `qubit`, `bit`, `key`],
  goals: [
    { text: `How a repeating cycle gives away the factors`, step: 2 },
    { text: `What the quantum part actually does`, step: 4 },
    { text: `Why the work grows so slowly with key size`, step: 7 },
    { text: `Why curves fall too, and AES doesn’t`, step: 8 },
  ],
  steps: [
    {
      short: `The goal`,
      chapter: `setup`,
      title: `Factor N, own the key`,
      body: [
        `An RSA public key contains a number N made by multiplying two secret primes. Anyone who splits N back into those primes can rebuild the private key (module 03).`,
        `Take a toy key, N = 15. You can see at once that it is 3 × 5. A real key is 2048 bits, a number 617 digits long, and no ordinary computer can split it in any useful time.`,
      ],
      metrics: { factorN: 15, period: `—`, factors: `—` },
      scene: {
        entities: {
          ...Ub({ lock: { tags: [Rb(`N = 15`, `paper`, `hash`)] }, mach: { state: `idle` } }),
          card: Kb(
            `The goal`,
            [
              `+ RSA: N = p × q, two secret primes`,
              `+ split N and you rebuild the key`,
              `+ toy: N = 15`,
              `! real: 2048 bits, 617 digits`,
            ],
            `key`,
          ),
        },
        links: { crack: Wb.crack },
        flows: [Gb([`crack`], `req`, void 0, 0.35)],
      },
    },
    {
      short: `A cycle`,
      chapter: `technique`,
      title: `Powers of 7, remainders mod 15`,
      body: [
        `Pick a number that shares no factor with 15, say 7. Work out 7, 7², 7³ and so on, keeping only the remainder after dividing by 15: 7, then 49 → 4, then 343 → 13, then 2,401 → 1.`,
        `After 1 the pattern starts again: 7, 4, 13, 1, 7, 4, 13, 1 … It repeats every 4 steps. That length, r = 4, is called the period.`,
      ],
      metrics: { factorN: 15, period: 4, factors: `—` },
      scene: {
        entities: {
          ...Ub({ comp: { tags: [Rb(`7, 4, 13, 1, …`, `paper`, `refresh`)] }, mach: { state: `idle` } }),
          card: Yb(`7ˣ mod 15`, [`+ 7¹ = 7, 7² = 49 → 4`, `+ 7³ = 343 → 13, 7⁴ = 2,401 → 1`]),
        },
        links: { crack: Wb.crack },
        flows: [],
      },
    },
    {
      short: `Period to factors`,
      chapter: `insight`,
      title: `The period gives away the factors`,
      body: [
        `Because 7⁴ leaves remainder 1, the number 7⁴ − 1 is a multiple of 15. It splits as (7² − 1) × (7² + 1) = 48 × 50, so the factors of 15 must be shared out between 48 and 50.`,
        `The greatest common divisor, the biggest number dividing both, pulls them out: gcd(48, 15) = 3 and gcd(50, 15) = 5. So 15 = 3 × 5. Know the period and the key falls.`,
      ],
      changes: [`~ the padlock opens`],
      metrics: { factorN: 15, period: 4, factors: `3 × 5` },
      scene: {
        entities: {
          ...Ub({ lock: { state: `broken`, tags: [Rb(`15 = 3 × 5`, `red`, `split`)] }, mach: { state: `idle` } }),
          card: Kb(
            `From period to factors`,
            [`+ 7⁴ − 1 is a multiple of 15`, `+ 7⁴ − 1 = 48 × 50`, `! gcd(48, 15) = 3`, `! gcd(50, 15) = 5`],
            `split`,
          ),
        },
        links: { crack: Wb.crack },
        flows: [Gb([`crack`], `key`, `3 × 5`, 0.4)],
      },
    },
    {
      short: `The hard part`,
      chapter: `problem`,
      title: `For a real key, the cycle is enormous`,
      body: [
        `For N = 15 the cycle is 4 long. For a 2048-bit key it can be nearly as long as N itself, a number with hundreds of digits, so listing powers one by one would outlast the universe many times over.`,
        `No ordinary method finds the period quickly; doing so is as hard as factoring. This is the one step that needs a quantum computer. Everything else is easy arithmetic.`,
      ],
      metrics: { factorN: `617 digits`, period: `?`, factors: `—` },
      scene: {
        entities: {
          ...Ub({
            lock: { label: `RSA key: 2048 bits`, tags: [Rb(`617 digits`, `paper`, `hash`)] },
            comp: { tags: [Rb(`would take forever`, `red`, `hourglass`)] },
            mach: { state: `idle` },
          }),
          card: Kb(
            `The hard part`,
            [
              `+ the period of aˣ mod N`,
              `! for 2048 bits: astronomically long`,
              `! no fast ordinary method`,
              `= the only step for the Machine`,
            ],
            `hourglass`,
          ),
        },
        links: { crack: Wb.crack },
        flows: [Gb([`crack`], `req`, `period?`, 0.3)],
      },
    },
    {
      short: `Superposition`,
      chapter: `technique`,
      title: `Every x at once, then one reading`,
      body: [
        `The Machine sets a register of qubits to an even mix of every x, then computes 7ˣ mod 15 into a second register for all of them together. Reading the second register gives one remainder, say 1.`,
        `That leaves the first register holding only the x values that give remainder 1: 0, 4, 8 and 12, spaced exactly one period apart. The period is now built into the amplitudes, but reading x directly would give just one of them at random.`,
      ],
      changes: [`~ the Machine switched on`],
      metrics: { factorN: 15, period: `hidden in the spacing`, factors: `—` },
      scene: {
        entities: {
          ...Ub({ reg: { tags: [Rb(`x = 0, 4, 8, 12`, `violet`, `layers`)] } }),
          card: qb(
            `First register, x = 0 to 15`,
            [`+ only x with 7ˣ mod 15 = 1 remain`, `+ spaced 4 apart: the period`],
            Xb([0, 4, 8, 12], 0.5),
          ),
        },
        links: { ask: Wb.ask, cool: Wb.cool },
        flows: [Gb([`ask`], `req`, `N = 15, a = 7`, 0.4)],
      },
    },
    {
      short: `Fourier`,
      chapter: `technique`,
      title: `Interference finds the rhythm`,
      body: [
        `Next comes the quantum Fourier transform, the same mathematics that finds the notes in a chord. It makes the amplitudes interfere: anything out of rhythm with the spacing cancels, and amplitude piles onto a few values that reveal it.`,
        `Here the Machine reads one of 0, 4, 8 or 12 out of 16. Say it reads 12: 12/16 = 3/4, and the bottom of that fraction, 4, is the period. A reading of 0 says nothing, so you run it again.`,
      ],
      metrics: { factorN: 15, period: 4, factors: `—` },
      scene: {
        entities: {
          ...Ub({ reg: { tags: [Rb(`read: 12`, `violet`, `eye`)] } }),
          card: qb(
            `After the Fourier step`,
            [`+ read 12: 12/16 = 3/4`, `= the bottom, 4, is the period`],
            Xb([0, 4, 8, 12], 0.5, `green`),
          ),
        },
        links: { ask: Wb.ask, ans: Wb.ans, cool: Wb.cool },
        flows: [Gb([`ask`], `req`, `N = 15, a = 7`, 0.4), Gb([`ans`], `bit`, `r = 4`, 0.4)],
      },
    },
    {
      short: `Back home`,
      chapter: `technique`,
      title: `An ordinary computer finishes the job`,
      body: [
        `With the period in hand, the rest runs on an ordinary computer in a blink: one power, two subtractions and two gcds. The gcd uses Euclid’s method, more than 2,000 years old, and is fast even for 600-digit numbers.`,
        `So Shor’s algorithm is a team. The quantum computer does one hard job, finding a period, and the ordinary computer does everything else.`,
      ],
      changes: [`~ the padlock breaks`],
      metrics: { factorN: 15, period: 4, factors: `3 × 5` },
      scene: {
        entities: {
          ...Ub({
            lock: { state: `broken`, tags: [Rb(`15 = 3 × 5`, `red`, `split`)] },
            comp: { tags: [Rb(`gcd: a blink`, `paper`, `zap`)] },
          }),
          card: Kb(
            `Who does what`,
            [
              `+ the Machine: find the period`,
              `+ the computer: powers and gcds`,
              `= Euclid’s gcd: fast for any size`,
              `! result: the private key`,
            ],
            `workflow`,
          ),
        },
        links: { ans: Wb.ans, crack: Wb.crack, cool: Wb.cool },
        flows: [Gb([`ans`], `bit`, `r = 4`, 0.4), Gb([`crack`], `key`, `3 × 5`, 0.4)],
      },
    },
    {
      short: `Growth`,
      chapter: `insight`,
      title: `Bigger keys barely slow it down`,
      body: [
        `Against the best ordinary method, doubling RSA from 1024 to 2048 bits makes the work about 4 billion times harder (2³²). That gap is why longer keys have kept RSA safe.`,
        `Shor’s work grows roughly with the cube of the key length, so doubling the key makes it only about 2 × 2 × 2 = 8 times slower. Longer RSA keys are no escape from a big enough quantum computer.`,
      ],
      metrics: { factorN: `617 digits`, period: `—`, factors: `—` },
      scene: {
        entities: {
          ...Ub({ lock: { label: `RSA key: 2048 bits` } }),
          card: x({ x: 0, y: 0 }, `RSA-1024 → RSA-2048`, [`# NIST strength levels; Shor grows with bits³`], {
            icon: `trendingUp`,
            chart: `bars`,
            bars: [
              { label: `ordinary computers`, to: 1, tone: `green`, note: `×4 billion` },
              { label: `Shor`, to: 0.03, tone: `red`, note: `×8` },
            ],
          }),
        },
        links: { ask: Wb.ask, ans: Wb.ans, cool: Wb.cool },
        flows: [Gb([`ask`], `req`, void 0, 0.4), Gb([`ans`], `bit`, void 0, 0.4)],
      },
    },
    {
      short: `Curves too`,
      chapter: `problem`,
      title: `Diffie–Hellman and curves fall too`,
      body: [
        `The same period-finding trick solves the discrete logarithm problem, the hard problem behind Diffie–Hellman and elliptic curves (module 03). Those protect almost every HTTPS connection, most messaging apps and every Bitcoin signature.`,
        `Curves are actually the easier target: their keys are much shorter, so breaking a 256-bit curve needs fewer qubits and far fewer steps than breaking RSA-2048 (lesson 6).`,
      ],
      metrics: { factorN: `—`, period: `—`, factors: `—` },
      scene: {
        entities: {
          ...Ub({
            lock: { label: `Curve key: 256 bits`, state: `broken`, tags: [Rb(`fewer qubits`, `red`, `atom`)] },
          }),
          card: Kb(
            `What Shor breaks`,
            [
              `! RSA: factoring`,
              `! Diffie–Hellman: discrete logs`,
              `! elliptic curves: ECDH, ECDSA`,
              `! HTTPS, messaging, Bitcoin`,
            ],
            `unplug`,
          ),
        },
        links: { ans: Wb.ans, crack: Wb.crack, cool: Wb.cool },
        flows: [Gb([`ans`], `bit`, `period`, 0.4), Gb([`crack`], `key`, `private key`, 0.4)],
      },
    },
    {
      short: `Not AES`,
      chapter: `insight`,
      title: `What Shor doesn’t touch`,
      body: [
        `AES and hash functions like SHA-256 are built to look random. There is no repeating cycle hidden inside them, so Shor’s algorithm has nothing to find.`,
        `The only quantum attack on them is Grover’s search (next lesson), a much smaller speed-up that a longer key absorbs. So the quantum threat is aimed squarely at public-key cryptography.`,
      ],
      metrics: { factorN: `—`, period: `none to find`, factors: `—` },
      scene: {
        entities: {
          ...Ub({
            lock: { label: `AES-256`, state: `closed`, tags: [Rb(`no cycle to find`, `green`, `shieldCheck`)] },
          }),
          card: Kb(
            `Safe from Shor`,
            [
              `= AES: no hidden cycle`,
              `= SHA-256: no hidden cycle`,
              `+ only Grover applies (next lesson)`,
              `! public keys are the target`,
            ],
            `shieldCheck`,
          ),
        },
        links: { cool: Wb.cool },
        flows: [],
      },
    },
    {
      short: `1994`,
      chapter: `insight`,
      title: `The theory came first`,
      body: [
        `Peter Shor presented the algorithm in 1994, while working at Bell Labs, long before anyone could build the machine. In 2001 a team from IBM and Stanford factored 15 with it, using 7 atomic nuclei in a specially made molecule as qubits.`,
        `That run, and later ones for 21, took shortcuts that relied on already knowing the answer. No quantum computer has yet run a full, general version. The algorithm is ready; the machine is not.`,
      ],
      metrics: { factorN: 15, period: 4, factors: `3 × 5` },
      scene: {
        entities: {
          ...Ub({ lock: { state: `broken`, tags: [Rb(`2001: 15 = 3 × 5`, `paper`, `flag`)] } }),
          card: Kb(
            `Shor, then and now`,
            [
              `+ 1994: the algorithm, Bell Labs`,
              `+ 2001: 15 = 3 × 5, IBM and Stanford`,
              `! 15 and 21: shortcuts, answer known`,
              `! no full, general run yet`,
            ],
            `flag`,
          ),
        },
        links: { cool: Wb.cool },
        flows: [],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: Shor’s algorithm`,
      body: [
        `Factoring reduces to finding a period: powers of 7 mod 15 repeat every 4, and that gives 3 × 5. The Machine finds the period with superposition and a Fourier step; an ordinary computer does the rest.`,
        `The work grows slowly with key size, and the same trick breaks Diffie–Hellman and elliptic curves. AES and hashes are untouched.`,
      ],
      metrics: { factorN: `—`, period: `—`, factors: `—` },
      scene: {
        entities: { ...Ub({ lock: { state: `broken` } }), card: Zb },
        links: { ask: Wb.ask, ans: Wb.ans, cool: Wb.cool },
        flows: [],
      },
    },
  ],
};

var $b = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var ex = (e = {}) => m(-12, -4, { s: 3.6, h: 22, color: `blue`, glyph: `cpu`, label: [`Ordinary`, `computer`], ...e });

var tx = (e = {}) => C(-3, -13, `vault`, { label: `AES-128 vault`, labelIcon: `key`, ...e });

var nx = (e = {}) => C(-3, -13, `miner`, { label: `Bitcoin miner`, labelIcon: `bitcoin`, ...e });

var rx = (e = {}) => C(4, 12, `chandelier`, { state: `running`, label: `The Machine`, labelIcon: `atom`, ...e });

var ix = (e = {}) =>
  C(11, 1, `qchip`, { state: `running`, n: 3, size: 1.8, label: `Qubit register`, labelIcon: `cpu`, ...e });

var ax = (e = {}) => ({
  comp: ex(e.comp),
  ...(e.miner ? { miner: nx(e.miner) } : { vault: tx(e.vault) }),
  mach: rx(e.mach),
  reg: ix(e.reg),
});

var P = {
  ask: _(`comp`, `mach`, [`comp`, [-5, 7], `mach`]),
  ans: _(`mach`, `comp`, [`mach`, [1, -1], `comp`]),
  tryKey: _(`comp`, `vault`, [`comp`, `vault`]),
  mine: _(`comp`, `miner`, [`comp`, `miner`]),
  cool: _(`mach`, `reg`, [`mach`, `reg`], { style: `dashed`, heads: `none` }),
};

var ox = (e, t, n, r = 0.4) => ({ route: e, kind: t, caption: n, rate: r });

var sx = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var cx = 5;

var lx = (e, t, n, r, i) =>
  x({ x: 0, y: 0 }, e, t, {
    icon: `layers`,
    chart: `amps`,
    amps: Array.from({ length: 8 }, (e, t) => ({
      label: String(t),
      v: t === cx ? n : r,
      tone: t === cx ? i : void 0,
      note: t === cx && i ? (n < 0 ? `−0.35` : n.toFixed(2)) : void 0,
    })),
  });

var ux = (e, t) =>
  x({ x: 0, y: 0 }, e, t, {
    icon: `search`,
    chart: `cells`,
    cells: Array.from({ length: 8 }, (e, t) => ({ t: String(t), tone: t < cx ? `gray` : t === cx ? `ok` : `plain` })),
    spans: [
      { from: 0, to: 4, label: `wrong, wrong …`, tone: `gray` },
      { from: 5, to: 5, label: `found`, tone: `ok` },
    ],
  });

var dx = x({ x: 0, y: 0 }, `Scorecard: Grover’s algorithm`, [], {
  icon: `atom`,
  chart: `score`,
  rows: [
    { label: `Brute force (AES-256 still leaves 2¹²⁸)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (a square-root speed-up, not a break)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (the cipher itself is untouched)`, icon: `bug`, verdict: `holds` },
    { label: `People (the fix is just a longer key)`, icon: `users`, verdict: `holds` },
    { label: `AI (plays no part)`, icon: `bot`, verdict: `holds` },
  ],
});

var fx = {
  id: `grover`,
  title: `Grover’s Algorithm`,
  summary: `Quantum search: how it finds a needle in √N steps, and why AES-256 and Bitcoin mining barely notice.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`keyBits`, `searchSteps`, `rightOdds`],
  legend: [`key`, `req`, `qubit`, `bit`],
  goals: [
    { text: `How marking and reflecting grow the right answer`, step: 3 },
    { text: `Why the speed-up is a square root`, step: 6 },
    { text: `Why AES-128 is still out of reach in practice`, step: 7 },
    { text: `What to do about it: longer keys`, step: 9 },
  ],
  steps: [
    {
      short: `A search`,
      chapter: `setup`,
      title: `One right key, nothing to guide you`,
      body: [
        `Finding an AES key is a pure search. There is a list of possible keys, one of them is right, and the only test is to try a key and see whether the message decrypts. No clue says you are getting warmer.`,
        `Take a toy cipher with 8 keys, numbered 0 to 7, where key 5 is right. An ordinary computer tries them one by one: half of them on average, all 8 if it is unlucky. A real AES-128 key is one of 2¹²⁸.`,
      ],
      metrics: { keyBits: `3 bits (8 keys)`, searchSteps: `4 on average`, rightOdds: `—` },
      scene: {
        entities: {
          ...ax({ mach: { state: `idle` }, vault: { label: `Toy vault: 8 keys` } }),
          card: ux(`Trying keys one by one`, [`+ test each key on the message`, `+ 8 keys: 4 tries on average`]),
        },
        links: { tryKey: P.tryKey },
        flows: [ox([`tryKey`], `key`, `key 3?`, 0.45)],
      },
    },
    {
      short: `Even mix`,
      chapter: `technique`,
      title: `Start with every key at once`,
      body: [
        `The Machine puts 3 qubits into an even mix of all 8 keys. Each key gets the same amplitude, 0.35, which squared gives a 1 in 8 chance (12.5%).`,
        `Reading the register now would just pick a key at random, no better than one ordinary guess. The work is to tilt the amplitudes towards key 5 before anyone looks.`,
      ],
      changes: [`~ the Machine switched on`],
      metrics: { keyBits: `3 bits (8 keys)`, searchSteps: `—`, rightOdds: `12.5%` },
      scene: {
        entities: {
          ...ax({ vault: { label: `Toy vault: 8 keys` }, reg: { tags: [$b(`8 keys at once`, `violet`, `layers`)] } }),
          card: lx(`Even mix of 8 keys`, [`+ 0.35 each: a 1 in 8 chance`], 0.35, 0.35),
        },
        links: { ask: P.ask, cool: P.cool },
        flows: [ox([`ask`], `req`, void 0, 0.4)],
      },
    },
    {
      short: `Mark it`,
      chapter: `technique`,
      title: `Flip the sign of the right key`,
      body: [
        `The test “does this key decrypt the message?” is built into the circuit. Run on the mix, it flips the sign of the right key’s amplitude, from +0.35 to −0.35, and leaves the other seven alone.`,
        `Reading would still give a random key, because a chance is the amplitude squared and the minus sign disappears. Yet key 5 is now different from the rest, and the next move can use that.`,
      ],
      metrics: { keyBits: `3 bits (8 keys)`, searchSteps: `—`, rightOdds: `12.5%` },
      scene: {
        entities: {
          ...ax({ vault: { label: `Toy vault: 8 keys` }, reg: { tags: [$b(`key 5 marked`, `violet`, `flag`)] } }),
          card: lx(
            `Mark: flip key 5`,
            [`+ the test flips the right key’s sign`, `! chances unchanged: still 12.5%`],
            -0.35,
            0.35,
            `red`,
          ),
        },
        links: { ask: P.ask, cool: P.cool },
        flows: [ox([`ask`], `req`, void 0, 0.4)],
      },
    },
    {
      short: `Reflect`,
      chapter: `insight`,
      title: `Reflect every amplitude about the average`,
      body: [
        `The second move mirrors each amplitude around the average of all eight. The average is now 0.27. The seven keys sit just above it and drop to 0.18; key 5 sits far below it and jumps to 0.88.`,
        `This is interference at work: the wrong keys partly cancel and the right one builds up. Key 5 now comes out 78% of the time, after one round.`,
      ],
      changes: [`+ one round: 12.5% → 78%`],
      metrics: { keyBits: `3 bits (8 keys)`, searchSteps: `1 round`, rightOdds: `78%` },
      scene: {
        entities: {
          ...ax({ vault: { label: `Toy vault: 8 keys` }, reg: { tags: [$b(`key 5: 78%`, `violet`, `trendingUp`)] } }),
          card: lx(
            `After one round`,
            [`+ mirror about the average, 0.27`, `= key 5: 0.88, a 78% chance`],
            0.88,
            0.18,
            `green`,
          ),
        },
        links: { ask: P.ask, cool: P.cool },
        flows: [ox([`ask`], `req`, void 0, 0.4)],
      },
    },
    {
      short: `Again`,
      chapter: `technique`,
      title: `Two rounds: 95%`,
      body: [
        `Mark and reflect once more. Key 5’s amplitude climbs to 0.97, so reading the register gives the right key 95% of the time. The Machine hands it back, and one ordinary test confirms it.`,
        `Two rounds against 4 tries on average sounds like a small win. The gap is what grows as the list gets longer.`,
      ],
      metrics: { keyBits: `3 bits (8 keys)`, searchSteps: `2 rounds`, rightOdds: `95%` },
      scene: {
        entities: {
          ...ax({
            vault: { label: `Toy vault: 8 keys`, tags: [$b(`key 5`, `green`, `key`)] },
            reg: { tags: [$b(`read: 5`, `violet`, `eye`)] },
          }),
          card: lx(
            `After two rounds`,
            [`+ mark and reflect again`, `= key 5: 0.97, a 95% chance`],
            0.97,
            -0.09,
            `green`,
          ),
        },
        links: { ask: P.ask, ans: P.ans, tryKey: P.tryKey, cool: P.cool },
        flows: [ox([`ans`], `bit`, void 0, 0.4), ox([`tryKey`], `key`, void 0, 0.4)],
      },
    },
    {
      short: `Overshoot`,
      chapter: `tradeoff`,
      title: `One round too many makes it worse`,
      body: [
        `A third round overshoots: key 5 falls back to 0.57, a 33% chance. Each round turns the amplitudes a fixed amount, like a hand moving round a clock, so going past the target swings it away again.`,
        `The fix is easy: the right number of rounds depends only on how many keys there are, so it is worked out before the run. Then you stop and read.`,
      ],
      metrics: { keyBits: `3 bits (8 keys)`, searchSteps: `3 rounds`, rightOdds: `33%` },
      scene: {
        entities: {
          ...ax({ vault: { label: `Toy vault: 8 keys` }, reg: { tags: [$b(`overshot`, `amber`, `alert`)] } }),
          card: lx(
            `After three rounds`,
            [`! key 5 falls to 0.57: a 33% chance`, `+ stop at the right round`],
            0.57,
            -0.31,
            `amber`,
          ),
        },
        links: { ask: P.ask, cool: P.cool },
        flows: [ox([`ask`], `req`, void 0, 0.4)],
      },
    },
    {
      short: `Square root`,
      chapter: `insight`,
      title: `The square root of the work`,
      body: [
        `Lov Grover, at Bell Labs, published the method in 1996. For N possibilities it needs about √N rounds (more exactly 0.8 × √N): for a million items about 800 rounds, against 500,000 tries on average. In 1997 others proved no quantum search of this kind can do better.`,
        `For keys, the square root halves the bits: √(2¹²⁸) = 2⁶⁴. So against Grover, AES-128 behaves like a 64-bit key and AES-256 like a 128-bit key. A big speed-up, but nothing like Shor’s collapse of RSA.`,
      ],
      metrics: { keyBits: `128 bits`, searchSteps: `2⁶⁴ rounds`, rightOdds: `—` },
      scene: {
        entities: {
          ...ax({ vault: { tags: [$b(`acts like 64 bits`, `amber`, `key`)] } }),
          card: x({ x: 0, y: 0 }, `Search a million items`, [`# Grover: about 0.8 × √N rounds`], {
            icon: `search`,
            chart: `bars`,
            bars: [
              { label: `ordinary, on average`, to: 1, tone: `green`, note: `500,000 tries` },
              { label: `Grover`, to: 0.02, tone: `red`, note: `800 rounds` },
            ],
          }),
        },
        links: { ask: P.ask, ans: P.ans, cool: P.cool },
        flows: [ox([`ask`], `req`, void 0, 0.4), ox([`ans`], `bit`, void 0, 0.4)],
      },
    },
    {
      short: `Slow steps`,
      chapter: `problem`,
      title: `2⁶⁴ rounds, one after another`,
      body: [
        `2⁶⁴ is about 18 billion billion. Each round is a long quantum circuit running on error-corrected qubits, far slower than one ordinary instruction, and every round must wait for the one before it.`,
        `Even at a million rounds a second, faster than any machine on anyone’s roadmap, 2⁶⁴ rounds would take about 585,000 years. NIST says AES-128 “will remain secure for decades to come”.`,
      ],
      metrics: { keyBits: `128 bits`, searchSteps: `2⁶⁴ rounds`, rightOdds: `—` },
      scene: {
        entities: {
          ...ax({
            vault: { tags: [$b(`~585,000 years`, `green`, `hourglass`)] },
            mach: { tags: [$b(`one round at a time`, `paper`, `timer`)] },
          }),
          card: sx(
            `2⁶⁴ Grover rounds`,
            [
              `+ 2⁶⁴ ≈ 18 billion billion`,
              `+ each round: a deep error-corrected circuit`,
              `+ at 1 million rounds a second:`,
              `= about 585,000 years`,
            ],
            `hourglass`,
          ),
        },
        links: { ask: P.ask, cool: P.cool },
        flows: [ox([`ask`], `req`, void 0, 0.3)],
      },
    },
    {
      short: `No sharing`,
      chapter: `insight`,
      title: `Splitting the search barely helps`,
      body: [
        `An ordinary search splits neatly: give 1,000 computers a thousandth of the keys each and it finishes 1,000 times sooner. Grover’s rounds don’t split that way.`,
        `Each machine still has to run √ of its own share in sequence. A million quantum computers working together finish only about 1,000 times sooner, the square root of a million.`,
      ],
      metrics: { keyBits: `128 bits`, searchSteps: `2⁶⁴ ÷ √machines`, rightOdds: `—` },
      scene: {
        entities: {
          ...ax({
            mach: { tags: [$b(`×1,000,000 machines`, `paper`, `layers`)] },
            vault: { tags: [$b(`only ×1,000 sooner`, `green`, `shieldCheck`)] },
          }),
          card: sx(
            `Sharing the work`,
            [
              `+ ordinary: 1,000 computers, ×1,000`,
              `! Grover: 1,000,000 machines, ×1,000`,
              `= the square root strikes again`,
            ],
            `split`,
          ),
        },
        links: { ask: P.ask, cool: P.cool },
        flows: [ox([`ask`], `req`, void 0, 0.3)],
      },
    },
    {
      short: `AES-256`,
      chapter: `solution`,
      title: `If in doubt, a longer key`,
      body: [
        `Against Grover, AES-256 still needs 2¹²⁸ rounds, the same count that makes AES-128 safe from ordinary computers today. Nothing in AES has to be redesigned; at most the key gets longer.`,
        `NIST’s final guidance of October 2026 expects no forced move away from AES: AES-128 and up stay acceptable, and its post-quantum standards are graded against AES key search, AES-128 for the lowest level and AES-256 for the highest. The US NSA’s CNSA 2.0 rules require AES-256 for national security systems.`,
      ],
      changes: [`~ AES-128 → AES-256`],
      metrics: { keyBits: `256 bits`, searchSteps: `2¹²⁸ rounds`, rightOdds: `—` },
      scene: {
        entities: {
          ...ax({ vault: { label: `AES-256 vault`, tags: [$b(`2¹²⁸ even for Grover`, `green`, `shieldCheck`)] } }),
          card: sx(
            `Quantum-ready symmetric crypto`,
            [
              `= AES-256: 2¹²⁸ Grover rounds`,
              `= NIST 2026: AES-128 and up stay acceptable`,
              `+ PQC levels: AES-128 to AES-256 search`,
              `+ NSA CNSA 2.0: AES-256 required`,
            ],
            `shieldCheck`,
          ),
        },
        links: { ask: P.ask, cool: P.cool },
        flows: [ox([`ask`], `req`, void 0, 0.3)],
      },
    },
    {
      short: `Hashes & mining`,
      chapter: `insight`,
      title: `Hashes and Bitcoin mining barely notice`,
      body: [
        `Finding an input that gives a chosen SHA-256 hash drops from 2²⁵⁶ tries to 2¹²⁸ rounds: still far out of reach. Bitcoin mining is a search too, for a nonce whose hash falls below a target (module 09).`,
        `Grover would help a miner in principle, but mining chips already compute vast numbers of hashes every second, and slow error-corrected rounds cannot keep pace. A 2017 study by Aggarwal and colleagues judged mining “relatively resistant” to quantum speed-up for the next 10 years for exactly that reason.`,
      ],
      metrics: { keyBits: `—`, searchSteps: `2¹²⁸ for SHA-256`, rightOdds: `—` },
      scene: {
        entities: {
          ...ax({ miner: { tags: [$b(`fast chips win`, `green`, `zap`)] } }),
          card: sx(
            `Hashes under Grover`,
            [
              `= SHA-256 preimage: 2¹²⁸ rounds`,
              `+ mining is a search for a nonce`,
              `= mining chips far outpace slow rounds`,
              `# Aggarwal et al., Ledger, 2018`,
            ],
            `hash`,
          ),
        },
        links: { ask: P.ask, mine: P.mine, cool: P.cool },
        flows: [ox([`mine`], `req`, `nonce?`, 0.6), ox([`ask`], `req`, void 0, 0.25)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: Grover’s algorithm`,
      body: [
        `Grover’s search marks the right answer by flipping its sign, then reflects about the average so it grows. About √N rounds find it, so key search loses half its bits.`,
        `The rounds are slow and must run in sequence, and splitting the work barely helps. Moving to AES-256 restores the margin; hashes and mining hardly notice.`,
      ],
      metrics: { keyBits: `256 bits`, searchSteps: `2¹²⁸ rounds`, rightOdds: `—` },
      scene: {
        entities: { ...ax({ vault: { label: `AES-256 vault` } }), card: dx },
        links: { ask: P.ask, ans: P.ans, cool: P.cool },
        flows: [],
      },
    },
  ],
};

var px = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var mx = (e = {}) =>
  C(2, -6, `qchip`, { state: `running`, n: 7, size: 3.4, label: `Quantum chip`, labelIcon: `cpu`, ...e });

var hx = (e = {}) => C(-7, 12, `chandelier`, { state: `running`, label: `The Machine`, labelIcon: `atom`, ...e });

var gx = (e = {}) => m(13, 3, { s: 3.8, h: 22, color: `blue`, glyph: `cpu`, label: [`Error`, `decoder`], ...e });

var _x = (e = {}) => ({ chip: mx(e.chip), mach: hx(e.mach), dec: gx(e.dec) });

var F = {
  checks: _(`chip`, `dec`, [`chip`, [11, -6], `dec`]),
  fix: _(`dec`, `chip`, [`dec`, [6, 4], `chip`]),
  cool: _(`mach`, `chip`, [`mach`, `chip`], { style: `dashed`, heads: `none` }),
};

var vx = (e, t, n, r = 0.4) => ({ route: e, kind: t, caption: n, rate: r });

var yx = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var bx = [
  [1, 5],
  [4, 2],
  [6, 6],
];

var xx = (e, t = `violet`) => ({ r: 0, c: 0, s: e, tone: t });

var Sx = x({ x: 0, y: 0 }, `Scorecard: noise & error correction`, [], {
  icon: `atom`,
  chart: `score`,
  rows: [
    { label: `Brute force (no change)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (the road to a useful machine is open)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (noise still sets the pace)`, icon: `bug`, verdict: `holds` },
    { label: `People (no change)`, icon: `users`, verdict: `holds` },
    { label: `AI (now helps decode the errors)`, icon: `bot`, verdict: `bends` },
  ],
});

var Cx = {
  id: `error-correction`,
  title: `Noise & Error Correction`,
  summary: `Why qubits fail, how a grid of them can act as one reliable qubit, and the threshold every machine must cross.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`errorRate`, `logical`, `qubits`],
  legend: [`qubit`, `bit`, `req`],
  goals: [
    { text: `Why noise is the real obstacle`, step: 0 },
    { text: `How checks find errors without looking`, step: 3 },
    { text: `What the threshold is, and who has crossed it`, step: 7 },
    { text: `What a logical qubit costs`, step: 9 },
  ],
  steps: [
    {
      short: `Noise`,
      chapter: `setup`,
      title: `Every operation can go wrong`,
      body: [
        `Physical qubits are disturbed by stray heat, radiation and imperfect control pulses. The best machines today get roughly 1 operation in 1,000 wrong.`,
        `That sounds good until you multiply. A run of 1,000 operations finishes with no error only about 37% of the time (0.999¹⁰⁰⁰). Shor’s algorithm on a real key needs billions of operations.`,
      ],
      metrics: { errorRate: `1 in 1,000`, logical: `—`, qubits: 49 },
      scene: {
        entities: {
          ..._x({ chip: { errors: bx, tags: [px(`errors creep in`, `red`, `alert`)] } }),
          card: yx(
            `The arithmetic of noise`,
            [
              `+ best machines: ~1 error per 1,000 steps`,
              `+ 1,000 steps clean: 37% of the time`,
              `! 1 million steps clean: almost never`,
              `! Shor needs billions of steps`,
            ],
            `alert`,
          ),
        },
        links: { cool: F.cool },
        flows: [],
      },
    },
    {
      short: `No copies`,
      chapter: `problem`,
      title: `The usual fix doesn’t work`,
      body: [
        `Ordinary computers guard against errors with copies: store each bit three times and take a majority vote. If one copy flips, the other two outvote it.`,
        `Qubits resist both halves of that. An unknown qubit cannot be copied, a rule of physics called no-cloning, and reading a qubit to compare copies destroys its amplitudes (lesson 1).`,
      ],
      metrics: { errorRate: `1 in 1,000`, logical: `—`, qubits: 49 },
      scene: {
        entities: {
          ..._x({ chip: { errors: bx, tags: [px(`can’t copy, can’t peek`, `red`, `ban`)] } }),
          card: yx(
            `Why copies fail`,
            [`+ bits: store 3 copies, vote`, `! qubits: no-cloning, no copies`, `! peeking destroys the amplitudes`],
            `ban`,
          ),
        },
        links: { cool: F.cool },
        flows: [],
      },
    },
    {
      short: `Majority vote`,
      chapter: `technique`,
      title: `Why redundancy helps at all`,
      body: [
        `First see why redundancy is worth chasing. With three copies and an error chance of 1 in 1,000 each, the vote only fails if two copies flip together.`,
        `That happens about 3 times in a million (3 × 0.001²). Three times the hardware, three hundred times fewer errors. Quantum error correction aims for the same bargain without copying or peeking.`,
      ],
      metrics: { errorRate: `3 in a million`, logical: `—`, qubits: 49 },
      scene: {
        entities: {
          ..._x({ chip: { errors: bx } }),
          card: x(
            { x: 0, y: 0 },
            `Three copies, one vote`,
            [`+ one flip is outvoted`, `= fails only if 2 of 3 flip: 3 × 0.001²`],
            {
              icon: `users`,
              chart: `cells`,
              cells: [
                { t: `1`, tone: `ok` },
                { t: `1`, tone: `ok` },
                { t: `0`, tone: `over` },
              ],
              spans: [{ from: 0, to: 2, label: `vote: 1`, tone: `ok` }],
            },
          ),
        },
        links: { cool: F.cool },
        flows: [],
      },
    },
    {
      short: `Checks`,
      chapter: `insight`,
      title: `Ask “same or different?”, never “what value?”`,
      body: [
        `The quantum trick is to measure relationships instead of values. A helper qubit asks two data qubits “are you the same?” and reports only yes or no. The stored information is never read, so the amplitudes survive.`,
        `With checks between neighbours, a single error makes the two checks on either side of it light up. The pattern of lit checks, called the syndrome, points to where the error is.`,
      ],
      metrics: { errorRate: `1 in 1,000`, logical: `—`, qubits: 49 },
      scene: {
        entities: {
          ..._x({ chip: { errors: [[4, 2]], tags: [px(`2 checks light up`, `amber`, `flag`)] } }),
          card: yx(
            `Parity checks`,
            [
              `+ helper qubit: “same or different?”`,
              `= the data itself is never read`,
              `+ lit checks form the syndrome`,
              `+ the syndrome points to the error`,
            ],
            `flag`,
          ),
        },
        links: { checks: F.checks, cool: F.cool },
        flows: [vx([`checks`], `bit`, `syndrome`, 0.5)],
      },
    },
    {
      short: `Surface code`,
      chapter: `technique`,
      title: `A grid acting as one qubit`,
      body: [
        `The leading design, the surface code, lays data qubits out in a square grid with check qubits between them, measuring their neighbours over and over. One whole grid stores one logical qubit.`,
        `A grid of 3 × 3 data qubits needs 17 qubits in all; 5 × 5 needs 49; 7 × 7 needs 97. The wider the grid, called its distance, the more errors it can absorb before the stored value is lost.`,
      ],
      changes: [`+ one logical qubit`],
      metrics: { errorRate: `1 in 1,000`, logical: 1, qubits: 49 },
      scene: {
        entities: {
          ..._x({
            chip: {
              patches: [xx(5)],
              errors: [[1, 3]],
              tags: [px(`5 × 5 grid = 1 logical qubit`, `violet`, `layers`)],
            },
          }),
          card: yx(
            `Surface code sizes`,
            [
              `+ 3 × 3 grid: 17 qubits`,
              `+ 5 × 5 grid: 49 qubits`,
              `+ 7 × 7 grid: 97 qubits`,
              `= wider grid, more errors absorbed`,
            ],
            `layers`,
          ),
        },
        links: { checks: F.checks, cool: F.cool },
        flows: [vx([`checks`], `bit`, void 0, 0.6)],
      },
    },
    {
      short: `Decoder`,
      chapter: `technique`,
      title: `An ordinary computer keeps score`,
      body: [
        `Every round of checks produces a fresh syndrome, about a million rounds a second on superconducting chips. An ordinary computer, the decoder, reads them and works out the most likely set of errors.`,
        `It has to keep up in real time: if syndromes pile up faster than they are decoded, the machine stalls. The fix is often just bookkeeping, noting the error and correcting later results.`,
      ],
      metrics: { errorRate: `1 in 1,000`, logical: 1, qubits: 49 },
      scene: {
        entities: {
          ..._x({
            chip: { patches: [xx(5)], errors: [[1, 3]] },
            dec: { tags: [px(`keeping up in real time`, `paper`, `timer`)] },
          }),
          card: yx(
            `Decoding`,
            [
              `+ a new syndrome every microsecond`,
              `+ decoder: most likely errors`,
              `! must keep up, or the run stalls`,
            ],
            `workflow`,
          ),
        },
        links: { checks: F.checks, fix: F.fix, cool: F.cool },
        flows: [vx([`checks`], `bit`, void 0, 0.6), vx([`fix`], `req`, `fix`, 0.4)],
      },
    },
    {
      short: `Threshold`,
      chapter: `insight`,
      title: `Bigger only helps below a threshold`,
      body: [
        `A bigger grid can catch more errors, but it also has more qubits to make them. Which effect wins depends on how good each physical qubit is.`,
        `Below a threshold, around 1 error in 100 operations for the surface code, every step up in grid size makes the logical qubit better. Above it, bigger grids are worse. Crossing that line is the entry ticket.`,
      ],
      metrics: { errorRate: `below threshold?`, logical: 1, qubits: 49 },
      scene: {
        entities: {
          ..._x({ chip: { patches: [xx(5)] } }),
          card: x({ x: 0, y: 0 }, `The threshold`, [`# surface code: roughly 1% per operation`], {
            icon: `gauge`,
            chart: `bars`,
            bars: [
              { label: `below: 3×3 → 7×7`, to: 0.25, tone: `green`, note: `errors fall` },
              { label: `above: 3×3 → 7×7`, to: 1, tone: `red`, note: `errors rise` },
            ],
          }),
        },
        links: { checks: F.checks, fix: F.fix, cool: F.cool },
        flows: [vx([`checks`], `bit`, void 0, 0.6), vx([`fix`], `req`, void 0, 0.4)],
      },
    },
    {
      short: `Willow`,
      chapter: `insight`,
      title: `December 2024: below threshold`,
      body: [
        `Google’s 105-qubit Willow chip ran surface codes of 3 × 3, 5 × 5 and 7 × 7, published in Nature in December 2024. Each step up cut the logical error rate by a factor of 2.14, to about 0.14% per round at 7 × 7.`,
        `That logical qubit also lasted 2.4 times longer than the best single physical qubit on the chip. It was the first clear proof that adding qubits buys reliability: the threshold every machine must cross.`,
      ],
      changes: [`~ each bigger grid: errors halved`],
      metrics: { errorRate: `0.14% per round`, logical: 1, qubits: 105 },
      scene: {
        entities: {
          ..._x({
            chip: {
              label: `Willow, 105 qubits`,
              patches: [xx(7, `green`)],
              tags: [px(`below threshold`, `green`, `shieldCheck`)],
            },
          }),
          card: x({ x: 0, y: 0 }, `Willow, logical error per round`, [`# Google Quantum AI, Nature, 2024`], {
            icon: `chartLine`,
            chart: `bars`,
            bars: [
              { label: `3 × 3 grid`, to: 1, tone: `amber`, note: `~0.65%` },
              { label: `5 × 5 grid`, to: 0.47, tone: `amber`, note: `~0.31%` },
              { label: `7 × 7 grid`, to: 0.22, tone: `green`, note: `0.14%` },
            ],
          }),
        },
        links: { checks: F.checks, fix: F.fix, cool: F.cool },
        flows: [vx([`checks`], `bit`, void 0, 0.6), vx([`fix`], `req`, void 0, 0.4)],
      },
    },
    {
      short: `AlphaQubit`,
      chapter: `technique`,
      title: `AI joins the decoder`,
      body: [
        `Decoding is a pattern-spotting job, so Google DeepMind trained a neural network for it. Their decoder, AlphaQubit, published in Nature in November 2024, made fewer mistakes on real data from Google’s earlier Sycamore chip than the best hand-built decoders.`,
        `The first version was too slow for real time on a fast chip; a successor described in a December 2025 preprint claims to keep up. Either way, AI is now helping build the machine that threatens today’s encryption.`,
      ],
      metrics: { errorRate: `fewer decoding mistakes`, logical: 1, qubits: 49 },
      scene: {
        entities: {
          ..._x({
            chip: {
              label: `Sycamore data`,
              patches: [xx(5)],
              errors: [
                [1, 3],
                [3, 4],
              ],
            },
            dec: {
              color: `purple`,
              glyph: `bot`,
              label: [`Alpha`, `Qubit`],
              tags: [px(`neural decoder`, `violet`, `sparkles`)],
            },
          }),
          card: yx(
            `AlphaQubit`,
            [
              `+ a neural network that decodes`,
              `= 6% fewer errors than the best slow method`,
              `= 30% fewer than a fast standard one`,
              `! first version too slow for real time`,
              `# Google DeepMind, Nature, 2024`,
            ],
            `bot`,
          ),
        },
        links: { checks: F.checks, fix: F.fix, cool: F.cool },
        flows: [vx([`checks`], `bit`, void 0, 0.6), vx([`fix`], `req`, void 0, 0.4)],
      },
    },
    {
      short: `Overhead`,
      chapter: `tradeoff`,
      title: `Hundreds of qubits for one`,
      body: [
        `Reliability is bought with numbers. To run something as long as Shor’s algorithm on a real key, each logical qubit needs a grid of hundreds of physical qubits, plus extra machinery for some operations.`,
        `Breaking RSA-2048 needs about 1,400 logical qubits, so the machine needs roughly a million physical ones (next lesson). Today’s most accurate machines have about 100 qubits, and the largest about 1,000.`,
      ],
      metrics: { errorRate: `1 in 1,000`, logical: `~1,400 needed`, qubits: `~1 million` },
      scene: {
        entities: {
          ..._x({
            chip: {
              patches: [
                xx(3),
                { r: 0, c: 4, s: 3, tone: `violet` },
                { r: 4, c: 0, s: 3, tone: `violet` },
                { r: 4, c: 4, s: 3, tone: `violet` },
              ],
              tags: [px(`4 logical from 49`, `violet`, `layers`)],
            },
          }),
          card: yx(
            `The overhead`,
            [
              `+ 1 logical qubit: hundreds of physical`,
              `+ RSA-2048: ~1,400 logical qubits`,
              `! so ~1 million physical qubits`,
              `+ today: ~100 accurate, ~1,000 largest`,
            ],
            `layers`,
          ),
        },
        links: { checks: F.checks, fix: F.fix, cool: F.cool },
        flows: [vx([`checks`], `bit`, void 0, 0.6)],
      },
    },
    {
      short: `Many roads`,
      chapter: `insight`,
      title: `Different ways to build a qubit`,
      body: [
        `Four leading approaches compete. Google and IBM build qubits from superconducting circuits: fast, but they need deep cold and lots of wiring. Quantinuum and IonQ trap charged atoms: slower, but very accurate.`,
        `Others hold neutral atoms in laser beams; in 2025 a Caltech team trapped 6,100, the largest array yet, though not yet computing. Still others use particles of light, or silicon chips. Nobody knows which road reaches a million good qubits first.`,
      ],
      metrics: { errorRate: `varies by design`, logical: `—`, qubits: `—` },
      scene: {
        entities: {
          ..._x({ chip: { patches: [] } }),
          card: yx(
            `Four leading approaches`,
            [
              `+ superconducting circuits: Google, IBM`,
              `+ trapped ions: Quantinuum, IonQ`,
              `+ neutral atoms: QuEra, Atom Computing`,
              `+ particles of light: PsiQuantum, Xanadu`,
              `# Caltech, 2025: 6,100 atoms trapped`,
            ],
            `flask`,
          ),
        },
        links: { cool: F.cool },
        flows: [],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: noise & error correction`,
      body: [
        `Physical qubits fail about once in 1,000 operations, and they can’t be copied or peeked at. Parity checks find errors without reading the data, and a decoder keeps score in real time.`,
        `Below the threshold, bigger grids give better logical qubits, as Willow showed in 2024. The price is hundreds of physical qubits for each logical one.`,
      ],
      metrics: { errorRate: `0.14% per round`, logical: 1, qubits: 105 },
      scene: {
        entities: { ..._x({ chip: { patches: [xx(7, `green`)] } }), card: Sx },
        links: { checks: F.checks, fix: F.fix, cool: F.cool },
        flows: [],
      },
    },
  ],
};

var wx = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Tx = (e = {}) => C(-13, -6, `padlock`, { state: `closed`, label: `RSA-2048`, labelIcon: `key`, ...e });

var Ex = (e = {}) =>
  C(-3, 11, `chandelier`, { state: `running`, label: `Today’s best machine`, labelIcon: `atom`, ...e });

var Dx = (e = {}) =>
  C(3, -3, `qchip`, { state: `running`, n: 5, size: 2.2, label: `~100 accurate qubits`, labelIcon: `cpu`, ...e });

var Ox = (e = `Needed: ?`) => g(14, 5, 5, 46, e);

var kx = (e = {}) => ({ lock: Tx(e.lock), mach: Ex(e.mach), chip: Dx(e.chip), need: Ox(e.need) });

var Ax = {
  attack: _(`need`, `lock`, [`need`, [10, -16], `lock`], { style: `dashed` }),
  cool: _(`mach`, `chip`, [`mach`, `chip`], { style: `dashed`, heads: `none` }),
};

var jx = (e, t, n, r = 0.4) => ({ route: e, kind: t, caption: n, rate: r });

var Mx = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var Nx = (e) => Math.max(0.03, (Math.log10(e) - 1) / 8);

var Px = [
  { label: `2012 Fowler et al.`, to: Nx(1e9), tone: `red`, note: `~1 billion · ~1 day` },
  { label: `2019 Gidney & Ekerå`, to: Nx(2e7), tone: `red`, note: `20 million · 8 hours` },
  { label: `2025 Gidney`, to: Nx(897864), tone: `red`, note: `<1 million · <1 week` },
  { label: `2026 Pinnacle*`, to: Nx(1e5), tone: `amber`, note: `<100,000 · ~1 month` },
];

var Fx = (e, t = `Qubits to break RSA-2048`, n = []) =>
  x({ x: 0, y: 0 }, t, [`# physical qubits, log scale`, ...n], {
    icon: `chartLine`,
    chart: `bars`,
    bars: Px.slice(0, e),
  });

var Ix = x({ x: 0, y: 0 }, `Scorecard: how big a machine?`, [], {
  icon: `atom`,
  chart: `score`,
  rows: [
    { label: `Brute force (not how RSA falls)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (no machine yet, estimates falling fast)`, icon: `atom`, verdict: `bends` },
    { label: `Bugs (the arithmetic keeps getting cheaper)`, icon: `bug`, verdict: `bends` },
    { label: `People (deadlines set on uncertain dates)`, icon: `users`, verdict: `bends` },
    { label: `AI (helps decode, behind the scenes)`, icon: `bot`, verdict: `holds` },
  ],
});

var Lx = {
  id: `breaking-rsa-2048`,
  title: `How Big a Machine Breaks RSA?`,
  summary: `From a billion qubits to under a million: how the estimates for breaking RSA-2048 fell, and how far today’s machines are from them.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`qubits`, `logical`, `runTime`, `year`],
  legend: [`qubit`, `key`],
  goals: [
    { text: `The difference between logical and physical qubits`, step: 1 },
    { text: `How the estimate fell from a billion to under a million`, step: 4 },
    { text: `How far today’s machines are from it`, step: 8 },
    { text: `What the roadmaps and experts say`, step: 10 },
  ],
  steps: [
    {
      short: `The question`,
      chapter: `setup`,
      title: `What would it take?`,
      body: [
        `Shor’s algorithm breaks RSA in principle. The practical question is how big a quantum computer has to be to break a real 2048-bit key, and how long it would run.`,
        `The answer comes from resource estimates: researchers write out the whole circuit and count every qubit and operation. Those counts have fallen sharply as people found cleverer methods.`,
      ],
      metrics: { qubits: `?`, logical: `?`, runTime: `?`, year: 2026 },
      scene: {
        entities: {
          ...kx(),
          card: Mx(
            `Three numbers that matter`,
            [
              `+ logical qubits: error-corrected ones`,
              `+ physical qubits: what you actually build`,
              `+ running time: minutes, days or months?`,
              `# resource estimates: count the circuit`,
            ],
            `calculator`,
          ),
        },
        links: { cool: Ax.cool },
        flows: [],
      },
    },
    {
      short: `Two counts`,
      chapter: `technique`,
      title: `Logical first, then physical`,
      body: [
        `First count logical qubits, the error-corrected ones from lesson 5. A straightforward circuit for RSA-2048 uses about 4,100; Google’s Craig Gidney trimmed that to about 1,400 in 2025 with smarter arithmetic.`,
        `Then multiply: each logical qubit is a grid of hundreds of physical qubits, plus factories that make special states for some operations. And the run is long: billions of operations, error-corrected all the way.`,
      ],
      metrics: { qubits: `?`, logical: `~1,400 to ~4,100`, runTime: `billions of operations`, year: 2026 },
      scene: {
        entities: {
          ...kx({
            chip: {
              patches: [{ r: 0, c: 0, s: 3, tone: `violet` }],
              tags: [wx(`1 logical = a grid`, `violet`, `layers`)],
            },
          }),
          card: Mx(
            `From logical to physical`,
            [
              `+ simple circuit: ~4,100 logical qubits`,
              `= Gidney 2025: ~1,400 logical qubits`,
              `+ × hundreds of physical each`,
              `! billions of operations, no break`,
            ],
            `layers`,
          ),
        },
        links: { cool: Ax.cool },
        flows: [],
      },
    },
    {
      short: `2012`,
      chapter: `problem`,
      title: `2012: about a billion qubits`,
      body: [
        `In 2012 Austin Fowler and colleagues worked through factoring a 2,000-bit number with the surface code. Their answer: about a billion physical qubits, running for about a day.`,
        `Even with hardware ten times more accurate it was still about 130 million. At the time the best machines had a handful of qubits, so the threat looked impossibly far away.`,
      ],
      metrics: { qubits: `~1 billion`, logical: `~4,000`, runTime: `~1 day`, year: 2012 },
      scene: {
        entities: { ...kx({ need: `Needed (2012): ~1 billion` }), card: Fx(1) },
        links: { attack: Ax.attack, cool: Ax.cool },
        flows: [jx([`attack`], `qubit`, void 0, 0.3)],
      },
    },
    {
      short: `2019`,
      chapter: `insight`,
      title: `2019: 20 million qubits, 8 hours`,
      body: [
        `In 2019 Craig Gidney and Martin Ekerå estimated RSA-2048 could fall in about 8 hours to a machine of 20 million noisy qubits. Their paper was peer-reviewed and published in the journal Quantum in 2021.`,
        `They assumed gates that fail once in 1,000 operations and a check cycle of one microsecond, much like the best chips today. Better arithmetic and layout did the rest: 50 times fewer qubits than 2012.`,
      ],
      changes: [`~ ~1 billion → 20 million`],
      metrics: { qubits: `20 million`, logical: `~6,000`, runTime: `~8 hours`, year: 2019 },
      scene: {
        entities: { ...kx({ need: `Needed (2019): 20 million` }), card: Fx(2) },
        links: { attack: Ax.attack, cool: Ax.cool },
        flows: [jx([`attack`], `qubit`, void 0, 0.35)],
      },
    },
    {
      short: `2025`,
      chapter: `insight`,
      title: `2025: under a million, under a week`,
      body: [
        `In May 2025 Gidney cut it again: 897,864 physical qubits running for about 5 days, which he rounded to “less than a million noisy qubits” and “less than a week”. The paper is a preprint, not yet peer-reviewed.`,
        `Same hardware assumptions, about 1,400 logical qubits and 6.5 billion operations. The savings came from approximate arithmetic and packing idle qubits more densely: twenty times fewer qubits than 2019, traded for a longer run.`,
      ],
      changes: [`~ 20 million → under 1 million`],
      metrics: { qubits: `897,864`, logical: `~1,400`, runTime: `~5 days`, year: 2025 },
      scene: {
        entities: { ...kx({ need: `Needed (2025): <1 million` }), card: Fx(3) },
        links: { attack: Ax.attack, cool: Ax.cool },
        flows: [jx([`attack`], `qubit`, void 0, 0.4)],
      },
    },
    {
      short: `2026 claims`,
      chapter: `insight`,
      title: `2026: claims below 100,000`,
      body: [
        `In February 2026 a start-up, Iceberg Quantum, published a design it calls Pinnacle: RSA-2048 with under 100,000 physical qubits in about a month, using newer error-correcting codes that need long-range links between qubits.`,
        `In March 2026 a team from Caltech and the start-up Oratomic claimed neutral-atom machines of about 100,000 atoms could do it in about 97 days. Both are unreviewed preprints that assume hardware nobody has built yet.`,
      ],
      changes: [`~ claims: under 100,000`],
      metrics: { qubits: `<100,000 (claimed)`, logical: `—`, runTime: `~1 month`, year: 2026 },
      scene: {
        entities: {
          ...kx({ need: `Claimed (2026): <100,000` }),
          card: Fx(4, `Qubits to break RSA-2048`, [`# * unreviewed preprint`]),
        },
        links: { attack: Ax.attack, cool: Ax.cool },
        flows: [jx([`attack`], `qubit`, void 0, 0.45)],
      },
    },
    {
      short: `Size vs time`,
      chapter: `tradeoff`,
      title: `Fewer qubits, longer runs`,
      body: [
        `The falling numbers are partly a trade: 20 million qubits for 8 hours, under a million for about 5 days, under 100,000 for about a month. A smaller machine can still win if it can run long enough.`,
        `Every one of these assumes errors near 1 in 1,000 and error correction running without a break for days. Nobody has yet kept error correction running across a whole machine for days.`,
      ],
      metrics: { qubits: `fewer…`, logical: `—`, runTime: `…but longer`, year: 2026 },
      scene: {
        entities: {
          ...kx({ need: `Smaller, but slower` }),
          card: x({ x: 0, y: 0 }, `The same job, three ways`, [`# RSA-2048, running time`], {
            icon: `timer`,
            chart: `bars`,
            bars: [
              { label: `20 million qubits`, to: 0.012, tone: `red`, note: `8 hours` },
              { label: `<1 million qubits`, to: 0.17, tone: `red`, note: `~5 days` },
              { label: `<100,000 qubits*`, to: 1, tone: `amber`, note: `~1 month` },
            ],
          }),
        },
        links: { attack: Ax.attack, cool: Ax.cool },
        flows: [jx([`attack`], `qubit`, void 0, 0.3)],
      },
    },
    {
      short: `Curves`,
      chapter: `problem`,
      title: `Elliptic curves are cheaper still`,
      body: [
        `In March 2026 Google estimated that breaking a 256-bit elliptic-curve key, the kind Bitcoin and Ethereum use, needs under 1,200 logical qubits and under half a million physical ones, running for minutes rather than days.`,
        `Google withheld the circuits themselves and published a zero-knowledge proof instead (module 03), so others could check the claim without getting a blueprint. It is a preprint too, but minutes matter a great deal for Bitcoin (lesson 9).`,
      ],
      metrics: { qubits: `<500,000`, logical: `<1,200`, runTime: `minutes`, year: 2026 },
      scene: {
        entities: {
          ...kx({ lock: { label: `Curve key: 256 bits` }, need: `Needed: <500,000` }),
          card: Mx(
            `256-bit curves (Google, 2026)`,
            [
              `! under 1,200 logical qubits`,
              `! under 500,000 physical qubits`,
              `! minutes, not days`,
              `+ circuits withheld, proof published`,
            ],
            `bitcoin`,
          ),
        },
        links: { attack: Ax.attack, cool: Ax.cool },
        flows: [jx([`attack`], `qubit`, `minutes`, 0.6)],
      },
    },
    {
      short: `Today`,
      chapter: `problem`,
      title: `Today’s machines: about 100 good qubits`,
      body: [
        `The most accurate machines have about 100 qubits: Google’s Willow (105, 2024), Quantinuum’s Helios (98, 2025) and IBM’s Nighthawk (120, 2025). The largest have about 1,000, such as IBM’s Condor (1,121, 2023), but with more errors.`,
        `Their error rates are already close to the 1 in 1,000 the estimates assume. The gap is size, thousands of times too small, and stamina: running error correction non-stop for days.`,
      ],
      metrics: { qubits: `~100 accurate`, logical: `a few dozen`, runTime: `—`, year: 2026 },
      scene: {
        entities: {
          ...kx({ need: `Needed: ~1 million`, chip: { tags: [wx(`errors already ~0.1%`, `green`, `shieldCheck`)] } }),
          card: x({ x: 0, y: 0 }, `Today vs needed`, [`# physical qubits, log scale`], {
            icon: `gauge`,
            chart: `bars`,
            bars: [
              { label: `accurate today`, to: Nx(105), tone: `green`, note: `~100` },
              { label: `largest today`, to: Nx(1121), tone: `amber`, note: `~1,000` },
              { label: `needed (2025)`, to: Nx(897864), tone: `red`, note: `<1 million` },
            ],
          }),
        },
        links: { cool: Ax.cool },
        flows: [],
      },
    },
    {
      short: `Roadmaps`,
      chapter: `insight`,
      title: `Roadmaps point at 2029`,
      body: [
        `IBM says it will deliver Starling, with 200 logical qubits running 100 million operations, by 2029 in Poughkeepsie, New York. Quantinuum targets a fully fault-tolerant machine, Apollo, the same year. Google says useful machines should arrive by the end of the decade.`,
        `These are company targets, not guarantees, and even they fall short of breaking RSA: 200 logical qubits against about 1,400, and 100 million operations against billions.`,
      ],
      metrics: { qubits: `—`, logical: `200 (IBM, 2029)`, runTime: `—`, year: 2029 },
      scene: {
        entities: {
          ...kx({
            need: `Needed: ~1,400 logical`,
            chip: {
              label: `Planned: 200 logical`,
              patches: [
                { r: 0, c: 0, s: 2, tone: `violet` },
                { r: 0, c: 3, s: 2, tone: `violet` },
                { r: 3, c: 0, s: 2, tone: `violet` },
                { r: 3, c: 3, s: 2, tone: `violet` },
              ],
            },
          }),
          card: Mx(
            `Company targets`,
            [
              `+ IBM Starling, 2029: 200 logical qubits`,
              `+ Quantinuum Apollo, 2029: fault-tolerant`,
              `+ Google: useful machines by decade’s end`,
              `! RSA-2048 needs ~1,400 and billions of steps`,
            ],
            `flag`,
          ),
        },
        links: { cool: Ax.cool },
        flows: [],
      },
    },
    {
      short: `Expert odds`,
      chapter: `insight`,
      title: `What the experts think`,
      body: [
        `Each year the Global Risk Institute asks quantum experts how likely a machine that breaks RSA-2048 within 24 hours is. In the edition published in March 2026, 26 experts put it at roughly 28–49% within 10 years and 51–70% within 15.`,
        `The authors called these the highest odds in their surveys so far. They are opinions, not measurements, but odds like that within a decade are not a risk a bank or a government can ignore.`,
      ],
      metrics: { qubits: `—`, logical: `—`, runTime: `< 24 hours`, year: `2036: 28–49%` },
      scene: {
        entities: {
          ...kx({ need: `By 2036? By 2041?` }),
          card: x({ x: 0, y: 0 }, `Expert odds, RSA-2048 in a day`, [`# Global Risk Institute, March 2026`], {
            icon: `users`,
            chart: `bars`,
            bars: [
              { label: `within 5 years`, to: 0.15, tone: `amber`, note: `5–15%` },
              { label: `within 10 years`, to: 0.49, tone: `red`, note: `28–49%` },
              { label: `within 15 years`, to: 0.7, tone: `red`, note: `51–70%` },
            ],
          }),
        },
        links: { attack: Ax.attack, cool: Ax.cool },
        flows: [jx([`attack`], `qubit`, void 0, 0.3)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: how big a machine?`,
      body: [
        `The estimate for breaking RSA-2048 fell from about a billion qubits (2012) to 20 million (2019) to under a million (2025), with unreviewed 2026 designs claiming under 100,000. Curves are cheaper still.`,
        `Today’s accurate machines have about 100 qubits and can’t yet run error correction for days. Roadmaps aim at 2029, and experts give roughly even odds within 15 years.`,
      ],
      metrics: { qubits: `<1 million`, logical: `~1,400`, runTime: `<1 week`, year: 2026 },
      scene: {
        entities: { ...kx({ need: `Needed: <1 million` }), card: Ix },
        links: { attack: Ax.attack, cool: Ax.cool },
        flows: [],
      },
    },
  ],
};

var Rx = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var zx = (e = {}) =>
  C(-14, -2, `monitor`, {
    state: `ok`,
    text: `BREAKING`,
    sub: `Quantum computer breaks RSA`,
    label: `Headline`,
    labelIcon: `alert`,
    ...e,
  });

var Bx = (e = {}) => C(2, -12, `padlock`, { state: `closed`, label: `RSA-2048`, labelIcon: `key`, ...e });

var Vx = (e = {}) => C(5, 12, `chandelier`, { state: `running`, label: `Quantum machine`, labelIcon: `atom`, ...e });

var Hx = (e = {}) =>
  C(12, 1, `qchip`, { state: `running`, n: 4, size: 2, label: `The experiment`, labelIcon: `flask`, ...e });

var Ux = (e = {}) => ({ news: zx(e.news), lock: Bx(e.lock), mach: Vx(e.mach), chip: Hx(e.chip) });

var Wx = {
  claim: _(`chip`, `lock`, [`chip`, [8, -12], `lock`], { style: `off`, fail: 1 }),
  hype: _(`lock`, `news`, [`lock`, `news`], { style: `dashed` }),
  cool: _(`mach`, `chip`, [`mach`, `chip`], { style: `dashed`, heads: `none` }),
};

var Gx = (e, t, n, r = 0.4) => ({ route: e, kind: t, caption: n, rate: r });

var Kx = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var qx = x({ x: 0, y: 0 }, `Scorecard: headlines vs reality`, [], {
  icon: `atom`,
  chart: `score`,
  rows: [
    { label: `Brute force (not what these stunts do)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (no real break of RSA yet)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (none in RSA itself)`, icon: `bug`, verdict: `holds` },
    { label: `People (hype misleads readers and buyers)`, icon: `users`, verdict: `bends` },
    { label: `AI (plays no part)`, icon: `bot`, verdict: `holds` },
  ],
});

var Jx = {
  id: `quantum-headlines`,
  title: `Headlines vs Reality`,
  summary: `“Quantum computer breaks RSA”: what actually happened each time, and a checklist for judging the next one.`,
  minutes: 11,
  level: `beginner`,
  metrics: [`bitsFactored`, `scales`, `year`],
  legend: [`req`, `qubit`],
  goals: [
    { text: `What the 2022 and 2024 stories really showed`, step: 2 },
    { text: `Why the size of the number matters so much`, step: 3 },
    { text: `A checklist for the next headline`, step: 8 },
    { text: `Why ignoring it all is a mistake too`, step: 10 },
  ],
  steps: [
    {
      short: `Headline`,
      chapter: `setup`,
      title: `“Quantum computer breaks RSA”`,
      body: [
        `Every year or so a story claims a quantum computer has broken RSA, or is about to. Each one usually describes a real experiment, and draws a conclusion the experiment does not support.`,
        `You don’t need a physics degree to judge them. A handful of questions settles most cases, and this lesson builds that checklist from real stories.`,
      ],
      metrics: { bitsFactored: `?`, scales: `?`, year: `—` },
      scene: {
        entities: {
          ...Ux({ news: { tags: [Rx(`“breaks RSA!”`, `red`, `alert`)] } }),
          card: Kx(
            `Before you share it`,
            [
              `+ a real experiment, usually`,
              `! a conclusion it doesn’t support`,
              `+ a few questions settle most cases`,
            ],
            `alert`,
          ),
        },
        links: { hype: Wx.hype, cool: Wx.cool },
        flows: [Gx([`hype`], `req`, void 0, 0.4)],
      },
    },
    {
      short: `2022`,
      chapter: `problem`,
      title: `December 2022: “372 qubits”`,
      body: [
        `In December 2022 a team in China posted a preprint: a 48-bit number factored with 10 qubits, and an estimate that 372 qubits might be enough to “challenge RSA-2048”. The method was not Shor’s, and the paper itself admitted its quantum speed-up was “unclear”.`,
        `The computer scientist Scott Aaronson called it “one of the most actively misleading quantum computing papers I’ve seen in 25 years”. When Google researchers tested the method in 2023, it stopped working at around 70 bits, even with a perfect quantum computer.`,
      ],
      metrics: { bitsFactored: `48 bits`, scales: `no proof`, year: 2022 },
      scene: {
        entities: {
          ...Ux({
            news: { sub: `RSA-2048 needs only 372 qubits`, tags: [Rx(`“372 qubits”`, `red`, `alert`)] },
            chip: { label: `10 qubits` },
            lock: { tags: [Rx(`still closed`, `green`, `shieldCheck`)] },
          }),
          card: Kx(
            `The 2022 claim`,
            [
              `+ factored: a 48-bit number, 10 qubits`,
              `! claimed: 372 qubits to “challenge” RSA-2048`,
              `! not Shor; speed-up “unclear”`,
              `= tested in 2023: fails around 70 bits`,
            ],
            `flag`,
          ),
        },
        links: { claim: Wx.claim, hype: Wx.hype, cool: Wx.cool },
        flows: [Gx([`hype`], `req`, void 0, 0.4)],
      },
    },
    {
      short: `2024`,
      chapter: `problem`,
      title: `2024: a 22-bit number on an annealer`,
      body: [
        `In 2024 researchers at Shanghai University used a D-Wave annealer, a special-purpose quantum machine that cannot run Shor’s algorithm, to factor a 22-bit number. In October headlines said Chinese scientists had hacked “military-grade” encryption.`,
        `A 22-bit number is only a few million; an ordinary laptop factors it instantly. A former NSA cybersecurity director called the claims “totally overblown”, and even D-Wave said it was not a fundamental breakthrough.`,
      ],
      metrics: { bitsFactored: `22 bits`, scales: `no`, year: 2024 },
      scene: {
        entities: {
          ...Ux({
            news: { sub: `military-grade encryption cracked`, tags: [Rx(`“cracked!”`, `red`, `alert`)] },
            mach: { label: `Annealer (not Shor)` },
            chip: { label: `22-bit number` },
            lock: { tags: [Rx(`still closed`, `green`, `shieldCheck`)] },
          }),
          card: Kx(
            `The 2024 story`,
            [
              `+ machine: a D-Wave annealer`,
              `! it cannot run Shor’s algorithm`,
              `+ factored: 22 bits, a few million`,
              `= a laptop does it instantly`,
              `# D-Wave: not a fundamental breakthrough`,
            ],
            `flag`,
          ),
        },
        links: { claim: Wx.claim, hype: Wx.hype, cool: Wx.cool },
        flows: [Gx([`hype`], `req`, void 0, 0.4)],
      },
    },
    {
      short: `Scale`,
      chapter: `insight`,
      title: `Count the bits`,
      body: [
        `The first question is always: how big was the number? RSA-2048 is not a hundred times bigger than a 22-bit number. Every extra bit doubles it, so it is about 2²⁰²⁶ times bigger, a number with over 600 digits.`,
        `Ordinary computers factored an 829-bit RSA challenge number in 2020, and an 896-bit one in 2026 (module 11). Any quantum “record” far below that has not beaten an ordinary computer at all.`,
      ],
      metrics: { bitsFactored: `22 vs 2048`, scales: `—`, year: `—` },
      scene: {
        entities: {
          ...Ux({ lock: { tags: [Rx(`2048 bits`, `paper`, `hash`)] } }),
          card: x({ x: 0, y: 0 }, `Bits factored`, [`# each extra bit doubles the number`], {
            icon: `hash`,
            chart: `bars`,
            bars: [
              { label: `annealer, 2024`, to: 22 / 2048, tone: `amber`, note: `22 bits` },
              { label: `preprint, 2022`, to: 48 / 2048, tone: `amber`, note: `48 bits` },
              { label: `ordinary computers, 2026`, to: 896 / 2048, tone: `green`, note: `896 bits` },
              { label: `RSA-2048`, to: 1, tone: `red`, note: `2048 bits` },
            ],
          }),
        },
        links: { claim: Wx.claim, cool: Wx.cool },
        flows: [],
      },
    },
    {
      short: `Does it scale?`,
      chapter: `insight`,
      title: `A trick that doesn’t grow is a stunt`,
      body: [
        `Shor’s algorithm comes with a proof that its work grows slowly as keys get longer (lesson 3). That proof is the whole reason it threatens RSA.`,
        `Annealers and quantum optimisers have no such proof for factoring; their cost may grow as fast as ordinary methods, or faster. A record without a scaling argument tells you nothing about real keys.`,
      ],
      metrics: { bitsFactored: `—`, scales: `no`, year: `—` },
      scene: {
        entities: {
          ...Ux({ chip: { tags: [Rx(`no scaling proof`, `amber`, `trendingUp`)] } }),
          card: Kx(
            `Does it scale?`,
            [
              `= Shor: proven to grow slowly`,
              `! annealing: no proof for factoring`,
              `! optimisers: no proof either`,
              `+ no scaling argument, no threat`,
            ],
            `trendingUp`,
          ),
        },
        links: { claim: Wx.claim, cool: Wx.cool },
        flows: [],
      },
    },
    {
      short: `Knew the answer`,
      chapter: `problem`,
      title: `Circuits that knew the answer`,
      body: [
        `Even genuine Shor demonstrations cut corners. To fit small machines, researchers simplified the circuits using the known factors. In 2013 three IBM researchers pointed out in Nature that “it is not legitimate for a compiler to know the answer to the problem being solved.”`,
        `To make the point, they “factored” a 232-digit number with a two-qubit circuit, and with a coin toss. Google’s Craig Gidney wrote in 2025 that even 21 has not yet been honestly factored.`,
      ],
      metrics: { bitsFactored: `15 and 21, with help`, scales: `no`, year: 2013 },
      scene: {
        entities: {
          ...Ux({ chip: { label: `Compiled with the answer`, tags: [Rx(`answer built in`, `red`, `eye`)] } }),
          card: Kx(
            `Oversimplified, Nature, 2013`,
            [
              `! circuits shrunk using the factors`,
              `! “not legitimate” to know the answer`,
              `+ 232 digits “factored” by a coin toss`,
              `# Smolin, Smith & Vargo, IBM`,
            ],
            `eye`,
          ),
        },
        links: { claim: Wx.claim, cool: Wx.cool },
        flows: [],
      },
    },
    {
      short: `A dog`,
      chapter: `insight`,
      title: `An abacus and a dog`,
      body: [
        `In July 2025 the security researchers Peter Gutmann and Stephan Neuhaus published a paper matching every quantum factoring record with a 1981 VIC-20 home computer, an abacus and a dog.`,
        `It is a joke with a point: the records use “sleight-of-hand numbers” chosen to be easy, so almost anything can match them. They tell us nothing about real encryption, and real progress has to be measured some other way.`,
      ],
      metrics: { bitsFactored: `records matched`, scales: `no`, year: 2025 },
      scene: {
        entities: {
          ...Ux({ news: { sub: `records matched by a dog`, tags: [Rx(`abacus + dog`, `paper`, `sparkles`)] } }),
          card: Kx(
            `Replicating the records`,
            [
              `+ a 1981 VIC-20 home computer`,
              `+ an abacus`,
              `+ a dog`,
              `! “sleight-of-hand numbers”`,
              `# Gutmann & Neuhaus, 2025`,
            ],
            `sparkles`,
          ),
        },
        links: { hype: Wx.hype, cool: Wx.cool },
        flows: [],
      },
    },
    {
      short: `Late 2026`,
      chapter: `problem`,
      title: `November 2026: “an AI lab broke RSA-2048”`,
      body: [
        `In late November 2026 a rumour that an AI lab had broken RSA-2048 spread fast online, helped along by well-known names. No lab ever claimed it, and Reuters found none that had.`,
        `The real result, published by Anthropic on 30 November, was a theoretical attack on the maths behind the new post-quantum standards, not RSA, and far slower than existing methods at real key sizes. An independent review group called its scale “galactic” and advised: keep migrating.`,
      ],
      metrics: { bitsFactored: `none`, scales: `not at real sizes`, year: 2026 },
      scene: {
        entities: {
          ...Ux({
            news: { sub: `AI lab broke RSA-2048?`, tags: [Rx(`rumour`, `red`, `alert`)] },
            mach: { label: `No machine involved` },
            lock: { tags: [Rx(`still closed`, `green`, `shieldCheck`)] },
          }),
          card: Kx(
            `The November 2026 rumour`,
            [
              `! claim: an AI lab broke RSA-2048`,
              `= no lab claimed it`,
              `+ real paper: lattice maths, not RSA`,
              `= reviewers: “galactic” scale; keep migrating`,
            ],
            `alert`,
          ),
        },
        links: { hype: Wx.hype, cool: Wx.cool },
        flows: [Gx([`hype`], `req`, void 0, 0.5)],
      },
    },
    {
      short: `Checklist`,
      chapter: `technique`,
      title: `Five questions for the next headline`,
      body: [
        `Which algorithm was used: Shor, or a trick with no proven speed-up? How many bits, compared with 2048? Did the circuit rely on knowing the answer?`,
        `Does the cost grow slowly with size, and does anyone show why? Has it been peer-reviewed, and what do independent experts say? A story that fails any of these has not broken RSA.`,
      ],
      metrics: { bitsFactored: `?`, scales: `?`, year: `—` },
      scene: {
        entities: {
          ...Ux({ news: { tags: [Rx(`check before sharing`, `amber`, `listChecks`)] } }),
          card: Kx(
            `Five questions`,
            [
              `+ which algorithm? Shor, or no proof?`,
              `+ how many bits, against 2048?`,
              `+ did the circuit know the answer?`,
              `+ does the cost grow slowly?`,
              `+ peer-reviewed? who else agrees?`,
            ],
            `listChecks`,
          ),
        },
        links: { hype: Wx.hype, cool: Wx.cool },
        flows: [Gx([`hype`], `req`, void 0, 0.3)],
      },
    },
    {
      short: `Real milestones`,
      chapter: `insight`,
      title: `What real progress looks like`,
      body: [
        `Real milestones rarely mention RSA. They are error rates creeping down, logical qubits that outlive physical ones (Willow, 2024), error correction running longer and on more qubits, and resource estimates that keep getting cheaper (lesson 6).`,
        `Those are the numbers to watch. A machine that breaks RSA will arrive at the end of that road, not as a surprise headline about a 22-bit number.`,
      ],
      metrics: { bitsFactored: `—`, scales: `—`, year: 2026 },
      scene: {
        entities: {
          ...Ux({ chip: { label: `Error-corrected qubits`, patches: [{ r: 0, c: 0, s: 4, tone: `green` }] } }),
          card: Kx(
            `Milestones that matter`,
            [
              `= lower error rates`,
              `= logical qubits outliving physical`,
              `= longer error-corrected runs`,
              `= cheaper resource estimates`,
            ],
            `flag`,
          ),
        },
        links: { cool: Wx.cool },
        flows: [],
      },
    },
    {
      short: `Other mistake`,
      chapter: `tradeoff`,
      title: `Ignoring it all is wrong too`,
      body: [
        `The opposite mistake is to dismiss every quantum story as hype. The estimate for breaking RSA-2048 fell twentyfold between 2019 and 2025, and governments are acting: NIST plans to deprecate RSA and elliptic curves after 2030.`,
        `And some secrets are at risk before any machine exists, because attackers can record encrypted traffic today and decrypt it later. That is the next lesson.`,
      ],
      metrics: { bitsFactored: `—`, scales: `Shor: yes`, year: 2030 },
      scene: {
        entities: {
          ...Ux({ news: { sub: `NIST: retire RSA after 2030`, tags: [Rx(`real news`, `green`, `shieldCheck`)] } }),
          card: Kx(
            `Don’t overcorrect`,
            [
              `! estimates fell 20× from 2019 to 2025`,
              `+ NIST: deprecate RSA, curves after 2030`,
              `! record now, decrypt later (next lesson)`,
            ],
            `scale`,
          ),
        },
        links: { hype: Wx.hype, cool: Wx.cool },
        flows: [Gx([`hype`], `req`, void 0, 0.3)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: headlines vs reality`,
      body: [
        `The 2022 “372 qubits” claim and the 2024 22-bit annealer story were real experiments with conclusions they didn’t support; the 2026 AI rumour had no experiment at all. Even honest Shor demonstrations have relied on knowing the answer.`,
        `Ask which algorithm, how many bits, whether it scales, whether the circuit knew the answer and who reviewed it. Then watch the real milestones, because the threat is genuine even when the headline isn’t.`,
      ],
      metrics: { bitsFactored: `—`, scales: `—`, year: 2026 },
      scene: { entities: { ...Ux(), card: qx }, links: { claim: Wx.claim, hype: Wx.hype, cool: Wx.cool }, flows: [] },
    },
  ],
};

var Yx = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var Xx = (e = {}) => S(-14, -6, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var Zx = (e = {}) => m(12, -8, { s: 3.8, h: 24, color: `green`, glyph: `server`, label: [`Clinic`, `server`], ...e });

var Qx = (e = {}) => S(-4, 8, `eve`, { label: `Eve · records everything`, labelIcon: `headphones`, ...e });

var $x = (e, t = {}) => C(-4, 16, `archive`, { fill: e, label: `Eve’s archive`, labelIcon: `inbox`, ...t });

var eS = (e = {}) =>
  C(10, 16, `chandelier`, { state: `idle`, label: `Future quantum computer`, labelIcon: `atom`, ...e });

var tS = (e = {}) => ({
  alice: Xx(e.alice),
  clinic: Zx(e.clinic),
  eve: Qx(e.eve),
  arch: $x(e.fill ?? 0.3, e.arch),
  mach: eS(e.mach),
});

var I = {
  wire: _(`alice`, `clinic`, [`alice`, `clinic`]),
  tap: _(`alice`, `eve`, [`alice`, [-4, -7], `eve`], { style: `dashed` }),
  store: _(`eve`, `arch`, [`eve`, `arch`]),
  crack: _(`arch`, `mach`, [`arch`, `mach`]),
};

var nS = (e, t, n, r = 0.4) => ({ route: e, kind: t, caption: n, rate: r });

var rS = (e = `sealed`) => [nS([`wire`], e, void 0, 0.45), nS([`tap`, `store`], e, void 0, 0.35)];

var iS = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var aS = x({ x: 0, y: 0 }, `Scorecard: harvest now, decrypt later`, [], {
  icon: `atom`,
  chart: `score`,
  rows: [
    { label: `Brute force (AES itself stays strong)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (recorded key exchanges will open)`, icon: `atom`, verdict: `breaks` },
    { label: `Bugs (none needed)`, icon: `bug`, verdict: `holds` },
    { label: `People (servers and old systems lag behind)`, icon: `users`, verdict: `bends` },
    { label: `AI (plays no part)`, icon: `bot`, verdict: `holds` },
  ],
});

var oS = {
  id: `harvest-now`,
  title: `Harvest Now, Decrypt Later`,
  summary: `Why traffic encrypted today is at risk from a computer that doesn’t exist yet, and why key exchange has to change first.`,
  minutes: 12,
  level: `beginner`,
  metrics: [`eveReads`, `year`, `shelfLife`],
  legend: [`sealed`, `pq`, `letter`, `qubit`],
  goals: [
    { text: `How recorded traffic can be opened years later`, step: 2 },
    { text: `Mosca’s rule: who is already late`, step: 6 },
    { text: `The fix that is already rolling out`, step: 7 },
    { text: `Why signatures run on a later clock`, step: 9 },
  ],
  steps: [
    {
      short: `Recorded`,
      chapter: `setup`,
      title: `Eve can’t read it, so she keeps it`,
      body: [
        `Alice sends her medical records to her clinic over HTTPS. The connection is encrypted with a key agreed by elliptic-curve key exchange (module 03), so Eve, listening on the line, sees only scrambled bytes.`,
        `Eve can’t read them today. But nothing stops her copying every encrypted byte and putting it in storage, labelled and dated, to wait.`,
      ],
      metrics: { eveReads: `no`, year: 2026, shelfLife: `a lifetime` },
      scene: {
        entities: {
          ...tS({ fill: 0.2, eve: { tags: [Yx(`can’t read it`, `green`, `shieldCheck`)] } }),
          card: iS(
            `Today`,
            [
              `+ HTTPS, elliptic-curve key exchange`,
              `= Eve can’t read the traffic`,
              `! but she can copy all of it`,
              `! and keep it for years`,
            ],
            `inbox`,
          ),
        },
        links: { wire: I.wire, tap: I.tap, store: I.store },
        flows: rS(),
      },
    },
    {
      short: `Decrypt later`,
      chapter: `problem`,
      title: `The attack starts now and finishes later`,
      body: [
        `Years later a big enough quantum computer exists. Eve feeds it her archive, Shor’s algorithm breaks each recorded key exchange, and every message from 2026 opens.`,
        `Alice’s records are still sensitive: diagnoses don’t expire. The encryption did its job on the day and failed years afterwards, and nobody noticed the theft when it happened.`,
      ],
      changes: [`~ years later: the archive opens`],
      metrics: { eveReads: `yes, later`, year: `203?`, shelfLife: `a lifetime` },
      scene: {
        entities: {
          ...tS({
            fill: 0.85,
            mach: { state: `running`, label: `Quantum computer, 203?` },
            eve: { tags: [Yx(`reads 2026 traffic`, `red`, `eye`)] },
          }),
          card: iS(
            `Years later`,
            [
              `! Shor breaks each recorded key exchange`,
              `! every stored message opens`,
              `! the records are still sensitive`,
              `+ nobody saw the theft happen`,
            ],
            `unplug`,
          ),
        },
        links: { store: I.store, crack: I.crack },
        flows: [nS([`crack`], `letter`, void 0, 0.35)],
      },
    },
    {
      short: `Why it works`,
      chapter: `insight`,
      title: `Everything needed is in the recording`,
      body: [
        `The handshake travels in the open: both sides’ public keys are right there in Eve’s copy (module 04). Shor’s algorithm turns a public key back into its private key (lesson 3), and from that Eve recomputes the session key.`,
        `AES itself is not broken; Grover barely dents it (lesson 4). The weak link is the key exchange that produced the AES key. Break that once and the whole session decrypts.`,
      ],
      metrics: { eveReads: `yes, later`, year: `203?`, shelfLife: `a lifetime` },
      scene: {
        entities: {
          ...tS({ fill: 0.85, mach: { state: `running`, label: `Quantum computer, 203?` } }),
          card: iS(
            `Inside the recording`,
            [
              `+ both public keys, sent in the open`,
              `! Shor: public key → private key`,
              `! → the session key`,
              `= AES itself still holds`,
            ],
            `key`,
          ),
        },
        links: { store: I.store, crack: I.crack },
        flows: [nS([`crack`], `key`, `session key`, 0.35)],
      },
    },
    {
      short: `Cheap storage`,
      chapter: `insight`,
      title: `Recording is cheap`,
      body: [
        `Storage costs little. In 2022 the cloud firm Backblaze was buying hard drives at about $14 a terabyte; prices rose in 2025 and 2026, but a terabyte still costs tens of dollars, trivial for an intelligence agency.`,
        `Keeping data for decades is not free, so the UK’s National Cyber Security Centre expects attackers to harvest only high-value traffic. That points at governments, defence, health and big companies, not holiday photos.`,
      ],
      metrics: { eveReads: `yes, later`, year: 2026, shelfLife: `a lifetime` },
      scene: {
        entities: {
          ...tS({ fill: 0.55, arch: { tags: [Yx(`~$14 per TB (2022)`, `paper`, `dollar`)] } }),
          card: iS(
            `The cost of harvesting`,
            [
              `+ hard drives: ~$14 per TB (2022)`,
              `+ dearer in 2025–26, still tens of $`,
              `! trivial for a state agency`,
              `# NCSC: worth it for high-value data`,
            ],
            `dollar`,
          ),
        },
        links: { wire: I.wire, tap: I.tap, store: I.store },
        flows: rS(),
      },
    },
    {
      short: `Official`,
      chapter: `problem`,
      title: `Governments say it is happening`,
      body: [
        `This is not a fringe worry. In 2023 the US agencies CISA, NSA and NIST warned that attackers “could be targeting data today” in a “harvest now, decrypt later” operation. The UK’s NCSC and the EU’s 2025 post-quantum roadmap say the same.`,
        `On 2 December 2026 the NSA went further: “Adversaries are already collecting encrypted information to decrypt once the capabilities become available.”`,
      ],
      metrics: { eveReads: `yes, later`, year: 2026, shelfLife: `a lifetime` },
      scene: {
        entities: {
          ...tS({ fill: 0.65, eve: { tags: [Yx(`“already collecting”`, `red`, `alert`)] } }),
          card: iS(
            `Official warnings`,
            [
              `+ CISA, NSA, NIST, 2023: “harvest now”`,
              `+ UK NCSC: collect now, decrypt later`,
              `+ EU roadmap, 2025: “store now”`,
              `! NSA, Dec 2026: “already collecting”`,
            ],
            `flag`,
          ),
        },
        links: { wire: I.wire, tap: I.tap, store: I.store },
        flows: rS(),
      },
    },
    {
      short: `What’s at risk`,
      chapter: `insight`,
      title: `Secrets with a long shelf life`,
      body: [
        `What matters is how long a secret must stay secret. Government and military secrets, medical records and trade secrets such as product designs or drug research stay valuable for decades.`,
        `A one-time login code or yesterday’s football score is worthless by the time any quantum computer exists. Harvesting only hurts when the secret outlives the wait.`,
      ],
      metrics: { eveReads: `depends`, year: 2026, shelfLife: `days to decades` },
      scene: {
        entities: {
          ...tS({ fill: 0.65 }),
          card: x({ x: 0, y: 0 }, `How long must it stay secret?`, [`# examples, years`], {
            icon: `hourglass`,
            chart: `bars`,
            bars: [
              { label: `state secrets`, to: 1, tone: `red`, note: `50+` },
              { label: `medical records`, to: 0.8, tone: `red`, note: `a lifetime` },
              { label: `trade secrets`, to: 0.4, tone: `amber`, note: `10–20` },
              { label: `one-time code`, to: 0.02, tone: `green`, note: `minutes` },
            ],
          }),
        },
        links: { wire: I.wire, tap: I.tap, store: I.store },
        flows: rS(),
      },
    },
    {
      short: `Mosca’s rule`,
      chapter: `technique`,
      title: `If x + y > z, you are already late`,
      body: [
        `The cryptographer Michele Mosca put it in one line. Let x be how many years your data must stay secret, y how many years it takes you to switch to quantum-safe encryption, and z the years until a quantum computer can break today’s.`,
        `If x + y > z, data you send today will still matter when it can be read. Say x = 10 and y = 5: if the machine comes in 12 years, 15 > 12 and you are already three years late.`,
      ],
      changes: [`+ x + y > z: worry`],
      metrics: { eveReads: `yes, later`, year: 2026, shelfLife: `x = 10 years` },
      scene: {
        entities: {
          ...tS({ fill: 0.7 }),
          card: x({ x: 0, y: 0 }, `Mosca’s rule: x + y > z`, [`# years from today`], {
            icon: `hourglass`,
            chart: `bars`,
            bars: [
              { label: `x: must stay secret`, to: 10 / 15, tone: `amber`, note: `10` },
              { label: `x + y: plus migration`, to: 1, tone: `red`, note: `15` },
              { label: `z: until the machine`, to: 12 / 15, tone: `violet`, note: `12?` },
            ],
          }),
        },
        links: { wire: I.wire, tap: I.tap, store: I.store },
        flows: rS(),
      },
    },
    {
      short: `Hybrid fix`,
      chapter: `solution`,
      title: `Lock it twice: hybrid key exchange`,
      body: [
        `The fix is to agree keys in a way Shor can’t break. Browsers now combine classic X25519 with ML-KEM-768, a lattice-based method NIST standardised in August 2024 (FIPS 203). The pair is called X25519MLKEM768.`,
        `The session key mixes both, so Eve must break both. If ML-KEM turned out flawed, X25519 still protects today; when the quantum computer comes, ML-KEM still holds. Her archive of these sessions stays sealed.`,
      ],
      changes: [`~ key exchange: X25519 + ML-KEM`],
      metrics: { eveReads: `no`, year: 2026, shelfLife: `a lifetime` },
      scene: {
        entities: {
          ...tS({
            fill: 0.7,
            mach: { state: `running`, label: `Quantum computer, 203?` },
            clinic: { tags: [Yx(`X25519MLKEM768`, `violet`, `shieldCheck`)] },
            arch: { tags: [Yx(`stays sealed`, `green`, `shieldCheck`)] },
          }),
          card: iS(
            `Hybrid key exchange`,
            [
              `+ classic X25519 (module 03)`,
              `+ plus ML-KEM-768 (FIPS 203, 2024)`,
              `= break both, or get nothing`,
              `= recorded sessions stay sealed`,
            ],
            `shieldCheck`,
          ),
        },
        links: { wire: I.wire, tap: I.tap, store: I.store, crack: { ...I.crack, style: `off`, fail: 1 } },
        flows: rS(`pq`),
      },
    },
    {
      short: `Rollout`,
      chapter: `solution`,
      title: `Already on by default`,
      body: [
        `Chrome switched hybrid key exchange on by default in April 2024, Firefox later that year, and Apple’s systems in September 2025. Cloudflare reported about 70% of browser traffic to its network protected this way by September 2026, up from under 3% at the start of 2024.`,
        `The lag is on the other side: in early 2026 only about 10% of the origin servers behind Cloudflare supported it, and many internal systems, VPNs and devices haven’t started.`,
      ],
      metrics: { eveReads: `no (if both sides upgrade)`, year: 2026, shelfLife: `a lifetime` },
      scene: {
        entities: {
          ...tS({ fill: 0.7 }),
          card: x({ x: 0, y: 0 }, `Post-quantum share, Cloudflare`, [`# browser traffic using hybrid key exchange`], {
            icon: `trendingUp`,
            chart: `bars`,
            bars: [
              { label: `start of 2024`, to: 0.03, tone: `red`, note: `<3%` },
              { label: `October 2025`, to: 0.5, tone: `amber`, note: `>50%` },
              { label: `September 2026`, to: 0.7, tone: `green`, note: `~70%` },
              { label: `origin servers, 2026`, to: 0.1, tone: `red`, note: `~10%` },
            ],
          }),
        },
        links: { wire: I.wire, tap: I.tap, store: I.store },
        flows: rS(`pq`),
      },
    },
    {
      short: `Signatures`,
      chapter: `tradeoff`,
      title: `Signatures run on a later clock`,
      body: [
        `Signatures are different: a forged signature only works once the quantum computer exists, so there is nothing to harvest. That is why key exchange moves first.`,
        `They can’t wait long, though. Keys built into hardware and root certificates last for years, and swapping them is slow. The UK’s NCSC says long-lived signing keys must be handled before any such machine exists.`,
      ],
      metrics: { eveReads: `no`, year: 2026, shelfLife: `—` },
      scene: {
        entities: {
          ...tS({ fill: 0.7, clinic: { tags: [Yx(`certificate: still RSA`, `amber`, `scroll`)] } }),
          card: iS(
            `Two clocks`,
            [
              `= key exchange: harvestable, move first`,
              `+ signatures: forged only once Q-day comes`,
              `! but signing keys live for years`,
              `# NCSC: handle long-lived keys early`,
            ],
            `timer`,
          ),
        },
        links: { wire: I.wire, tap: I.tap, store: I.store },
        flows: rS(`pq`),
      },
    },
    {
      short: `Deadlines`,
      chapter: `insight`,
      title: `The deadlines are set`,
      body: [
        `NIST’s final guidance, October 2026, deprecates RSA and elliptic-curve cryptography after 2030 and disallows them after 2035. A June 2026 US executive order gives the most sensitive federal systems until the end of 2030 for key exchange and 2031 for signatures.`,
        `The UK’s NCSC asks organisations to finish migrating by 2035, and the EU’s roadmap wants high-risk systems done by the end of 2030. For long-lived secrets, Mosca’s rule says the real deadline has already passed.`,
      ],
      metrics: { eveReads: `no`, year: 2030, shelfLife: `—` },
      scene: {
        entities: {
          ...tS({ fill: 0.7 }),
          card: iS(
            `Deadlines`,
            [
              `+ US order: key exchange by end of 2030`,
              `+ US order: signatures by end of 2031`,
              `+ NIST: RSA, curves deprecated after 2030`,
              `+ NIST: disallowed after 2035`,
              `+ UK NCSC: migration done by 2035`,
            ],
            `flag`,
          ),
        },
        links: { wire: I.wire, tap: I.tap, store: I.store },
        flows: rS(`pq`),
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: harvest now, decrypt later`,
      body: [
        `Eve can record encrypted traffic today and decrypt it once a quantum computer breaks the key exchange. Governments say it is already happening, and Mosca’s rule shows long-lived secrets are already late.`,
        `Hybrid key exchange, X25519 plus ML-KEM, stops it and is on by default in browsers. Servers lag, and signatures follow on a slightly later clock.`,
      ],
      metrics: { eveReads: `no (if upgraded)`, year: 2026, shelfLife: `a lifetime` },
      scene: {
        entities: { ...tS({ fill: 0.7 }), card: aS },
        links: { wire: I.wire, tap: I.tap, store: I.store },
        flows: [],
      },
    },
  ],
};

var sS = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var cS = (e = {}) => C(-14, -9, `coins`, { label: `Satoshi’s coins, 2009`, labelIcon: `bitcoin`, ...e });

var lS = (e = {}) =>
  C(-14, 4, `hwwallet`, {
    text: `Send 0.5 BTC`,
    sub: `key hidden`,
    label: `Alice’s wallet`,
    labelIcon: `wallet`,
    ...e,
  });

var uS = (e = {}) => C(0, -3, `archive`, { fill: 0.4, label: `Mempool: ~10 min wait`, labelIcon: `inbox`, ...e });

var dS = (e = {}) => C(13, -6, `miner`, { label: `Miners`, labelIcon: `cpu`, ...e });

var fS = (e = {}) =>
  C(6, 14, `chandelier`, { state: `idle`, label: `Quantum thief (future)`, labelIcon: `atom`, ...e });

var pS = (e = {}) => ({ sat: cS(e.sat), wallet: lS(e.wallet), pool: uS(e.pool), miner: dS(e.miner), mach: fS(e.mach) });

var mS = {
  send: _(`wallet`, `pool`, [`wallet`, `pool`]),
  mine: _(`pool`, `miner`, [`pool`, `miner`]),
  steal: _(`mach`, `sat`, [`mach`, [-6, 6], `sat`], { style: `infected` }),
  race: _(`mach`, `pool`, [`mach`, `pool`], { style: `infected` }),
};

var hS = (e, t, n, r = 0.4) => ({ route: e, kind: t, caption: n, rate: r });

var gS = [hS([`send`, `mine`], `coin`, void 0, 0.35)];

var _S = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var vS = x({ x: 0, y: 0 }, `Scorecard: Bitcoin vs quantum`, [], {
  icon: `atom`,
  chart: `score`,
  rows: [
    { label: `Brute force (keys can’t be guessed)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (exposed keys, stealable coins)`, icon: `atom`, verdict: `breaks` },
    { label: `Bugs (Taproot exposed keys by design)`, icon: `bug`, verdict: `bends` },
    { label: `People (a leaderless network must agree)`, icon: `users`, verdict: `bends` },
    { label: `AI (plays no part)`, icon: `bot`, verdict: `holds` },
  ],
});

var yS = {
  id: `bitcoin-vs-quantum`,
  title: `Bitcoin vs Quantum`,
  summary: `Which coins a quantum computer could steal, the ten-minute race on every spend, and the fight over what to do.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`btcExposed`, `quantumSafe`, `sigSize`],
  legend: [`coin`, `key`, `ether`],
  goals: [
    { text: `Which coins have exposed keys`, step: 2 },
    { text: `Why every spend opens a race`, step: 5 },
    { text: `What post-quantum signatures cost`, step: 6 },
    { text: `The fixes on the table, and the fight`, step: 8 },
  ],
  steps: [
    {
      short: `Coins and keys`,
      chapter: `setup`,
      title: `Every coin is locked to a curve key`,
      body: [
        `Bitcoins are locked to public keys on an elliptic curve, and spending them takes a signature from the matching private key (module 09). Both Bitcoin’s signature schemes, ECDSA and Schnorr, use that curve.`,
        `Shor’s algorithm turns a public key into its private key (lesson 3). Whoever does that can sign for the coins and move them. Mining is not the worry: Grover barely helps there (lesson 4).`,
      ],
      metrics: { btcExposed: `?`, quantumSafe: `no`, sigSize: `64–72 bytes` },
      scene: {
        entities: {
          ...pS(),
          card: _S(
            `Where Bitcoin is weak`,
            [
              `+ coins locked to curve public keys`,
              `! Shor: public key → private key`,
              `! private key → sign → steal`,
              `= mining (hashes): barely affected`,
            ],
            `bitcoin`,
          ),
        },
        links: { send: mS.send, mine: mS.mine },
        flows: gS,
      },
    },
    {
      short: `Hidden keys`,
      chapter: `insight`,
      title: `A hash hides the key, for now`,
      body: [
        `Most modern addresses don’t show the public key at all, only a hash of it. A quantum computer can’t run a hash backwards, so a thief has nothing to work on while the coins sit still.`,
        `The key appears only when the coins are spent, inside the signed transaction. From then on it is public for ever.`,
      ],
      metrics: { btcExposed: `?`, quantumSafe: `while unspent`, sigSize: `64–72 bytes` },
      scene: {
        entities: {
          ...pS({ wallet: { tags: [sS(`address = hash of key`, `green`, `hash`)] } }),
          card: _S(
            `Hashed addresses`,
            [
              `= address shows only hash(public key)`,
              `= no key, nothing for Shor to break`,
              `! spending reveals the key for good`,
            ],
            `hash`,
          ),
        },
        links: { send: mS.send, mine: mS.mine },
        flows: gS,
      },
    },
    {
      short: `Exposed`,
      chapter: `problem`,
      title: `About a third of all bitcoin is exposed`,
      body: [
        `Some keys are already in the open: the oldest outputs show the key outright, reused addresses revealed theirs on the first spend, and Taproot addresses contain one (next step).`,
        `In March 2026 Google’s quantum team counted about 6.9 million bitcoin behind visible keys, roughly a third of the supply. Earlier estimates ranged from about 4 million to 10 million, depending on what is counted.`,
      ],
      changes: [`! ~6.9 million BTC behind visible keys`],
      metrics: { btcExposed: `~6.9 million`, quantumSafe: `no`, sigSize: `64–72 bytes` },
      scene: {
        entities: {
          ...pS({ sat: { tags: [sS(`key in the open`, `red`, `eye`)] }, mach: { state: `running` } }),
          card: x({ x: 0, y: 0 }, `Bitcoin behind visible keys`, [`# estimates, million BTC`], {
            icon: `bitcoin`,
            chart: `bars`,
            bars: [
              { label: `Deloitte, 2019`, to: 0.4, tone: `amber`, note: `~4` },
              { label: `Google, 2026`, to: 0.69, tone: `red`, note: `~6.9` },
              { label: `Chaincode, 2025 (top)`, to: 1, tone: `red`, note: `up to 10` },
            ],
          }),
        },
        links: { send: mS.send, mine: mS.mine, steal: mS.steal },
        flows: [...gS, hS([`steal`], `key`, void 0, 0.3)],
      },
    },
    {
      short: `Satoshi`,
      chapter: `problem`,
      title: `Satoshi’s million coins`,
      body: [
        `Bitcoin’s anonymous creator, Satoshi Nakamoto, is thought to have mined around a million coins in 2009 and 2010; estimates run from about 600,000 to 1.1 million. They have never moved.`,
        `They sit in the oldest kind of output, which shows the public key openly. Nobody can move them to safety without Satoshi’s keys, so they would be the first prize for a quantum thief.`,
      ],
      metrics: { btcExposed: `~1 million (Satoshi)`, quantumSafe: `no`, sigSize: `—` },
      scene: {
        entities: {
          ...pS({
            sat: { tags: [sS(`~1 million BTC, key visible`, `red`, `eye`)] },
            mach: { state: `running`, label: `Quantum thief` },
          }),
          card: _S(
            `Satoshi’s coins`,
            [
              `+ mined in 2009 and 2010`,
              `+ ~600,000 to 1.1 million BTC`,
              `! oldest outputs: key shown openly`,
              `! can’t be moved without Satoshi`,
            ],
            `bitcoin`,
          ),
        },
        links: { steal: mS.steal },
        flows: [hS([`steal`], `key`, `private key`, 0.35)],
      },
    },
    {
      short: `Taproot`,
      chapter: `problem`,
      title: `Taproot put keys back on show`,
      body: [
        `Taproot, Bitcoin’s upgrade of November 2021, made spending more private and flexible. But each Taproot address contains a public key, in a slightly disguised “tweaked” form, right on the blockchain.`,
        `Against a quantum attacker that is as exposed as Satoshi’s coins. Google’s 2026 paper called it, from the standpoint of quantum security, “a security regression”.`,
      ],
      metrics: { btcExposed: `~6.9 million`, quantumSafe: `no`, sigSize: `64 bytes` },
      scene: {
        entities: {
          ...pS({
            wallet: {
              text: `Taproot address`,
              sub: `key on show`,
              tags: [sS(`tweaked key visible`, `amber`, `eye`)],
            },
            mach: { state: `running` },
          }),
          card: _S(
            `Taproot, 2021`,
            [
              `= more private, more flexible`,
              `! address contains a (tweaked) public key`,
              `! Google: “a security regression”`,
            ],
            `gitBranch`,
          ),
        },
        links: { send: mS.send, mine: mS.mine },
        flows: gS,
      },
    },
    {
      short: `Mempool race`,
      chapter: `problem`,
      title: `Every spend opens a ten-minute race`,
      body: [
        `Even a careful user with a fresh address is exposed once they spend. The transaction, key included, waits in the mempool for about ten minutes on average until a miner puts it in a block.`,
        `Google estimated in 2026 that a fast quantum computer, prepared in advance, could crack a key in about 9 minutes, then send a competing transaction paying itself. Under ideal assumptions it would win slightly less than 41% of races.`,
      ],
      changes: [`! spend → key public → race`],
      metrics: { btcExposed: `every spend`, quantumSafe: `no`, sigSize: `64–72 bytes` },
      scene: {
        entities: {
          ...pS({
            pool: { tags: [sS(`key visible ~10 min`, `red`, `timer`)] },
            mach: { state: `running`, label: `Quantum thief: ~9 min` },
          }),
          card: _S(
            `The mempool race`,
            [
              `+ spend: the key appears in the mempool`,
              `+ a block every ~10 minutes`,
              `! thief: key in ~9 min (Google, 2026)`,
              `! wins up to ~41% of races`,
            ],
            `timer`,
          ),
        },
        links: { send: mS.send, mine: mS.mine, race: mS.race },
        flows: [hS([`send`, `mine`], `coin`, void 0, 0.3), hS([`race`, `mine`], `key`, void 0, 0.35)],
      },
    },
    {
      short: `Bigger signatures`,
      chapter: `tradeoff`,
      title: `Quantum-safe signatures are bulky`,
      body: [
        `The real fix is post-quantum signatures, and they are big. A Schnorr signature is 64 bytes and an ECDSA one up to 72. NIST’s lattice signature ML-DSA-44 is 2,420 bytes, and the hash-based SLH-DSA is 7,856 in its smallest version.`,
        `Falcon, due to become the standard FN-DSA, is the most compact at 666 bytes. Blocks have fixed room, so bigger signatures mean fewer transactions per block and higher fees.`,
      ],
      metrics: { btcExposed: `—`, quantumSafe: `yes, at a cost`, sigSize: `666 to 7,856 bytes` },
      scene: {
        entities: {
          ...pS({ pool: { fill: 0.9, tags: [sS(`fewer per block`, `amber`, `layers`)] } }),
          card: x({ x: 0, y: 0 }, `Signature sizes, bytes`, [`# BIP-340, FIPS 204, FIPS 205`], {
            icon: `file`,
            chart: `bars`,
            bars: [
              { label: `Schnorr`, to: 64 / 7856, tone: `green`, note: `64` },
              { label: `ECDSA`, to: 72 / 7856, tone: `green`, note: `up to 72` },
              { label: `Falcon / FN-DSA`, to: 666 / 7856, tone: `amber`, note: `666` },
              { label: `ML-DSA-44`, to: 2420 / 7856, tone: `amber`, note: `2,420` },
              { label: `SLH-DSA-128s`, to: 1, tone: `red`, note: `7,856` },
            ],
          }),
        },
        links: { send: mS.send, mine: mS.mine },
        flows: gS,
      },
    },
    {
      short: `BIP-360`,
      chapter: `solution`,
      title: `A first step: hide the key again`,
      body: [
        `The leading proposal, BIP-360, began in 2024 as “Pay to Quantum Resistant Hash” and is now called Pay-to-Merkle-Root (P2MR). It joined Bitcoin’s official list of proposals as a draft in February 2026.`,
        `It would create a Taproot-like address that never shows a public key until spent, protecting coins at rest. Real post-quantum signatures, needed to close the mempool race, are left to a further proposal.`,
      ],
      changes: [`+ P2MR: no key on show`],
      metrics: { btcExposed: `fewer (at rest)`, quantumSafe: `partly`, sigSize: `64 bytes` },
      scene: {
        entities: {
          ...pS({
            wallet: { text: `P2MR address`, sub: `key hidden`, tags: [sS(`BIP-360 draft`, `violet`, `shieldCheck`)] },
          }),
          card: _S(
            `BIP-360: Pay-to-Merkle-Root`,
            [
              `+ draft, merged February 2026`,
              `= no public key until you spend`,
              `! mempool race still open`,
              `+ PQ signatures: a later proposal`,
            ],
            `shieldCheck`,
          ),
        },
        links: { send: mS.send, mine: mS.mine },
        flows: gS,
      },
    },
    {
      short: `Freeze?`,
      chapter: `tradeoff`,
      title: `Freeze the exposed coins?`,
      body: [
        `In July 2025 developer Jameson Lopp proposed a deadline: after a few years, coins left in quantum-vulnerable addresses could no longer move normally, rather than be left for a thief. Now a draft called BIP-361, it lets owners recover coins through a quantum-safe rescue process.`,
        `Satoshi’s coins could not use it and would stay locked. Critics say this breaks Bitcoin’s promise that nobody can block your coins. Lopp calls it a contingency plan he hopes is never needed; nothing had been adopted by late 2026.`,
      ],
      metrics: { btcExposed: `frozen, or stolen?`, quantumSafe: `disputed`, sigSize: `—` },
      scene: {
        entities: {
          ...pS({ sat: { tags: [sS(`freeze or lose?`, `amber`, `ban`)] } }),
          card: _S(
            `BIP-361: sunset old signatures`,
            [
              `+ deadline for vulnerable addresses`,
              `+ owners recover via a rescue protocol`,
              `! Satoshi’s coins would stay locked`,
              `! critics: ownership becomes conditional`,
            ],
            `ban`,
          ),
        },
        links: { send: mS.send, mine: mS.mine },
        flows: gS,
      },
    },
    {
      short: `Not just Bitcoin`,
      chapter: `insight`,
      title: `Ethereum has the same problem`,
      body: [
        `Ethereum and most other blockchains use the same kind of elliptic-curve signatures. Any account that has ever sent a transaction has revealed its public key.`,
        `The Ethereum Foundation set up a dedicated post-quantum team in January 2026, and in late November pulled its target for upgrading the core protocol forward to mid-2028.`,
      ],
      metrics: { btcExposed: `—`, quantumSafe: `no (yet)`, sigSize: `—` },
      scene: {
        entities: {
          ...pS({ wallet: { text: `Ethereum account`, sub: `key revealed`, label: `Any account that has sent` } }),
          card: _S(
            `Other chains`,
            [
              `! Ethereum: same curve signatures`,
              `! every sender’s key is public`,
              `+ EF post-quantum team, January 2026`,
              `+ protocol upgrade aimed at mid-2028`,
            ],
            `layers`,
          ),
        },
        links: { send: mS.send, mine: mS.mine },
        flows: [hS([`send`, `mine`], `ether`, void 0, 0.35)],
      },
    },
    {
      short: `Dec 2026`,
      chapter: `insight`,
      title: `December 2026: top priority`,
      body: [
        `Since May 2025 BlackRock’s bitcoin fund has warned investors that quantum computing could make Bitcoin’s cryptography “ineffective”. In 2026 the two proposals above joined Bitcoin’s official list as drafts.`,
        `On 3 December 2026 a group of Bitcoin Core developers made post-quantum signatures their “top priority”, promising concrete proposals by the end of January 2027. Upgrading a network with no one in charge takes years, which is why they are starting now.`,
      ],
      metrics: { btcExposed: `~6.9 million`, quantumSafe: `in progress`, sigSize: `to be decided` },
      scene: {
        entities: {
          ...pS({ wallet: { tags: [sS(`PQ proposals by Jan 2027`, `violet`, `flag`)] } }),
          card: _S(
            `Where it stands`,
            [
              `+ May 2025: BlackRock fund lists the risk`,
              `+ 2026: BIP-360 and BIP-361 drafts`,
              `= Dec 2026: Core devs, “top priority”`,
              `+ proposals due end of January 2027`,
            ],
            `flag`,
          ),
        },
        links: { send: mS.send, mine: mS.mine },
        flows: gS,
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: Bitcoin vs quantum`,
      body: [
        `Bitcoin’s curve signatures fall to Shor. Coins behind visible keys, about 6.9 million BTC including Satoshi’s, could be stolen outright, and every spend opens a roughly ten-minute race.`,
        `Hashed addresses and P2MR protect coins at rest; only bulky post-quantum signatures close the race. Whether to freeze exposed coins is still an open fight.`,
      ],
      metrics: { btcExposed: `~6.9 million`, quantumSafe: `not yet`, sigSize: `64 → 666+ bytes` },
      scene: { entities: { ...pS(), card: vS }, links: { send: mS.send, mine: mS.mine }, flows: [] },
    },
  ],
};

var bS = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var xS = [
  [2, 1],
  [-1, 2],
];

var SS = [
  [3, 4],
  [5, 5],
];

var CS = [1.4, 2.6];

var wS = (e = {}) =>
  C(0, 0, `lattice`, { size: 7, unit: 1.05, basis: xS, mesh: !0, label: `A lattice`, labelIcon: `boxes`, ...e });

var TS = (e = {}) => m(-15, -7, { s: 3.6, h: 22, color: `blue`, glyph: `cpu`, label: [`Ordinary`, `computer`], ...e });

var ES = (e = {}) => C(11, 11, `chandelier`, { state: `idle`, label: `Quantum computer`, labelIcon: `atom`, ...e });

var DS = (e = {}) => ({ floor: wS(e.floor), comp: TS(e.comp), mach: ES(e.mach) });

var OS = {
  search: _(`comp`, `floor`, [`comp`, `floor`]),
  quantum: _(`mach`, `floor`, [`mach`, `floor`], { style: `dashed` }),
};

var kS = (e, t, n, r = 0.4) => ({ route: e, kind: t, caption: n, rate: r });

var AS = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var jS = (e, t, n) => ({ to: e, tone: t, from: n });

var MS = (e = `violet`) => [jS(xS[0], e), jS(xS[1], e === `violet` ? `blue` : e)];

var NS = [jS(SS[0], `red`), jS(SS[1], `amber`)];

var PS = x({ x: 0, y: 0 }, `Scorecard: lattices`, [], {
  icon: `boxes`,
  chart: `score`,
  rows: [
    { label: `Brute force (hundreds of dimensions)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (only a “galactic” theory attack)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (code can leak the secret)`, icon: `bug`, verdict: `bends` },
    { label: `People (plays no part in the maths)`, icon: `users`, verdict: `holds` },
    { label: `AI (speeds the hunt, no practical break)`, icon: `bot`, verdict: `holds` },
  ],
});

var FS = {
  id: `lattices`,
  title: `Lattices`,
  summary: `Shortest vectors and noisy equations: the maths that replaces RSA and elliptic curves once quantum computers arrive.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`dims`, `noise`, `bestAttack`],
  legend: [`bit`, `qubit`],
  goals: [
    { text: `What a lattice and its shortest vector are`, step: 2 },
    { text: `Why a bad map hides the closest point`, step: 5 },
    { text: `Learning with errors: equations with noise`, step: 8 },
    { text: `Why Shor’s algorithm finds nothing here`, step: 10 },
  ],
  steps: [
    {
      short: `After Shor`,
      chapter: `setup`,
      title: `The maths that replaces RSA`,
      body: [
        `Shor’s algorithm breaks RSA and elliptic curves because both hide a repeating pattern that a quantum computer can find (module 12). Their replacements need maths with no such pattern.`,
        `NIST’s main post-quantum standards, ML-KEM for key exchange and ML-DSA for signatures, both published in August 2024, are built on lattices: regular grids of points. This lesson shows why they are hard.`,
      ],
      metrics: { dims: 2, noise: `none`, bestAttack: `—` },
      scene: {
        entities: {
          ...DS({ floor: { mesh: !0 } }),
          card: AS(
            `Replacing RSA`,
            [
              `! RSA, curves: Shor finds the pattern`,
              `+ ML-KEM: key exchange (FIPS 203)`,
              `+ ML-DSA: signatures (FIPS 204)`,
              `= both built on lattices`,
            ],
            `boxes`,
          ),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: `Two arrows`,
      chapter: `setup`,
      title: `Two arrows make a lattice`,
      body: [
        `Pick two arrows, b1 = (2, 1) and b2 = (−1, 2). Every point you can reach by whole steps along them, forwards or backwards, belongs to the lattice: b1 + b2 = (1, 3), 2·b1 − b2 = (5, 0), and so on.`,
        `The result is an endless, regular grid of points, like trees in an orchard. Real lattices work the same way, just with far more than two directions.`,
      ],
      metrics: { dims: 2, noise: `none`, bestAttack: `—` },
      scene: {
        entities: {
          ...DS({ floor: { vecs: MS(), marks: [{ at: [1, 3], tone: `green` }] } }),
          card: AS(
            `A lattice`,
            [
              `+ b1 = (2, 1), b2 = (−1, 2)`,
              `+ points: i·b1 + j·b2`,
              `+ i and j are whole numbers`,
              `= b1 + b2 = (1, 3) is on it`,
            ],
            `boxes`,
          ),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: `Shortest`,
      chapter: `problem`,
      title: `Question one: the shortest arrow`,
      body: [
        `Which lattice point, other than the origin, is nearest to it? The arrow to that point is the shortest vector, and finding it is the shortest vector problem.`,
        `In two dimensions you can see it: b1 = (2, 1), with length √5 ≈ 2.24, and b2 is just as short. Lagrange and Gauss knew how to find it in two dimensions more than 200 years ago, long before anyone used lattices for codes.`,
      ],
      metrics: { dims: 2, noise: `none`, bestAttack: `look at it` },
      scene: {
        entities: {
          ...DS({
            floor: {
              vecs: [jS(xS[0], `green`)],
              marks: [{ at: xS[0], tone: `green` }],
              tags: [bS(`shortest: √5 ≈ 2.24`, `green`, `target`)],
            },
          }),
          card: AS(
            `Shortest vector problem`,
            [
              `+ find the nearest point to the origin`,
              `= here: (2, 1), length √5 ≈ 2.24`,
              `+ (−1, 2) ties with it`,
              `+ easy to see in 2-D`,
            ],
            `target`,
          ),
        },
        links: { search: OS.search },
        flows: [kS([`search`], `bit`, void 0, 0.35)],
      },
    },
    {
      short: `Good, bad map`,
      chapter: `insight`,
      title: `The same orchard, a bad map`,
      body: [
        `Different arrows can describe the same points. (3, 4) = 2·b1 + b2 and (5, 5) = 3·b1 + b2 reach exactly the same grid, because the old arrows can be rebuilt from the new ones: b1 = (5, 5) − (3, 4).`,
        `Short arrows at nearly right angles are a good map. Long arrows pointing almost the same way are a bad map: every point is still there, but the map hides where the short paths are.`,
      ],
      metrics: { dims: 2, noise: `none`, bestAttack: `look at it` },
      scene: {
        entities: {
          ...DS({ floor: { vecs: NS, label: `Same lattice, bad map` } }),
          card: AS(
            `Two maps, one lattice`,
            [
              `= good: (2, 1) and (−1, 2)`,
              `! bad: (3, 4) and (5, 5)`,
              `+ both reach every point`,
              `! the bad one hides the short arrows`,
            ],
            `map`,
          ),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: `Closest`,
      chapter: `technique`,
      title: `Question two: the closest point`,
      body: [
        `Now take a point that is not on the lattice, the target (1.4, 2.6). Which lattice point is nearest? That is the closest vector problem.`,
        `With the good map it is easy. Write the target as 1.08·b1 + 0.76·b2 and round both numbers to 1: the answer is b1 + b2 = (1, 3), just 0.57 away. That is the right answer.`,
      ],
      changes: [`+ target (1.4, 2.6)`],
      metrics: { dims: 2, noise: `none`, bestAttack: `round it` },
      scene: {
        entities: {
          ...DS({
            floor: {
              vecs: MS(),
              marks: [
                { at: [1, 3], tone: `green` },
                { at: CS, kind: `cross`, tone: `red` },
              ],
              tags: [bS(`nearest: (1, 3)`, `green`, `target`)],
            },
          }),
          card: AS(
            `Closest point, good map`,
            [
              `+ target (1.4, 2.6)`,
              `+ = 1.08·b1 + 0.76·b2`,
              `+ round both: 1·b1 + 1·b2`,
              `= (1, 3), 0.57 away: correct`,
            ],
            `target`,
          ),
        },
        links: { search: OS.search },
        flows: [kS([`search`], `bit`, void 0, 0.35)],
      },
    },
    {
      short: `Bad rounding`,
      chapter: `problem`,
      title: `With the bad map, rounding fails`,
      body: [
        `Try the same trick with the bad map. The target is 1.2·(3, 4) − 0.44·(5, 5); round those to 1 and 0 and you land on (3, 4), 2.13 away. Nearly four times too far, and wrong.`,
        `Whoever holds a good map finds the nearest point at once. Anyone given only the bad map has to search. Easy with a secret, hard without one: that gap is the kind of trapdoor lattice cryptography is built on.`,
      ],
      changes: [`~ bad map: rounding lands on (3, 4)`],
      metrics: { dims: 2, noise: `none`, bestAttack: `search` },
      scene: {
        entities: {
          ...DS({
            floor: {
              vecs: NS,
              label: `Same lattice, bad map`,
              marks: [
                { at: [3, 4], kind: `ring`, tone: `red`, r: 0.6 },
                { at: [1, 3], tone: `green` },
                { at: CS, kind: `cross`, tone: `red` },
              ],
              tags: [bS(`rounds to (3, 4)`, `red`, `alert`)],
            },
          }),
          card: AS(
            `Closest point, bad map`,
            [
              `+ target = 1.2·(3, 4) − 0.44·(5, 5)`,
              `! round: 1 and 0`,
              `! (3, 4), 2.13 away: wrong`,
              `= good map: a secret shortcut`,
            ],
            `map`,
          ),
        },
        links: { search: OS.search },
        flows: [kS([`search`], `bit`, void 0, 0.35)],
      },
    },
    {
      short: `Dimensions`,
      chapter: `insight`,
      title: `Easy in 2-D, hopeless in hundreds`,
      body: [
        `In two dimensions you can eyeball the answer. In 1982 Lenstra, Lenstra and Lovász published LLL, an algorithm that quickly turns a bad map into a better one in any number of dimensions. The catch: the arrows it finds get much worse as the dimensions grow.`,
        `A few dozen dimensions are easy; hundreds are not. ML-KEM-768 hides its secret in 768 numbers, and every known attack on lattices that size needs far more work than all the world’s computers could do.`,
      ],
      changes: [`~ 2 dimensions → 768`],
      metrics: { dims: 768, noise: `none`, bestAttack: `far out of reach` },
      scene: {
        entities: {
          ...DS({ floor: { vecs: NS, label: `Imagine 768 directions` } }),
          card: x({ x: 0, y: 0 }, `How hard is the closest point?`, [`# best known attacks, roughly`], {
            icon: `boxes`,
            chart: `bars`,
            bars: [
              { label: `2 dimensions`, to: 0.03, tone: `green`, note: `by eye` },
              { label: `a few dozen`, to: 0.12, tone: `green`, note: `LLL, quickly` },
              { label: `768 (ML-KEM-768)`, to: 1, tone: `red`, note: `far out of reach` },
            ],
          }),
        },
        links: { search: OS.search },
        flows: [kS([`search`], `bit`, void 0, 0.45)],
      },
    },
    {
      short: `Equations`,
      chapter: `technique`,
      title: `The same idea as equations`,
      body: [
        `Lattice cryptography usually appears as algebra. Here are two equations in clock arithmetic mod 17, with a secret pair x and y: 4x + 7y = 13 and 2x + 9y = 0.`,
        `School elimination solves them in a few lines. Double the second, subtract the first, and 11y = 4, so y = 5; then x = 3. Clean equations give the secret away.`,
      ],
      metrics: { dims: 2, noise: `none`, bestAttack: `elimination` },
      scene: {
        entities: {
          ...DS(),
          card: x(
            { x: 0, y: 0 },
            `Clean equations, mod 17`,
            [`+ 4x + 7y = 13`, `+ 2x + 9y = 0`, `+ eliminate: 11y = 4, so y = 5`, `= x = 3, y = 5: found`],
            {
              icon: `sigma`,
              chart: `clock`,
              clock: {
                q: 17,
                marks: [
                  { v: 3, tone: `green`, label: `x = 3` },
                  { v: 5, tone: `blue`, label: `y = 5` },
                ],
              },
            },
          ),
        },
        links: { search: OS.search },
        flows: [kS([`search`], `bit`, void 0, 0.35)],
      },
    },
    {
      short: `Add noise`,
      chapter: `problem`,
      title: `Learning with errors: add a little noise`,
      body: [
        `Now nudge each answer by a small random error: 14 instead of 13, and 16 (which is −1 mod 17) instead of 0. Oded Regev introduced this problem, learning with errors (LWE), in 2005.`,
        `Run the same elimination and out comes x = 13, y = 14, nowhere near the secret. The algebra mixes the small errors until they swamp the answer. With two unknowns you could still try all 289 pairs; ML-KEM’s secret has 768 numbers.`,
      ],
      changes: [`+ noise ±1 on each answer`],
      metrics: { dims: 2, noise: `±1`, bestAttack: `try every pair` },
      scene: {
        entities: {
          ...DS({ floor: { noise: 0.5, label: `Noise blurs the grid` } }),
          card: x(
            { x: 0, y: 0 },
            `Noisy equations, mod 17`,
            [
              `+ 4x + 7y = 14 (13 + 1)`,
              `+ 2x + 9y = 16 (0 − 1)`,
              `! elimination: x = 13, y = 14`,
              `! the secret was x = 3, y = 5`,
            ],
            {
              icon: `waves`,
              chart: `clock`,
              clock: {
                q: 17,
                marks: [
                  { v: 13, tone: `red`, label: `x = 13?` },
                  { v: 14, tone: `red`, label: `y = 14?` },
                  { v: 3, tone: `green`, label: `real x = 3` },
                  { v: 5, tone: `blue`, label: `real y = 5` },
                ],
              },
            },
          ),
        },
        links: { search: OS.search },
        flows: [kS([`search`], `bit`, void 0, 0.35)],
      },
    },
    {
      short: `Hidden lattice`,
      chapter: `insight`,
      title: `Noisy equations are a lattice in disguise`,
      body: [
        `The clean answers to every possible secret form a lattice. The noisy answers are a point just off it, and the true secret leads to the lattice point closest to that target. Solving LWE means solving the closest vector problem.`,
        `With hundreds of secret numbers, that is the hopeless case from before. Regev also proved that breaking LWE is at least as hard as solving certain lattice problems in their worst case, a rare guarantee that won him the 2018 Gödel Prize.`,
      ],
      metrics: { dims: 768, noise: `small`, bestAttack: `far out of reach` },
      scene: {
        entities: {
          ...DS({
            floor: {
              noise: 0.9,
              vecs: NS,
              marks: [
                { at: CS, kind: `cross`, tone: `red` },
                { at: [1, 3], kind: `ring`, tone: `green`, r: 0.7 },
              ],
              label: `Noisy answers: a target off the grid`,
              tags: [bS(`nearest point = the secret`, `green`, `key`)],
            },
          }),
          card: AS(
            `LWE is a lattice problem`,
            [
              `+ clean answers: lattice points`,
              `+ noisy answers: a target just off it`,
              `= nearest point leads to the secret`,
              `! hundreds of dimensions: hopeless`,
            ],
            `boxes`,
          ),
        },
        links: { search: OS.search },
        flows: [kS([`search`], `bit`, void 0, 0.45)],
      },
    },
    {
      short: `No period`,
      chapter: `insight`,
      title: `Why Shor finds nothing here`,
      body: [
        `Shor’s algorithm wins by finding a hidden period, the repeating pattern behind RSA and elliptic curves (module 12). Lattice problems don’t seem to have that kind of pattern; the closest match is a harder version of the problem that nobody can solve quickly, even with a quantum computer.`,
        `For decades no quantum algorithm did much better than ordinary computers against lattices at real sizes. That is why NIST chose them for its first post-quantum standards.`,
      ],
      changes: [`~ quantum computer: no period to find`],
      metrics: { dims: 768, noise: `small`, bestAttack: `far out of reach` },
      scene: {
        entities: {
          ...DS({
            floor: { noise: 0.9 },
            mach: { state: `running`, tags: [bS(`no period to find`, `green`, `shieldCheck`)] },
          }),
          card: AS(
            `Shor vs lattices`,
            [
              `+ Shor needs a repeating pattern`,
              `! RSA and curves have one`,
              `= lattice problems don’t seem to`,
              `= no big quantum gain at real sizes`,
            ],
            `atom`,
          ),
        },
        links: { search: OS.search, quantum: { ...OS.quantum, style: `off`, fail: 1 } },
        flows: [kS([`search`], `bit`, void 0, 0.45)],
      },
    },
    {
      short: `Not proven`,
      chapter: `tradeoff`,
      title: `Well tested, not proven`,
      body: [
        `Nobody has proved lattice problems are hard, just as nobody has proved factoring is. Confidence comes from decades of failed attacks, and bold claims need checking: in April 2024 a claimed quantum attack on LWE was withdrawn nine days later, after reviewers found a bug.`,
        `On 30 November 2026 the AI company Anthropic published theoretical papers describing a quantum algorithm that scales better against structured lattices like ML-KEM’s. Independent reviewers called its scale “galactic”, far beyond any possible machine, and advised carrying on with the switch, using the strongest settings and hybrids.`,
      ],
      metrics: { dims: 768, noise: `small`, bestAttack: `none practical` },
      scene: {
        entities: {
          ...DS({
            floor: { noise: 0.9 },
            mach: { state: `running`, tags: [bS(`“galactic” scale only`, `amber`, `atom`)] },
          }),
          card: AS(
            `Claims and checks`,
            [
              `+ no proof, decades of failed attacks`,
              `! Apr 2024: quantum LWE attack claimed`,
              `= 9 days later: a bug, withdrawn`,
              `! Nov 2026: theory for structured lattices`,
              `= reviewers: “galactic”, keep migrating`,
            ],
            `flask`,
          ),
        },
        links: { search: OS.search, quantum: { ...OS.quantum, style: `off`, fail: 1 } },
        flows: [kS([`search`], `bit`, void 0, 0.45)],
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: lattices`,
      body: [
        `A lattice is every whole-number mix of a few arrows. Finding its shortest arrow or the point closest to a target is easy with a good map in 2-D and hopeless with a bad map in hundreds of dimensions.`,
        `Learning with errors hides a secret in noisy equations, which is the same hard problem. Shor’s algorithm finds no period to exploit, so lattices carry the new standards: well tested, never proven.`,
      ],
      metrics: { dims: 768, noise: `small`, bestAttack: `none known` },
      scene: { entities: { ...DS({ floor: { noise: 0.5 } }), card: PS }, links: {}, flows: [] },
    },
  ],
};

var IS = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var LS = (e = {}) => S(-14, -4, `alice`, { label: `Alice`, labelIcon: `user`, ...e });

var RS = (e = {}) => S(10, 8, `bob`, { label: `Bob`, labelIcon: `user`, ...e });

var zS = (e = {}) => S(4, -9, `eve`, { label: `Eve · sees everything sent`, labelIcon: `headphones`, ...e });

var BS = (e = {}) => C(-22, -9, `key`, { state: `private`, label: `Alice’s private key`, labelIcon: `key`, ...e });

var VS = (e = {}) => C(15, 2, `dice`, { text: 5, label: `Bob’s random secret`, labelIcon: `sparkles`, ...e });

var HS = (e = {}) => ({ alice: LS(e.alice), bob: RS(e.bob), eve: zS(e.eve), priv: BS(e.priv), dice: VS(e.dice) });

var L = {
  pub: _(`alice`, `bob`, [`alice`, [-3, 5], `bob`]),
  ct: _(`bob`, `alice`, [`bob`, [0, -1], `alice`]),
  tap: _(`bob`, `eve`, [`bob`, [6, -1], `eve`], { style: `dashed` }),
};

var US = (e, t, n, r = 0.4) => ({ route: e, kind: t, caption: n, rate: r });

var WS = (e, t) => [US([`pub`], `key`, e, 0.35), US([`ct`], `pq`, t, 0.35), US([`tap`], `pq`, void 0, 0.3)];

var GS = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var KS = (e, t, n, r = {}) =>
  x({ x: 0, y: 0 }, e, t, { icon: `sigma`, chart: `clock`, clock: { q: 17, marks: n, ...r } });

var qS = x({ x: 0, y: 0 }, `Scorecard: ML-KEM`, [], {
  icon: `key`,
  chart: `score`,
  rows: [
    { label: `Brute force (768 secret numbers)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (no practical attack known)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (timing leaks like KyberSlash)`, icon: `bug`, verdict: `bends` },
    { label: `People (the maths needs nobody’s care)`, icon: `users`, verdict: `holds` },
    { label: `AI (no practical shortcut found)`, icon: `bot`, verdict: `holds` },
  ],
});

var JS = {
  id: `ml-kem`,
  title: `ML-KEM Step by Step`,
  summary: `The post-quantum key exchange, born as Kyber, worked through with numbers small enough to check by hand.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`sharedKey`, `eveReads`, `wireBytes`],
  legend: [`key`, `pq`],
  goals: [
    { text: `What a key encapsulation mechanism is`, step: 0 },
    { text: `Lock and unlock one bit, mod 17`, step: 3 },
    { text: `Why the noise rounds away`, step: 4 },
    { text: `What real ML-KEM adds`, step: 7 },
  ],
  steps: [
    {
      short: `Lock box`,
      chapter: `setup`,
      title: `Key exchange as a lock box`,
      body: [
        `In module 03, Diffie–Hellman had both sides mix in a secret half and arrive at the same result. ML-KEM, NIST’s post-quantum key exchange, works like a lock box instead: it is a key encapsulation mechanism, or KEM.`,
        `Alice publishes an open padlock, her public key. Bob puts a random secret in a box, snaps her padlock shut on it and sends it back. Only Alice holds the key that opens it, and now both share the secret.`,
      ],
      metrics: { sharedKey: `agreed`, eveReads: `no`, wireBytes: `—` },
      scene: {
        entities: {
          ...HS(),
          card: GS(
            `A key encapsulation mechanism`,
            [
              `+ Alice: publishes a public key`,
              `+ Bob: locks a random secret to it`,
              `+ Alice: unlocks it with her private key`,
              `= both now hold the same secret`,
            ],
            `key`,
          ),
        },
        links: { pub: L.pub, ct: L.ct, tap: L.tap },
        flows: WS(`public key`, `locked secret`),
      },
    },
    {
      short: `Public key`,
      chapter: `technique`,
      title: `Alice’s public key, mod 17`,
      body: [
        `Shrink everything to single numbers mod 17. Alice picks a small secret s = 2 and a small error e = 1. Everyone uses the same public random number, a = 6.`,
        `She publishes t = a·s + e = 6·2 + 1 = 13. Her public key is the pair (6, 13). Getting s back from it is exactly the noisy-equation problem from the last lesson.`,
      ],
      changes: [`+ public key (6, 13)`],
      metrics: { sharedKey: `not yet`, eveReads: `no`, wireBytes: `2 numbers` },
      scene: {
        entities: {
          ...HS({
            priv: { label: `Secret s = 2, error e = 1` },
            alice: { tags: [IS(`t = 6·2 + 1 = 13`, `violet`, `sigma`)] },
          }),
          card: GS(
            `Alice’s key, mod 17`,
            [
              `+ secret s = 2, error e = 1 (small)`,
              `+ public random a = 6`,
              `+ t = a·s + e = 6·2 + 1 = 13`,
              `= public key: (6, 13)`,
            ],
            `key`,
          ),
        },
        links: { pub: L.pub },
        flows: [US([`pub`], `key`, `(6, 13)`, 0.35)],
      },
    },
    {
      short: `Lock a bit`,
      chapter: `technique`,
      title: `Bob locks one bit`,
      body: [
        `Bob wants to send the bit 1. He picks his own small numbers r = 1, e1 = 1 and e2 = −1, and computes u = a·r + e1 = 6 + 1 = 7.`,
        `Then v = t·r + e2 + 9 = 13 − 1 + 9 = 21, which is 4 mod 17. The 9, about half of 17, carries the bit: a 1 is sent as “half way round the clock”. Bob sends (u, v) = (7, 4).`,
      ],
      changes: [`+ ciphertext (7, 4)`],
      metrics: { sharedKey: `not yet`, eveReads: `no`, wireBytes: `4 numbers` },
      scene: {
        entities: {
          ...HS({
            priv: { label: `Secret s = 2, error e = 1` },
            bob: { tags: [IS(`bit to send: 1`, `violet`, `send`)] },
          }),
          card: GS(
            `Bob’s ciphertext, mod 17`,
            [
              `+ small: r = 1, e1 = 1, e2 = −1`,
              `+ u = a·r + e1 = 6 + 1 = 7`,
              `+ v = t·r + e2 + 9·bit`,
              `+   = 13 − 1 + 9 = 21 = 4`,
              `= sends (u, v) = (7, 4)`,
            ],
            `lock`,
          ),
        },
        links: { ct: L.ct, tap: L.tap },
        flows: [US([`ct`], `pq`, `(7, 4)`, 0.35), US([`tap`], `pq`, void 0, 0.3)],
      },
    },
    {
      short: `Unlock`,
      chapter: `technique`,
      title: `Alice opens it by rounding`,
      body: [
        `Alice uses her secret: v − s·u = 4 − 2·7 = −10, which is 7 mod 17.`,
        `On the clock, 7 sits nearer to 9 (half way) than to 0, so she reads a 1. Bob’s bit has arrived, and she never needed to know his r.`,
      ],
      changes: [`~ 7 is near half way: bit 1`],
      metrics: { sharedKey: `bit 1 received`, eveReads: `no`, wireBytes: `4 numbers` },
      scene: {
        entities: {
          ...HS({
            priv: { label: `Secret s = 2, error e = 1` },
            alice: { tags: [IS(`reads: 1`, `green`, `check`)] },
          }),
          card: KS(
            `Alice decrypts, mod 17`,
            [`+ v − s·u = 4 − 2·7 = −10`, `+ −10 = 7 (mod 17)`, `= nearer 9 than 0: the bit is 1`],
            [{ v: 7, tone: `violet`, label: `v − s·u = 7` }],
            { zones: [`near 0: reads 0`, `near 9: reads 1`] },
          ),
        },
        links: { ct: L.ct, tap: L.tap },
        flows: [US([`ct`], `pq`, `(7, 4)`, 0.35), US([`tap`], `pq`, void 0, 0.3)],
      },
    },
    {
      short: `Noise`,
      chapter: `insight`,
      title: `Why the noise doesn’t matter`,
      body: [
        `Write it out and most terms cancel. What Alice computes is the bit’s 9 plus a leftover of small errors, e·r + e2 − s·e1 = 1 − 1 − 2 = −2. That is why she got 7 rather than 9.`,
        `A small leftover only nudges the value, and rounding to the nearer of 0 or 9 throws it away. Had Bob sent a 0, Alice would get 15, which is −2: near 0, so she reads 0.`,
      ],
      metrics: { sharedKey: `bit 1 received`, eveReads: `no`, wireBytes: `4 numbers` },
      scene: {
        entities: {
          ...HS({ priv: { label: `Secret s = 2, error e = 1` } }),
          card: KS(
            `Rounding absorbs the noise`,
            [
              `+ v − s·u = 9·bit + leftover`,
              `+ leftover = e·r + e2 − s·e1 = −2`,
              `= small leftover: rounding removes it`,
            ],
            [
              { v: 7, tone: `violet`, label: `bit 1 → 7` },
              { v: 15, tone: `green`, label: `bit 0 → 15` },
            ],
            { zones: [`near 0: reads 0`, `near 9: reads 1`] },
          ),
        },
        links: { ct: L.ct, tap: L.tap },
        flows: [US([`ct`], `pq`, void 0, 0.35), US([`tap`], `pq`, void 0, 0.3)],
      },
    },
    {
      short: `Eve`,
      chapter: `problem`,
      title: `What Eve would need`,
      body: [
        `Eve sees a = 6, t = 13, u = 7 and v = 4. To strip off the mask she needs s, and t = 6s + e is a noisy equation: learning with errors.`,
        `In this toy she could try all 17 values of s in a moment. Real ML-KEM-768 hides a secret of 768 numbers, and the lattice lesson showed why no known method, ordinary or quantum, can dig it out.`,
      ],
      metrics: { sharedKey: `bit 1 received`, eveReads: `no`, wireBytes: `4 numbers` },
      scene: {
        entities: {
          ...HS({ eve: { tags: [IS(`needs s`, `red`, `key`)] } }),
          card: GS(
            `Eve’s problem`,
            [
              `+ she sees: a = 6, t = 13, u = 7, v = 4`,
              `! she needs s from t = 6s + e`,
              `+ toy: try all 17 values`,
              `= real: 768 numbers, out of reach`,
            ],
            `eyeOff`,
          ),
        },
        links: { pub: L.pub, ct: L.ct, tap: L.tap },
        flows: WS(void 0, void 0),
      },
    },
    {
      short: `Real sizes`,
      chapter: `technique`,
      title: `From one bit to 256`,
      body: [
        `Real ML-KEM counts mod q = 3,329 instead of 17, and each number becomes a polynomial with 256 coefficients. One ciphertext therefore carries 256 bits, a whole 32-byte secret, at once.`,
        `ML-KEM-768 arranges these in a 3 × 3 grid, the “module” in module learning with errors, which gives the secret its 768 numbers. Half way round its clock is 1,665.`,
      ],
      changes: [`~ mod 17 → mod 3,329`],
      metrics: { sharedKey: `256 bits`, eveReads: `no`, wireBytes: `2,272` },
      scene: {
        entities: {
          ...HS(),
          card: x(
            { x: 0, y: 0 },
            `ML-KEM-768, real numbers`,
            [
              `+ q = 3,329 (the toy used 17)`,
              `+ 256 coefficients per number`,
              `+ 3 × 3 grid: 768 secret numbers`,
              `= 256 bits per ciphertext`,
            ],
            { icon: `sigma`, chart: `clock`, clock: { q: 3329, zones: [`near 0: reads 0`, `near 1,665: reads 1`] } },
          ),
        },
        links: { pub: L.pub, ct: L.ct, tap: L.tap },
        flows: WS(void 0, void 0),
      },
    },
    {
      short: `KEM check`,
      chapter: `technique`,
      title: `Turning it into a KEM`,
      body: [
        `Bob doesn’t pick a message. He rolls 32 random bytes, encrypts them, and the shared key is a hash of those bytes and Alice’s public key, so both sides end up with the same 32-byte key.`,
        `Alice re-encrypts what she decrypted and checks it matches the ciphertext she received. If not, she quietly returns a random-looking key instead, so a tampered ciphertext teaches an attacker nothing. This is the Fujisaki–Okamoto transform.`,
      ],
      changes: [`+ re-encrypt and compare`],
      metrics: { sharedKey: `agreed: 32 bytes`, eveReads: `no`, wireBytes: `2,272` },
      scene: {
        entities: {
          ...HS({
            dice: { label: `Random 32 bytes` },
            alice: { tags: [IS(`re-encrypt: matches`, `green`, `check`)] },
          }),
          card: GS(
            `The KEM wrapper`,
            [
              `+ Bob: 32 random bytes m`,
              `+ key = hash(m, Alice’s public key)`,
              `+ Alice: decrypt, re-encrypt, compare`,
              `= mismatch: a useless random key`,
            ],
            `shieldCheck`,
          ),
        },
        links: { pub: L.pub, ct: L.ct, tap: L.tap },
        flows: WS(void 0, `ciphertext`),
      },
    },
    {
      short: `Size`,
      chapter: `tradeoff`,
      title: `The price is paid in bytes`,
      body: [
        `Alice’s ML-KEM-768 public key is 1,184 bytes and Bob’s ciphertext 1,088, against 32 bytes each for X25519. The shared secret is still 32 bytes.`,
        `The arithmetic itself is quick, so the cost shows up as bytes on the wire. The TLS lesson shows what those extra kilobytes did to some old network equipment.`,
      ],
      metrics: { sharedKey: `agreed: 32 bytes`, eveReads: `no`, wireBytes: `2,272 (X25519: 64)` },
      scene: {
        entities: {
          ...HS(),
          card: x({ x: 0, y: 0 }, `What crosses the wire`, [`# bytes, each way`], {
            icon: `package`,
            chart: `bars`,
            bars: [
              { label: `X25519 key share`, to: 32 / 1568, tone: `green`, note: `32` },
              { label: `ML-KEM-512 public key`, to: 800 / 1568, tone: `violet`, note: `800` },
              { label: `ML-KEM-768 public key`, to: 1184 / 1568, tone: `violet`, note: `1,184` },
              { label: `ML-KEM-768 ciphertext`, to: 1088 / 1568, tone: `violet`, note: `1,088` },
              { label: `ML-KEM-1024 public key`, to: 1, tone: `violet`, note: `1,568` },
            ],
          }),
        },
        links: { pub: L.pub, ct: L.ct, tap: L.tap },
        flows: WS(`1,184 bytes`, `1,088 bytes`),
      },
    },
    {
      short: `Standard`,
      chapter: `insight`,
      title: `Six years of public attack`,
      body: [
        `ML-KEM began as CRYSTALS-Kyber, one of 69 complete entries in the open competition NIST launched in 2016. Cryptographers spent years attacking them, and some fell: in 2022 Rainbow was broken in a weekend on a laptop, and SIKE on a single processor core in about an hour.`,
        `NIST picked Kyber in July 2022 and published it as FIPS 203, ML-KEM, on 13 August 2024. It comes in three sizes, 512, 768 and 1024; browsers and OpenSSH use ML-KEM-768.`,
      ],
      metrics: { sharedKey: `agreed: 32 bytes`, eveReads: `no`, wireBytes: `2,272` },
      scene: {
        entities: {
          ...HS(),
          card: GS(
            `From Kyber to ML-KEM`,
            [
              `+ 2016: NIST opens the competition`,
              `+ 2017: 69 complete entries`,
              `! 2022: some entries broken`,
              `+ July 2022: Kyber selected`,
              `= Aug 2024: FIPS 203, ML-KEM`,
            ],
            `flag`,
          ),
        },
        links: { pub: L.pub, ct: L.ct, tap: L.tap },
        flows: WS(void 0, void 0),
      },
    },
    {
      short: `Caveats`,
      chapter: `problem`,
      title: `Rare failures and leaky code`,
      body: [
        `Very rarely the leftover noise is big enough to round the wrong way, and the two sides end up with different keys. ML-KEM-768’s numbers make that about a 1 in 2¹⁶⁵ chance, far too rare ever to notice.`,
        `Code is the bigger risk. In late 2023 researchers found KyberSlash: several libraries, the reference code included, divided secret numbers in a way whose timing varied, so timing many decryptions recovered the key. In June 2026 another library was found checking only part of each ciphertext in the re-encryption step, which let crafted ciphertexts rebuild the key.`,
      ],
      metrics: { sharedKey: `agreed: 32 bytes`, eveReads: `only via buggy code`, wireBytes: `2,272` },
      scene: {
        entities: {
          ...HS({ alice: { tags: [IS(`KyberSlash: timing leak`, `red`, `timer`)] } }),
          card: GS(
            `What can still go wrong`,
            [
              `+ decryption failure: ~1 in 2¹⁶⁵`,
              `! KyberSlash, 2023: timing leak`,
              `= fix: constant-time code`,
              `! 2026: a half-done re-encryption check`,
              `= fix: compare every byte`,
            ],
            `bug`,
          ),
        },
        links: { pub: L.pub, ct: L.ct, tap: L.tap },
        flows: WS(void 0, void 0),
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: ML-KEM`,
      body: [
        `ML-KEM is a lock box: Alice publishes a noisy lattice public key, Bob locks a random secret to it, and only Alice’s small secret strips the mask. Rounding throws the leftover noise away.`,
        `Real ML-KEM-768 does this with 768 numbers mod 3,329 and a re-encryption check, at the cost of about a kilobyte each way.`,
      ],
      metrics: { sharedKey: `agreed: 32 bytes`, eveReads: `no`, wireBytes: `2,272` },
      scene: { entities: { ...HS(), card: qS }, links: { pub: L.pub, ct: L.ct }, flows: [] },
    },
  ],
};

var YS = (e, t = `paper`, n) => ({ text: e, tone: t, icon: n });

var XS = (e = {}) =>
  C(-16, -3, `browser`, { text: `shop.example`, state: `secure`, label: `Your browser`, labelIcon: `globe`, ...e });

var ZS = (e = {}) => m(13, -6, { s: 3.6, h: 22, color: `green`, glyph: `server`, label: [`Website`, `server`], ...e });

var QS = (e = `closed`, t = {}) => C(-7, -14, `padlock`, { state: e, label: `Session key`, labelIcon: `key`, ...t });

var $S = (e = {}) => S(-3, 11, `eve`, { label: `Eve · records everything`, labelIcon: `headphones`, ...e });

var eC = (e = 0.5, t = {}) => C(5, 16, `archive`, { fill: e, label: `Eve’s archive`, labelIcon: `inbox`, ...t });

var tC = (e = {}) =>
  m(-1.5, -4.5, { s: 3.6, h: 14, color: `amber`, glyph: `shield`, label: [`Office`, `firewall`], ...e });

var nC = (e = {}) => ({
  page: XS(e.page),
  srv: ZS(e.srv),
  lock: QS(e.lockState, e.lock),
  eve: $S(e.eve),
  arch: eC(e.fill, e.arch),
  ...(e.box ? { box: tC(e.box === !0 ? {} : e.box) } : {}),
});

var rC = {
  hello: _(`page`, `srv`, [`page`, `srv`]),
  reply: _(`srv`, `page`, [`srv`, [-2, -11], `page`]),
  tap: _(`page`, `eve`, [`page`, [-9, 5], `eve`], { style: `dashed` }),
  store: _(`eve`, `arch`, [`eve`, `arch`]),
  in: _(`page`, `box`, [`page`, `box`]),
  out: _(`box`, `srv`, [`box`, `srv`]),
};

var iC = (e, t, n, r = 0.4) => ({ route: e, kind: t, caption: n, rate: r });

var aC = (e, t, n) => [iC([`hello`], e, t, 0.35), iC([`reply`], e, n, 0.35), iC([`tap`, `store`], e, void 0, 0.3)];

var oC = { hello: rC.hello, reply: rC.reply, tap: rC.tap, store: rC.store };

var sC = (e, t, n, r = {}) => x({ x: 0, y: 0 }, e, t, { icon: n, ...r });

var cC = x({ x: 0, y: 0 }, `Scorecard: post-quantum TLS`, [], {
  icon: `shieldCheck`,
  chart: `score`,
  rows: [
    { label: `Brute force (two locks, both strong)`, icon: `calculator`, verdict: `holds` },
    { label: `Quantum (key exchange: harvest-proof)`, icon: `atom`, verdict: `holds` },
    { label: `Bugs (old middleboxes choked)`, icon: `bug`, verdict: `bends` },
    { label: `People (many servers not upgraded)`, icon: `users`, verdict: `bends` },
    { label: `AI (plays no part)`, icon: `bot`, verdict: `holds` },
  ],
});

var lC = {
  id: `pq-tls`,
  title: `X25519MLKEM768: Post-Quantum TLS`,
  summary: `The hybrid key exchange, X25519 plus ML-KEM, that already protects most browser traffic, and what its bigger hello broke.`,
  minutes: 13,
  level: `intermediate`,
  metrics: [`quantumSafe`, `helloBytes`, `pqShare`],
  legend: [`key`, `pq`, `sealed`],
  goals: [
    { text: `Why recorded handshakes are the weak point`, step: 1 },
    { text: `How the hybrid double padlock works`, step: 4 },
    { text: `What the bigger hello broke`, step: 7 },
    { text: `How to check your own connection`, step: 10 },
  ],
  steps: [
    {
      short: `Today`,
      chapter: `setup`,
      title: `Today’s handshake`,
      body: [
        `When your browser opens an HTTPS connection, its first message, the ClientHello, carries a key share: an X25519 public key, just 32 bytes (module 04). The server answers with its own share.`,
        `Both sides combine the shares into the same secret, and that becomes the session key that encrypts everything else. Eve, on the wire, sees both shares but can’t combine them.`,
      ],
      metrics: { quantumSafe: `no`, helloBytes: 32, pqShare: `—` },
      scene: {
        entities: {
          ...nC({ fill: 0.2 }),
          card: sC(
            `The classic handshake`,
            [
              `+ ClientHello: X25519 share, 32 bytes`,
              `+ ServerHello: X25519 share, 32 bytes`,
              `= both compute the same secret`,
              `= Eve sees shares, not the secret`,
            ],
            `key`,
          ),
        },
        links: oC,
        flows: aC(`key`, `ClientHello`, `ServerHello`),
      },
    },
    {
      short: `Harvested`,
      chapter: `problem`,
      title: `A recording waiting for Shor`,
      body: [
        `Eve can’t combine the shares today, so she records the whole connection (lesson 8 of module 12). Both public shares are in her copy.`,
        `Once a big enough quantum computer exists, Shor’s algorithm turns either public share back into its private key, and from that the session key and every byte of the conversation. The handshake is the one weak point; AES itself holds.`,
      ],
      metrics: { quantumSafe: `no`, helloBytes: 32, pqShare: `—` },
      scene: {
        entities: {
          ...nC({ fill: 0.75, arch: { tags: [YS(`opens on Q-day`, `red`, `atom`)] } }),
          card: sC(
            `Harvest now, decrypt later`,
            [
              `+ both X25519 shares are recorded`,
              `! Shor: public share → private key`,
              `! → session key → the whole session`,
              `= AES itself still holds`,
            ],
            `inbox`,
          ),
        },
        links: oC,
        flows: aC(`key`, void 0, void 0),
      },
    },
    {
      short: `ML-KEM`,
      chapter: `technique`,
      title: `ML-KEM fits in the handshake`,
      body: [
        `ML-KEM (previous lesson) slots into the same two messages. The browser puts an ML-KEM-768 public key, 1,184 bytes, in its ClientHello.`,
        `The server locks a fresh secret to it and sends back the 1,088-byte ciphertext in its ServerHello. The browser opens it, and both hold a 32-byte secret that no quantum computer is known to recover. Still one round trip.`,
      ],
      changes: [`+ ML-KEM-768 in the hello`],
      metrics: { quantumSafe: `yes`, helloBytes: 1184, pqShare: `—` },
      scene: {
        entities: {
          ...nC({ fill: 0.75 }),
          card: sC(
            `ML-KEM in TLS`,
            [
              `+ ClientHello: public key, 1,184 bytes`,
              `+ ServerHello: ciphertext, 1,088 bytes`,
              `= both: the same 32-byte secret`,
              `= still one round trip`,
            ],
            `key`,
          ),
        },
        links: oC,
        flows: aC(`pq`, `1,184 bytes`, `1,088 bytes`),
      },
    },
    {
      short: `Not alone`,
      chapter: `tradeoff`,
      title: `Why not ML-KEM on its own?`,
      body: [
        `Elliptic curves have survived decades of attack; ML-KEM was standardised in 2024. New schemes sometimes fall: SIKE reached NIST’s fourth round, then in 2022 was broken on a single processor core in about an hour.`,
        `Swapping X25519 for ML-KEM would bet everything on the newcomer, its maths and its code. Nobody wanted to trade today’s security for tomorrow’s.`,
      ],
      metrics: { quantumSafe: `yes`, helloBytes: 1184, pqShare: `—` },
      scene: {
        entities: {
          ...nC({ fill: 0.75, srv: { tags: [YS(`ML-KEM only?`, `amber`, `alert`)] } }),
          card: sC(
            `A young algorithm`,
            [
              `+ X25519: decades of attack, holds`,
              `+ ML-KEM: standardised 2024`,
              `! SIKE: round 4, broken in 2022`,
              `! one lock: one point of failure`,
            ],
            `alert`,
          ),
        },
        links: oC,
        flows: aC(`pq`, void 0, void 0),
      },
    },
    {
      short: `Hybrid`,
      chapter: `solution`,
      title: `The double padlock`,
      body: [
        `So browsers send both: one key share holding an ML-KEM-768 public key and an X25519 share side by side. The server answers with an ML-KEM ciphertext and its own X25519 share.`,
        `The two resulting secrets are joined and fed into TLS’s key schedule together. To read the session Eve must break both: X25519 needs a quantum computer, ML-KEM needs a new mathematical break. Either one alone gets her nothing.`,
      ],
      changes: [`~ key share: ML-KEM + X25519`],
      metrics: { quantumSafe: `yes`, helloBytes: 1216, pqShare: `—` },
      scene: {
        entities: {
          ...nC({
            lockState: `pq`,
            fill: 0.75,
            lock: { label: `Two locks, one key` },
            arch: { tags: [YS(`stays sealed`, `green`, `shieldCheck`)] },
          }),
          card: sC(
            `Hybrid key exchange`,
            [`+ secret 1: ML-KEM-768`, `+ secret 2: X25519`, `+ key = both, joined`, `= Eve must break both locks`],
            `shieldCheck`,
          ),
        },
        links: { ...oC },
        flows: aC(`pq`, `ML-KEM + X25519`, `ciphertext + share`),
      },
    },
    {
      short: `The name`,
      chapter: `insight`,
      title: `The name, decoded`,
      body: [
        `X25519MLKEM768 reads as it is built: X25519, the elliptic curve from module 03, plus ML-KEM-768, the middle of the three sizes, aimed at about the strength of AES-192.`,
        `In the handshake it is just a number, 0x11EC, in the list the browser offers; the IETF published it as a standard, RFC 10024, in August 2026. Chrome first shipped a Kyber-based draft, and Google’s earliest test, with an algorithm called New Hope, ran back in 2016.`,
      ],
      metrics: { quantumSafe: `yes`, helloBytes: 1216, pqShare: `—` },
      scene: {
        entities: {
          ...nC({
            lockState: `pq`,
            fill: 0.75,
            lock: { label: `Two locks, one key` },
            page: { tags: [YS(`X25519MLKEM768`, `violet`, `shieldCheck`)] },
          }),
          card: sC(
            `X25519MLKEM768`,
            [
              `+ X25519: the classic curve`,
              `+ ML-KEM-768: FIPS 203, middle size`,
              `+ code in the handshake: 0x11EC`,
              `= standard: RFC 10024, August 2026`,
              `# before: X25519Kyber768; 2016: New Hope`,
            ],
            `hash`,
          ),
        },
        links: oC,
        flows: aC(`pq`, void 0, void 0),
      },
    },
    {
      short: `Bigger hello`,
      chapter: `tradeoff`,
      title: `A much bigger hello`,
      body: [
        `The key share grows from 32 bytes to 1,216, and the server’s from 32 to 1,120. That pushes the ClientHello past the size of one ordinary network packet, so it now arrives in two.`,
        `For most connections the cost is small, about a kilobyte more each way. But it changed one thing some old equipment had quietly assumed: that a hello always fits in one packet.`,
      ],
      changes: [`~ key share: 32 → 1,216 bytes`],
      metrics: { quantumSafe: `yes`, helloBytes: 1216, pqShare: `—` },
      scene: {
        entities: {
          ...nC({ lockState: `pq`, fill: 0.75, lock: { label: `Two locks, one key` } }),
          card: x({ x: 0, y: 0 }, `Key share size`, [`# bytes, browser to server`], {
            icon: `package`,
            chart: `bars`,
            bars: [
              { label: `X25519 alone`, to: 32 / 1216, tone: `green`, note: `32` },
              { label: `ML-KEM-768 key`, to: 1184 / 1216, tone: `violet`, note: `1,184` },
              { label: `X25519MLKEM768`, to: 1, tone: `violet`, note: `1,216` },
            ],
          }),
        },
        links: oC,
        flows: aC(`pq`, `2 packets`, void 0),
      },
    },
    {
      short: `Middleboxes`,
      chapter: `problem`,
      title: `Old middleboxes choked`,
      body: [
        `Some firewalls and servers read the ClientHello once and assumed they had all of it. Chrome’s 2024 rollout revealed this old bug in several firewall and proxy products, and connections through them failed, through no fault of the website.`,
        `TLS never promised a one-packet hello. Engineers listed the faulty products at tldr.fail so vendors could fix them, and Chrome gave companies a temporary switch to turn the hybrid off, then removed it in spring 2026.`,
      ],
      changes: [`! firewall reads one packet only`],
      metrics: { quantumSafe: `no connection at all`, helloBytes: 1216, pqShare: `—` },
      scene: {
        entities: {
          ...nC({
            box: { tags: [YS(`reads packet 1 only`, `red`, `alert`)] },
            lockState: `pq`,
            fill: 0.75,
            lock: { label: `Never completes` },
          }),
          card: sC(
            `Middlebox breakage`,
            [
              `+ hello now spans 2 packets`,
              `! some firewalls read only the first`,
              `! connection hangs or fails`,
              `= fix: read the whole hello`,
              `# documented at tldr.fail`,
            ],
            `bug`,
          ),
        },
        links: { in: rC.in, out: { ...rC.out, style: `off`, fail: 1 }, tap: rC.tap, store: rC.store },
        flows: [iC([`in`], `pq`, `2 packets`, 0.35)],
      },
    },
    {
      short: `Already on`,
      chapter: `solution`,
      title: `Already on by default`,
      body: [
        `Chrome turned the hybrid on by default in April 2024 and moved to the final X25519MLKEM768 that November. Firefox and Apple’s systems followed, and so did the building blocks servers use: OpenSSL 3.5 and Go 1.24 in 2025, Java in September 2026. Windows gained it in mid-2026, but switched off until an administrator turns it on.`,
        `Cloudflare saw post-quantum browser traffic to its network climb from under 3% at the start of 2024 to more than half by October 2025 and about 70% by September 2026.`,
      ],
      metrics: { quantumSafe: `yes`, helloBytes: 1216, pqShare: `~70%` },
      scene: {
        entities: {
          ...nC({ lockState: `pq`, fill: 0.75, lock: { label: `Two locks, one key` } }),
          card: x({ x: 0, y: 0 }, `Post-quantum share, Cloudflare`, [`# browser traffic using the hybrid`], {
            icon: `trendingUp`,
            chart: `bars`,
            bars: [
              { label: `start of 2024`, to: 0.03, tone: `red`, note: `<3%` },
              { label: `October 2025`, to: 0.5, tone: `amber`, note: `>50%` },
              { label: `September 2026`, to: 0.7, tone: `green`, note: `~70%` },
            ],
          }),
        },
        links: oC,
        flows: aC(`pq`, void 0, void 0),
      },
    },
    {
      short: `Not done`,
      chapter: `tradeoff`,
      title: `Not finished yet`,
      body: [
        `Browsers are mostly done; the servers behind websites lag. By September 2026 only about 12% of the origin servers behind Cloudflare could speak the hybrid, and internal systems, VPNs and devices are further behind.`,
        `The certificate that proves which server you reached is still signed with RSA or elliptic curves. That is safe from harvesting, since a forgery needs a quantum computer at the moment of attack, but it has to change too: the next lesson.`,
      ],
      metrics: { quantumSafe: `key exchange only`, helloBytes: 1216, pqShare: `~70%` },
      scene: {
        entities: {
          ...nC({
            lockState: `pq`,
            fill: 0.75,
            lock: { label: `Two locks, one key` },
            srv: { tags: [YS(`certificate: still RSA`, `amber`, `scroll`)] },
          }),
          card: sC(
            `Still to do`,
            [
              `= browsers: mostly hybrid`,
              `! origin servers: ~12% (Sept 2026)`,
              `! VPNs, devices, internal systems`,
              `! certificates: still RSA or curves`,
            ],
            `listChecks`,
          ),
        },
        links: oC,
        flows: aC(`pq`, void 0, void 0),
      },
    },
    {
      short: `Check`,
      chapter: `technique`,
      title: `Check it yourself`,
      body: [
        `In Chrome, open Developer Tools, go to the Privacy and security panel and look at the connection: on most big sites it names X25519MLKEM768. In Firefox, open the Network panel, pick a request and look under Security for mlkem768x25519.`,
        `Or visit Cloudflare’s test page, pq.cloudflareresearch.com, which tells you whether your connection is post-quantum secure.`,
      ],
      metrics: { quantumSafe: `yes`, helloBytes: 1216, pqShare: `~70%` },
      scene: {
        entities: {
          ...nC({
            lockState: `pq`,
            fill: 0.75,
            lock: { label: `Two locks, one key` },
            page: { tags: [YS(`Key exchange: X25519MLKEM768`, `green`, `shieldCheck`)] },
          }),
          card: sC(
            `How to check`,
            [
              `+ Chrome: Privacy and security panel`,
              `+ Firefox: Network → Security`,
              `= X25519MLKEM768: hybrid on`,
              `# test page: pq.cloudflareresearch.com`,
            ],
            `search`,
          ),
        },
        links: oC,
        flows: aC(`pq`, void 0, void 0),
      },
    },
    {
      short: `Recap`,
      chapter: `recap`,
      title: `Recap: post-quantum TLS`,
      body: [
        `Recorded HTTPS handshakes are the part a future quantum computer could open. X25519MLKEM768 sends an ML-KEM key beside the classic share, so Eve must break both, and her archive of these sessions stays sealed.`,
        `The bigger hello broke some old middleboxes, which were fixed. Most browser traffic is now protected; servers and certificates are next.`,
      ],
      metrics: { quantumSafe: `yes`, helloBytes: 1216, pqShare: `~70%` },
      scene: {
        entities: { ...nC({ lockState: `pq`, fill: 0.75, lock: { label: `Two locks, one key` } }), card: cC },
        links: oC,
        flows: [],
      },
    },
  ],
};
