'use strict'
// OpenTV: playlists and their daily health, filters, the programme guide and the information panel.

const $ = (id) => document.getElementById(id)

// Builds an element. Text children become text nodes, so playlist data is never parsed as HTML.
function h(tag, props = {}, ...kids) {
  const n = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue
    if (k === 'class') n.className = v
    else if (k === 'dataset') Object.assign(n.dataset, v)
    else if (k.startsWith('on')) n[k] = v
    else n.setAttribute(k, v === true ? '' : v)
  }
  n.append(...kids.flat().filter((k) => k != null && k !== false))
  return n
}

const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem('open-tv:' + k)
      return v == null ? d : JSON.parse(v)
    } catch {
      return d
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('open-tv:' + k, JSON.stringify(v))
    } catch {}
  },
}

const today = () => TVData.dayKey()
const fmt = (n) => n.toLocaleString()
const clock = (t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true })
const failText = (e) => (e instanceof TypeError ? 'Could not be downloaded: offline, or the server blocks other websites.' : e.message)

const API = 'https://iptv-org.github.io/api/'
const ISSUES = 'https://github.com/jagadeeshshetty/jagadeeshshetty.github.io/issues/new'
// shortcut: one fixed Radio Browser server; if it goes away, pick one from https://all.api.radio-browser.info/json/servers
const RADIO = 'https://de1.api.radio-browser.info/json/stations/search?hidebroken=true&order=clickcount&reverse=true'
const BUILTIN = [
  { id: 'iptv-org', name: 'iptv-org · Worldwide', url: 'https://iptv-org.github.io/iptv/index.m3u' },
  { id: 'free-tv', name: 'Free-TV · Worldwide', url: 'https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8' },
  { id: 'radio-browser', name: 'Radio Browser · Radio', url: `${RADIO}&limit=3000`, kind: 'radio' },
  // Famelack's open dataset (MIT). Webcams are YouTube embeds.
  ...[['tv', 'TV'], ['radio', 'Radio'], ['webcams', 'Webcams']].map(([k, label]) => ({
    id: `famelack-${k}`, name: `Famelack · ${label}`, kind: `famelack-${k}`,
    url: `https://raw.githubusercontent.com/famelack/famelack-data/main/${k}/categories/all.json`,
  })),
]
// Free guides for the free streaming services (Pluto TV, Samsung TV Plus, Plex, Roku) by Matt Huisman, per country.
const SERVICE_GUIDES = [['PlutoTV', 'Pluto TV'], ['SamsungTVPlus', 'Samsung TV Plus'], ['Plex', 'Plex']]
const countryGuideUrl = (cc) => `https://epg.pw/xmltv/epg_${cc}.xml.gz`

const regionNames = (() => {
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' })
  } catch {
    return null
  }
})()
function countryName(cc) {
  try {
    return (regionNames && regionNames.of(cc)) || cc
  } catch {
    return cc
  }
}

const tv = {
  playlists: [], // { id, name, url, builtin, off, history, status, error, channels }
  channels: [], // every channel of the playlists that are on and working, one per stream URL
  view: [], // channels after filters, in guide order
  byName: new Map(),
  byTvg: new Map(),
  filters: Object.assign({ kind: '', country: '', state: '', lang: '', group: '', q: '', hideDown: false }, store.get('filters', {})),
  health: store.get('health', {}), // stream URL -> [day, 1 working | 0 not, checked at]
  guides: store.get('guides', []), // XMLTV URLs the user added
  guideState: new Map(), // url -> { label, cc, custom, status, error, data, matched }
  epg: new Map(), // stream URL -> programmes
  meta: null, // { feeds, langs, subs } from the iptv-org API
  selected: null, // { ch, prog }
  playing: null,
}

// Forget results older than 30 days.
{
  const cutoff = TVData.dayKey(new Date(Date.now() - 30 * 864e5))
  for (const [url, r] of Object.entries(tv.health)) if (!Array.isArray(r) || r[0] < cutoff) delete tv.health[url]
}

// ---------------------------------------------------------------- status

function status(c) {
  const r = tv.health[c.url]
  return !r ? 'unknown' : r[1] ? 'ok' : 'down'
}

function statusText(c) {
  const r = tv.health[c.url]
  if (!r) return 'Not checked yet'
  const when = r[0] === today() ? `today at ${clock(r[2])}` : `on ${r[0]}`
  return `${r[1] ? 'Working' : 'Not working'} · checked ${when}`
}

function setHealth(c, ok) {
  tv.health[c.url] = [today(), ok ? 1 : 0, Date.now()]
  dirty()
}

// ---------------------------------------------------------------- playlists

function initPlaylists() {
  const saved = store.get('playlists', [])
  const byId = new Map(saved.map((p) => [p.id, p]))
  const keep = (p) => (p ? { off: !!p.off, history: p.history || {} } : {})
  tv.playlists = [
    ...BUILTIN.map((b) => ({ ...b, builtin: true, off: false, history: {}, ...keep(byId.get(b.id)) })),
    ...saved.filter((p) => !p.builtin && TVData.isHttp(p.url)),
  ].map((p) => ({ ...p, status: 'loading', error: '', channels: [] }))
}

function savePlaylists() {
  const cutoff = TVData.dayKey(new Date(Date.now() - 14 * 864e5))
  store.set(
    'playlists',
    tv.playlists.map(({ id, name, url, builtin, off, history }) => ({
      id, name, url, builtin, off,
      history: Object.fromEntries(Object.entries(history).filter(([d]) => d >= cutoff)),
    })),
  )
}

