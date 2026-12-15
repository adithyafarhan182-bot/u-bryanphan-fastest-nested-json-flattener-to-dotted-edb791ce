import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const file = readdirSync(inDir)[0];
const rows = JSON.parse(readFileSync(inDir + '/' + file, 'utf8'));

const NEED = /[",\r\n]/;
const colIndex = Object.create(null);
const colNames = [];
const nameCache = Object.create(null);
const flatRows = [];

function esc(s) {
  return NEED.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function walk(obj, prefix, pairs) {
  for (const key in obj) {
    const v = obj[key];
    let name;
    if (prefix === '') {
      name = key;
    } else {
      let m = nameCache[prefix];
      if (m === undefined) m = nameCache[prefix] = Object.create(null);
      name = m[key];
      if (name === undefined) name = m[key] = prefix + '.' + key;
    }
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, name, pairs);
    } else {
      let idx = colIndex[name];
      if (idx === undefined) {
        idx = colNames.length;
        colIndex[name] = idx;
        colNames.push(name);
      }
      pairs.push(idx, v === null ? '' : typeof v === 'string' ? esc(v)
        : typeof v === 'object' ? esc(JSON.stringify(v)) : String(v));
    }
  }
}

for (let i = 0; i < rows.length; i++) {
  const pairs = [];
  walk(rows[i], '', pairs);
  flatRows.push(pairs);
}

const sorted = colNames.slice().sort();
const n = sorted.length;
const perm = new Array(n);
for (let i = 0; i < n; i++) perm[colIndex[sorted[i]]] = i;

const pieces = [sorted.map(esc).join(','), '\n'];
const cells = new Array(n);
const commaCache = [''];

function commas(len) {
  let s = commaCache[len];
  if (s === undefined) s = commaCache[len] = ','.repeat(len);
  return s;
}

for (let r = 0; r < flatRows.length; r++) {
  const pairs = flatRows[r];
  if (pairs.length * 2 < n) {
    for (let j = 0; j < pairs.length; j += 2) pairs[j] = perm[pairs[j]];
    for (let a = 2; a < pairs.length; a += 2) {
      const pos = pairs[a];
      const cell = pairs[a + 1];
      let b = a - 2;
      while (b >= 0 && pairs[b] > pos) {
        pairs[b + 2] = pairs[b];
        pairs[b + 3] = pairs[b + 1];
        b -= 2;
      }
      pairs[b + 2] = pos;
      pairs[b + 3] = cell;
    }
    let row = '';
    let cur = 0;
    for (let j = 0; j < pairs.length; j += 2) {
      row += commas(pairs[j] - cur + (cur > 0 ? 1 : 0)) + pairs[j + 1];
      cur = pairs[j] + 1;
    }
    pieces.push(row + commas(pairs.length ? n - cur : n - 1), '\n');
  } else {
    cells.fill('');
    for (let j = 0; j < pairs.length; j += 2) cells[perm[pairs[j]]] = pairs[j + 1];
    pieces.push(cells.join(','), '\n');
  }
}

writeFileSync(outDir + '/' + file.replace(/\.in$/, '.out'), pieces.join(''));
