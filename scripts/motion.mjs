// Offline authoring only. The site builder imports adverts() to verify the
// registry and receive display data, never the incoming approval or digest.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';

const script = fileURLToPath(import.meta.url);
const root = path.dirname(path.dirname(script));
const catalog = path.join(root, 'content/motion');
const media = path.join(root, 'public/assets/motion');
const frame = i => String(i).padStart(3, '0') + '.webp';
const stripes = Array.from({ length: 8 }, (_, i) => i + '.bin');
const frames = Array.from({ length: 81 }, (_, i) => frame(i));
const maxFrame = 4 * 1024 * 1024;
const decode = new TextDecoder('utf-8', { fatal: true });

function check(ok, reason) {
  if (!ok) throw new Error('Motion registry — ' + reason);
}

function files(dir, expected) {
  check(fs.lstatSync(dir).isDirectory(), 'Expected a real directory at ' + dir);
  const found = fs.readdirSync(dir).sort();
  if (expected) check(isDeepStrictEqual(found, [...expected].sort()), 'Missing or unexpected entries in ' + dir);
  return found;
}

function read(file, limit) {
  const stat = fs.lstatSync(file);
  check(stat.isFile() && stat.size > 0 && stat.size <= limit, 'Invalid file ' + file);
  return fs.readFileSync(file);
}

function keys(obj, names) {
  check(obj && typeof obj === 'object' && !Array.isArray(obj) &&
    isDeepStrictEqual(Object.keys(obj).sort(), names.split(' ').sort()), 'Expected exactly ' + names);
}

function propertyCount(value) {
  if (!value || typeof value !== 'object') return 0;
  const fields = Object.values(value);
  return fields.reduce((sum, child) => sum + propertyCount(child), Array.isArray(value) ? 0 : fields.length);
}

function slug(value) {
  check(typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 80,
    'Use a short lowercase hyphenated ID');
}

// Approval includes visual review of every frame and review of the text.
// These checks catch common mistakes. A prompt is plain text, never executed.
function text(value, prompt = false) {
  check(typeof value === 'string' && value.trim() && value.isWellFormed(), 'Empty or invalid text');
  check(!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u202a-\u202e\u2066-\u2069]/u.test(value), 'Unexpected control character');
  check(!/(?:[a-z]+:\/\/|\bwww\.|\b(?:localhost|127\.0\.0\.1)\b|[\w.+-]+@[\w.-]+\.\w+|mailto:|tel:\+?\d|\bwa\.me\/|\/(?:Users|home|private|tmp)\/|\b(?:Archive|Jobs)\/|-----BEGIN [\w ]*PRIVATE KEY|\b(?:sk-(?:proj-)?|gh[pousr]_)[\w-]{24,}|(?:password|api[_-]?key|client_secret|access_token)\s*[:=]|(?:\+44\s?|\b0)[1-9](?:[ .-]?\d){9}\b)/i.test(value),
    'Review text for links, contacts, secrets or internal paths');
  if (prompt) {
    check(!/(?:\b(?:fetch|sendBeacon|WebSocket|XMLHttpRequest|import)\s*\(|\b(?:src|href)\s*=|@import\b|<\s*(?:iframe|form|audio|video)\b)/i.test(value), 'Prompt must be offline');
  } else {
    check(!/[<>]/.test(value), 'Use plain text in advert metadata');
  }
}

function validateStory(story) {
  keys(story, 'brand cards');
  text(story.brand);
  check(Array.isArray(story.cards) && story.cards.length, 'Expected one or more story cards');
  let previous = -1;
  for (const card of story.cards) {
    keys(card, 'frame label title body');
    check(Number.isInteger(card.frame) && card.frame > previous && card.frame <= 80 &&
      (previous !== -1 || card.frame === 0), 'Story frames must start at 0 and increase through at most 80');
    previous = card.frame;
    for (const field of [card.label, card.title, card.body]) text(field);
  }
}

