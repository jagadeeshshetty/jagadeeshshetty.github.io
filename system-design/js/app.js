// The app: page shell, course tree, lesson view, step timeline, menus, theme, layout, keyboard and start-up.
// Ported from the reference's build; see AGENTS.md for how the files fit together.
"use strict";

var Dm = [
    { id: `en`, code: `EN`, native: `English`, english: D(`English`) },
    { id: `es`, code: `ES`, native: `Español`, english: D(`Spanish`) },
    { id: `pt`, code: `PT`, native: `Português`, english: D(`Portuguese`) },
    { id: `fr`, code: `FR`, native: `Français`, english: D(`French`) },
    { id: `it`, code: `IT`, native: `Italiano`, english: D(`Italian`) },
    { id: `de`, code: `DE`, native: `Deutsch`, english: D(`German`) },
    { id: `nl`, code: `NL`, native: `Nederlands`, english: D(`Dutch`) },
    { id: `pl`, code: `PL`, native: `Polski`, english: D(`Polish`) },
    { id: `tr`, code: `TR`, native: `Türkçe`, english: D(`Turkish`) },
    { id: `id`, code: `ID`, native: `Bahasa Indonesia`, english: D(`Indonesian`) },
    { id: `vi`, code: `VI`, native: `Tiếng Việt`, english: D(`Vietnamese`) },
    { id: `el`, code: `EL`, native: `Ελληνικά`, english: D(`Greek`) },
    { id: `uk`, code: `UA`, native: `Українська`, english: D(`Ukrainian`) },
    { id: `ru`, code: `RU`, native: `Русский`, english: D(`Russian`) },
    { id: `zh-Hans`, code: `简`, native: `简体中文`, english: D(`Chinese (Simplified)`) },
    { id: `zh-Hant`, code: `繁`, native: `繁體中文`, english: D(`Chinese (Traditional)`) },
    { id: `ja`, code: `JA`, native: `日本語`, english: D(`Japanese`) },
    { id: `ko`, code: `KO`, native: `한국어`, english: D(`Korean`) },
    { id: `hi`, code: `HI`, native: `हिन्दी`, english: D(`Hindi`) },
    { id: `kn`, code: `KN`, native: `ಕನ್ನಡ`, english: D(`Kannada`) },
    { id: `ar`, code: `AR`, native: `العربية`, english: D(`Arabic`) },
    { id: `he`, code: `HE`, native: `עברית`, english: D(`Hebrew`) },
  ],
  Om = (e) => Dm.find((t) => t.id === e) || Dm[0],
  km = [
    { label: D(`Learn`), icon: `book`, active: !0 },
    { label: D(`Practice`), icon: `settings` },
    { label: D(`Design Lab`), icon: `window` },
    { label: D(`Cheatsheets`), icon: `sheets` },
  ],
  Am = {
    warn: { icon: `alert`, title: D(`Watch out`) },
    tip: { icon: `bulb`, title: D(`Good to know`) },
    insight: { icon: `sparkles`, title: D(`Key idea`) },
    next: { icon: `arrowRight`, title: D(`Coming up`) },
  },
  jm = {
    req: [`<i class="lg lg--req"></i>`, D(`request`)],
    res: [`<i class="lg lg--res"></i>`, D(`response`)],
    slow: [`<i class="lg lg--slow"></i>`, D(`slow request`)],
    queue: [`<i class="lg lg--slow"></i>`, D(`waiting`)],
    heavy: [`<i class="lg lg--heavy"></i>`, D(`heavy request`)],
    mine: [`<i class="lg lg--mine"></i>`, D(`Alice’s request`)],
    write: [`<i class="lg lg--write"></i>`, D(`write`)],
    kill: [`<i class="lg lg--kill"></i>`, D(`invalidate`)],
    msg: [`<i class="lg lg--msg"></i>`, D(`message`)],
    poison: [`<i class="lg lg--poison"></i>`, D(`poison message`)],
    push: [`<i class="lg lg--push"></i>`, D(`server push`)],
    empty: [`<i class="lg lg--empty"></i>`, D(`empty response`)],
    retry: [`<i class="lg lg--slow"></i>`, D(`retry`)],
    telemetry: [`<i class="lg lg--write"></i>`, D(`telemetry`)],
    attack: [`<i class="lg lg--poison"></i>`, D(`attacker`)],
    ping: [`<i class="lg lg--ping"></i>`, D(`health check`)],
    fail: [`<i class="lg lg--fail">×</i>`, D(`failed request`)],
  },
  Mm = (e) => gr(Math.round(e)),
  Nm = (e) => `${gr(e / 1e3, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ${O(`s`)}`,
  Pm = (e) => (e == null ? `—` : e >= 1e3 ? Nm(e) : `${Math.round(e)} ${O(`ms`)}`),
  Y = (e) => (typeof e == `number` ? Mm(e) : e),
  Fm = (e, t) => (n) => (n == null ? `none` : n <= e ? `good` : n <= t ? `warn` : `bad`),
  Im = (e) => (e === `no` ? `good` : e === `yes` ? `bad` : `none`),
  Lm = (e) =>
    e === `yes` || e === `passkey`
      ? `good`
      : e === `no`
        ? `bad`
        : [`limited`, `partly`, `per doc`, `phishable`].includes(e)
          ? `warn`
          : `none`,
  Rm = {
    dns: { label: D(`DNS lookup`), icon: `globe`, fmt: Pm },
    connect: { label: D(`Connect`), icon: `network`, fmt: Pm },
    request: { label: D(`Request + server`), icon: `server`, fmt: Pm },
    download: { label: D(`Download`), icon: `activity`, fmt: Pm },
    total: { label: D(`Total`), icon: `timer`, fmt: Pm, level: Fm(200, 800) },
    p50: { label: D(`p50 latency`), icon: `timer`, fmt: Pm, level: Fm(250, 800) },
    p99: { label: D(`p99 latency`), icon: `timer`, fmt: Pm, level: Fm(400, 1200) },
    throughput: { label: D(`Throughput`), icon: `activity`, fmt: (e) => `${Mm(e)} ${O(`req/s`)}` },
    util: {
      label: D(`Utilization`),
      icon: `cpu`,
      fmt: (e) => `${Math.round(e)}%`,
      level: (e) => (e < 75 ? `good` : e < 88 ? `warn` : `bad`),
    },
    dau: { label: D(`Daily users`), icon: `users`, fmt: Y },
    avg: { label: D(`Avg req / s`), icon: `activity`, fmt: Y },
    peak: { label: D(`Peak req / s`), icon: `trendingUp`, fmt: Y },
    servers: { label: D(`Servers`), icon: `server`, fmt: Y },
    storage: { label: D(`Storage / year`), icon: `database`, fmt: Y },
    ok: {
      label: D(`Alice’s requests OK`),
      icon: `user`,
      fmt: Y,
      level: (e) => {
        let t = /^(\d+) \/ (\d+)$/.exec(e || ``);
        return t ? (t[1] === t[2] ? `good` : t[1] === `0` ? `bad` : `warn`) : `none`;
      },
    },
    survive: { label: D(`Survives losing a server`), icon: `heartPulse`, fmt: Y, level: Lm },
    scale: { label: D(`Add servers any time`), icon: `server`, fmt: Y, level: Lm },
    extra: { label: D(`Cost per request`), icon: `timer`, fmt: Y },
    hitRate: {
      label: D(`Cache hit rate`),
      icon: `zap`,
      fmt: (e) => `${Math.round(e)}%`,
      level: (e) => (e >= 85 ? `good` : e >= 50 ? `warn` : `bad`),
    },
    dbLoad: {
      label: D(`Database CPU`),
      icon: `database`,
      fmt: (e) => `${Math.round(e)}%`,
      level: (e) => (e < 70 ? `good` : e < 88 ? `warn` : `bad`),
    },
    fresh: {
      label: D(`Data shown`),
      icon: `circleCheck`,
      fmt: Y,
      level: (e) => (e === `fresh` ? `good` : e === `stale` ? `bad` : `none`),
    },
    lon: { label: D(`London latency`), icon: `globe`, fmt: Pm, level: Fm(60, 150) },
    syd: { label: D(`Sydney latency`), icon: `globe`, fmt: Pm, level: Fm(60, 150) },
    origin: { label: D(`Origin load`), icon: `server`, fmt: (e) => `${Mm(e)} ${O(`req/s`)}` },
    joins: { label: D(`Joins`), icon: `network`, fmt: Y, level: Lm },
    tx: { label: D(`Transactions`), icon: `lock`, fmt: Y, level: Lm },
    schema: { label: D(`Schema`), icon: `listOrdered`, fmt: Y },
    scaleOut: {
      label: D(`Scale out writes`),
      icon: `server`,
      fmt: Y,
      level: (e) => (e === `easy` ? `good` : e === `hard` ? `bad` : `warn`),
    },
    rows: {
      label: D(`Rows read`),
      icon: `layers`,
      fmt: Y,
      level: (e) => (e === 1 ? `good` : typeof e == `number` && e > 1e3 ? `bad` : `none`),
    },
    writeCost: { label: D(`Writes per insert`), icon: `database`, fmt: Y },
    indexes: { label: D(`Indexes`), icon: `listOrdered`, fmt: Y },
    reads: { label: D(`Read capacity`), icon: `activity`, fmt: Y },
    lag: {
      label: D(`Replica lag`),
      icon: `clock`,
      fmt: Y,
      level: (e) => (e === `0 s` ? `good` : e === `—` ? `none` : `warn`),
    },
    writes: {
      label: D(`Writes`),
      icon: `database`,
      fmt: Y,
      level: (e) =>
        e === `ok` ? `good` : e === `failing` || e === `diverging` ? `bad` : e === `paused` ? `warn` : `none`,
    },
    leaders: { label: D(`Leaders`), icon: `flag`, fmt: Y, level: (e) => (e === 1 ? `good` : `bad`) },
    term: { label: D(`Term`), icon: `hash`, fmt: Y },
    canLose: { label: D(`Can lose`), icon: `heartPulse`, fmt: Y },
    redirectMs: { label: D(`Redirect time`), icon: `timer`, fmt: Pm, level: Fm(30, 150) },
    dbQps: { label: D(`Store lookups`), icon: `database`, fmt: (e) => (typeof e == `number` ? `${Mm(e)}/s` : e) },
    codeKind: {
      label: D(`Short codes`),
      icon: `hash`,
      fmt: Y,
      level: (e) => (/collides/.test(e) ? `bad` : /unique/.test(e) ? `good` : `none`),
    },
    linksKept: { label: D(`Links kept`), icon: `layers`, fmt: Y },
    feedMs: { label: D(`Feed load time`), icon: `timer`, fmt: Pm, level: Fm(200, 600) },
    readWork: {
      label: D(`Lookups per feed`),
      icon: `search`,
      fmt: Y,
      level: (e) => (e === 200 || /rebuild/.test(e) ? `warn` : e === `—` ? `none` : `good`),
    },
    fanout: {
      label: D(`Feed writes per post`),
      icon: `split`,
      fmt: Y,
      level: (e) => (e === `50,000,000` ? `bad` : `none`),
    },
    postDelay: {
      label: D(`Post reaches followers`),
      icon: `clock`,
      fmt: Y,
      level: (e) => (/min/.test(e) ? `bad` : e === `—` ? `none` : `good`),
    },
    deliverMs: {
      label: D(`Delivery time`),
      icon: `timer`,
      fmt: (e) => (e == null ? `—` : `${Math.round(e)} ${O(`ms`)}`),
      level: Fm(200, 1e3),
    },
    canLoseMsg: { label: D(`Can lose a message`), icon: `alert`, fmt: Y, level: Im },
    ordered: { label: D(`Order guaranteed`), icon: `listOrdered`, fmt: Y, level: Lm },
    crashSafe: { label: D(`Survives a crash`), icon: `shield`, fmt: Y, level: Lm },
    wps: { label: D(`Writes / second`), icon: `activity`, fmt: Y, level: (e) => (/ of /.test(e) ? `bad` : `none`) },
    diskPattern: {
      label: D(`Disk writes`),
      icon: `database`,
      fmt: Y,
      level: (e) => (e === `all sequential` ? `good` : /random/.test(e) ? `warn` : `none`),
    },
    lookupCost: { label: D(`Reads per lookup`), icon: `search`, fmt: Y },
    zoom: { label: D(`Zoom level`), icon: `zoomIn`, fmt: Y },
    dbGrowth: {
      label: D(`Database grows`),
      icon: `database`,
      fmt: Y,
      level: (e) => (/TB/.test(e) ? `bad` : /GB/.test(e) && !/\+2 GB/.test(e) ? `good` : `none`),
    },
    appTraffic: {
      label: D(`Through app servers`),
      icon: `server`,
      fmt: Y,
      level: (e) => (/small/.test(e) ? `good` : `bad`),
    },
    imgLoad: { label: D(`Photo load`), icon: `timer`, fmt: Pm, level: Fm(100, 300) },
    storeCost: { label: D(`Storage / month`), icon: `dollar`, fmt: Y },
    feedback: {
      label: D(`Feedback in`),
      icon: `timer`,
      fmt: Y,
      level: (e) => (/day|h\b|hours/.test(e) ? `bad` : /min/.test(e) && !/→/.test(e) ? `warn` : `good`),
    },
    covers: { label: D(`Tests cover`), icon: `flask`, fmt: Y },
    escaped: {
      label: D(`Bugs reaching users`),
      icon: `bug`,
      fmt: Y,
      level: (e) => (e === `rare` ? `good` : e === `fewer` ? `warn` : `bad`),
    },
    leadTime: {
      label: D(`Commit → production`),
      icon: `clock`,
      fmt: Y,
      level: (e) => (/week/.test(e) ? `bad` : /day/.test(e) ? `warn` : `good`),
    },
    failRate: {
      label: D(`Deploys that fail`),
      icon: `alert`,
      fmt: Y,
      level: (e) => (parseFloat(e) <= 5 ? `good` : parseFloat(e) <= 15 ? `warn` : `bad`),
    },
    restore: {
      label: D(`Time to restore`),
      icon: `undo`,
      fmt: Y,
      level: (e) => (/min/.test(e) ? `good` : /h/.test(e) ? `bad` : `none`),
    },
    unit: { label: D(`Building blocks`), icon: `boxes`, fmt: Y },
    output: { label: D(`You produce`), icon: `file`, fmt: Y },
    collide: { label: D(`Duplicate ids`), icon: `alert`, fmt: Y, level: Im },
    idSize: { label: D(`Id size`), icon: `hash`, fmt: Y },
    sortable: {
      label: D(`Sorted by time`),
      icon: `clock`,
      fmt: Y,
      level: (e) => (e === `yes` ? `good` : e === `no` ? `warn` : `none`),
    },
    idDep: {
      label: D(`Depends on`),
      icon: `network`,
      fmt: Y,
      level: (e) => (e === `nothing` ? `good` : /every insert|each shard/.test(e) ? `bad` : `none`),
    },
    shards: { label: D(`Shards`), icon: `layers`, fmt: Y },
    perShard: { label: D(`Writes per shard`), icon: `activity`, fmt: (e) => (typeof e == `number` ? `${Mm(e)}/s` : e) },
    hottest: {
      label: D(`Busiest shard`),
      icon: `gauge`,
      fmt: (e) => O(`{n}% of writes`, { n: Math.round(e) }),
      level: (e) => (e <= 30 ? `good` : e <= 50 ? `warn` : `bad`),
    },
    size: { label: D(`Data per shard`), icon: `database`, fmt: Y },
    nodes: { label: D(`Servers on ring`), icon: `server`, fmt: Y },
    moved: {
      label: D(`Keys moved`),
      icon: `replay`,
      fmt: Y,
      level: (e) => (e === `—` ? `none` : parseInt(e, 10) <= 30 ? `good` : `bad`),
    },
    maxShare: {
      label: D(`Biggest share`),
      icon: `gauge`,
      fmt: (e) => (typeof e == `number` ? `${Math.round(e)}%` : e),
      level: (e) => (typeof e == `number` ? (e <= 34 ? `good` : e <= 40 ? `warn` : `bad`) : `none`),
    },
    consistent: { label: D(`Consistent`), icon: `circleCheck`, fmt: Y, level: Lm },
    available: { label: D(`Available`), icon: `heartPulse`, fmt: Y, level: Lm },
    conflicts: { label: D(`Conflicts`), icon: `alert`, fmt: Y, level: (e) => (e === 0 ? `good` : `bad`) },
    trips: {
      label: D(`Round trips / screen`),
      icon: `replay`,
      fmt: Y,
      level: (e) => (e === 1 ? `good` : e > 2 ? `warn` : `none`),
    },
    payload: { label: D(`Downloaded`), icon: `activity`, fmt: Y },
    screenMs: { label: D(`Screen ready`), icon: `timer`, fmt: Pm, level: Fm(200, 500) },
    unused: {
      label: D(`Unused data`),
      icon: `layers`,
      fmt: (e) => (typeof e == `number` ? `${Math.round(e)}%` : e),
      level: (e) => (typeof e == `number` ? (e <= 10 ? `good` : e <= 50 ? `warn` : `bad`) : `none`),
    },
    respond: { label: D(`Upload response`), icon: `timer`, fmt: Pm, level: Fm(300, 2e3) },
    backlog: {
      label: D(`Backlog`),
      icon: `inbox`,
      fmt: (e) => (typeof e == `number` ? O(`{n} jobs`, { n: Mm(e) }) : e),
    },
    workers: { label: D(`Workers`), icon: `server`, fmt: Y },
    lost: { label: D(`Lost jobs`), icon: `alert`, fmt: Y, level: (e) => (e === 0 ? `good` : `bad`) },
    checkout: { label: D(`Checkout time`), icon: `cart`, fmt: Pm, level: Fm(250, 600) },
    knows: { label: D(`Order service calls`), icon: `network`, fmt: Y },
    breaks: {
      label: D(`Email outage breaks checkout`),
      icon: `mail`,
      fmt: Y,
      level: (e) => (e === `no` ? `good` : e === `yes` ? `bad` : `none`),
    },
    subs: { label: D(`Subscribers`), icon: `radio`, fmt: Y },
    delay: {
      label: D(`Message delay`),
      icon: `timer`,
      fmt: Y,
      level: (e) => (e === `never` || (/s$/.test(e) && !/ms$/.test(e)) ? `bad` : `good`),
    },
    rpm: { label: D(`Requests / user / min`), icon: `activity`, fmt: Y },
    wasted: {
      label: D(`Empty responses`),
      icon: `layers`,
      fmt: (e) => (typeof e == `number` ? `${Math.round(e)}%` : e),
      level: (e) => (typeof e == `number` ? (e <= 10 ? `good` : e <= 50 ? `warn` : `bad`) : `none`),
    },
    conns: { label: D(`Open connections`), icon: `network`, fmt: Y },
    avail: {
      label: D(`Availability`),
      icon: `heartPulse`,
      fmt: Y,
      level: (e) =>
        parseFloat(e) >= 99.99 ? `good` : parseFloat(e) >= 99.9 ? `warn` : isNaN(parseFloat(e)) ? `none` : `bad`,
    },
    downtime: { label: D(`Downtime / year`), icon: `clock`, fmt: Y },
    spofs: {
      label: D(`Single points of failure`),
      icon: `alert`,
      fmt: Y,
      level: (e) => (e === 0 ? `good` : typeof e == `number` ? `bad` : `none`),
    },
    survives: {
      label: D(`Survives losing`),
      icon: `shield`,
      fmt: Y,
      level: (e) => (e === `nothing` ? `bad` : e === `a zone` || e === `a region` ? `good` : `warn`),
    },
    abuser: {
      label: D(`Runaway script`),
      icon: `bot`,
      fmt: (e) => (typeof e == `number` ? `${Mm(e)} ${O(`req/s`)}` : e),
    },
    served: {
      label: D(`Real users served`),
      icon: `users`,
      fmt: (e) => `${Math.round(e)}%`,
      level: (e) => (e >= 99 ? `good` : e >= 90 ? `warn` : `bad`),
    },
    apiCpu: {
      label: D(`API CPU`),
      icon: `cpu`,
      fmt: (e) => `${Math.round(e)}%`,
      level: (e) => (e < 70 ? `good` : e < 88 ? `warn` : `bad`),
    },
    limited: { label: D(`Rejected (429)`), icon: `ban`, fmt: (e) => (typeof e == `number` ? `${Mm(e)}/s` : e) },
    success: {
      label: D(`Checkouts OK`),
      icon: `cart`,
      fmt: (e) => `${Math.round(e)}%`,
      level: (e) => (e >= 99 ? `good` : e >= 90 ? `warn` : `bad`),
    },
    payLoad: {
      label: D(`Load on payments`),
      icon: `creditCard`,
      fmt: Y,
      level: (e) => (e === `1×` ? `good` : /^[2-9]/.test(e) ? `bad` : `warn`),
    },
    threads: { label: D(`Order threads busy`), icon: `cpu`, fmt: Y, level: (e) => (/^200/.test(e) ? `bad` : `good`) },
    detect: {
      label: D(`Time to notice`),
      icon: `siren`,
      fmt: Y,
      level: (e) => (/min|s$/.test(e) && !/h/.test(e) ? `good` : e === `—` ? `none` : `bad`),
    },
    locate: {
      label: D(`Time to find cause`),
      icon: `search`,
      fmt: Y,
      level: (e) => (/min/.test(e) ? `good` : e === `—` ? `none` : `bad`),
    },
    signals: { label: D(`Signals`), icon: `activity`, fmt: Y },
    seatsLeft: { label: D(`Seats left`), icon: `ticket`, fmt: Y },
    sold: { label: D(`Tickets sold`), icon: `ticket`, fmt: Y },
    oversold: { label: D(`Oversold`), icon: `alert`, fmt: Y, level: Im },
    lockWait: { label: D(`Ben waits`), icon: `hourglass`, fmt: Pm, level: Fm(50, 500) },
    deploys: { label: D(`Deploys / day`), icon: `rocket`, fmt: Y },
    blast: {
      label: D(`A bug takes down`),
      icon: `bug`,
      fmt: Y,
      level: (e) => (e === `whole site` ? `bad` : e === `one feature` ? `good` : `none`),
    },
    hops: { label: D(`Network hops / page`), icon: `network`, fmt: Y },
    opsCost: {
      label: D(`Ops overhead`),
      icon: `settings`,
      fmt: Y,
      level: (e) => (e === `low` ? `good` : e === `high` ? `warn` : `none`),
    },
    deadCalls: {
      label: D(`Calls to dead instances`),
      icon: `alert`,
      fmt: (e) => (typeof e == `number` ? `${e}%` : e),
      level: (e) => (e === 0 ? `good` : typeof e == `number` ? `bad` : `none`),
    },
    instances: { label: D(`Payments instances`), icon: `server`, fmt: Y },
    lookup: { label: D(`How orders finds payments`), icon: `signpost`, fmt: Y },
    allOrNothing: { label: D(`Trips all-or-nothing`), icon: `circleCheck`, fmt: Y, level: Lm },
    blocked: {
      label: D(`Locks held waiting`),
      icon: `lock`,
      fmt: Y,
      level: (e) => (e === `none` ? `good` : e === `—` ? `none` : `bad`),
    },
    coord: { label: D(`Coordination`), icon: `workflow`, fmt: Y },
    freshness: {
      label: D(`Results age`),
      icon: `clock`,
      fmt: Y,
      level: (e) => (/s$/.test(e) && !/ms/.test(e) ? `good` : /h|day/.test(e) ? `warn` : `none`),
    },
    prodLoad: {
      label: D(`Production DB load`),
      icon: `database`,
      fmt: (e) => `${Math.round(e)}%`,
      level: (e) => (e < 60 ? `good` : e < 85 ? `warn` : `bad`),
    },
    eventsDay: { label: D(`Events / day`), icon: `activity`, fmt: Y },
    exact: { label: D(`Counts exact`), icon: `sigma`, fmt: Y, level: Lm },
    leak: {
      label: D(`If the user table leaks`),
      icon: `alert`,
      fmt: Y,
      level: (e) => (e === `nothing usable` ? `good` : e === `all passwords` ? `bad` : `warn`),
    },
    stuffing: {
      label: D(`Stolen-password logins`),
      icon: `bot`,
      fmt: (e) => (typeof e == `number` ? O(`{n}% succeed`, { n: gr(+e.toFixed(2)) }) : e),
      level: (e) => (typeof e == `number` ? (e === 0 ? `good` : e < 1 ? `warn` : `bad`) : `none`),
    },
    mfa: { label: D(`Second factor`), icon: `smartphone`, fmt: Y, level: Lm },
    exposed: { label: D(`Others’ data exposed`), icon: `eye`, fmt: Y, level: Im },
    checks: { label: D(`Permission checks`), icon: `shield`, fmt: Y },
    privilege: {
      label: D(`Service access`),
      icon: `key`,
      fmt: Y,
      level: (e) => (e === `everything` ? `bad` : e === `least privilege` ? `good` : `none`),
    },
    inTransit: { label: D(`Encrypted in transit`), icon: `lock`, fmt: Y, level: Lm },
    atRest: { label: D(`Encrypted at rest`), icon: `database`, fmt: Y, level: Lm },
    secrets: {
      label: D(`Secrets live in`),
      icon: `key`,
      fmt: Y,
      level: (e) => (e === `source code` ? `bad` : e === `secrets manager` ? `good` : `none`),
    },
    users: { label: D(`Users`), icon: `users`, fmt: Mm },
    rps: { label: D(`Requests / s`), icon: `activity`, fmt: Mm },
    p95: {
      label: D(`p95 latency`),
      icon: `timer`,
      fmt: (e) => (e == null ? O(`timeout`) : e >= 1e3 ? Nm(e) : `${Math.round(e)} ${O(`ms`)}`),
      level: (e) => (e == null ? `bad` : e <= 250 ? `good` : e <= 800 ? `warn` : `bad`),
    },
    errors: {
      label: D(`Errors`),
      icon: `alert`,
      fmt: (e) => `${Math.round(e)}%`,
      level: (e) => (e < 0.5 ? `good` : e < 5 ? `warn` : `bad`),
    },
    cost: {
      label: D(`Cost / month`),
      icon: `dollar`,
      fmt: (e) =>
        gr(e, { style: `currency`, currency: `USD`, currencyDisplay: `narrowSymbol`, maximumFractionDigits: 0 }),
    },
    healthy: {
      label: D(`Healthy servers`),
      icon: `heartPulse`,
      fmt: (e) => e,
      level: (e) => (/^(\d+) \/ \1$/.test(e) ? `good` : `warn`),
    },
  },
  zm = {
    get(e, t) {
      try {
        return JSON.parse(localStorage.getItem(`sdt:${e}`)) ?? t;
      } catch {
        return t;
      }
    },
    set(e, t) {
      try {
        localStorage.setItem(`sdt:${e}`, JSON.stringify(t));
      } catch {}
    },
  },
  X = {
    lessonId: null,
    step: 0,
    done: new Set(zm.get(`done`, [])),
    open: new Set(),
    metrics: {},
    recent: zm.get(`recent`, []),
    progressOpen: zm.get(`progressOpen`, !1),
    reveal: null,
  },
  Z = (e) => document.querySelector(e);

