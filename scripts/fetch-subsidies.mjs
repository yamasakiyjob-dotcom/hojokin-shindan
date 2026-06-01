// scripts/fetch-subsidies.mjs
// JグランツAPIから補助金データを取得し、診断用に正規化して public/data/subsidies.json に焼き込む。
// 実行: npm run fetch   (内部で node --env-file=.env を使用)
//
// 流れ:
//   1) 一覧API(/v1/public/subsidies)を各キーワードで叩いて補助金IDを集約（重複除去）
//   2) 詳細API(/v2/public/subsidies/id/{id})で業種・利用目的・補助率・公募要領などを取得
//   3) 診断に必要な項目だけ抜き出して正規化 → JSONに保存（公募要領PDFのBase64本体は破棄）

import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const OUT_DIR = join(ROOT, 'public', 'data');
const OUT_FILE = join(OUT_DIR, 'subsidies.json');

// ---- 設定（.envから） ----
const API_BASE = (process.env.JGRANTS_API_BASE || 'https://api.jgrants-portal.go.jp/exp/v1/public').replace(/\/$/, '');
// 詳細はV2を使う（業種/利用目的/補助率/類型などが取れる）。V2のベースは v1→v2 に置換。
const DETAIL_BASE = API_BASE.replace('/v1/', '/v2/');
// 既定キーワード（環境変数 JGRANTS_KEYWORDS が無くてもフル取得できるようにする）
const DEFAULT_KEYWORDS = '補助金,助成金,支援,給付金,奨励金,ものづくり,持続化,小規模事業者,IT導入,DX,デジタル,事業再構築,省エネ,脱炭素,環境,再エネ,設備投資,販路開拓,海外展開,輸出,創業,起業,スタートアップ,事業承継,人材,雇用,賃上げ,研究開発,新商品,観光,インバウンド,農業,食品,展示会,テレワーク,物価高騰,女性活躍,生産性向上,リスキリング,後継者,オンライン,店舗,商店街,飲食,宿泊,ホームページ,広告,知的財産,特許,認証,品質,安全,福祉,医療,子育て,まちづくり,地域';
const KEYWORDS = (process.env.JGRANTS_KEYWORDS || DEFAULT_KEYWORDS)
  .split(',').map((s) => s.trim()).filter(Boolean);
const ACCEPTANCE = process.env.JGRANTS_ACCEPTANCE === '0' ? '0' : '1';
// 取得上限：未指定 or 0 で「上限なし（網羅優先）」。数値を入れるとその件数で頭打ち。
const MAX_PER_KEYWORD = Number(process.env.JGRANTS_MAX_PER_KEYWORD) > 0
  ? Number(process.env.JGRANTS_MAX_PER_KEYWORD)
  : Infinity;
// 補助対象地域フィルタ（APIの target_area_search 列挙値）。
// 既定は全国＋一都三県（＋関東広域）＋関西2府4県（＋近畿広域）。
// 地域 × キーワードで総当たりし、首都圏・関西圏の事業者が使える補助金を網羅する。
const DEFAULT_TARGET_AREAS = '全国,関東・甲信越地方,東京都,神奈川県,埼玉県,千葉県,近畿地方,大阪府,京都府,兵庫県,奈良県,滋賀県,和歌山県';
const TARGET_AREAS = (process.env.JGRANTS_TARGET_AREAS || DEFAULT_TARGET_AREAS)
  .split(',').map((s) => s.trim()).filter(Boolean);