function metadata(file, incoming) {
  const raw = decode.decode(read(file, 512 * 1024));
  const original = JSON.parse(raw);
  keys(original, 'id completed name intro detail scenes ' + (incoming ? 'approved' : 'digest'));
  const { approved, digest, ...ad } = original;
  if (incoming) check(approved === true, 'Explicit approval is required');
  slug(ad.id);
  check(typeof ad.completed === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(ad.completed) &&
    Number.isFinite(Date.parse(ad.completed)) && new Date(ad.completed).toISOString() === ad.completed.replace('Z', '.000Z'),
    'Use a valid UTC completion time with seconds');
  for (const field of [ad.name, ad.intro, ad.detail]) text(field);
  check(Array.isArray(ad.scenes) && ad.scenes.length, 'At least one scene is required');
  const ids = new Set();
  for (const scene of ad.scenes) {
    const withStory = scene?.story !== undefined;
    keys(scene, 'id theme subject headline alt caption beats' + (withStory ? ' story' : ''));
    if (withStory) validateStory(scene.story);
    slug(scene.id);
    check(!ids.has(scene.id), 'Duplicate scene ' + scene.id);
    ids.add(scene.id);
    check(['ink', 'sand', 'sky'].includes(scene.theme), 'Unknown scene theme');
    check(Array.isArray(scene.headline) && scene.headline.length === 2, 'Expected two headline lines');
    check(Array.isArray(scene.beats) && scene.beats.length === 3, 'Expected three beats');
    for (const field of [scene.subject, scene.alt, scene.caption, ...scene.headline, ...scene.beats]) text(field);
  }
  // JSON.parse silently keeps the last of two identical keys. Count every
  // property in the validated source, consuming quoted values in full.
  let properties = 0;
  for (const token of raw.matchAll(/"(?:[^"\\]|\\.)*"\s*(:)?/gu)) if (token[1]) properties++;
  check(properties === propertyCount(original), 'Duplicate property in advert metadata');
  return { ad, digest };
}

// Only a single lossy VP8 keyframe. Reject animation, metadata, additional
// chunks, scaled dimensions, missing padding and trailing data.
function webp(bytes, label, width = 720, height = 1280) {
  const bad = 'Expected a ' + width + ' × ' + height + ' static lossy WebP at ' + label;
  check(bytes.length > 30 && bytes.length <= maxFrame &&
    bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.readUInt32LE(4) === bytes.length - 8 &&
    bytes.toString('latin1', 8, 16) === 'WEBPVP8 ', bad);
  const size = bytes.readUInt32LE(16);
  const tag = bytes.readUIntLE(20, 3);
  check(size + (size % 2) === bytes.length - 20 && (!(size % 2) || bytes.at(-1) === 0) &&
    (tag & 25) === 16 && (tag >>> 5) > 0 && (tag >>> 5) < size - 10 &&
    bytes.readUIntBE(23, 3) === 0x9d012a && bytes.readUInt16LE(26) === width && bytes.readUInt16LE(28) === height, bad);
  return bytes;
}

// Each stripe has ten independently length-prefixed frames. Loading stripe
// zero first gives a coarse sample spanning the whole motion.
function pack(dir, k) {
  const parts = [];
  for (let i = k + 1; i <= 80; i += 8) {
    const file = path.join(dir, frame(i));
    const image = webp(read(file, maxFrame), file);
    const prefix = Buffer.alloc(4);
    prefix.writeUInt32LE(image.length);
    parts.push(prefix, image);
  }
  return Buffer.concat(parts);
}

function unpack(file) {
  const bytes = read(file, 10 * (maxFrame + 4));
  let pos = 0;
  for (let i = 0; i < 10; i++) {
    check(pos + 4 <= bytes.length, 'Missing frame in ' + file);
    const end = pos + 4 + bytes.readUInt32LE(pos);
    check(end <= bytes.length, 'Truncated frame in ' + file);
    webp(bytes.subarray(pos + 4, end), file);
    pos = end;
  }
  check(pos === bytes.length, 'Extra data in ' + file);
  return bytes;
}

