/* eslint-disable @typescript-eslint/no-require-imports -- Data auditing runs in CommonJS. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
function createDataLoader(globals = {}) {
  const cache = new Map();
  function load(candidate) {
    const file = path.isAbsolute(candidate) ? candidate : path.resolve(root, candidate);
    if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
    const source = /\.tsx?$/.test(file) ? file : [file + '.ts', file + '.tsx', path.join(file, 'index.ts'), path.join(file, 'index.tsx')].find(candidate => fs.existsSync(candidate));
    if (!source) throw new Error('Cannot resolve TypeScript module ' + file);
    if (cache.has(source)) return cache.get(source);
    const exports = {}; cache.set(source, exports);
    const js = ts.transpileModule(fs.readFileSync(source, 'utf8'), { fileName: source, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
    const localRequire = id => id.startsWith('@/') ? load('src/' + id.slice(2)) : id.startsWith('.') ? load(path.resolve(path.dirname(source), id)) : require(id);
    vm.runInNewContext(js, { exports, require: localRequire, process, URL, Date, console, Map, Set, TextEncoder, ...globals }, { filename: source });
    return exports;
  }
  return load;
}
module.exports = { createDataLoader };