document.querySelector(`#app`).innerHTML = `
  <div class="window">
    <header class="topbar">
      <button class="menu-btn" id="menu-btn" type="button" data-t-aria="Open the course menu" aria-label="Open the course menu" aria-expanded="false" aria-controls="sidebar">${i(`menu`, { size: 19, stroke: 2.2 })}</button>
      <a class="brand" href="#/" aria-label="System Design — home">
        <svg class="logo" width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M16 10.6V15.4M8.2 19.4V15.4H23.8V18.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
          <rect x="9" y="2.4" width="14" height="8.6" rx="2.6" fill="#fcd4ad" stroke="currentColor" stroke-width="1.8"/>
          <rect x="2" y="19.4" width="12.4" height="9" rx="2.6" fill="#a9c5e8" stroke="currentColor" stroke-width="1.8"/>
          <path d="M18 20.4V27.2A5.8 2.2 0 0 0 29.6 27.2V20.4Z" fill="#cbbae6"/>
          <ellipse cx="23.8" cy="20.4" rx="5.8" ry="2.2" fill="#ece4f6"/>
          <path d="M18 20.4V27.2A5.8 2.2 0 0 0 29.6 27.2V20.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
          <ellipse cx="23.8" cy="20.4" rx="5.8" ry="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/>
        </svg>
        <span class="brand__name">System <span>Design</span></span>
      </a>
      <nav class="nav">
        ${km.map((e) => `<button class="nav__item ${e.active ? `btn-pop is-active` : ``}" type="button" data-nav="${e.label}">${i(e.icon, { size: 17 })}<span data-t="${e.label}">${e.label}</span></button>`).join(``)}
      </nav>
      <button class="search" id="search-open" type="button" data-t-aria="Search the course" aria-label="Search the course" aria-keyshortcuts="${Op === `⌘K` ? `Meta+K` : `Control+K`}">
        ${i(`search`, { size: 16, stroke: 2 })}
        <span class="search__hint" data-t="Search lessons & concepts…">Search lessons & concepts…</span>
        <kbd>${Op}</kbd>
      </button>
      <div class="lang">
        <button class="lang__btn" id="lang-btn" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="Language: English">
          ${i(`globe`, { size: 16, stroke: 2 })}<span class="lang__code">EN</span>${i(`chevronDown`, { size: 14, stroke: 2.2, cls: `lang__chev` })}
        </button>
        <div class="lang__menu" id="lang-menu" role="menu" data-t-aria="Language" aria-label="Language" hidden>
          <div class="lang__head" data-t="Language">Language</div>
          <div class="lang__grid">
            ${Dm.map(
              (
                e,
              ) => `<button class="lang__item ${e.id === `en` ? `is-on` : ``}" type="button" role="menuitemradio" aria-checked="${e.id === `en`}" data-lang="${e.id}">
                <span class="lang__tile">${e.id === `en` ? i(`check`, { size: 14, stroke: 3 }) : e.code}</span>
                <span class="lang__names"><b dir="auto" lang="${e.id}">${e.native}</b><span data-t="${e.english}">${e.english}</span></span>
              </button>`,
            ).join(``)}
          </div>
        </div>
      </div>
      <button class="theme-btn" id="theme-btn" type="button"></button>
      <a class="credit" href="https://x.com/DilumSanjaya" target="_blank" rel="noopener" data-t-title="Dilum Sanjaya on X" title="Dilum Sanjaya on X">
        <span class="credit__x" aria-hidden="true"><svg width="13" height="13" viewBox="0 0 24 24"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></span>
        <span class="credit__text"><small data-t="designed by">designed by</small><b><span>@DilumSanjaya</span></b></span>
      </a>
    </header>

    <div class="body">
      <aside class="sidebar" id="sidebar" data-t-aria="Course" aria-label="Course">
        <nav class="drawer-nav">
          ${km.map((e) => `<button class="nav__item ${e.active ? `btn-pop is-active` : ``}" type="button" data-nav="${e.label}">${i(e.icon, { size: 16 })}<span data-t="${e.label}">${e.label}</span></button>`).join(``)}
        </nav>
        <div class="tree-root">
          <svg width="22" height="18" viewBox="0 0 20 16" aria-hidden="true"><path d="M1 3a2 2 0 0 1 2-2h4.3l2 2.2H17a2 2 0 0 1 2 2V13a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2Z" fill="currentColor"/></svg>
          <span data-t="Course">Course</span>
          <span class="tree-root__meta" data-t="{n} lessons" data-n="${c.length}">${c.length} lessons</span>
          <button class="drawer-close" id="drawer-close" type="button" data-t-aria="Close the course menu" aria-label="Close the course menu">${i(`close`, { size: 18, stroke: 2.2 })}</button>
        </div>
        <nav class="course" id="course"></nav>
        <section class="card progress" id="progress"></section>
        <div class="drawer-foot">
          <button class="lang__btn" id="lang-btn-2" type="button" aria-haspopup="menu" aria-label="Language: English">${i(`globe`, { size: 16, stroke: 2 })}<span class="lang__code">English</span></button>
          <a class="credit" href="https://x.com/DilumSanjaya" target="_blank" rel="noopener" data-t-title="Dilum Sanjaya on X" title="Dilum Sanjaya on X">
        <span class="credit__x" aria-hidden="true"><svg width="13" height="13" viewBox="0 0 24 24"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></span>
        <span class="credit__text"><small data-t="designed by">designed by</small><b><span>@DilumSanjaya</span></b></span>
      </a>
        </div>
      </aside>
      <div class="drawer-backdrop" id="drawer-backdrop"></div>

      <main class="sheet">
        <div class="lesson-head" id="head"></div>
        <section class="card stage">
          <div class="stage__hud" id="hud"></div>
          <div class="stage__tools">
            <button class="tool tool--fit" id="fit" data-t-title="Back to the whole diagram (0)" title="Back to the whole diagram (0)" hidden>${i(`zoomOut`, { size: 15, stroke: 2 })}<span data-t="Fit">Fit</span></button>
            <button class="tool" id="replay" data-t-title="Replay this step (R)" title="Replay this step (R)">${i(`replay`, { size: 15, stroke: 2 })}<span data-t="Replay">Replay</span></button>
            <button class="tool" id="pause" title="Pause traffic (Space)">${i(`pause`, { size: 15, stroke: 2 })}<span>Pause</span></button>
            <button class="tool tool--expand" id="expand" title="Full screen" aria-label="Show the diagram full screen">${i(`expand`, { size: 15, stroke: 2 })}</button>
          </div>
          <div class="stage__canvas" id="canvas"></div>
          <div class="stage__legend" id="legend"></div>
        </section>
        <section class="card timeline" id="timeline"></section>
      </main>

      <aside class="rail">
        <section class="card guide" id="guide"></section>
        <section class="card goals" id="goals"></section>
      </aside>
    </div>

  </div>`;

