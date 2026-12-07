// SRC: a folder holding main.pretty.js (the formatted bundle) and raw/ (the downloaded chunks); OUT: where js/ is written.
const S = process.env.SRC, OUT = process.env.OUT || S + '/out';
module.exports = {
  main: S + '/main.pretty.js', raw: S + '/raw', out: OUT,
  helper: 'ke', dropNames: ['__vite__mapDeps', 'ey', 'ty', 'dh', 'ke'],
  files: [
    { name: 'lessons.js', from: null, about: 'Lesson content: each protocol\'s devices, steps and packets (addresses, timings, payloads).' },
    { name: 'wire.js', from: 'R', about: 'Byte-level builders (R writes fields and bytes) and the RTMP lesson, whose packets are built from real bytes; the toolbar icons.' },
    { name: 'progress.js', from: 'Ym', about: 'Saved lesson progress (localStorage) and the shared motion helpers: easing, reduced motion, swipe.' },
    { name: 'i18n.js', from: 'vu', about: 'Languages: the list, loading a translation chunk, S() to translate, RTL helpers.' },
    { name: 'chrome.js', from: 'z', about: 'Page chrome: top bar, OSI layer meter, language and theme menus, shortcuts dialog, search palette, protocol list.' },
    { name: 'scene.js', from: 'zy', about: 'The isometric network drawing: devices, links, packets in flight.' },
    { name: 'sequence.js', from: 'Hw', about: 'The sequence-diagram view of a lesson\'s packets.' },
    { name: 'decoders.js', from: 'jr', about: 'Packet decoders: one per protocol, turning a packet into named fields and bytes.' },
    { name: 'frames.js', from: 'Xg', about: 'Frame builder: wraps each packet in Ethernet/IP/TCP/UDP headers with consistent ids, ports and MACs.' },
    { name: 'panels.js', from: 'eS', about: 'Panels: packet inspector, playback controls, overview card, packet flow table.' },
    { name: 'network.js', from: 'nc', about: 'The network view: lays out the scene for a lesson and animates each step.' },
    { name: 'main.js', from: 'after:jS', about: 'Start-up: builds the page, wires layout, keyboard and view switches, then opens the first lesson.' },
  ],
};
