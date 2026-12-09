// Run: node open-tv/test/data.test.js
const assert = require('assert')
const D = require('../js/data.js')

const m3u = `#EXTM3U x-tvg-url="https://example.com/guide.xml.gz"
#EXTINF:-1 tvg-id="1Plus1International.ua@HD" tvg-logo="https://i.imgur.com/x.png" group-title="General;Kids",1+1 International, HD (720p) [Not 24/7]
#EXTVLCOPT:http-user-agent=Foo
https://example.com/a.m3u8
#EXTINF:-1 tvg-name="Kanali 7" tvg-id="Kanali7.al" tvg-country="AL" tvg-language="Albanian" tvg-logo="javascript:alert(1)" group-title="Albania",Kanali 7
https://example.com/b.m3u8
#EXTINF:-1,No URL follows
not-a-url
#EXTINF:-1 group-title="Undefined",Radio
http://example.com/c.mp3
`
const { header, channels } = D.parseM3U(m3u)
assert.equal(header['x-tvg-url'], 'https://example.com/guide.xml.gz')
assert.equal(channels.length, 3)
assert.deepEqual(
  [channels[0].name, channels[0].quality, channels[0].labels, channels[0].groups, channels[0].country],
  ['1+1 International, HD', '720p', ['Not 24/7'], ['General', 'Kids'], 'UA'],
)
assert.equal(channels[1].country, 'AL')
assert.deepEqual(channels[1].langs, ['Albanian'])
assert.equal(channels[1].logo, '', 'non-http logos are dropped')
assert.deepEqual(channels[2].groups, [])

assert.equal(D.xmltvTime('20261209143000 +0530'), Date.UTC(2026, 11, 9, 9, 0))
assert.equal(D.xmltvTime('20261209000000 -0100'), Date.UTC(2026, 11, 9, 1, 0))
assert.equal(D.xmltvTime('20261209000000'), Date.UTC(2026, 11, 9))
assert.ok(Number.isNaN(D.xmltvTime('nope')))

assert.equal(D.normName('Zee News HD (1080p)'), D.normName('ZEE NEWS'))
assert.equal(D.countryFromId('Foo.in@SD'), 'IN')
assert.equal(D.countryFromId(''), '')
assert.equal(D.countryFromId('BBCOne.uk@HD'), 'GB')
assert.equal(D.flag('IN'), '🇮🇳')
assert.equal(D.dayKey(new Date(2026, 0, 5)), '2026-01-05')

const radio = D.fromRadioBrowser({ name: ' AIR FM Rainbow ', url: 'x', url_resolved: 'https://air.example/a.m3u8', favicon: '', countrycode: 'in', iso_3166_2: 'IN-KA', language: 'kannada,english', codec: 'AAC', bitrate: 64 })
assert.deepEqual(
  [radio.name, radio.country, radio.states, radio.langs, radio.groups, radio.quality, radio.radio],
  ['AIR FM Rainbow', 'IN', ['IN-KA'], ['Kannada', 'English'], ['Radio'], 'AAC 64 kbps', true],
)
assert.equal(D.fromRadioBrowser({ url: 'ftp://x' }), null)
assert.deepEqual(D.fromRadioBrowser({ url: 'http://r.example/s', codec: 'UNKNOWN', bitrate: 0, iso_3166_2: '' }).states, [])
assert.equal(D.upgrade('http://a.example/x', 'https:'), 'https://a.example/x')
assert.equal(D.upgrade('http://a.example/x', 'http:'), 'http://a.example/x')

const cam = D.fromFamelack({ name: 'Beach cam', sources: { youtube: ['https://www.youtube-nocookie.com/embed/22Qz-cMUNm0'] }, languages: [], country: 'ro', isGeoBlocked: false }, 'webcams')
assert.deepEqual([cam.url, cam.country, cam.groups, cam.labels], ['https://www.youtube-nocookie.com/embed/22Qz-cMUNm0', 'RO', ['Webcams'], []])
const fl = D.fromFamelack({ name: 'Opa', sources: { streams: ['https://a.example/p.m3u8'], youtube: ['https://www.youtube-nocookie.com/embed/aaaaaaaaaaa'] }, languages: ['spa', 'kan'], country: 'uk', isGeoBlocked: true }, 'tv')
assert.deepEqual([fl.url, fl.country, fl.langs, fl.labels, fl.groups], ['https://a.example/p.m3u8', 'GB', ['Spanish', 'Kannada'], ['Geo-blocked'], []])
assert.equal(D.fromFamelack({ name: 'x', sources: {} }, 'radio'), null)
assert.equal(D.youtubeId(cam.url), '22Qz-cMUNm0')
assert.equal(D.youtubeId('https://www.youtube.com/embed/22Qz-cMUNm0?x=1'), '22Qz-cMUNm0')
assert.equal(D.youtubeId('https://a.example/p.m3u8'), '')

assert.equal(D.isBlocked('https://a.example/live.m3u8', ['https://a.example/live.m3u8']), true)
assert.equal(D.isBlocked('https://A.example/other.m3u8', ['a.example']), true)
assert.equal(D.isBlocked('https://b.example/live.m3u8', ['a.example', 'https://a.example/live.m3u8']), false)
assert.equal(D.isBlocked('not a url', ['a.example']), false)

console.log('data.test.js: all passed')