var Q = new ap(Z(`#canvas`));

Q.onCards = (e) => document.documentElement.classList.toggle(`cards-inline`, !e);

var Bm = (e) =>
  X.done.has(e)
    ? i(`circleCheck`, { size: 16, stroke: 2, cls: `lesson__mark lesson__mark--done` })
    : i(nf[e] ? `file` : `lock`, { size: 15, stroke: 1.5, cls: `lesson__mark` });

function Vm() {
  ((Z(`#course`).innerHTML = s
    .map(
      (e) => `
      <section class="mod" data-mod="${e.id}">
        <button class="mod__head" data-mod="${e.id}" aria-expanded="false">
          ${i(`chevronRight`, { size: 15, stroke: 2.2, cls: `mod__chev` })}
          ${r(e.color)}
          <span class="mod__title" title="${O(e.title)}">${e.num}. ${O(e.title)}</span>
          <span class="mod__count"></span>
        </button>
        <div class="mod__body"><div class="mod__clip">
          <ul class="mod__lessons">
            ${e.lessons
              .map((e) => {
                let t = !!nf[e.id],
                  n = `<span class="lesson__markbox">${Bm(e.id)}</span><span class="lesson__title" title="${O(e.title)}">${O(e.title)}</span>`;
                return `<li class="lesson ${t ? `` : `is-soon`}" data-lesson="${e.id}">
                  ${t ? `<a href="#/${e.id}/1">${n}</a>` : `<span title="${O(`Coming soon`)}">${n}</span>`}
                </li>`;
              })
              .join(``)}
          </ul>
        </div></div>
      </section>`,
    )
    .join(``)),
    (Z(`#progress`).innerHTML = `
    <button class="progress__head" type="button" aria-expanded="false" aria-controls="progress-body">
      <span class="eyebrow">${O(`Progress`)}</span>
      <span class="progress__pct"></span>
      ${i(`chevronRight`, { size: 14, stroke: 2.2, cls: `progress__chev` })}
    </button>
    <div class="progress__body" id="progress-body"><div class="progress__clip">
      <div class="bar"><span></span></div>
      <ul class="progress__list">
        ${s.map((e) => `<li data-mod="${e.id}"><span class="check">${i(`check`, { size: 11, stroke: 3 })}</span><span class="progress__label">${O(e.title)}</span><span class="progress__count"></span></li>`).join(``)}
      </ul>
    </div></div>`));
}