const SLEEP_MS = 250;          // API負荷軽減のための待機
const RETRY = 3;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJSON(url, attempt = 1) {
  try {
    const res = await fetch(url, {
      headers: { 'Accept': 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return await res.json();
  } catch (err) {
    if (attempt < RETRY) {
      await sleep(SLEEP_MS * attempt * 2);
      return getJSON(url, attempt + 1);
    }
    throw err;
  }
}

// 一覧API：キーワード（＋補助対象地域）でIDを集める
async function fetchListIds(keyword, area) {
  const params = new URLSearchParams({
    keyword,
    sort: 'acceptance_end_datetime',
    order: 'ASC',
    acceptance: ACCEPTANCE,
  });
  if (area) params.set('target_area_search', area);
  const url = `${API_BASE}/subsidies?${params.toString()}`;
  const json = await getJSON(url);
  const list = Array.isArray(json?.result) ? json.result : [];
  const limited = Number.isFinite(MAX_PER_KEYWORD) ? list.slice(0, MAX_PER_KEYWORD) : list;
  return limited.map((item) => ({
    id: item.id,
    // 一覧時点で取れる素材も拾っておく（詳細が取れなかった時のフォールバック）
    fallback: {
      no: item.name,
      title: item.title,
      area: item.target_area_search,
      employees: item.target_number_of_employees,
      maxLimit: item.subsidy_max_limit,
      acceptanceStart: item.acceptance_start_datetime,
      acceptanceEnd: item.acceptance_end_datetime,
      institution: item.institution_name,
    },
  }));
}

// HTMLタグ/余分な空白を除去してテキスト化
function stripText(s, max = 400) {
  if (!s) return '';
  const t = String(s)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
  return t.length > max ? t.slice(0, max) + '…' : t;
}

// 「 / 」区切りの文字列を配列に
function splitMulti(s) {
  if (!s) return [];
  return String(s).split('/').map((x) => x.trim()).filter(Boolean);
}

// 詳細API V2：重要項目を取得して正規化
async function fetchDetail(id, fallback) {
  const url = `${DETAIL_BASE}/subsidies/id/${encodeURIComponent(id)}`;
  let d = null;
  try {
    const json = await getJSON(url);
    d = Array.isArray(json?.result) ? json.result[0] : null;
  } catch {
    d = null;
  }
  if (!d) {
    // 詳細が取れない場合は一覧フォールバックで最低限を構成
    return {
      id,
      no: fallback?.no || '',
      title: fallback?.title || '(名称不明)',
      catchPhrase: '',
      summary: '',
      area: splitMulti(fallback?.area),
      areaDetail: '',
      employees: fallback?.employees || '従業員数の制約なし',
      industry: [],
      usePurpose: [],
      rate: '',
      maxLimit: Number(fallback?.maxLimit) || null,
      acceptanceStart: fallback?.acceptanceStart || '',
      acceptanceEnd: fallback?.acceptanceEnd || '',
      projectEnd: '',
      reception: '',
      multiple: null,
      granttype: '',
      institution: fallback?.institution || '',
      url: '',
      guidelineNames: [],
      partial: true,
    };
  }

  // 公募要領などはファイル名のみ保持（Base64本体は捨てる）
  const fileNames = (arr) => (Array.isArray(arr) ? arr.map((f) => f?.name).filter(Boolean) : []);

  return {
    id: d.id || id,
    no: d.name || fallback?.no || '',
    title: d.title || fallback?.title || '(名称不明)',
    catchPhrase: stripText(d.subsidy_catch_phrase, 120),
    summary: stripText(d.detail, 500),
    area: splitMulti(d.target_area_search || fallback?.area),
    areaDetail: stripText(d.target_area_detail, 120),
    employees: d.target_number_of_employees || fallback?.employees || '従業員数の制約なし',
    industry: splitMulti(d.industry),
    usePurpose: splitMulti(d.use_purpose),
    rate: stripText(d.subsidy_rate, 120),
    // 上限額は 0/未設定 を null（要問い合わせ）に正規化
    maxLimit: (Number(d.subsidy_max_limit) || Number(fallback?.maxLimit) || 0) || null,
    acceptanceStart: d.acceptance_start_datetime || fallback?.acceptanceStart || '',
    acceptanceEnd: d.acceptance_end_datetime || fallback?.acceptanceEnd || '',
    projectEnd: d.project_end_deadline || '',
    reception: d.request_reception_presence || '',
    multiple: typeof d.is_enable_multiple_request === 'boolean' ? d.is_enable_multiple_request : null,
    granttype: d.granttype || '',
    institution: d.institution_name || fallback?.institution || '',
    url: d.front_subsidy_detail_page_url || '',
    guidelineNames: fileNames(d.application_guidelines),
    partial: false,
  };
}

async function main() {
  console.log('=== 補助金データ取得開始 ===');
  console.log(`API_BASE     : ${API_BASE}`);
  console.log(`DETAIL_BASE  : ${DETAIL_BASE}`);
  console.log(`KEYWORDS     : ${KEYWORDS.length}語（${KEYWORDS.join(', ')}）`);
  console.log(`TARGET_AREAS : ${TARGET_AREAS.join(', ')}`);
  console.log(`ACCEPTANCE   : ${ACCEPTANCE}（1=受付中のみ）`);
  console.log(`MAX/keyword  : ${Number.isFinite(MAX_PER_KEYWORD) ? MAX_PER_KEYWORD : '上限なし（網羅優先）'}`);
  console.log('');

  // 1) ID集約（補助対象地域 × キーワードで総当たり・重複除去）
  const idMap = new Map();
  for (const area of TARGET_AREAS) {
    let areaAdded = 0;
    for (const kw of KEYWORDS) {
      try {
        const items = await fetchListIds(kw, area);
        for (const it of items) {
          if (it.id && !idMap.has(it.id)) {
            idMap.set(it.id, it.fallback);
            areaAdded++;
          }
        }
      } catch (err) {
        console.warn(`  [一覧] ${area}×"${kw}" 取得失敗: ${err.message}`);
      }
      await sleep(SLEEP_MS);
    }
    console.log(`  [一覧] ${area} → 新規${areaAdded}件（累計ユニーク${idMap.size}件）`);
  }
  const ids = [...idMap.keys()];
  console.log(`\nユニーク補助金ID: ${ids.length}件\n`);

  if (ids.length === 0) {
    console.error('取得できた補助金が0件でした。ネットワーク/APIキーワードを確認してください。');
    process.exit(1);
  }

  // 2) 詳細取得（直列・待機ありでAPIに優しく）
  const subsidies = [];
  let i = 0;
  for (const id of ids) {
    i++;
    const item = await fetchDetail(id, idMap.get(id));
    subsidies.push(item);
    const flag = item.partial ? '△(詳細なし)' : '○';
    process.stdout.write(`\r  [詳細] ${i}/${ids.length} ${flag}  ${item.title.slice(0, 24)}`.padEnd(70));
    await sleep(SLEEP_MS);
  }
  console.log('\n');

  // 3) 保存
  const payload = {
    generatedAt: new Date().toISOString(),
    source: 'jGrants 補助金情報取得API（デジタル庁）',
    count: subsidies.length,
    subsidies,
  };
  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(OUT_FILE, JSON.stringify(payload, null, 2), 'utf-8');

  const partials = subsidies.filter((s) => s.partial).length;
  console.log(`=== 完了 ===`);
  console.log(`保存先: ${OUT_FILE}`);
  console.log(`件数: ${subsidies.length}（うち詳細欠落: ${partials}）`);
}

main().catch((err) => {
  console.error('\n致命的エラー:', err);
  process.exit(1);
});
