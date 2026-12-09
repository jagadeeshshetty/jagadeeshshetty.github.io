'use strict'
// Video and audio player. HLS plays through hls.js where Media Source Extensions exist
// (Chrome, Edge, Firefox, Android, iPadOS), else natively (iPhone Safari, smart-TV browsers).
// Plain files (mp4, webm, mp3, aac, ogg) go straight to the <video> element.

const TVPlayer = (() => {
  const el = (id) => document.getElementById(id)
  const box = el('player')
  const video = el('video')
  const embed = el('embed')
  let ytPlaying = false
  const nativeHls = !!video.canPlayType('application/vnd.apple.mpegurl')
  const TUNE_TIMEOUT = 25000

  let hls = null
  let current = null
  let triedNative = false
  let recoveredMedia = false
  let tuneTimer = 0
  let hideTimer = 0
  const hooks = { ok() {}, fail() {}, prev() {}, next() {} }

  const setState = (s) => (box.dataset.state = s)

  function teardown() {
    clearTimeout(tuneTimer)
    if (hls) hls.destroy()
    hls = null
    video.removeAttribute('src')
    video.load()
    embed.removeAttribute('src')
    embed.hidden = true
    box.classList.remove('is-audio', 'is-embed')
    el('c-quality').hidden = true
    el('c-audio').hidden = true
  }

  function fail(why) {
    if (!current) return
    const ch = current
    teardown()
    current = ch
    el('ov-error-why').textContent = why
    setState('error')
    hooks.fail(ch, why)
  }

  function start() {
    video.play().catch((e) => {
      // Autoplay with sound was blocked: wait for a tap rather than calling it broken.
      if (e && e.name === 'NotAllowedError') setState('tap')
    })
  }

  function load(ch) {
    teardown()
    current = ch
    triedNative = false
    recoveredMedia = false
    el('ov-loading-name').textContent = ch.name
    el('c-title').textContent = ch.name
    el('audio-logo').src = ch.logo || ''
    setState('loading')
    tuneTimer = setTimeout(() => fail('It did not start within 25 seconds.'), TUNE_TIMEOUT)

    const yt = TVData.youtubeId(ch.url)
    if (yt) return loadEmbed(yt)
    const url = TVData.upgrade(ch.url, location.protocol)
    const isHls = /m3u8/i.test(url)
    if (isHls && window.Hls && Hls.isSupported()) {
      hls = new Hls({ enableWorker: true, lowLatencyMode: false })
      hls.on(Hls.Events.MANIFEST_PARSED, fillQuality)
      hls.on(Hls.Events.AUDIO_TRACKS_UPDATED, fillAudio)
      hls.on(Hls.Events.ERROR, (_, d) => {
        if (!d.fatal) return
        if (d.type === Hls.ErrorTypes.MEDIA_ERROR && !recoveredMedia) {
          recoveredMedia = true
          hls.recoverMediaError()
        } else if (nativeHls && !triedNative) {
          // Safari's own player is not bound by CORS, so it can play some streams hls.js cannot.
          triedNative = true
          hls.destroy()
          hls = null
          video.src = url
          start()
        } else fail(describe(d))
      })
      hls.loadSource(url)
      hls.attachMedia(video)
    } else {
      video.src = url
    }
    start() // inside the click that chose the channel, so mobile browsers allow sound
  }

  // YouTube's embed player: started, paused and told apart through its postMessage events (enablejsapi).
  function loadEmbed(id) {
    ytPlaying = false
    box.classList.add('is-embed')
    embed.hidden = false
    embed.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`
  }
  const ytCommand = (func) => embed.contentWindow && embed.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*')
  embed.addEventListener('load', () => {
    if (embed.src) embed.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*')
  })
  window.addEventListener('message', (e) => {
    if (e.source !== embed.contentWindow || !current || !/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return
    let d
    try { d = JSON.parse(e.data) } catch { return }
    if (d.event === 'onError') return fail('YouTube says this video is unavailable or may not be embedded.')
    // Ready: show YouTube's own screen, so a blocked autoplay can be started with its play button.
    if (d.event === 'onReady' && box.dataset.state === 'loading') {
      clearTimeout(tuneTimer)
      setState('playing')
    }
    const st = d.event === 'onStateChange' ? d.info : d.info && d.info.playerState
    if (st === 1 && !ytPlaying) {
      ytPlaying = true
      clearTimeout(tuneTimer)
      setState('playing')
      hooks.ok(current)
    } else if (st === 2 || st === 0) ytPlaying = false
  })

  function describe(d) {
    if (/manifestLoad|levelLoad/i.test(d.details || '')) return 'The stream address did not answer, or it blocks other websites.'
    if (d.type === 'networkError') return 'The network connection to the stream failed.'
    return 'The stream sent data this device cannot play.'
  }

  function fillQuality() {
    const sel = el('c-quality')
    const levels = hls ? hls.levels : []
    sel.replaceChildren(new Option('Auto', '-1'))
    levels.forEach((l, i) => sel.add(new Option(l.height ? `${l.height}p` : `${Math.round(l.bitrate / 1000)} kbps`, String(i))))
    sel.value = '-1'
    sel.hidden = levels.length < 2
  }

  function fillAudio() {
    const sel = el('c-audio')
    const tracks = hls ? hls.audioTracks : [...(video.audioTracks || [])]
    sel.replaceChildren()
    tracks.forEach((t, i) => sel.add(new Option(t.name || t.label || t.lang || t.language || `Audio ${i + 1}`, String(i))))
    sel.value = String(hls ? hls.audioTrack : tracks.findIndex((t) => t.enabled))
    sel.hidden = tracks.length < 2
  }

  // ---- events from the media element
  video.addEventListener('playing', () => {
    clearTimeout(tuneTimer)
    setState('playing')
    box.classList.toggle('is-audio', video.videoWidth === 0)
    if (!hls) fillAudio()
    if (current) hooks.ok(current)
    poke()
  })
  video.addEventListener('pause', () => box.dataset.state === 'playing' && setState('paused'))
  video.addEventListener('waiting', () => box.classList.add('is-buffering'))
  video.addEventListener('canplay', () => box.classList.remove('is-buffering'))
  video.addEventListener('resize', () => box.classList.toggle('is-audio', video.videoWidth === 0))
  video.addEventListener('error', () => {
    if (!hls && current && video.getAttribute('src')) fail('This device cannot open the stream.')
  })
  video.addEventListener('volumechange', () => {
    box.classList.toggle('is-muted', video.muted || video.volume === 0)
    el('c-vol').value = video.muted ? 0 : video.volume
    try { localStorage.setItem('open-tv:volume', JSON.stringify({ v: video.volume, m: video.muted })) } catch {}
  })
  video.addEventListener('timeupdate', () => box.classList.toggle('is-behind', liveEdge() - video.currentTime > 12))

  function liveEdge() {
    if (hls && hls.liveSyncPosition) return hls.liveSyncPosition
    const s = video.seekable
    return s && s.length ? s.end(s.length - 1) : video.currentTime
  }

  // ---- controls
  const toggle = () => {
    if (!current) return
    if (box.dataset.state === 'error') return load(current)
    if (box.classList.contains('is-embed')) return ytCommand(ytPlaying ? 'pauseVideo' : 'playVideo')
    video.paused ? start() : video.pause()
  }
  function fullscreen() {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      ;(document.exitFullscreen || document.webkitExitFullscreen).call(document)
    } else if (box.requestFullscreen) box.requestFullscreen().catch(() => {})
    else if (box.webkitRequestFullscreen) box.webkitRequestFullscreen()
    else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen() // iPhone
  }
  function mute() {
    video.muted = !video.muted
    if (!video.muted && video.volume === 0) video.volume = 0.5
  }

  el('c-play').onclick = toggle
  el('tap-play').onclick = start
  el('c-mute').onclick = mute
  el('c-full').onclick = fullscreen
  el('c-prev').onclick = () => hooks.prev()
  el('c-next').onclick = () => hooks.next()
  el('next-working').onclick = () => hooks.next()
  el('retry-play').onclick = () => current && load(current)
  el('c-live').onclick = () => { video.currentTime = liveEdge(); start() }
  el('c-vol').oninput = (e) => { video.volume = +e.target.value; video.muted = video.volume === 0 }
  el('c-quality').onchange = (e) => { if (hls) hls.currentLevel = +e.target.value }
  el('c-audio').onchange = (e) => {
    const i = +e.target.value
    if (hls) hls.audioTrack = i
    else [...(video.audioTracks || [])].forEach((t, j) => (t.enabled = i === j))
  }
  if (document.pictureInPictureEnabled) {
    el('c-pip').hidden = false
    el('c-pip').onclick = () => (document.pictureInPictureElement ? document.exitPictureInPicture() : video.requestPictureInPicture()).catch(() => {})
  }
  video.addEventListener('dblclick', fullscreen)
  // Mouse clicks pause; a tap on a touch screen only brings the controls back.
  video.addEventListener('pointerup', (e) => e.pointerType === 'mouse' && e.button === 0 && toggle())

  // Controls hide while playing and come back on any touch, move or key.
  function poke() {
    box.classList.add('show-controls')
    clearTimeout(hideTimer)
    hideTimer = setTimeout(() => {
      if (box.dataset.state === 'playing' && !box.contains(document.activeElement)) box.classList.remove('show-controls')
    }, 3000)
  }
  for (const ev of ['pointermove', 'pointerdown', 'focusin', 'keydown']) box.addEventListener(ev, poke)

  try {
    const saved = JSON.parse(localStorage.getItem('open-tv:volume'))
    if (saved) { video.volume = saved.v; video.muted = saved.m }
  } catch {}
  el('c-vol').value = video.muted ? 0 : video.volume

  return {
    hooks,
    load,
    toggle,
    mute,
    fullscreen,
    get current() { return current },
  }
})()
