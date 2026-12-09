'use strict'
// Pure helpers: playlist and guide parsing, dates. No DOM, so test/data.test.js can run them in Node.

const TVData = (() => {
  const isHttp = (s) => /^https?:\/\//i.test(s || '')

  function attrs(text) {
    const out = {}
    for (const m of text.matchAll(/([\w-]+)="([^"]*)"/g)) out[m[1].toLowerCase()] = m[2].trim()
    return out
  }

  // The display name follows the first comma that is not inside a quoted attribute.
  function nameComma(line) {
    let quoted = false
    for (let i = 0; i < line.length; i++) {
      if (line[i] === '"') quoted = !quoted
      else if (line[i] === ',' && !quoted) return i
    }
    return -1
  }

  // "1+1 International HD (720p) [Not 24/7]" -> name, quality, labels
  function splitName(raw) {
    const quality = (raw.match(/\((\d{3,4}[pi])\)/i) || [])[1] || ''
    const labels = [...raw.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1])
    const name = raw.replace(/\(\d{3,4}[pi]\)/gi, '').replace(/\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim()
    return { name: name || raw.trim(), quality, labels }
  }

  // "Kanali7.al" or "1Plus1International.ua@HD" -> "AL" / "UA"
  function countryFromId(tvgId) {
    const m = /\.([a-z]{2})(?:@|$)/i.exec(tvgId || '')
    return m ? iso(m[1]) : ''
  }

  // Playlists say UK; ISO 3166 (flags, country names) says GB.
  const iso = (cc) => ((cc = cc.toUpperCase()) === 'UK' ? 'GB' : cc)

  // For matching guide channels to playlist channels by name.
  function normName(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
      .replace(/\b(hd|sd|fhd|uhd|4k|tv|channel)\b/g, ' ')
      .replace(/[^\p{L}\p{N}]+/gu, '')
  }

  function parseM3U(text) {
    const lines = String(text || '').split(/\r?\n/)
    const channels = []
    let header = {}
    let info = null
    for (const raw of lines) {
      const line = raw.trim()
      if (!line) continue
      if (line.startsWith('#EXTM3U')) header = attrs(line)
      else if (line.startsWith('#EXTINF')) {
        const at = nameComma(line)
        info = { attrs: attrs(at < 0 ? line : line.slice(0, at)), raw: at < 0 ? '' : line.slice(at + 1) }
      } else if (line.startsWith('#')) continue
      else {
        if (info && isHttp(line)) {
          const a = info.attrs
          const { name, quality, labels } = splitName(info.raw || a['tvg-name'] || line)
          const tvgId = a['tvg-id'] || ''
          channels.push({
            url: line,
            name,
            quality,
            labels,
            tvgId,
            logo: isHttp(a['tvg-logo']) ? a['tvg-logo'] : '',
            groups: (a['group-title'] || '').split(';').map((g) => g.trim()).filter((g) => g && g !== 'Undefined'),
            country: iso((a['tvg-country'] || '').split(/[;,]/)[0].trim()) || countryFromId(tvgId),
            langs: (a['tvg-language'] || '').split(/[;,]/).map((l) => l.trim()).filter(Boolean),
            states: [],
          })
        }
        info = null
      }
    }
    return { header, channels }
  }

  // XMLTV time: "20261209143000 +0530" -> epoch ms
  function xmltvTime(s) {
    const m = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)?\s*([+-])?(\d\d)?(\d\d)?/.exec(String(s || '').trim())
    if (!m) return NaN
    const utc = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0))
    const offset = m[7] ? (m[7] === '-' ? -1 : 1) * (+m[8] * 60 + +(m[9] || 0)) : 0
    return utc - offset * 60000
  }

  // Local calendar day, the unit the health checks are kept in.
  function dayKey(d = new Date()) {
    const p = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
  }

  function flag(cc) {
    return /^[A-Z]{2}$/.test(cc || '') ? String.fromCodePoint(...[...cc].map((c) => 0x1f1a5 + c.charCodeAt(0))) : ''
  }

  // A Radio Browser station (https://api.radio-browser.info) as a channel.
  function fromRadioBrowser(s) {
    const url = (s && (s.url_resolved || s.url)) || ''
    if (!isHttp(url)) return null
    const title = (w) => w.replace(/(^|[\s-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase())
    return {
      url,
      name: String(s.name || '').trim() || url,
      quality: [s.codec, s.bitrate ? `${s.bitrate} kbps` : ''].filter((x) => x && x !== 'UNKNOWN').join(' '),
      labels: [],
      tvgId: '',
      logo: isHttp(s.favicon) ? s.favicon : '',
      groups: ['Radio'],
      country: iso(s.countrycode || ''),
      langs: String(s.language || '').split(',').map((l) => title(l.trim())).filter(Boolean),
      states: /^[A-Z]{2}-[A-Z0-9]{1,3}$/.test(s.iso_3166_2 || '') ? [s.iso_3166_2] : [],
      radio: true,
    }
  }

  // ISO 639-3 ("spa") -> "Spanish", the same names the iptv-org API uses.
  const langName = (() => {
    try {
      const names = new Intl.DisplayNames(['en'], { type: 'language' })
      return (code) => { try { return names.of(code) || code } catch { return code } }
    } catch {
      return (code) => code
    }
  })()

  // A Famelack entry (https://github.com/famelack/famelack-data, MIT) as a channel. kind: tv, radio or webcams.
  function fromFamelack(it, kind) {
    const src = (it && it.sources) || {}
    const url = [...(src.streams || []), ...(src.youtube || [])].find(isHttp)
    if (!url) return null
    return {
      url,
      name: String(it.name || '').trim() || url,
      quality: '',
      labels: it.isGeoBlocked ? ['Geo-blocked'] : [],
      tvgId: '',
      logo: '',
      groups: kind === 'radio' ? ['Radio'] : kind === 'webcams' ? ['Webcams'] : [],
      country: iso(it.country || ''),
      langs: (it.languages || []).map(langName),
      states: [],
    }
  }

  // "https://www.youtube-nocookie.com/embed/22Qz-cMUNm0" -> "22Qz-cMUNm0"
  const youtubeId = (url) => (/^https:\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})/.exec(url || '') || [])[1] || ''

  // Removed streams: an entry is a full URL, or a host name that removes everything on it.
  function isBlocked(url, list) {
    let host = ''
    try { host = new URL(url).hostname.toLowerCase() } catch {}
    return list.some((b) => b === url || b.toLowerCase() === host)
  }

  // A secure page can't load http media, so ask for https (many servers offer both).
  const upgrade = (url, pageProtocol) => (pageProtocol === 'https:' ? url.replace(/^http:/i, 'https:') : url)

  return { parseM3U, fromRadioBrowser, fromFamelack, youtubeId, isBlocked, upgrade, splitName, countryFromId, normName, xmltvTime, dayKey, flag, isHttp }
})()

if (typeof module !== 'undefined') module.exports = TVData
