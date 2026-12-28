// Generate offline with Node 22 and sharp. Build verification uses only Node.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { adverts } from './motion.mjs';

const script = fileURLToPath(import.meta.url);
const assets = path.resolve(path.dirname(script), '../public/assets');
const root = path.join(assets, 'motion-lite');
const index = path.join(root, 'index.json');
const range = n => Array.from({ length:n }, (_,i) => i);
const layouts = [
  ['cover.webp', 576, 1024, 1, 78, [0]],
  ['quick.webp', 252, 448, 4, 58, range(20).map(i => (i + 1) * 4)],
  ...range(9).map(i => [i + '.webp', 504, 896, 3, 68, range(9).map(j => i * 9 + j)])
];

function check(ok, message) {
  if (!ok) throw Error('Motion atlas — ' + message);
}

function read(file) {
  const stat = fs.lstatSync(file);
  check(stat.isFile() && stat.size > 0 && stat.size < 48 * 1024 * 1024, 'Invalid file ' + file);
  return fs.readFileSync(file);
}

function exact(dir, names) {
  check(fs.lstatSync(dir).isDirectory() && isDeepStrictEqual(fs.readdirSync(dir).sort(), names.sort()),
    'Check missing or extra files in ' + dir);
}

function frames(key) {
  const dir = path.join(assets, 'motion', key);
  const result = [read(path.join(dir, '000.webp'))];
  for (const k of range(8)) {
    const stripe = read(path.join(dir, k + '.bin'));
    let p = 0;
    for (let i = k + 1; i <= 80; i += 8) {
      const end = p + 4 + stripe.readUInt32LE(p);
      check(end <= stripe.length, 'Truncated stripe ' + key);
      result[i] = stripe.subarray(p + 4, end);
      p = end;
    }
    check(p === stripe.length, 'Unexpected stripe length ' + key);
  }
  return result;
}

function digest(dir, key, originals) {
  exact(dir, layouts.map(([name]) => name));
  const h = createHash('sha256').update(JSON.stringify([key, layouts]));
  for (const frame of originals) h.update(frame);
  for (const [name, w, height, cols, , poses] of layouts) {
    const b = read(path.join(dir, name));
    const n = b.length > 30 && b.readUInt32LE(16);
    check(n > 10 && b.toString('latin1', 0, 4) === 'RIFF' && b.readUInt32LE(4) === b.length - 8 &&
      b.toString('latin1', 8, 16) === 'WEBPVP8 ' && n + (n % 2) === b.length - 20 &&
      (b[20] & 25) === 16 && b.readUIntBE(23, 3) === 0x9d012a &&
      b.readUInt16LE(26) === w * cols && b.readUInt16LE(28) === height * poses.length / cols,
      'Invalid static WebP ' + key + '/' + name);
    h.update(b);
  }
  return h.digest('hex');
}

// During generation only, allow new registry entries with no existing output.
// Damaged, unindexed or orphaned files must never be silently overwritten.
function inspect(list, allowNew) {
  const keys = list.flatMap(a => a.scenes.map(s => a.id + '/' + s.id));
  const present = fs.lstatSync(root, {throwIfNoEntry:false});
  let records = {};
  if (present) {
    check(present.isDirectory(), 'Expected an atlas directory');
    if (fs.readdirSync(root).length || !allowNew) {
      const raw = read(index).toString('utf8');
      records = JSON.parse(raw);
      check(records && typeof records === 'object' && !Array.isArray(records) &&
        raw === JSON.stringify(records, null, 2) + '\n', 'Invalid index');
      const old = Object.keys(records);
      check(old.every(k => keys.includes(k)), 'Orphaned atlas');
      const ads = [...new Set(old.map(k => k.split('/')[0]))];
      exact(root, ['index.json', ...ads]);
      for (const id of ads) {
        exact(path.join(root, id), old.filter(k => k.startsWith(id + '/')).map(k => k.split('/')[1]));
      }
      for (const k of old) {
        check(records[k] === digest(path.join(root, k), k, frames(k)), 'Integrity mismatch for ' + k);
      }
    }
  }
  const missing = keys.filter(k => !Object.hasOwn(records, k));
  check(allowNew || !missing.length, 'Run node scripts/motion-atlas.mjs for ' + missing.join(', '));
  return {records, missing};
}

export function checkAtlases(list) {
  inspect(list, false);
  return true;
}

async function render(sharp, work, key) {
  const originals = frames(key);
  const dir = path.join(work, key);
  fs.mkdirSync(dir, {recursive:true});
  const sizes = [];
  for (const [name, w, h, cols, quality, poses] of layouts) {
    const width = w * cols, height = h * poses.length / cols;
    const pixels = Buffer.alloc(width * height * 3);
    for (const [slot, pose] of poses.entries()) {
      const tile = await sharp(originals[pose]).resize(w,h,{fit:'fill'}).removeAlpha().raw().toBuffer();
      check(tile.length === w * h * 3, 'Unexpected tile format for ' + key);
      const x = slot % cols * w, y = Math.floor(slot / cols) * h;
      for (let row = 0; row < h; row++) {
        tile.copy(pixels, ((y + row) * width + x) * 3, row * w * 3, (row + 1) * w * 3);
      }
    }
    const file = await sharp(pixels, {raw:{width,height,channels:3}})
      .webp({quality,effort:4}).toFile(path.join(dir, name));
    sizes.push(file.size);
  }
  const hash = digest(dir, key, originals);
  console.log(key, sizes.reduce((a,b) => a+b), 'bytes, cover', sizes[0], 'quick', sizes[1]);
  return hash;
}

async function generate() {
  const list = adverts();
  const {records, missing} = inspect(list, true);
  if (!missing.length) return console.log('All motion atlases verified');
  const sharp = createRequire(import.meta.url)('sharp');
  sharp.concurrency(1);
  sharp.cache(false);
  if (!fs.existsSync(root)) fs.mkdirSync(root);
  const work = fs.mkdtempSync(path.join(root, '.staging-'));
  const added = [];
  try {
    for (let i = 0; i < missing.length; i += 2) {
      const batch = missing.slice(i, i + 2);
      const results = await Promise.allSettled(batch.map(k => render(sharp, work, k)));
      results.forEach((r,j) => {
        if (r.status === 'rejected') throw r.reason;
        records[batch[j]] = r.value;
      });
    }
    const manifest = path.join(work, 'index.json');
    fs.writeFileSync(manifest, JSON.stringify(records, null, 2) + '\n', {flag:'wx'});
    for (const k of missing) {
      const target = path.join(root, k);
      fs.mkdirSync(path.dirname(target), {recursive:true});
      check(!fs.existsSync(target), 'Destination occupied ' + k);
      fs.renameSync(path.join(work,k), target);
      added.push(target);
    }
    fs.renameSync(manifest, index);
  } catch (error) {
    for (const target of added.reverse()) {
      fs.renameSync(target, path.join(work,path.relative(root,target)));
      if (!fs.readdirSync(path.dirname(target)).length) fs.rmdirSync(path.dirname(target));
    }
    throw error;
  } finally {
    fs.rmSync(work, {recursive:true,force:true});
  }
  checkAtlases(list);
  console.log('Generated and verified', missing.length, 'motion atlases');
}

if (process.argv[1] && path.resolve(process.argv[1]) === script) {
  generate().catch(error => { console.error(error.message); process.exitCode = 1; });
}