async function loadPlaylist(pl) {
  pl.status = 'loading'
  pl.error = ''
  renderPlaylists()
  try {
    const res = await fetch(pl.url, { cache: 'no-cache' })
    if (!res.ok) throw new Error(`The server answered ${res.status}.`)
    const channels =
      pl.kind === 'radio' ? (await res.json()).map(TVData.fromRadioBrowser).filter(Boolean)
      : pl.kind?.startsWith('famelack-') ? (await res.json()).map((it) => TVData.fromFamelack(it, pl.kind.slice(9))).filter(Boolean)
      : TVData.parseM3U(await res.text()).channels
    if (!channels.length) throw new Error('It has no channels a browser can play.')
    pl.channels = channels
    pl.status = 'ok'
    pl.radioCountries = new Set()
  } catch (e) {
    pl.channels = []
    pl.status = 'down'
    pl.error = failText(e)
  }
  rebuild()
}

function plStats(pl) {
  const t = today()
  let ok = 0, down = 0, checked = 0
  for (const c of pl.channels) {
    const r = tv.health[c.url]
    if (!r) continue
    if (r[0] === t) checked++
    r[1] ? ok++ : down++
  }
  return { total: pl.channels.length, ok, down, checked }
}

// A playlist is down today if it could not be downloaded, or every channel was checked and none works.
const plDown = (pl, st = plStats(pl)) => pl.status === 'down' || (st.total > 0 && st.checked === st.total && st.ok === 0)

function rebuild() {
  const seen = new Map()
  for (const pl of tv.playlists) {
    if (pl.off || pl.status !== 'ok' || plDown(pl)) continue
    for (const c of pl.channels) {
      if (TVBlocked.length && TVData.isBlocked(c.url, TVBlocked)) continue
      const have = seen.get(c.url)
      if (have) have.sources.includes(pl.name) || have.sources.push(pl.name)
      else {
        c.sources = [pl.name]
        seen.set(c.url, c)
      }
    }
  }
  tv.channels = [...seen.values()]
  tv.byName = new Map()
  tv.byTvg = new Map()
  const add = (map, k, c) => k && (map.get(k) || map.set(k, []).get(k)).push(c)
  tv.channels.forEach((c, i) => {
    c.num = i + 1
    c.kind = c.groups.includes('Webcams') ? 'webcam' : c.radio || c.groups.includes('Radio') ? 'radio' : 'tv'
    enrich(c)
    add(tv.byName, TVData.normName(c.name), c)
    add(tv.byTvg, c.tvgId.toLowerCase(), c)
    add(tv.byTvg, c.tvgId.split('@')[0].toLowerCase(), c)
  })
  matchGuides()
  buildFilterOptions()
  applyFilters()
  renderPlaylists()
  if (tv.selected && !seen.has(tv.selected.ch.url) && tv.selected.ch !== tv.playing) tv.selected = null
  restoreLast()
}

function renderPlaylists() {
  const list = $('playlists')
  if (list.contains(document.activeElement)) return // don't pull a control out from under the user
  const days = [...Array(7)].map((_, i) => TVData.dayKey(new Date(Date.now() - (6 - i) * 864e5)))
  list.replaceChildren(
    ...tv.playlists.map((pl) => {
      const st = plStats(pl)
      const down = pl.status !== 'loading' && plDown(pl, st)
      if (pl.status !== 'loading') pl.history[today()] = { up: !down, total: st.total, ok: st.ok }
      const line =
        pl.status === 'loading' ? 'Downloading…'
        : down ? pl.error || 'No channel works today.'
        : `${fmt(st.ok)} working · ${fmt(st.down)} not · ${Math.floor((st.checked / st.total) * 100)}% checked today`
      return h(
        'li',
        { class: `pl${down ? ' is-down' : ''}${pl.off ? ' is-off' : ''}${pl.status === 'loading' ? ' is-loading' : ''}` },
        h(
          'label',
          { class: 'pl-main' },
          h('input', {
            type: 'checkbox',
            class: 'switch',
            checked: !pl.off && !down,
            disabled: down,
            'aria-label': `Show channels from ${pl.name}`,
            onchange: (e) => {
              pl.off = !e.target.checked
              savePlaylists()
              rebuild()
            },
          }),
          h('span', { class: 'pl-name' }, pl.name, h('small', {}, `${fmt(st.total)} ${/radio/.test(pl.kind) ? 'stations' : pl.kind === 'famelack-webcams' ? 'webcams' : 'channels'} · ${new URL(pl.url).host}`)),
        ),
        h('p', { class: 'pl-line' }, line),
        h('span', { class: 'meter' }, h('i', { class: 'm-ok', style: `width:${st.total ? (st.ok / st.total) * 100 : 0}%` }), h('i', { class: 'm-down', style: `width:${st.total ? (st.down / st.total) * 100 : 0}%` })),
        h(
          'div',
          { class: 'pl-foot' },
          h(
            'span',
            { class: 'days', title: 'Last 7 days' },
            days.map((d) => {
              const r = pl.history[d]
              return h('i', { class: r ? (r.up ? 'up' : 'down') : '', title: `${d}: ${r ? (r.up ? `working, ${fmt(r.ok)} of ${fmt(r.total)} channels` : 'not working') : 'not checked'}` })
            }),
          ),
          h('button', { class: 'link-btn', type: 'button', onclick: () => recheck(pl) }, 'Check again'),
          !pl.builtin &&
            h('button', {
              class: 'link-btn danger',
              type: 'button',
              onclick: () => {
                tv.playlists = tv.playlists.filter((p) => p !== pl)
                savePlaylists()
                rebuild()
              },
            }, 'Remove'),
        ),
      )
    }),
  )
  savePlaylists()
}

