// scripts/gen-config.mjs
// .env のブランド/LINE/案内文を、静的サイトが読める public/data/config.json に書き出す。
// 実行: npm run config  （ネットワーク不要。LINE URL等を変えたらこれだけ再実行すればOK）
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'public', 'data');
const OUT_FILE = join(OUT_DIR, 'config.json');

const config = {
  brand: process.env.SITE_BRAND || '補助金診断',
  lineUrl: process.env.LINE_URL || '',
  contactNote: process.env.CONTACT_NOTE || '診断結果のPDFを保存し、公式LINEからお送りください。',
};

await mkdir(OUT_DIR, { recursive: true });
await writeFile(OUT_FILE, JSON.stringify(config, null, 2), 'utf-8');
console.log('config.json を書き出しました:', config);