function Hm() {
  for (let e of s) {
    let t = Z(`#course .mod[data-mod="${e.id}"]`),
      n = X.open.has(e.id);
    (t.classList.toggle(`is-open`, n), t.querySelector(`.mod__head`).setAttribute(`aria-expanded`, n));
    let r = e.lessons.filter((e) => X.done.has(e.id)).length;
    t.querySelector(`.mod__count`).textContent = `${r}/${e.lessons.length}`;
    for (let n of e.lessons) {
      let e = t.querySelector(`.lesson[data-lesson="${n.id}"]`),
        r = n.id === X.lessonId;
      (e.classList.toggle(`is-current`, r), e.querySelector(`a`)?.classList.toggle(`btn-pop`, r));
      let i = X.done.has(n.id);
      e.dataset.done !== String(i) &&
        ((e.dataset.done = i), (e.querySelector(`.lesson__markbox`).innerHTML = Bm(n.id)));
    }
  }
  let e = c.length,
    t = Math.round((X.done.size / e) * 100),
    n = Z(`#progress`);
  (n.classList.toggle(`is-open`, X.progressOpen),
    n.querySelector(`.progress__head`).setAttribute(`aria-expanded`, X.progressOpen),
    (n.querySelector(`.progress__pct`).textContent = `${X.done.size} / ${e}`),
    (n.querySelector(`.bar span`).style.width = `${Math.max(t, 2)}%`));
  for (let e of s) {
    let t = n.querySelector(`li[data-mod="${e.id}"]`),
      r = e.lessons.filter((e) => X.done.has(e.id)).length,
      i = r === e.lessons.length,
      a = t.querySelector(`.check`);
    (a.classList.toggle(`is-on`, i),
      a.classList.toggle(`is-part`, !i && r > 0),
      (t.querySelector(`.progress__count`).textContent = `${r}/${e.lessons.length}`));
  }
}