// Download it again and check every channel again, today's results included.
function recheck(pl) {
  const t = today()
  for (const c of pl.channels) if (tv.health[c.url] && tv.health[c.url][0] === t) delete tv.health[c.url]
  checks.viewAt = checks.allAt = 0
  loadPlaylist(pl).then(pump)
}

// ---------------------------------------------------------------- daily stream checks

const nativeHls = !!document.createElement('video').canPlayType('application/vnd.apple.mpegurl')
const checks = { active: 0, inFlight: new Set(), viewAt: 0, allAt: 0 }

const due = (c) => {
  const r = tv.health[c.url]
  return (!r || r[0] !== today()) && !checks.inFlight.has(c.url)
}

// What the guide shows first, then everything else.
function nextDue() {
  for (; checks.viewAt < tv.view.length; checks.viewAt++) if (due(tv.view[checks.viewAt])) return tv.view[checks.viewAt++]
  for (; checks.allAt < tv.channels.length; checks.allAt++) if (due(tv.channels[checks.allAt])) return tv.channels[checks.allAt++]
}

function pump() {
  const max = tv.playing ? 3 : 6 // leave bandwidth for what is playing
  while (checks.active < max) {
    const c = nextDue()
    if (!c) return
    checks.active++
    checks.inFlight.add(c.url)
    probe(c.url)
      .then((ok) => tv.playing !== c && setHealth(c, ok)) // what plays decides for itself
      .finally(() => {
        checks.active--
        checks.inFlight.delete(c.url)
        pump()
      })
  }
}

