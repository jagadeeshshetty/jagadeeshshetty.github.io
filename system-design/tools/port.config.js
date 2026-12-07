// SRC: a folder holding main.pretty.js (the formatted bundle) and raw/ (the downloaded chunks); OUT: where js/ is written.
const S = process.env.SRC, OUT = process.env.OUT || S + '/out';
module.exports = {
  main: S + '/main.pretty.js', raw: S + '/raw', out: OUT,
  helper: 'J', dropNames: ['op', 'sp', 'cp', 'lp', 'up', 'J'],
  files: [
    { name: 'icons.js', from: null, about: 'Icons: the line-icon set (book, settings, …) and the helpers that render them as SVG.' },
    { name: 'lessons-1.js', from: 'o', about: 'Course content, part 1: step kinds, diagram building blocks and the first lessons\' scenes; ends with the translation state.' },
    { name: 'draw.js', from: 'mr', about: 'Translation lookup O() and the isometric drawing kit: projection, gradients, boxes, cylinders, screens, glyphs, labels.' },
    { name: 'lessons-2.js', from: 'Ni', about: 'Course content, part 2: the remaining lessons, each a list of steps with its diagram, cards and text.' },
    { name: 'stage.js', from: 'sf', about: 'The stage: colour maths, SVG helpers, easing and the Stage class that draws a step and animates traffic.' },
    { name: 'i18n.js', from: 'gp', about: 'Translations: which chunk holds each language\'s interface and lesson text, loading and applying them.' },
    { name: 'search.js', from: 'Op', about: 'Search: the index over lessons, concepts and steps in every language, and the search palette.' },
    { name: 'speech.js', from: 'rm', about: 'Read aloud: speech synthesis of the step text, voices per language.' },
    { name: 'app.js', from: 'Dm', about: 'The app: page shell, course tree, lesson view, step timeline, menus, theme, layout, keyboard and start-up.' },
  ],
};