function Um(e, t) {
  let n = 0;
  for (let r = e; r && r !== t; r = r.offsetParent) n += r.offsetTop;
  return n;
}

var Wm = 0;

function Gm(e, t = !1) {
  let n = l(e);
  if (!n) return;
  (!X.open.has(n.module.id) || X.open.size > 1) && ((X.open = new Set([n.module.id])), Hm());
  let r = Z(`#course`),
    i = r.querySelector(`.lesson[data-lesson="${e}"]`);
  cancelAnimationFrame(Wm);
  let a = r.scrollTop,
    o = performance.now(),
    s = () => {
      let e = Um(i, r),
        n = r.scrollHeight - r.clientHeight,
        o = (e) => Math.max(0, Math.min(n, e));
      return t
        ? o(e - 6)
        : e >= a + 4 && e + i.offsetHeight <= a + r.clientHeight - 4
          ? a
          : o(e < a ? e - 6 : e + i.offsetHeight - r.clientHeight + 10);
    },
    c = (e) => {
      let t = Math.min(1, (e - o) / 640),
        n = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      ((r.scrollTop = a + (s() - a) * n), t < 1 && (Wm = requestAnimationFrame(c)));
    };
  Wm = requestAnimationFrame(c);
}

(Vm(),
  Z(`#course`).addEventListener(`click`, (e) => {
    let t = e.target.closest(`.mod__head`);
    if (!t) return;
    let n = t.dataset.mod;
    ((X.open = X.open.has(n) ? new Set() : new Set([n])), Hm());
  }),
  Z(`#course`).addEventListener(`wheel`, () => cancelAnimationFrame(Wm), { passive: !0 }),
  Z(`#progress`).addEventListener(`click`, (e) => {
    e.target.closest(`.progress__head`) &&
      ((X.progressOpen = !X.progressOpen), zm.set(`progressOpen`, X.progressOpen), Hm());
  }));

var Km = { beginner: D(`Beginner`), intermediate: D(`Intermediate`), advanced: D(`Advanced`) };

function qm(e, t) {
  ((Z(`#head`).innerHTML = `
    <div class="crumb">${t.module.num}. ${O(t.module.title)} <span>/</span> ${O(`Lesson {n} of {total}`, { n: t.index, total: t.of })}</div>
    <div class="lesson-head__row">
      <h1 class="title">${e.title}</h1>
      <div class="tags">
        <span class="tag tag--sand">${i(`clock`, { size: 13, stroke: 2 })}${O(`{n} min`, { n: e.minutes })}</span>
        <span class="tag tag--mint">${i(`signal`, { size: 13, stroke: 2 })}${O(Km[e.level] || e.level)}</span>
        <span class="tag tag--violet">${i(`listOrdered`, { size: 13, stroke: 2 })}${O(`{n} steps`, { n: e.steps.length })}</span>
      </div>
    </div>
    <p class="subtitle" title="${e.summary.replace(/"/g, `&quot;`)}">${e.summary}</p>`),
    Ym());
}

function Jm(e, t) {
  if (!e) return;
  e.style.fontSize = ``;
  let n = e.scrollWidth / e.clientWidth;
  if (!(n > 1.002)) return;
  let r = parseFloat(getComputedStyle(e).fontSize);
  e.style.fontSize = `${(r * Math.max(t, 1 / n) - 0.05).toFixed(2)}px`;
}

function Ym() {
  (Jm(Z(`#head .title`), 0.8), Jm(Z(`#head .subtitle`), 0.88));
}

function Xm(e) {
  Z(`#legend`).innerHTML = e.legend
    .map((e) => {
      let [t, n] = Array.isArray(e) ? e : [e, O(jm[e][1])];
      return `<span>${jm[t][0]}${n}</span>`;
    })
    .join(``);
}

function Zm(e) {
  let t = e.steps.length;
  Z(`#timeline`).innerHTML = `
    <div class="timeline__head">
      <span class="eyebrow">${O(`In this lesson`)}</span>
      <span class="timeline__count" id="tl-count"></span>
    </div>
    <div class="timeline__track" style="--n:${t}">
      <div class="timeline__rail"><span id="tl-fill"></span></div>
      <ol class="timeline__steps">
        ${e.steps
          .map(
            (e, t) => `<li><button data-step="${t}" title="${e.title}">
              <span class="timeline__dot chapter-dot--${o[e.chapter].tone}">${t + 1}</span>
              <span class="timeline__label">${e.short}</span>
            </button></li>`,
          )
          .join(``)}
      </ol>
    </div>`;
}

function Qm(e, t) {
  let n = e.steps.length;
  (document.querySelectorAll(`.timeline__steps li`).forEach((e, n) => {
    (e.classList.toggle(`is-current`, n === t), e.classList.toggle(`is-done`, n < t));
  }),
    (Z(`#tl-fill`).style.width = `${(t / (n - 1)) * 100}%`),
    (Z(`#tl-count`).textContent = O(`Step {n} of {total}`, { n: t + 1, total: n })),
    $m());
}

function $m() {
  let e = document.querySelector(`.timeline__steps`);
  if (!e) return;
  let t = e.clientWidth / Math.max(1, e.children.length);
  Z(`#timeline`).classList.toggle(`is-tight`, t > 0 && t < 70);
}

Z(`#timeline`).addEventListener(`click`, (e) => {
  let t = e.target.closest(`[data-step]`);
  t && ch(X.lessonId, +t.dataset.step);
});

var eh = (e) => {
  let t = e.startsWith(`+`) ? `add` : e.startsWith(`−`) || e.startsWith(`-`) ? `del` : `mod`;
  return `<li class="chg chg--${t}"><b>${{ add: `+`, del: `−`, mod: `~` }[t]}</b><span>${e.slice(2)}</span></li>`;
};

function th(e) {
  let t = Object.values(e.scene.entities).find((e) => e.type === `panel`);
  if (!t) return ``;
  let n = Oi.panel({ ...ki.panel, ...t, x: 0, y: 0, z: 0, dx: 0, dy: 0, lift: 0 }),
    { w: r, h: i } = n.size;
  return `<svg viewBox="-2 -2 ${r + 6} ${i + 8}" width="${r + 6}" role="img" aria-label="${t.title.replace(/"/g, `&quot;`)}">${pf(n.over)}</svg>`;
}

var nh = (e) => {
    let t = th(e);
    return t ? `<figure class="guide__card">${t}</figure>` : ``;
  },
  rh = /^<(p|ul|ol|table|div|figure|pre|h\d)\b/i;

function ih(e, t) {
  let n = e.steps[t],
    r = e.steps.length,
    a = o[n.chapter],
    s = t === r - 1,
    c = u(e.id),
    l = c && nf[c.id],
    d,
    f = c ? O(c.title) : ``;
  d = s
    ? l
      ? f.length <= 15
        ? O(`Next: {title}`, { title: f })
        : f
      : O(`Finish lesson`)
    : O(`Next: {title}`, { title: e.steps[t + 1].short });
  let p = n.callout
      ? `<div class="callout callout--${n.callout.kind}">
         <div class="callout__icon">${i(Am[n.callout.kind].icon, { size: 16, stroke: 2 })}</div>
         <div><div class="callout__title">${O(Am[n.callout.kind].title)}</div><p>${n.callout.text}</p></div>
       </div>`
      : ``,
    m = n.changes?.length
      ? `<div class="changes"><div class="eyebrow">${O(`What changed`)}</div><ul>${n.changes.map(eh).join(``)}</ul></div>`
      : ``;
  ((Z(`#guide`).innerHTML = `
    <div class="guide__meta">
      <span class="eyebrow">${O(`Step {n} / {total}`, { n: t + 1, total: r })}</span>
      <div class="guide__meta-end"><span class="chapter chapter--${a.tone}">${O(a.label)}</span></div>
    </div>
    <div class="guide__content">
      <h2 class="guide__title">${n.title}</h2>
      <div class="guide__body">${n.body.map((e) => (rh.test(e) ? e : `<p>${e}</p>`)).join(``)}</div>
      ${nh(n)}
      ${p}
      ${m}
    </div>
    <div class="guide__nav">
      <button class="btn-ghost" id="back" ${t === 0 ? `disabled` : ``}>${i(`arrowLeft`, { size: 15, stroke: 2.2 })}${O(`Back`)}</button>
      <button class="btn-pop btn-next${d.length > 21 ? ` is-long` : ``}" id="next" title="${s && l ? O(`Next lesson: {title}`, { title: f }) : ``}"><span class="btn-next__label">${d}</span>${i(s && !l ? `check` : `arrowRight`, { size: 15, stroke: 2.2 })}</button>
    </div>
    <div class="guide__hint">${i(`keyboard`, { size: 14, stroke: 1.8 })}<span><kbd>←</kbd> <kbd>→</kbd> ${O(`step`)} · <kbd>R</kbd> ${O(`replay`)} · <kbd>Space</kbd> ${O(`pause`)}</span></div>`),
    im && Z(`#guide .guide__meta-end`).append(jh),
    (Z(`#back`).onclick = () => ch(e.id, t - 1)),
    (Z(`#next`).onclick = () => {
      s ? l && ch(c.id, 0) : ch(e.id, t + 1);
    }),
    Z(`#goals`)
      .querySelectorAll(`li`)
      .forEach((n, r) => {
        let i = t >= e.goals[r].step;
        (n.classList.toggle(`is-hit`, i), n.querySelector(`.check`).classList.toggle(`is-on`, i));
      }));
}