// Works = it answers this page with a playlist or media. Reads only the first bytes.
async function probe(url) {
  const yt = TVData.youtubeId(url)
  // shortcut: oEmbed only says the video exists and may be embedded, not that the live stream is on; the player records the real outcome.
  if (yt) return fetch(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${yt}`).then((r) => r.ok, () => false)
  url = TVData.upgrade(url, location.protocol)
  const isHls = /m3u8/i.test(url)
  const ac = new AbortController()
  const timer = setTimeout(() => ac.abort(), 10000)
  try {
    const res = await fetch(url, { signal: ac.signal, cache: 'no-store', referrerPolicy: 'no-referrer' })
    if (!res.ok || !res.body) return false
    const reader = res.body.getReader()
    const { value } = await reader.read()
    reader.cancel().catch(() => {})
    const head = new TextDecoder().decode((value || new Uint8Array()).slice(0, 64)).trimStart()
    if (isHls || /mpegurl/i.test(res.headers.get('content-type') || '')) return head.startsWith('#EXTM3U')
    return !!value
  } catch (e) {
    if (ac.signal.aborted || (isHls && !nativeHls)) return false
    // Plain audio and video (and Safari's own HLS) play without CORS: there, reaching the server is enough.
    try {
      await fetch(url, { mode: 'no-cors', signal: ac.signal, cache: 'no-store' })
      return true
    } catch {
      return false
    }
  } finally {
    clearTimeout(timer)
  }
}

// Results arrive many times a second: redraw at most once a second.
let dirtyTimer = 0
let lastSave = 0
function dirty() {
  if (dirtyTimer) return
  dirtyTimer = setTimeout(() => {
    dirtyTimer = 0
    if (Date.now() - lastSave > 5000) {
      store.set('health', tv.health)
      lastSave = Date.now()
    }
    refreshRows()
    renderMeter()
    renderInfo()
    // a playlist whose last channel just failed goes down: take its channels out
    if (tv.playlists.some((pl) => pl.status === 'ok' && !pl.off && plDown(pl) && pl.channels.some((c) => tv.channels.includes(c)))) rebuild()
    else renderPlaylists()
  }, 1000)
}
addEventListener('pagehide', () => store.set('health', tv.health))

// The channels of the chosen kind (TV, radio, webcams), or all of them.
const inKind = () => (tv.filters.kind ? tv.channels.filter((c) => c.kind === tv.filters.kind) : tv.channels)

function renderMeter() {
  const t = today()
  const list = inKind()
  let ok = 0, down = 0
  for (const c of list) {
    const r = tv.health[c.url]
    if (r && r[0] === t) r[1] ? ok++ : down++
  }
  const n = list.length || 1
  document.querySelector('.hm-ok').style.width = `${(ok / n) * 100}%`
  document.querySelector('.hm-down').style.width = `${(down / n) * 100}%`
  $('hm-text').textContent = `${fmt(ok)} working · ${fmt(down)} not · ${Math.floor(((ok + down) / n) * 100)}% checked`
}

// ---------------------------------------------------------------- country, state and language data

async function loadMeta() {
  try {
    const get = (n) => fetch(API + n + '.json').then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
    const [feeds, langs, subs] = await Promise.all([get('feeds'), get('languages'), get('subdivisions')])
    const meta = { feeds: new Map(), langs: new Map(langs.map((l) => [l.code, l.name])), subs: new Map(subs.map((s) => [s.code, s.name])) }
    for (const f of feeds) {
      const v = {
        langs: (f.languages || []).map((code) => meta.langs.get(code) || code),
        states: (f.broadcast_area || []).filter((a) => a.startsWith('s/')).map((a) => a.slice(2)),
      }
      meta.feeds.set(`${f.channel}@${f.id}`, v)
      if (f.is_main) meta.feeds.set(f.channel, v)
    }
    tv.meta = meta
    $('meta-note').hidden = true
    for (const c of tv.channels) enrich(c)
    buildFilterOptions()
    applyFilters()
  } catch {
    $('meta-note').textContent = 'State and language data could not be loaded. Filtering by country and category still works.'
  }
}

function enrich(c) {
  if (!tv.meta || c.enriched || !c.tvgId) return
  c.enriched = true
  const f = tv.meta.feeds.get(c.tvgId) || tv.meta.feeds.get(c.tvgId.split('@')[0])
  if (!f) return
  if (!c.langs.length) c.langs = f.langs
  c.states = f.states
  if (!c.country && c.states[0]) c.country = c.states[0].slice(0, 2)
}

const stateName = (code) => (tv.meta && tv.meta.subs.get(code)) || code

// ---------------------------------------------------------------- filters

function fillSelect(sel, all, entries, value) {
  if (value && !entries.some(([v]) => v === value)) entries.unshift([value, tv.meta ? `${value} (0)` : value])
  sel.replaceChildren(new Option(all, ''), ...entries.map(([v, label]) => new Option(label, v)))
  sel.value = value
}

function buildFilterOptions() {
  const f = tv.filters
  const count = (list, keys) => {
    const m = new Map()
    for (const c of list) for (const k of keys(c)) m.set(k, (m.get(k) || 0) + 1)
    return [...m]
  }
  const all = inKind()
  const inCountry = f.country ? all.filter((c) => c.country === f.country) : all
  const byLabel = (a, b) => collator.compare(a[1], b[1])

  const kinds = new Map(count(tv.channels, (c) => [c.kind]))
  for (const b of document.querySelectorAll('.kind')) {
    b.setAttribute('aria-pressed', String(b.dataset.kind === f.kind))
    b.querySelector('small').textContent = fmt(kinds.get(b.dataset.kind) || 0)
  }

  const countries = count(all, (c) => (c.country ? [c.country] : []))
    .map(([cc, n]) => [cc, `${countryName(cc)} (${fmt(n)})`, TVData.flag(cc)])
    .sort(byLabel)
    .map(([cc, label, fl]) => [cc, `${fl} ${label}`.trim()])
  fillSelect($('f-country'), `All countries (${fmt(all.length)})`, countries, f.country)

  const states = count(inCountry, (c) => c.states.filter((s) => !f.country || s.startsWith(f.country + '-')))
    .map(([s, n]) => [s, `${stateName(s)} (${fmt(n)})`])
    .sort(byLabel)
  fillSelect($('f-state'), states.length ? 'All states and regions' : tv.meta ? 'No state data here' : 'Loading…', states, f.state)
  $('f-state').disabled = !states.length

  const langs = count(inCountry, (c) => c.langs).map(([l, n]) => [l, `${l} (${fmt(n)})`]).sort(byLabel)
  fillSelect($('f-lang'), 'All languages', langs, f.lang)

  const groups = count(inCountry, (c) => c.groups).map(([g, n]) => [g, `${g} (${fmt(n)})`]).sort(byLabel)
  fillSelect($('f-group'), 'All categories', groups, f.group)

  $('f-hide-down').checked = f.hideDown
  $('search').value = f.q
}

const rank = { ok: 0, unknown: 1, down: 2 }
function applyFilters() {
  const f = tv.filters
  const q = f.q.trim().toLowerCase()
  tv.view = tv.channels.filter(
    (c) =>
      (!f.kind || c.kind === f.kind) &&
      (!f.country || c.country === f.country) &&
      (!f.state || c.states.includes(f.state)) &&
      (!f.lang || c.langs.includes(f.lang)) &&
      (!f.group || c.groups.includes(f.group)) &&
      (!q || c.name.toLowerCase().includes(q) || c.groups.some((g) => g.toLowerCase().includes(q))) &&
      (!f.hideDown || status(c) !== 'down'),
  )
  // Working channels first. Order is fixed until the filters change, so rows don't jump as checks finish.
  tv.view.sort((a, b) => rank[status(a)] - rank[status(b)] || collator.compare(a.name, b.name))
  store.set('filters', f)
  $('epg-count').textContent = `${fmt(tv.view.length)} channel${tv.view.length === 1 ? '' : 's'}`
  if (f.country) {
    loadCountryGuide(f.country)
    loadRadioCountry(f.country)
  }
  $('epg-scroll').scrollTop = 0
  renderGrid(true)
  renderMeter()
  checks.viewAt = 0
  pump()
}

function onFilter(key, value) {
  tv.filters[key] = value
  if (key === 'country') tv.filters.state = tv.filters.lang = tv.filters.group = ''
  if (key === 'kind') tv.filters.group = '' // categories differ per kind
  buildFilterOptions()
  applyFilters()
}

// ---------------------------------------------------------------- guide data (XMLTV)

function loadCountryGuide(cc) {
  const where = `${TVData.flag(cc)} ${countryName(cc)}`
  loadGuide(countryGuideUrl(cc), `epg.pw · ${where}`, { cc })
  for (const [dir, name] of SERVICE_GUIDES) loadGuide(`https://i.mjh.nz/${dir}/${cc.toLowerCase()}.xml.gz`, `${name} · ${where}`, { cc, optional: true })
  if (cc === 'US') loadGuide('https://i.mjh.nz/Roku/all.xml.gz', `Roku · ${where}`, { cc, optional: true })
}

// Radio Browser's top list is worldwide; a chosen country also gets its own most played stations.
async function loadRadioCountry(cc) {
  const pl = tv.playlists.find((p) => p.kind === 'radio' && p.status === 'ok' && !p.off)
  if (!pl || pl.radioCountries.has(cc)) return
  pl.radioCountries.add(cc)
  try {
    const res = await fetch(`${RADIO}&limit=1000&countrycode=${encodeURIComponent(cc)}`)
    if (!res.ok) return
    const have = new Set(pl.channels.map((c) => c.url))
    const more = (await res.json()).map(TVData.fromRadioBrowser).filter((c) => c && !have.has(c.url))
    if (!more.length) return
    pl.channels.push(...more)
    rebuild()
  } catch {}
}

async function loadGuide(url, label, { cc = '', custom = false, optional = false } = {}) {
  if (tv.guideState.has(url)) return
  const g = { label, cc, custom, optional, status: 'loading', error: '', data: null, matched: 0 }
  tv.guideState.set(url, g)
  renderGuides()
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(res.status === 404 ? 'No guide is published for this country.' : `The server answered ${res.status}.`)
    let buf = await res.arrayBuffer()
    const b = new Uint8Array(buf, 0, 2)
    if (b[0] === 0x1f && b[1] === 0x8b) buf = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    g.data = parseXmltv(new TextDecoder().decode(buf))
    g.status = 'ok'
  } catch (e) {
    g.status = 'error'
    // epg.pw answers a missing country with a 404 that has no CORS header, so it looks like a network error
    g.error = cc && e instanceof TypeError ? 'No free guide is published for this country.' : failText(e)
  }
  matchGuides()
  renderGuides()
  renderGrid(true)
  renderInfo()
}