function assets(ad, dir, dest) {
  const digest = createHash('sha256');
  files(dir, [...ad.scenes.map(s => s.id), ...(dest ? ['advert.json'] : [])]);
  for (const { id, story } of ad.scenes) {
    const folder = path.join(dir, id);
    files(folder, ['prompt.txt', ...(story ? ['brand.webp'] : []), ...(dest ? frames : ['000.webp', ...stripes])]);
    if (dest) fs.mkdirSync(path.join(dest, id));
    function accept(name, data) {
      digest.update(id + '/' + name + ':' + data.length + ':').update(data);
      if (dest) fs.writeFileSync(path.join(dest, id, name), data, { flag: 'wx' });
    }
    const prompt = read(path.join(folder, 'prompt.txt'), 256 * 1024);
    text(decode.decode(prompt), true);
    accept('prompt.txt', prompt);
    if (story) {
      const brand = path.join(folder, 'brand.webp');
      accept('brand.webp', webp(read(brand, maxFrame), brand, 600, 200));
    }
    const poster = path.join(folder, '000.webp');
    accept('000.webp', webp(read(poster, maxFrame), poster));
    stripes.forEach((name, k) => accept(name, dest ? pack(folder, k) : unpack(path.join(folder, name))));
  }
  return digest.digest('hex');
}

export function adverts() {
  for (const dir of ['content', 'public', 'public/assets']) files(path.join(root, dir));
  const list = files(catalog).map(name => {
    check(/^[a-z0-9-]+\.json$/.test(name), 'Unexpected registry entry');
    const { ad, digest } = metadata(path.join(catalog, name), false);
    check(name === ad.id + '.json', 'Advert filename and ID differ');
    return { ad, digest };
  });
  check(list.length, 'Motion registry is empty');
  files(media, list.map(({ ad }) => ad.id));
  for (const { ad, digest } of list) {
    check(assets(ad, path.join(media, ad.id)) === digest, 'Asset mismatch for ' + ad.id);
  }
  return list.map(item => item.ad).sort((a, b) => b.completed.localeCompare(a.completed) || a.id.localeCompare(b.id, 'en'));
}

function add(input) {
  check(input && path.isAbsolute(input) && !input.split(path.sep).includes('..'), 'Use an absolute package directory');
  const dir = path.resolve(input);
  files(dir);
  const { ad } = metadata(path.join(dir, 'advert.json'), true);
  const stage = fs.mkdtempSync(path.join(root, '.motion-'));
  try {
    const bundle = path.join(stage, ad.id);
    fs.mkdirSync(bundle);
    const digest = assets(ad, dir, bundle);
    check(assets(ad, bundle) === digest, 'Staged asset mismatch');
    const json = path.join(stage, ad.id + '.json');
    fs.writeFileSync(json, JSON.stringify({ ...ad, digest }, null, 2) + '\n', { flag: 'wx' });
    metadata(json, false);
    for (const rel of ['content', 'public', 'public/assets', 'content/motion', 'public/assets/motion']) {
      const target = path.join(root, rel);
      if (!fs.lstatSync(target, { throwIfNoEntry: false })) fs.mkdirSync(target);
      files(target);
    }
    const existing = files(catalog).length || files(media).length ? adverts() : [];
    const target = path.join(media, ad.id);
    const record = path.join(catalog, ad.id + '.json');
    const same = existing.find(row => row.id === ad.id);
    if (same) {
      check(isDeepStrictEqual(same, ad) && metadata(record, false).digest === digest, 'Conflicting advert ' + ad.id);
      return 'Already registered ' + ad.id;
    }
    check(!fs.existsSync(record) && !fs.existsSync(target), 'Destination is occupied');
    fs.renameSync(bundle, target);
    try {
      fs.linkSync(json, record);
    } catch (error) {
      fs.renameSync(target, bundle);
      throw error;
    }
    return 'Registered ' + ad.id;
  } finally {
    fs.rmSync(stage, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === script) {
  try {
    check(process.argv.length === 4 && process.argv[2] === 'add', 'Usage: node scripts/motion.mjs add /absolute/package');
    console.log(add(process.argv[3]));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