function ah(e) {
  Z(`#goals`).innerHTML = `
    <div class="eyebrow">${O(`You’ll learn`)}</div>
    <ul>${e.goals.map((e) => `<li><span class="check">${i(`check`, { size: 11, stroke: 3 })}</span>${e.text}</li>`).join(``)}</ul>`;
}

function oh(e) {
  ((Z(`#hud`).innerHTML = e.metrics
    .map(
      (e) => `<div class="chip" data-k="${e}">
        <span class="chip__label">${i(Rm[e].icon, { size: 12, stroke: 2 })}${O(Rm[e].label)}</span>
        <span class="chip__value">–</span>
      </div>`,
    )
    .join(``)),
    (X.metrics = {}));
}

function sh(e, t, n) {
  for (let r of e.metrics) {
    let i = Rm[r],
      a = (t) => (typeof t == `string` && e.t ? e.t(t) : i.fmt(t)),
      o = document.querySelector(`.chip[data-k="${r}"]`),
      s = o.querySelector(`.chip__value`),
      c = t[r],
      l = X.metrics[r];
    ((o.dataset.level = i.level ? i.level(c) : `none`), (X.metrics[r] = c));
    let u = l !== void 0 && l !== c;
    u && n && (o.classList.remove(`is-changed`), o.offsetWidth, o.classList.add(`is-changed`));
    let d = o.offsetWidth;
    ((o.style.width = ``), (s.textContent = a(c)));
    let f = o.offsetWidth,
      p = n && typeof l == `number` && typeof c == `number` && l !== c;
    if (!n || (!p && d === f)) {
      o.anim = null;
      continue;
    }
    (p ? (s.textContent = a(l)) : u && (s.classList.remove(`is-swap`), s.offsetWidth, s.classList.add(`is-swap`)),
      (o.style.width = `${d}px`));
    let m = (o.anim = {}),
      h = performance.now(),
      g = p ? 900 : 480,
      _ = (e) => {
        if (o.anim !== m) return;
        let t = Math.min(1, (e - h) / g),
          n = 1 - (1 - t) ** 3;
        (p && (s.textContent = i.fmt(l + (c - l) * n)),
          (o.style.width = `${d + (f - d) * n}px`),
          t < 1 ? requestAnimationFrame(_) : ((o.style.width = ``), (s.textContent = a(c))));
      };
    requestAnimationFrame(_);
  }
}

function ch(e, t) {
  location.hash = `#/${e}/${t + 1}`;
}

function lh() {
  let e = /^#\/([\w-]+)\/(\d+)$/.exec(location.hash);
  if (e && nf[e[1]]) {
    let t = nf[e[1]].steps.length;
    return { lessonId: e[1], step: Math.max(0, Math.min(t - 1, e[2] - 1)) };
  }
  let t = zm.get(`last`, null);
  return t && nf[t.lessonId] ? t : { lessonId: c.find((e) => nf[e.id]).id, step: 0 };
}

var uh = null,
  dh = (e) => Dp(nf[e]);

function fh() {
  let { lessonId: e, step: t } = lh();
  if (!wp(e)) {
    Tp(e).then(() => lh().lessonId === e && fh());
    return;
  }
  let n = dh(e),
    r = l(e),
    i = e !== X.lessonId,
    a = X.step;
  if (
    ((X.lessonId = e),
    (X.step = t),
    zm.set(`last`, { lessonId: e, step: t }),
    (X.recent = [{ lessonId: e, step: t }, ...X.recent.filter((t) => t.lessonId !== e)].slice(0, 8)),
    zm.set(`recent`, X.recent),
    t === n.steps.length - 1 && !X.done.has(e) && (X.done.add(e), zm.set(`done`, [...X.done])),
    i)
  ) {
    ((X.open = new Set([r.module.id])), qm(n, r), Xm(n), Zm(n), oh(n), ah(n));
    for (let e of [Z(`#head`), Z(`#legend`), Z(`#timeline`), Z(`#hud`), Z(`#goals`)])
      (e.classList.remove(`is-fresh`), e.offsetWidth, e.classList.add(`is-fresh`));
    (Q.clear(), Q.frame(n.steps.map((e) => e.scene)), Q.goTo(n.steps[t].scene));
  } else t !== a && Q.goTo(n.steps[t].scene);
  (Hm(), X.reveal ? Gm(e, !0) : i && Gm(e, !1), (X.reveal = null), Qm(n, t));
  let o = (i || a == null ? 0 : Math.sign(t - a)) * (cr() ? -1 : 1),
    s = o ? Z(`#guide .guide__content`) : null,
    c = s && s.cloneNode(!0),
    d = s && {
      top: s.offsetTop,
      left: s.offsetLeft,
      width: s.offsetWidth,
      height: s.offsetHeight,
      scroll: s.scrollTop,
    };
  (Z(`#guide`)
    .querySelectorAll(`.guide__ghost`)
    .forEach((e) => e.remove()),
    ih(n, t),
    sh(n, n.steps[t].metrics, !i));
  let f = Z(`#guide .guide__content`);
  (f.style.setProperty(`--slide`, `${o * 36}px`), f.classList.remove(`is-in`), f.offsetWidth, f.classList.add(`is-in`));
  let p = Z(`#guide .guide__meta .chapter`);
  (o && uh !== n.steps[t].chapter && (p.style.setProperty(`--slide`, `${o * 14}px`), p.classList.add(`is-in`)),
    (uh = n.steps[t].chapter),
    c &&
      ((c.className = `guide__content guide__ghost`),
      (c.style.cssText = `top:${d.top}px;left:${d.left}px;width:${d.width}px;height:${d.height}px;--slide:${-o * 36}px`),
      Z(`#guide`).appendChild(c),
      (c.scrollTop = d.scroll),
      setTimeout(() => c.remove(), 200)),
    (document.title = `${n.title} · System Design`),
    Gh());
  let m = u(e);
  m && nf[m.id] && Tp(m.id);
}

window.addEventListener(`hashchange`, fh);

var ph = {
    Practice: D(`Practice is coming soon`),
    "Design Lab": D(`Design Lab is coming soon`),
    Cheatsheets: D(`Cheatsheets are coming soon`),
  },
  mh = document.createElement(`div`);

((mh.className = `toast`),
  mh.setAttribute(`role`, `status`),
  mh.setAttribute(`aria-live`, `polite`),
  document.querySelector(`.window`).appendChild(mh));

var hh = 0;

function gh(e, t = `sparkles`) {
  ((mh.innerHTML = `
    <span class="toast__icon">${i(t, { size: 16, stroke: 2 })}</span>
    <b class="toast__text">${e}</b>`),
    mh.classList.remove(`is-on`),
    mh.offsetWidth,
    mh.classList.add(`is-on`),
    clearTimeout(hh),
    (hh = setTimeout(() => mh.classList.remove(`is-on`), 2800)));
}

document.querySelector(`.topbar`).addEventListener(`click`, (e) => {
  let t = e.target.closest(`[data-nav]`);
  if (!t || t.classList.contains(`is-active`)) return;
  let n = km.find((e) => e.label === t.dataset.nav);
  gh(O(ph[t.dataset.nav] || D(`{name} is coming soon`), { name: O(t.dataset.nav) }), n ? n.icon : `sparkles`);
});

var _h = Z(`#theme-btn`),
  vh = () => (document.documentElement.dataset.theme === `dark` ? `dark` : `light`);

function yh() {
  let e = vh() === `dark`;
  ((_h.innerHTML = i(e ? `sun` : `moon`, { size: 16, stroke: 2 })),
    _h.setAttribute(`aria-label`, O(e ? `Switch to light theme` : `Switch to dark theme`)),
    (_h.title = O(e ? `Light theme` : `Dark theme`)));
}

function bh() {
  document
    .querySelector(`meta[name="theme-color"]`)
    ?.setAttribute(
      `content`,
      getComputedStyle(document.documentElement).getPropertyValue(`--paper`).trim() || `#f4ebe0`,
    );
}

function xh(e) {
  ((document.documentElement.dataset.theme = e), zm.set(`theme`, e), bh(), Q.retheme(), yh());
  let t = Z(`#guide .guide__content .guide__card`);
  t && (t.innerHTML = th(dh(X.lessonId).steps[X.step]));
}