function parseXmltv(text) {
  const doc = new DOMParser().parseFromString(text, 'text/xml')
  if (doc.getElementsByTagName('parsererror').length) throw new Error('This is not an XMLTV file.')
  const from = Date.now() - 6 * 36e5
  const to = Date.now() + 30 * 36e5
  const chans = new Map()
  for (const c of doc.getElementsByTagName('channel')) chans.set(c.getAttribute('id'), [...c.getElementsByTagName('display-name')].map((n) => n.textContent))
  const progs = new Map()
  for (const p of doc.getElementsByTagName('programme')) {
    const start = TVData.xmltvTime(p.getAttribute('start'))
    let stop = TVData.xmltvTime(p.getAttribute('stop'))
    if (Number.isNaN(stop)) stop = start + 30 * 6e4
    if (!(stop > from && start < to)) continue
    const text = (tag) => (p.getElementsByTagName(tag)[0] || { textContent: '' }).textContent.trim()
    const id = p.getAttribute('channel')
    if (!progs.has(id)) progs.set(id, [])
    progs.get(id).push({ start, stop, title: text('title') || 'Untitled', sub: text('sub-title'), desc: text('desc'), cat: text('category') })
  }
  for (const list of progs.values()) list.sort((a, b) => a.start - b.start)
  return { chans, progs }
}

// Guide channels meet playlist channels by tvg-id, else by name (within the guide's country).
function matchGuides() {
  tv.epg = new Map()
  for (const g of tv.guideState.values()) {
    if (!g.data) continue
    g.matched = 0
    for (const [id, list] of g.data.progs) {
      const byName = (g.data.chans.get(id) || []).flatMap((n) => tv.byName.get(TVData.normName(n)) || [])
      const targets = new Set([...(tv.byTvg.get(String(id).toLowerCase()) || []), ...byName.filter((c) => !g.cc || c.country === g.cc)])
      for (const c of targets) {
        if (tv.epg.has(c.url)) continue
        tv.epg.set(c.url, list)
        g.matched++
      }
    }
  }
}

function renderGuides() {
  // a service guide that doesn't exist for this country isn't worth a line
  const shown = [...tv.guideState].filter(([, g]) => !(g.optional && g.status === 'error'))
  $('guides').replaceChildren(
    ...shown.map(([url, g]) =>
      h(
        'li',
        { class: `guide is-${g.status}` },
        h('span', { class: 'g-name' }, g.label),
        h('small', {}, g.status === 'loading' ? 'Downloading…' : g.status === 'error' ? g.error : `${fmt(g.matched)} channels have programme times`),
        g.custom &&
          h('button', {
            class: 'link-btn danger',
            type: 'button',
            onclick: () => {
              tv.guides = tv.guides.filter((u) => u !== url)
              store.set('guides', tv.guides)
              tv.guideState.delete(url)
              matchGuides()
              renderGuides()
              renderGrid(true)
            },
          }, 'Remove'),
      ),
    ),
  )
  if (!shown.length) $('guides').append(h('li', { class: 'guide' }, h('small', {}, 'Choose a country to load its guide.')))
}

// ---------------------------------------------------------------- the guide grid

const PX = 4 // pixels per minute
const ROW = 60
const HEAD = 34
let winStart = 0
let winEnd = 0
const rows = new Map() // view index -> row element
const scrollBox = $('epg-scroll')
const rowsEl = $('epg-rows')
const chW = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ch-w')) || 220
const xOf = (t) => ((t - winStart) / 6e4) * PX

function buildTimeline() {
  winStart = Math.floor(Date.now() / 18e5) * 18e5 - 36e5
  winEnd = winStart + 24 * 36e5
  $('epg-canvas').style.width = `${chW() + xOf(winEnd)}px`
  const times = $('epg-times')
  times.replaceChildren(times.firstElementChild)
  const lane = h('div', { class: 'ticks', style: `width:${xOf(winEnd)}px` })
  for (let t = winStart; t < winEnd; t += 18e5) lane.append(h('span', { class: 'tick', style: `left:${xOf(t)}px` }, clock(t)))
  times.append(lane)
  $('epg-day').textContent = new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })
  placeNow()
}

function placeNow() {
  $('epg-now-line').style.left = `${chW() + xOf(Date.now())}px`
}

function scrollToNow() {
  scrollBox.scrollTo({ left: Math.max(0, xOf(Date.now()) - 30 * PX), behavior: 'smooth' })
}

