#!/usr/bin/env node
// postbuild-staging.mjs
//
// 見本 (staging) 用のビルドだけ、検索エンジンに載らないようにする。
// 環境変数 HB_STAGING=1 のときだけ動き、それ以外は何もしない (本番の出力は変わらない)。
//   - dist/**/*.html の <head> に <meta name="robots" content="noindex, nofollow"> を入れる
//     (既にある robots の meta は外して、この 1 つにそろえる)
//   - dist/robots.txt を Disallow: / にする
//
// Starlight の head 設定では public/ の HTML (ツールのページなど) に届かないため、
// ビルド後の HTML を直接書き換える。

import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

if (process.env.HB_STAGING !== '1') process.exit(0);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(path.resolve(__dirname, '..'), 'dist');

const META = '<meta name="robots" content="noindex, nofollow">';
const ROBOTS_META_RE = /<meta\b[^>]*\bname\s*=\s*["']robots["'][^>]*>/gi;
const HEAD_OPEN_RE = /<head\b[^>]*>/i;

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (entry.isFile() && entry.name.endsWith('.html')) yield full;
  }
}

// Astro のリダイレクト用ページは <head> を書かない (<!doctype html><title>…)。
// その場合は doctype の直後に入れる (ブラウザは暗黙の <head> に入れる)。
const DOCTYPE_RE = /^\s*<!doctype html>/i;

let changed = 0;
const skipped = [];
for await (const file of walk(DIST)) {
  const html = await readFile(file, 'utf8');
  const stripped = html.replace(ROBOTS_META_RE, '');
  let out;
  if (HEAD_OPEN_RE.test(stripped)) out = stripped.replace(HEAD_OPEN_RE, (m) => `${m}${META}`);
  else if (DOCTYPE_RE.test(stripped)) out = stripped.replace(DOCTYPE_RE, (m) => `${m}${META}`);
  else {
    skipped.push(path.relative(DIST, file));
    continue;
  }
  await writeFile(file, out);
  changed++;
}

await writeFile(path.join(DIST, 'robots.txt'), '# staging build (HB_STAGING=1): not for indexing\nUser-agent: *\nDisallow: /\n');

console.log(`[postbuild-staging] noindex を ${changed} ページに入れ、robots.txt を Disallow: / にした`);
if (skipped.length) console.log(`[postbuild-staging] <head> も doctype も無い HTML (そのまま): ${skipped.join(', ')}`);