(_h.addEventListener(`click`, () => {
  let e = vh() === `dark` ? `light` : `dark`,
    t = window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;
  if (!document.startViewTransition || t) {
    xh(e);
    return;
  }
  let n = _h.getBoundingClientRect(),
    r = n.left + n.width / 2,
    i = n.top + n.height / 2,
    a = Math.hypot(Math.max(r, innerWidth - r), Math.max(i, innerHeight - i));
  document
    .startViewTransition(() => xh(e))
    .ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${r}px ${i}px)`, `circle(${a}px at ${r}px ${i}px)`] },
        { duration: 560, easing: `cubic-bezier(0.4, 0, 0.2, 1)`, pseudoElement: `::view-transition-new(root)` },
      );
    });
}),
  yh(),
  bh());

var Sh = Z(`#lang-btn`),
  Ch = Z(`#lang-menu`),
  wh = 0;

function Th(e) {
  (e !== !Ch.hidden || Ch.classList.contains(`is-leaving`)) &&
    (clearTimeout(wh),
    Sh.setAttribute(`aria-expanded`, e),
    Sh.classList.toggle(`is-open`, e),
    e
      ? ((Ch.hidden = !1),
        Ch.classList.remove(`is-leaving`),
        Ch.offsetWidth,
        Ch.classList.add(`is-open`),
        Ch.querySelector(`.lang__item.is-on`)?.focus({ preventScroll: !0 }))
      : (Ch.classList.remove(`is-open`),
        Ch.classList.add(`is-leaving`),
        (wh = setTimeout(() => {
          ((Ch.hidden = !0), Ch.classList.remove(`is-leaving`));
        }, 160))));
}

var Eh = () => !Ch.hidden && Ch.classList.contains(`is-open`);

(Sh.addEventListener(`click`, () => Th(!Eh())),
  Ch.addEventListener(`click`, (e) => {
    let t = e.target.closest(`[data-lang]`);
    if (!t) return;
    (Th(!1), Sh.focus({ preventScroll: !0 }));
    let n = t.dataset.lang;
    bp.includes(n) ? dg(n) : gh(O(`{name} is coming soon`, { name: Om(n).native }), `globe`);
  }),
  document.addEventListener(`mousedown`, (e) => {
    Eh() && !e.target.closest(`.lang, #lang-btn-2`) && Th(!1);
  }),
  Ch.addEventListener(`keydown`, (e) => {
    let t = [...Ch.querySelectorAll(`.lang__item`)],
      n = t.indexOf(document.activeElement),
      r = Math.ceil(t.length / 2),
      i = cr() ? -r : r,
      a = { ArrowDown: n + 1, ArrowUp: n - 1, ArrowRight: n + i, ArrowLeft: n - i }[e.key];
    if (e.key === `Escape`) (Th(!1), Sh.focus({ preventScroll: !0 }));
    else if (a !== void 0 && t[a]) t[a].focus();
    else return;
    (e.preventDefault(), e.stopPropagation());
  }));

var Dh = nm({
  getState: () => ({ lessonId: X.lessonId, step: X.step, done: X.done, recent: X.recent }),
  lessons: () => c.filter((e) => nf[e.id]).map((e) => ({ meta: e, lesson: dh(e.id) })),
  prepare: () => Ep(c.filter((e) => nf[e.id]).map((e) => e.id)),
  onPick: (e, t) => {
    location.hash === t ? Gm(e, !0) : (X.reveal = e);
  },
});

Z(`#search-open`).addEventListener(`click`, () => Dh.open());

function Oh() {
  let e = dh(X.lessonId),
    t = e.steps[X.step - 1];
  (t ? Q.goTo(t.scene, { instant: !0 }) : Q.clear(), Q.goTo(e.steps[X.step].scene));
}

function kh() {
  ((Z(`#pause`).innerHTML = Q.paused
    ? `${i(`play`, { size: 15, stroke: 2 })}<span>${O(`Play`)}</span>`
    : `${i(`pause`, { size: 15, stroke: 2 })}<span>${O(`Pause`)}</span>`),
    (Z(`#pause`).title = Q.paused ? O(`Play traffic (Space)`) : O(`Pause traffic (Space)`)),
    Z(`#pause`).classList.toggle(`is-on`, Q.paused));
}

function Ah() {
  ((Q.paused = !Q.paused), kh());
}

((Z(`#replay`).onclick = Oh),
  (Z(`#pause`).onclick = Ah),
  window.addEventListener(`keydown`, (e) => {
    if (Dh.isOpen() || Eh() || Zh() || e.target.closest(`input, textarea`)) return;
    let t = nf[X.lessonId],
      [n, r] = cr() ? [`ArrowLeft`, `ArrowRight`] : [`ArrowRight`, `ArrowLeft`];
    e.key === n && X.step < t.steps.length - 1
      ? ch(X.lessonId, X.step + 1)
      : e.key === r && X.step > 0
        ? ch(X.lessonId, X.step - 1)
        : e.key === `r` || e.key === `R`
          ? Oh()
          : e.key === `0`
            ? Q.fit()
            : e.key === ` ` && (e.preventDefault(), Ah());
  }));

var $ = { on: im && zm.get(`speak`, !1), voices: zm.get(`voices`, {}), waiting: !1 },
  jh = document.createElement(`div`);

((jh.className = `speak`),
  (jh.innerHTML = `
  <button class="speak__btn" type="button" aria-pressed="false"></button>
  <button class="speak__voice" type="button" aria-haspopup="menu" aria-expanded="false"></button>
  <div class="voice-menu" role="menu" hidden></div>`));

var Mh = jh.querySelector(`.speak__btn`),
  Nh = jh.querySelector(`.speak__voice`),
  Ph = jh.querySelector(`.voice-menu`),
  Fh = (e) => String(e).replace(/[&<>"]/g, (e) => ({ "&": `&amp;`, "<": `&lt;`, ">": `&gt;`, '"': `&quot;` })[e]),
  Ih = () => or().split(`-u-`)[0],
  Lh = () => fm(ar(), Ih());

function Rh() {
  let e = Lh();
  return e.find((e) => e.voiceURI === $.voices[ar()]) || e[0] || null;
}

var zh = ``;

function Bh() {
  if (!im) return;
  let e = $.on && ym() === `paused`;
  (jh.classList.toggle(`is-paused`, e), Z(`#guide`).classList.toggle(`is-paused`, e));
  let t = `${$.on}|${e}|${ar()}`;
  if (t === zh) return;
  zh = t;
  let n = $.on ? O(`Stop reading`) : O(`Read aloud`);
  ((Mh.innerHTML = i(e ? `pause` : $.on ? `volume2` : `volumeX`, { size: 14, stroke: 2 })),
    Mh.classList.toggle(`is-on`, $.on),
    Mh.setAttribute(`aria-pressed`, $.on),
    Mh.setAttribute(`aria-label`, n),
    (Mh.title = `${n} (L) · ${O(`Pause`)} / ${O(`Play`)} (P)`),
    (Nh.innerHTML = i(`chevronDown`, { size: 12, stroke: 2.4, cls: `speak__chev` })),
    Nh.setAttribute(`aria-label`, O(`Choose a voice`)),
    (Nh.title = O(`Choose a voice`)),
    Ph.setAttribute(`aria-label`, O(`Voice`)));
}

var Vh = null;

function Hh(e) {
  if (
    (Vh?.classList.remove(`is-reading`),
    (Vh = e && e.isConnected ? e : null),
    jh.classList.toggle(`is-speaking`, !!e),
    !Vh)
  )
    return;
  Vh.classList.add(`is-reading`);
  let t = Z(`#guide .guide__content`);
  if (!t || t.scrollHeight <= t.clientHeight + 1) return;
  let n = Um(Vh, t),
    r = Vh.offsetHeight;
  if (n < t.scrollTop || n + r > t.scrollTop + t.clientHeight) {
    let e = window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;
    t.scrollTo({ top: Math.max(0, n - 18), behavior: e ? `auto` : `smooth` });
  }
}

function Uh() {
  let e = Z(`#guide .guide__content`);
  if (!e) return [];
  let t = (e) => {
      if (!e) return ``;
      let t = e.cloneNode(!0);
      return (
        t.querySelectorAll(`sup`).forEach((e) => e.remove()),
        t.querySelectorAll(`br`).forEach((e) => e.replaceWith(` `)),
        t.textContent.trim()
      );
    },
    n = [],
    r = e.querySelector(`.guide__title`);
  r && n.push({ el: r, text: t(r) });
  for (let r of e.querySelectorAll(`.guide__body > *`))
    if (r.matches(`ul, ol`)) for (let e of r.children) n.push({ el: e, text: t(e) });
    else if (r.matches(`table`))
      for (let e of r.querySelectorAll(`tbody tr`)) {
        let [r, ...i] = [...e.cells].map(t).filter(Boolean);
        r && n.push({ el: e, text: i.length ? `${r}: ${i.join(`, `)}` : r });
      }
    else n.push({ el: r, text: t(r) });
  let i = e.querySelector(`.callout`);
  return (
    i && n.push({ el: i, text: `${t(i.querySelector(`.callout__title`))}: ${t(i.querySelector(`p`))}` }),
    n.filter((e) => e.text)
  );
}

function Wh(e, t = !1) {
  (t && Hh(null),
    Sm(
      e,
      {
        voice: Rh(),
        lang: Ih(),
        onBlock: (e) => {
          (Hh(e), Bh());
        },
        onDone: () => {
          (Hh(null), Bh());
        },
        onBlocked: qh,
      },
      { paused: t },
    ),
    Bh());
}

function Gh() {
  $.on && !$.waiting && Wh(Uh(), ym() === `paused`);
}

function Kh() {
  if (!$.on) return Jh(!0);
  let e = ym();
  (e === `speaking` ? wm() : e === `paused` ? Tm() : Wh(Uh()), Bh());
}

function qh() {
  if ((Hh(null), $.waiting)) return;
  $.waiting = !0;
  let e = (t) => {
    (window.removeEventListener(`click`, e, !0),
      window.removeEventListener(`keydown`, e, !0),
      ($.waiting = !1),
      (t.type === `keydown` && [`KeyL`, `KeyP`].includes(t.code)) || Gh());
  };
  (window.addEventListener(`click`, e, !0), window.addEventListener(`keydown`, e, !0));
}

function Jh(e) {
  (($.on = e), zm.set(`speak`, e), Bh(), e ? (($.waiting = !1), Gh()) : (xm(), Hh(null), Bh()));
}

function Yh() {
  let e = Lh(),
    t = Rh(),
    n = e
      .map((e) => {
        let n = e === t;
        return `<button class="voice-menu__item ${n ? `is-on` : ``}" type="button" role="menuitemradio" aria-checked="${n}" data-voice="${Fh(e.voiceURI)}">
        <span class="voice-menu__tick">${n ? i(`check`, { size: 12, stroke: 3 }) : ``}</span>
        <span class="voice-menu__names"><b dir="auto">${Fh(e.name)}</b><span>${Fh(e.lang.replace(/_/g, `-`))} · ${e.localService ? O(`on this device`) : O(`online`)}</span></span>
      </button>`;
      })
      .join(``);
  Ph.innerHTML = `
    <div class="voice-menu__head">${O(`Voice`)}</div>
    ${e.length ? `<div class="voice-menu__list">${n}</div>` : `<p class="voice-menu__empty">${O(`No voice for this language on this device. Your system’s speech settings can add one.`)}</p>`}
    ${e.some((e) => !e.localService) ? `<p class="voice-menu__note">${O(`Online voices send the text to their provider to be spoken.`)}</p>` : ``}`;
}

var Xh = 0,
  Zh = () => !Ph.hidden && Ph.classList.contains(`is-open`);

function Qh(e) {
  e !== Zh() &&
    (clearTimeout(Xh),
    Nh.setAttribute(`aria-expanded`, e),
    e
      ? (Yh(),
        (Ph.hidden = !1),
        Ph.classList.remove(`is-leaving`),
        Ph.offsetWidth,
        Ph.classList.add(`is-open`),
        (Ph.querySelector(`.voice-menu__item.is-on`) || Ph.querySelector(`.voice-menu__item`))?.focus({
          preventScroll: !0,
        }))
      : (Ph.classList.remove(`is-open`),
        Ph.classList.add(`is-leaving`),
        (Xh = setTimeout(() => {
          ((Ph.hidden = !0), Ph.classList.remove(`is-leaving`));
        }, 160))));
}

im &&
  (Mh.addEventListener(`click`, () => Jh(!$.on)),
  Nh.addEventListener(`click`, () => Qh(!Zh())),
  Ph.addEventListener(`click`, (e) => {
    let t = e.target.closest(`[data-voice]`);
    if (t) {
      if (
        (($.voices = { ...$.voices, [ar()]: t.dataset.voice }),
        zm.set(`voices`, $.voices),
        Qh(!1),
        Nh.focus({ preventScroll: !0 }),
        Em({ voice: Rh() }))
      )
        Bh();
      else if ($.on) Gh();
      else {
        let e = Uh()[0];
        e && Wh([e]);
      }
    }
  }),
  Ph.addEventListener(`keydown`, (e) => {
    let t = [...Ph.querySelectorAll(`.voice-menu__item`)],
      n = t.indexOf(document.activeElement);
    if (e.key === `Escape`) (Qh(!1), Nh.focus({ preventScroll: !0 }));
    else if (e.key === `ArrowDown` && t[n + 1]) t[n + 1].focus();
    else if (e.key === `ArrowUp` && t[n - 1]) t[n - 1].focus();
    else return;
    (e.preventDefault(), e.stopPropagation());
  }),
  document.addEventListener(`mousedown`, (e) => {
    Zh() && !jh.contains(e.target) && Qh(!1);
  }),
  cm(() => {
    Zh() && Yh();
  }),
  window.addEventListener(`keydown`, (e) => {
    e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      Dh.isOpen() ||
      Eh() ||
      Zh() ||
      e.target.closest(`input, textarea`) ||
      (e.code === `KeyL` || e.key === `l` || e.key === `L`
        ? Jh(!$.on)
        : (e.code === `KeyP` || e.key === `p` || e.key === `P`) && Kh());
  }),
  Bh());

var $h = { w: 1672, h: 920 },
  eg = document.querySelector(`.window`),
  tg = (e, t) => (e >= 1200 && t >= 560 ? `desktop` : e >= 960 && t >= 600 ? `tablet` : `stack`);

function ng() {
  let e = tg(window.innerWidth, window.innerHeight);
  if (((document.documentElement.dataset.layout = e), e === `desktop`)) {
    let e = Math.min(1, window.innerWidth / $h.w, window.innerHeight / $h.h);
    ((eg.style.zoom = e),
      (eg.style.width = `${window.innerWidth / e}px`),
      (eg.style.height = `${window.innerHeight / e}px`),
      ig(!1),
      og(!1));
  } else ((eg.style.zoom = ``), (eg.style.width = ``), (eg.style.height = ``));
  ($m(), Ym(), Q.refit());
}

var rg = Z(`#menu-btn`);

function ig(e) {
  e !== document.documentElement.classList.contains(`is-drawer`) &&
    (document.documentElement.classList.toggle(`is-drawer`, e),
    rg.setAttribute(`aria-expanded`, e),
    e
      ? (Gm(X.lessonId, !1), setTimeout(() => Z(`#drawer-close`).focus({ preventScroll: !0 }), 50))
      : document.activeElement && Z(`#sidebar`).contains(document.activeElement) && rg.focus({ preventScroll: !0 }));
}

(rg.addEventListener(`click`, () => ig(!0)),
  Z(`#drawer-close`).addEventListener(`click`, () => ig(!1)),
  Z(`#drawer-backdrop`).addEventListener(`click`, () => ig(!1)),
  window.addEventListener(`hashchange`, () => ig(!1)),
  window.addEventListener(`keydown`, (e) => {
    e.key === `Escape` && document.documentElement.classList.contains(`is-drawer`) && !Eh() && ig(!1);
  }),
  Z(`#sidebar`).addEventListener(`click`, (e) => {
    let t = e.target.closest(`[data-nav]`);
    if (!t || t.classList.contains(`is-active`)) return;
    let n = km.find((e) => e.label === t.dataset.nav);
    gh(O(ph[t.dataset.nav] || D(`{name} is coming soon`), { name: O(t.dataset.nav) }), n ? n.icon : `sparkles`);
  }),
  Z(`#lang-btn-2`).addEventListener(`click`, () => {
    (ig(!1), Th(!0));
  }));

var ag = Z(`#expand`);

function og(e) {
  let t = Z(`.stage`);
  t.classList.contains(`is-full`) !== e &&
    (t.classList.toggle(`is-full`, e), document.documentElement.classList.toggle(`has-full`, e), sg());
}

function sg() {
  let e = Z(`.stage`).classList.contains(`is-full`);
  ((ag.innerHTML = i(e ? `collapse` : `expand`, { size: 15, stroke: 2 })),
    (ag.title = O(e ? `Exit full screen` : `Full screen`)),
    ag.setAttribute(`aria-label`, O(e ? `Exit full screen` : `Show the diagram full screen`)));
}

(ag.addEventListener(`click`, () => og(!Z(`.stage`).classList.contains(`is-full`))),
  window.addEventListener(`keydown`, (e) => {
    e.key === `Escape` && Z(`.stage`).classList.contains(`is-full`) && og(!1);
  }),
  (Q.onSwipe = (e) => {
    let t = nf[X.lessonId],
      n = X.step + e * (cr() ? -1 : 1);
    n >= 0 && n < t.steps.length && ch(X.lessonId, n);
  }));

var cg = Z(`#fit`);

((Q.onView = (e) => {
  cg.hidden = !e;
}),
  cg.addEventListener(`click`, () => Q.fit()),
  ng(),
  window.addEventListener(`resize`, ng));

function lg() {
  for (let e of document.querySelectorAll(`[data-t]`))
    e.textContent = O(e.dataset.t, e.dataset.n ? { n: e.dataset.n } : void 0);
  for (let e of document.querySelectorAll(`[data-t-aria]`)) e.setAttribute(`aria-label`, O(e.dataset.tAria));
  for (let e of document.querySelectorAll(`[data-t-title]`)) e.title = O(e.dataset.tTitle);
  (ug(), yh(), kh(), sg(), Bh());
}

function ug() {
  let e = Om(ar());
  ((Z(`#lang-btn .lang__code`).textContent = e.code), (Z(`#lang-btn-2 .lang__code`).textContent = e.native));
  for (let t of [Z(`#lang-btn`), Z(`#lang-btn-2`)])
    t.setAttribute(`aria-label`, O(`Language: {name}`, { name: e.native }));
  for (let t of Ch.querySelectorAll(`.lang__item`)) {
    let n = t.dataset.lang === e.id;
    (t.classList.toggle(`is-on`, n),
      t.setAttribute(`aria-checked`, n),
      (t.querySelector(`.lang__tile`).innerHTML = n ? i(`check`, { size: 14, stroke: 3 }) : Om(t.dataset.lang).code));
  }
}

async function dg(e) {
  e !== ar() &&
    (im && Qh(!1),
    zm.set(`lang`, e),
    await Cp(e),
    await Tp(X.lessonId),
    lg(),
    Vm(),
    Dh.reset(),
    (X.lessonId = null),
    fh());
}

function fg() {
  let e = new URLSearchParams(location.search).get(`lang`);
  if (e) {
    zm.set(`lang`, e);
    let t = new URL(location.href);
    (t.searchParams.delete(`lang`), history.replaceState(null, ``, t.pathname + t.search + t.hash));
  }
  return zm.get(`lang`, null) || document.documentElement.dataset.startLang || `en`;
}

async function pg() {
  let e = fg();
  if (e !== `en` && bp.includes(e))
    try {
      (await Cp(e), await Tp(lh().lessonId), lg(), Vm(), Dh.reset());
    } catch {
      await Cp(`en`);
    }
  (document.documentElement.removeAttribute(`data-lang-pending`), fh());
}

pg();