function rowClass(c) {
  const sel = tv.selected && tv.selected.ch === c
  return `row st-${status(c)}${tv.playing === c ? ' is-playing' : ''}${sel ? ' is-selected' : ''}`
}

function logo(c, cls) {
  const initials = () => h('span', { class: `${cls} initials`, 'aria-hidden': 'true' }, c.name.replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '·')
  if (!c.logo) return initials()
  return h('img', { class: cls, src: c.logo, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer', onerror: (e) => e.target.replaceWith(initials()) })
}

function rowNode(c, i) {
  const now = Date.now()
  const lane = h('div', { class: 'lane', style: `width:${xOf(winEnd)}px` })
  const progs = tv.epg.get(c.url)
  if (progs) {
    progs.forEach((p, k) => {
      if (p.stop <= winStart || p.start >= winEnd) return
      const left = Math.max(0, xOf(p.start))
      const when = p.stop <= now ? ' is-past' : p.start <= now ? ' is-now' : ''
      lane.append(
        h(
          'div',
          { class: `prog${when}`, style: `left:${left}px;width:${Math.min(xOf(winEnd), xOf(p.stop)) - left}px`, dataset: { k }, title: `${p.title} · ${clock(p.start)}–${clock(p.stop)}` },
          h('span', { class: 'p-label' }, h('b', {}, p.title), h('small', {}, `${clock(p.start)} – ${clock(p.stop)}`)),
        ),
      )
    })
  }
  if (!lane.children.length)
    lane.append(
      h(
        'div',
        { class: 'prog is-now is-live', style: `left:0;width:${xOf(winEnd)}px` },
        h('span', { class: 'p-label' }, h('b', {}, `${c.name} · Live`), h('small', {}, c.groups.join(' · ') || 'No programme times for this channel')),
      ),
    )
  return h(
    'div',
    { class: rowClass(c), style: `top:${i * ROW}px`, dataset: { i } },
    h(
      'button',
      { class: 'ch', type: 'button', title: `${c.name} · ${statusText(c)}`, 'aria-label': `${c.num}. ${c.name}. ${statusText(c)}` },
      h('span', { class: 'ch-num' }, String(c.num)),
      logo(c, 'ch-logo'),
      h('span', { class: 'ch-name' }, c.name),
      h('i', { class: 'dot', 'aria-hidden': 'true' }),
    ),
    lane,
  )
}

// Only the rows on screen exist; the rest are drawn as the guide scrolls.
function renderGrid(reset) {
  if (reset) {
    rowsEl.replaceChildren()
    rows.clear()
  }
  rowsEl.style.height = `${tv.view.length * ROW}px`
  const top = scrollBox.scrollTop
  const first = Math.max(0, Math.floor(top / ROW) - 4)
  const last = Math.min(tv.view.length, Math.ceil((top + scrollBox.clientHeight) / ROW) + 4)
  for (const [i, node] of rows) if (i < first || i >= last) node.remove(), rows.delete(i)
  for (let i = first; i < last; i++) if (!rows.has(i)) rows.set(i, rowsEl.appendChild(rowNode(tv.view[i], i)))
  const empty = $('epg-empty')
  const loading = tv.playlists.some((p) => p.status === 'loading')
  empty.hidden = tv.view.length > 0
  empty.textContent = loading && !tv.channels.length ? 'Loading playlists…' : tv.channels.length ? 'No channel matches these filters.' : 'No playlist is on and working. Turn one on, or add one.'
}

function refreshRows() {
  for (const [i, node] of rows) {
    const c = tv.view[i]
    node.className = rowClass(c)
    const btn = node.firstElementChild
    btn.title = `${c.name} · ${statusText(c)}`
    btn.setAttribute('aria-label', `${c.num}. ${c.name}. ${statusText(c)}`)
  }
}

let scrollFrame = 0
scrollBox.addEventListener('scroll', () => {
  if (scrollFrame) return
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0
    renderGrid(false)
    checks.viewAt = Math.min(checks.viewAt, Math.floor(scrollBox.scrollTop / ROW)) // check what's on screen next
  })
})

rowsEl.addEventListener('click', (e) => {
  const row = e.target.closest('.row')
  if (!row) return
  const c = tv.view[+row.dataset.i]
  const prog = e.target.closest('.prog')
  if (e.target.closest('.ch')) return watch(c)
  if (!prog) return
  const p = prog.dataset.k != null ? tv.epg.get(c.url)[+prog.dataset.k] : null
  if (!p || prog.classList.contains('is-now')) watch(c, false, p)
  else select(c, p)
})

rowsEl.addEventListener('keydown', (e) => {
  const row = e.target.closest('.row')
  if (!row) return
  const i = +row.dataset.i
  const go = { ArrowDown: 1, ArrowUp: -1 }[e.key]
  if (go) {
    e.preventDefault()
    focusRow(i + go)
  } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault()
    scrollBox.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * 30 * PX, behavior: 'smooth' })
  } else if (e.key === 'i') select(tv.view[i])
})

function focusRow(i) {
  if (i < 0 || i >= tv.view.length) return
  const top = i * ROW
  if (top < scrollBox.scrollTop) scrollBox.scrollTop = top
  else if (top + ROW + HEAD > scrollBox.scrollTop + scrollBox.clientHeight) scrollBox.scrollTop = top + ROW + HEAD - scrollBox.clientHeight
  renderGrid(false)
  const node = rows.get(i)
  if (node) node.firstElementChild.focus({ preventScroll: true })
}

function revealRow(c) {
  const i = tv.view.indexOf(c)
  if (i < 0) return
  const top = i * ROW
  if (top < scrollBox.scrollTop || top + ROW + HEAD > scrollBox.scrollTop + scrollBox.clientHeight) scrollBox.scrollTop = Math.max(0, top - ROW * 2)
  renderGrid(false)
}

