/* eslint-disable @typescript-eslint/no-require-imports -- Standalone ops script. */
/**
 * IndexNow 送信スクリプト（Bing / Yandex 向け）。
 *
 * 使い方:
 *   node scripts/indexnow-submit.cjs --dry-run                 # sitemap の全URLを対象に、送信せず一覧だけ表示
 *   node scripts/indexnow-submit.cjs                           # sitemap の全URLを送信
 *   node scripts/indexnow-submit.cjs https://www.haritaro.jp/tsubo/li4 ...  # 指定URLだけ送信
 *   node scripts/indexnow-submit.cjs --file urls.txt           # 1行1URLのファイルから送信
 *
 * 鍵は public/ 配下の <key>.txt（ファイル名＝鍵）を自動検出する。
 * デプロイ後に鍵ファイルが https://www.haritaro.jp/<key>.txt で取得できる状態で実行すること。
 */
const fs = require('node:fs');
const path = require('node:path');

const HOST = 'www.haritaro.jp';
const ORIGIN = `https://${HOST}`;
const root = path.resolve(__dirname, '..');

function findKey() {
  const candidates = fs.readdirSync(path.join(root, 'public'))
    .filter(name => /^[0-9a-f]{32}\.txt$/.test(name));
  if (candidates.length !== 1) throw new Error(`IndexNow key file not found uniquely in public/ (found: ${candidates.join(', ') || 'none'})`);
  const key = candidates[0].replace(/\.txt$/, '');
  const content = fs.readFileSync(path.join(root, 'public', candidates[0]), 'utf8').trim();
  if (content !== key) throw new Error('IndexNow key file content must equal its file name.');
  return key;
}

async function urlsFromSitemap() {
  const res = await fetch(`${ORIGIN}/sitemap.xml`);
  if (!res.ok) throw new Error(`sitemap fetch failed: ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const fileIndex = args.indexOf('--file');
  let urls;
  if (fileIndex >= 0) {
    urls = fs.readFileSync(args[fileIndex + 1], 'utf8').split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  } else {
    const positional = args.filter(arg => arg.startsWith('http'));
    urls = positional.length > 0 ? positional : await urlsFromSitemap();
  }
  urls = [...new Set(urls)].filter(url => url.startsWith(`${ORIGIN}/`) || url === ORIGIN);
  if (urls.length === 0) throw new Error('No target URLs.');
  const key = findKey();
  console.log(`IndexNow targets: ${urls.length} URLs (key ${key.slice(0, 8)}…)`);
  if (dryRun) {
    for (const url of urls.slice(0, 20)) console.log(' ', url);
    if (urls.length > 20) console.log(`  … and ${urls.length - 20} more`);
    console.log('Dry run: nothing submitted.');
    return;
  }
  // IndexNow は1リクエスト最大10,000 URL。バッチに分けて送る。
  const BATCH = 10000;
  for (let i = 0; i < urls.length; i += BATCH) {
    const batch = urls.slice(i, i + BATCH);
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key, keyLocation: `${ORIGIN}/${key}.txt`, urlList: batch }),
    });
    console.log(`Batch ${i / BATCH + 1}: ${batch.length} URLs -> HTTP ${res.status}`);
    if (!res.ok) throw new Error(`IndexNow submission failed: ${res.status} ${await res.text()}`);
  }
  console.log('IndexNow submission complete.');
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
