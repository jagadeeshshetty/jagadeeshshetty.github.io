// Chunks: loads a translation file from js/i18n/ on demand, the way the reference lazy-imports its
// language modules. Each file calls Chunks.define(name, deps, factory); Chunks.load(name) resolves
// with what the factory returns (an object with `default`, like a module namespace).
'use strict';

const Chunks = (() => {
  const base = document.currentScript.src.replace(/[^/]*$/, 'i18n/');
  const defined = new Map(), loading = new Map();

  const define = (name, deps, factory) => defined.set(name, { deps, factory });

  function load(name) {
    if (!loading.has(name)) {
      loading.set(name, new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = `${base}${name}.js`;
        script.onload = () => {
          const { deps, factory } = defined.get(name);
          Promise.all(deps.map(load)).then((mods) => resolve(factory(...mods)), reject);
        };
        script.onerror = () => {
          loading.delete(name); // a later attempt may succeed (offline for a moment)
          reject(new Error(`Could not load ${script.src}`));
        };
        document.head.append(script);
      }));
    }
    return loading.get(name);
  }

  return { define, load };
})();