// ---------------------------------------------------------------- information panel

function select(c, prog = null) {
  tv.selected = { ch: c, prog }
  refreshRows()
  renderInfo()
}

function progBlock(label, p, now) {
  if (!p) return null
  const live = p.start <= now && p.stop > now
  return h(
    'section',
    { class: `pg${live ? ' is-now' : ''}` },
    h('h3', { class: 'pg-label' }, label, h('span', {}, `${clock(p.start)} – ${clock(p.stop)}`)),
    h('p', { class: 'pg-title' }, p.title, p.sub && h('small', {}, ` · ${p.sub}`)),
    live && h('span', { class: 'progress' }, h('i', { style: `width:${((now - p.start) / (p.stop - p.start)) * 100}%` })),
    p.desc && h('p', { class: 'pg-desc' }, p.desc),
    p.cat && h('p', { class: 'pg-cat' }, p.cat),
  )
}

function renderInfo() {
  const sel = tv.selected
  const info = $('info')
  if (!sel) return
  const c = sel.ch
  const now = Date.now()
  const progs = tv.epg.get(c.url) || []
  const cur = progs.find((p) => p.start <= now && p.stop > now)
  const next = progs.find((p) => p.start > now)
  const picked = sel.prog && sel.prog !== cur && sel.prog !== next ? sel.prog : null
  const st = status(c)
  const isPlaying = tv.playing === c
  const chips = [
    c.country && `${TVData.flag(c.country)} ${countryName(c.country)}`,
    ...c.states.map(stateName),
    ...c.langs,
    ...c.groups,
    c.quality,
    ...c.labels,
  ].filter(Boolean)
  let host = ''
  try {
    host = new URL(c.url).host
  } catch {}
  info.replaceChildren(
    ...[
    h(
      'header',
      { class: 'info-head' },
      logo(c, 'info-logo'),
      h('div', {}, h('p', { class: 'info-num' }, `CH ${c.num}`), h('h2', { class: 'info-name' }, c.name)),
    ),
    h('ul', { class: 'chips' }, chips.map((t) => h('li', {}, t))),
    h(
      'div',
      { class: `info-status st-${st}` },
      h('i', { class: 'dot' }),
      h('span', {}, statusText(c)),
    ),
    h(
      'div',
      { class: 'info-actions' },
      !isPlaying && h('button', { class: 'btn primary', type: 'button', onclick: () => watch(c, true) }, st === 'down' ? 'Try anyway' : 'Watch'),
      h('button', {
        class: 'btn',
        type: 'button',
        onclick: async (e) => {
          e.target.disabled = true
          e.target.textContent = 'Checking…'
          setHealth(c, await probe(c.url))
        },
      }, 'Check now'),
      h('button', {
        class: 'btn',
        type: 'button',
        onclick: (e) => navigator.clipboard && navigator.clipboard.writeText(c.url).then(() => (e.target.textContent = 'Copied')),
      }, 'Copy link'),
      h('a', {
        class: 'btn',
        target: '_blank',
        rel: 'noopener',
        title: 'Ask for this stream to be removed (opens GitHub)',
        href: `${ISSUES}?${new URLSearchParams({
          title: `Removal request: ${c.name}`,
          body: `Channel: ${c.name}\nStream: ${c.url}\nPlaylist: ${(c.sources || []).join(', ')}\n\nWhy it should be removed (for example: I own or represent the rights and did not authorise this link):\n\n`,
        })}`,
      }, 'Report'),
    ),
    picked && progBlock('SELECTED', picked, now),
    progBlock('NOW', cur, now) || h('section', { class: 'pg is-now' }, h('h3', { class: 'pg-label' }, 'NOW'), h('p', { class: 'pg-title' }, 'Live'), h('p', { class: 'pg-desc' }, 'There are no programme times for this channel. Add an XMLTV guide that covers it under Guide data.')),
    progBlock('NEXT', next, now),
    h(
      'dl',
      { class: 'facts' },
      h('dt', {}, 'Playlist'), h('dd', {}, (c.sources || []).join(', ') || '–'),
      h('dt', {}, 'Stream'), h('dd', {}, host || '–'),
      c.tvgId && [h('dt', {}, 'Guide ID'), h('dd', {}, c.tvgId)],
    ),
    ].filter(Boolean),
  )
}

// ---------------------------------------------------------------- watching

function watch(c, force = false, prog = null) {
  if (!force && status(c) === 'down') return select(c, prog) // greyed out: the panel offers "Try anyway"
  tv.playing = c
  TVPlayer.load(c)
  select(c, prog)
  store.set('last', c.url)
  if (c.country) loadCountryGuide(c.country)
  closeDrawer()
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: c.name, artist: 'OpenTV', artwork: c.logo ? [{ src: c.logo }] : [] })
  }
}

function step(dir) {
  if (!tv.view.length) return
  let i = tv.view.indexOf(tv.playing)
  for (let n = 0; n < tv.view.length; n++) {
    i = (i + dir + tv.view.length) % tv.view.length
    if (status(tv.view[i]) !== 'down') {
      watch(tv.view[i])
      revealRow(tv.view[i])
      return
    }
  }
}

TVPlayer.hooks.ok = (c) => setHealth(c, true)
TVPlayer.hooks.fail = (c) => setHealth(c, false)
TVPlayer.hooks.next = () => step(1)
TVPlayer.hooks.prev = () => step(-1)
if ('mediaSession' in navigator) {
  navigator.mediaSession.setActionHandler('nexttrack', () => step(1))
  navigator.mediaSession.setActionHandler('previoustrack', () => step(-1))
}

