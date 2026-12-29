import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

const env = { ...(existsSync('.env.local') ? parseEnv(readFileSync('.env.local', 'utf8')) : {}), ...process.env };
const rules = {
  NEXT_PUBLIC_GA_ID: /^G-[A-Z0-9]+$/,
  NEXT_PUBLIC_CLARITY_ID: /^[a-z0-9]+$/i,
  ADSENSE_ENABLED: /^(true|false)$/,
  NEXT_PUBLIC_ENABLE_SUBSCRIPTION_SALES: /^false$/,
};
if (env.ADSENSE_ENABLED === 'true') {
  rules.ADSENSE_PUBLISHER_ID = /^ca-pub-\d{16}$/;
  rules.ADSENSE_ARTICLE_SLOT_ID = /^\d+$/;
}
const invalid = Object.keys(rules).filter(key => !rules[key].test(env[key] ?? ''));
if (invalid.length) throw new Error('Missing or invalid production settings: ' + invalid.join(', '));
console.log('Public production settings verified.');