// Show the channel watched last time (without playing it: browsers block sound until a tap).
let restored = false
function restoreLast() {
  if (restored || tv.selected) return
  const url = store.get('last', '')
  const c = url && tv.channels.find((x) => x.url === url)
  if (!c) return
  restored = true
  select(c)
  revealRow(c)
  if (c.country) loadCountryGuide(c.country)
}

// ---------------------------------------------------------------- page chrome

function closeDrawer() {
  document.body.classList.remove('drawer-open')
  $('filters-btn').setAttribute('aria-expanded', 'false')
  $('backdrop').hidden = true
}
$('filters-btn').onclick = () => {
  const open = !document.body.classList.contains('drawer-open')
  document.body.classList.toggle('drawer-open', open)
  $('filters-btn').setAttribute('aria-expanded', String(open))
  $('backdrop').hidden = !open
}
$('backdrop').onclick = closeDrawer

$('theme-btn').onclick = () => {
  const dark = document.documentElement.dataset.theme !== 'dark'
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  store.set('theme', dark ? 'dark' : 'light')
  for (const m of document.querySelectorAll('meta[name="theme-color"]')) m.content = dark ? '#0b1020' : '#fdfdfe'
}

$('f-country').onchange = (e) => onFilter('country', e.target.value)
$('f-state').onchange = (e) => onFilter('state', e.target.value)
$('f-lang').onchange = (e) => onFilter('lang', e.target.value)
$('f-group').onchange = (e) => onFilter('group', e.target.value)
$('kinds').onclick = (e) => {
  const b = e.target.closest('.kind')
  if (b) onFilter('kind', tv.filters.kind === b.dataset.kind ? '' : b.dataset.kind)
}
// Folded sidebar panels remember whether they were left open.
for (const d of document.querySelectorAll('details[data-fold]')) {
  d.open = !!store.get('folds', {})[d.dataset.fold]
  d.ontoggle = () => store.set('folds', { ...store.get('folds', {}), [d.dataset.fold]: d.open })
}
$('f-hide-down').onchange = (e) => onFilter('hideDown', e.target.checked)
$('reset-filters').onclick = () => {
  Object.assign(tv.filters, { country: '', state: '', lang: '', group: '', q: '', hideDown: false })
  buildFilterOptions()
  applyFilters()
}
let searchTimer = 0
$('search').oninput = (e) => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    tv.filters.q = e.target.value
    applyFilters()
  }, 150)
}
$('epg-now').onclick = scrollToNow

$('add-playlist').onsubmit = (e) => {
  e.preventDefault()
  const url = e.target.url.value.trim()
  if (!TVData.isHttp(url) || tv.playlists.some((p) => p.url === url)) return
  const u = new URL(url)
  const pl = { id: `u${Date.now()}`, name: decodeURIComponent(u.pathname.split('/').pop() || u.host), url, builtin: false, off: false, history: {}, status: 'loading', error: '', channels: [] }
  tv.playlists.push(pl)
  e.target.reset()
  savePlaylists()
  loadPlaylist(pl).then(pump)
}
$('add-guide').onsubmit = (e) => {
  e.preventDefault()
  const url = e.target.url.value.trim()
  if (!TVData.isHttp(url) || tv.guides.includes(url)) return
  tv.guides.push(url)
  store.set('guides', tv.guides)
  e.target.reset()
  loadGuide(url, new URL(url).host, { custom: true })
}

document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  const typing = e.target.closest && e.target.closest('input, select, textarea')
  if (e.key === 'Escape') {
    closeDrawer()
    if (typing) e.target.blur()
    return
  }
  if (typing) return
  if (e.key === '/') {
    e.preventDefault()
    $('search').focus()
  } else if ((e.key === ' ' || e.key === 'k') && !e.target.closest('button')) {
    e.preventDefault()
    TVPlayer.toggle()
  } else if (e.key === 'm') TVPlayer.mute()
  else if (e.key === 'f') TVPlayer.fullscreen()
  else if (e.key === 'n' || e.key === 'ChannelUp' || e.key === 'MediaTrackNext') step(1)
  else if (e.key === 'p' || e.key === 'ChannelDown' || e.key === 'MediaTrackPrevious') step(-1)
})

addEventListener('resize', () => {
  buildTimeline()
  renderGrid(true)
})

// Every 30 s: move the now line and progress bars. A new day starts the daily checks again.
let lastDay = today()
let lastMinute = 0
setInterval(() => {
  placeNow()
  renderInfo()
  if (Date.now() - lastMinute > 6e4) {
    lastMinute = Date.now()
    const focused = document.activeElement && document.activeElement.closest('.row')
    renderGrid(true)
    if (focused) focusRow(+focused.dataset.i)
  }
  if (today() !== lastDay) {
    lastDay = today()
    buildTimeline()
    checks.viewAt = checks.allAt = 0
    for (const pl of tv.playlists) loadPlaylist(pl).then(pump)
  }
}, 30000)

// ---------------------------------------------------------------- start

initPlaylists()
buildTimeline()
buildFilterOptions()
renderPlaylists()
renderGuides()
renderGrid(true)
loadMeta()
Promise.all(tv.playlists.map(loadPlaylist)).then(() => requestAnimationFrame(scrollToNow))
for (const url of tv.guides) loadGuide(url, new URL(url).host, { custom: true })
{
  // the guide for where the viewer is, from the browser's language (en-IN -> IN)
  const cc = (navigator.language || '').split('-')[1]
  if (/^[A-Z]{2}$/.test(cc || '')) loadCountryGuide(cc)
}
