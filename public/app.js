// app.js — 補助金診断ツールのフロント処理
// 1) data/subsidies.json と data/config.json を読み込む
// 2) フォーム入力で対象補助金をマッチング
// 3) 結果カードを描画／PDF出力／LINE導線

'use strict';

// ====== マスタ定義 ======
const PREFECTURES = [
  '北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県',
  '茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県',
  '新潟県','富山県','石川県','福井県','山梨県','長野県',
  '岐阜県','静岡県','愛知県','三重県',
  '滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県',
  '鳥取県','島根県','岡山県','広島県','山口県',
  '徳島県','香川県','愛媛県','高知県',
  '福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県',
];

// 都道府県 → JグランツAPIの地方区分
const PREF_TO_REGION = {
  '北海道':'北海道地方',
  '青森県':'東北地方','岩手県':'東北地方','宮城県':'東北地方','秋田県':'東北地方','山形県':'東北地方','福島県':'東北地方',
  '茨城県':'関東・甲信越地方','栃木県':'関東・甲信越地方','群馬県':'関東・甲信越地方','埼玉県':'関東・甲信越地方','千葉県':'関東・甲信越地方','東京都':'関東・甲信越地方','神奈川県':'関東・甲信越地方','新潟県':'関東・甲信越地方','山梨県':'関東・甲信越地方','長野県':'関東・甲信越地方',
  '富山県':'東海・北陸地方','石川県':'東海・北陸地方','福井県':'東海・北陸地方','岐阜県':'東海・北陸地方','静岡県':'東海・北陸地方','愛知県':'東海・北陸地方','三重県':'東海・北陸地方',
  '滋賀県':'近畿地方','京都府':'近畿地方','大阪府':'近畿地方','兵庫県':'近畿地方','奈良県':'近畿地方','和歌山県':'近畿地方',
  '鳥取県':'中国地方','島根県':'中国地方','岡山県':'中国地方','広島県':'中国地方','山口県':'中国地方',
  '徳島県':'四国地方','香川県':'四国地方','愛媛県':'四国地方','高知県':'四国地方',
  '福岡県':'九州・沖縄地方','佐賀県':'九州・沖縄地方','長崎県':'九州・沖縄地方','熊本県':'九州・沖縄地方','大分県':'九州・沖縄地方','宮崎県':'九州・沖縄地方','鹿児島県':'九州・沖縄地方','沖縄県':'九州・沖縄地方',
};

const INDUSTRIES = [
  '農業、林業','漁業','鉱業、採石業、砂利採取業','建設業','製造業',
  '電気・ガス・熱供給・水道業','情報通信業','運輸業、郵便業','卸売業、小売業',
  '金融業、保険業','不動産業、物品賃貸業','学術研究、専門・技術サービス業',
  '宿泊業、飲食サービス業','生活関連サービス業、娯楽業','教育、学習支援業',
  '医療、福祉','複合サービス事業','サービス業（他に分類されないもの）',
  '公務（他に分類されるものを除く）','分類不能の産業',
];
const ALL_INDUSTRY_COUNT = 20; // 全業種とみなす閾値（これ以上含むなら「全業種対象」と表示）

const PURPOSES = [
  '新たな事業を行いたい','販路拡大・海外展開をしたい','イベント・事業運営支援がほしい',
  '事業を引き継ぎたい','研究開発・実証事業を行いたい','人材育成を行いたい',
  '資金繰りを改善したい','設備整備・IT導入をしたい','雇用・職場環境を改善したい',
  'エコ・SDGs活動支援がほしい','災害（自然災害、感染症等）支援がほしい',
  '教育・子育て・少子化支援がほしい','スポーツ・文化支援がほしい',
  '安全・防災対策支援がほしい','まちづくり・地域振興支援がほしい',
];

// 事業ステージ → 関連キーワード（本文に含まれていれば加点）
const STAGE_KEYWORDS = {
  pre: ['創業', '起業', 'スタートアップ', '開業', '新規開業', '創業前'],
  young: ['創業', '起業', 'スタートアップ', '第二創業', '若手', '新規'],
  existing: [],
};

// フリーワードの類義語展開。
// 利用者が日常語（EC・HP等）で入力しても、Jグランツの公募要領で実際に使われる
// 表現（販路開拓・電子商取引など）に内部展開して検索ヒットさせる。
// キーは正規化（小文字・半角）後の語と一致させること。
// 値は「その語と一緒に探すと精度が上がる、公募要領で実際に使われる表現」。
// 「オンライン」「デジタル」など広すぎる語はノイズ源になるので意図的に入れない。
const SYNONYMS = {
  'ec': ['販路開拓', '電子商取引', '通信販売', 'ネット販売', 'ネットショップ'],
  'ecサイト': ['販路開拓', '電子商取引', '通信販売', 'ネットショップ'],
  '越境ec': ['海外展開', '輸出', '販路開拓', '電子商取引'],
  'ネットショップ': ['販路開拓', '電子商取引', '通信販売', 'ネット販売'],
  '通販': ['販路開拓', '電子商取引', '通信販売'],
  'オンラインショップ': ['販路開拓', '電子商取引', '通信販売', 'ネットショップ'],
  'ネット販売': ['販路開拓', '電子商取引', '通信販売'],
  'hp': ['ホームページ', 'web', 'ウェブサイト'],
  'ホームページ': ['ホームページ', 'web', 'ウェブサイト'],
  'ウェブサイト': ['ホームページ', 'web', 'ウェブサイト'],
  'web': ['ホームページ', 'web', 'ウェブサイト'],
  'キャッシュレス': ['キャッシュレス', '決済'],
  '集客': ['販路開拓', '広告', 'プロモーション'],
  'sns': ['広告', 'プロモーション', 'マーケティング'],
  '販促': ['販路開拓', '広告', 'プロモーション'],
  'アプリ': ['アプリ', 'システム', 'it導入'],
  'インボイス': ['インボイス', '会計', '電子帳簿'],
};

// 入力語を類義語込みに展開（正規化済みの配列を返す・重複除去）
function expandWords(words) {
  const out = new Set();
  for (const w of words) {
    out.add(w);
    const syns = SYNONYMS[w];
    if (syns) for (const s of syns) out.add(normalize(s));
  }
  return [...out];
}

// 語が本文に含まれるか判定。
// 英数字だけの短い語（ec, web 等）を単純 includes すると、英文中の
// "recycle"→ec、"website"→web のように誤爆する。英字語は前後が英数字でない
// 「単語境界」でのみ一致とみなす（日本語語はそのまま includes）。
const ASCII_WORD_RE = new Map();
function matchInText(text, w) {
  if (/^[a-z0-9]+$/.test(w)) {
    let re = ASCII_WORD_RE.get(w);
    if (!re) {
      re = new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z0-9]|$)');
      ASCII_WORD_RE.set(w, re);
    }
    return re.test(text);
  }
  return text.includes(w);
}

// 表示する最大件数（スコア上位）
const MAX_DISPLAY = 30;

// 事業ステージのラベル（PDF表示用）
const STAGE_LABEL = { pre: 'これから創業・起業', young: '創業5年以内', existing: '既存事業（5年超）' };

// 全角→半角・小文字化して検索しやすく正規化
function normalize(s) {
  return String(s || '')
    .replace(/[Ａ-Ｚａ-ｚ０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
    .toLowerCase();
}

// 補助金1件の検索対象テキストを合成（キャッシュ）
function searchTextOf(s) {
  if (s.__search) return s.__search;
  const blob = [s.title, s.catchPhrase, s.summary, s.institution, s.granttype,
    (s.usePurpose || []).join(' '), (s.industry || []).join(' '), (s.guidelineNames || []).join(' ')]
    .join(' ');
  s.__search = normalize(blob);
  return s.__search;
}

// 従業員数ラベル → 上限/下限の数値判定
function employeesMatch(label, n) {
  if (!label || label.includes('制約なし')) return true;
  const m = String(label).match(/(\d+)/);
  if (!m) return true;
  const num = Number(m[1]);
  if (label.includes('以上')) return n >= num;
  return n <= num; // 「〜名以下」
}

// ====== 状態 ======
let SUBSIDIES = [];
let CONFIG = { brand: '補助金診断', lineUrl: '', contactNote: '' };
let META = { generatedAt: '', source: '' };
let lastResult = null;   // 直近の診断結果（PDF用）
let lastInput = null;

// ====== ユーティリティ ======
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// 直近のフリーワード（ハイライト用）
let RAW_WORDS = [];
// テキストをエスケープしつつ、フリーワード一致箇所を<mark>で強調
function highlight(text, words) {
  let html = esc(text);
  for (const w of (words || [])) {
    if (!w || w.length < 2) continue;
    const esc2 = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // 英数字だけの語は単語境界でのみ強調（英文中の部分一致を避ける）
    const re = /^[a-z0-9]+$/.test(w)
      ? new RegExp('(^|[^a-zA-Z0-9])(' + esc2 + ')(?![a-zA-Z0-9])', 'gi')
      : new RegExp(esc2, 'gi');
    html = /^[a-z0-9]+$/.test(w)
      ? html.replace(re, (m, p1, p2) => `${p1}<mark>${p2}</mark>`)
      : html.replace(re, (m) => `<mark>${m}</mark>`);
  }
  return html;
}

function yen(n) {
  if (n == null || isNaN(n) || Number(n) <= 0) return '要問い合わせ';
  const v = Number(n);
  if (v >= 100000000) return (v / 100000000).toLocaleString('ja-JP', { maximumFractionDigits: 2 }) + '億円';
  if (v >= 10000) return (v / 10000).toLocaleString('ja-JP', { maximumFractionDigits: 1 }) + '万円';
  return v.toLocaleString('ja-JP') + '円';
}

function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d)) return '—';
  return d.toLocaleDateString('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' });
}

function daysLeft(iso) {
  if (!iso) return null;
  const end = new Date(iso);
  if (isNaN(end)) return null;
  const now = new Date();
  return Math.ceil((end - now) / 86400000);
}

function industryLabel(arr) {
  if (!arr || arr.length === 0) return '指定なし（全業種対象の可能性）';
  if (arr.length >= ALL_INDUSTRY_COUNT) return '全業種対象';
  return arr.join('、');
}

// ====== マッチング ======
// 方針：地域・従業員数・業種は「対象要件（ハードフィルタ）」。
// それ以外（フリーワード・目的・上限額・ステージ）は基本「スコア（おすすめ順）」にして、
// 候補が減りすぎないようにする。フリーワード/上限額は指定された時だけ絞り込みに使う。
function diagnose(input) {
  const region = PREF_TO_REGION[input.pref];
  // 入力語ごとに「本人の語＋類義語」のグループを作る。
  // 1グループ内のどれかが本文にヒットすれば、その入力語は一致とみなす。
  const rawWords = normalize(input.keyword).split(/[\s　,、]+/).filter((w) => w.length >= 2);
  const wordGroups = rawWords.map((w) => expandWords([w]));
  const stageWords = STAGE_KEYWORDS[input.stage] || [];
  let eligibleCount = 0;
  const results = [];

  for (const s of SUBSIDIES) {
    // --- 地域（ハードフィルタ）---
    const areaOk = !s.area || s.area.length === 0 ||
      s.area.includes('全国') || s.area.includes(input.pref) ||
      (region && s.area.includes(region));
    if (!areaOk) continue;

    // --- 従業員数（ハードフィルタ）---
    if (!employeesMatch(s.employees, input.employees)) continue;

    // --- 業種（ハードフィルタ。指定なし or 該当を含む）---
    const indOk = !s.industry || s.industry.length === 0 || s.industry.includes(input.industry);
    if (!indOk) continue;

    const dleft = daysLeft(s.acceptanceEnd);
    const open = s.reception !== '無' && (dleft == null || dleft >= 0);

    // --- 受付状況（既定では受付中のみ）---
    if (!input.includeClosed && !open) continue;

    // --- 希望上限額（指定時のみ絞り込み）---
    if (input.minAmount > 0 && !(s.maxLimit != null && s.maxLimit >= input.minAmount)) continue;

    eligibleCount++;

    // --- フリーワード（指定時のみ絞り込み＋スコア）---
    // 各入力語グループ（本人の語＋類義語）のうち、1語でも本文にあれば1ヒット。
    let wordHits = 0;
    if (wordGroups.length) {
      const text = searchTextOf(s);
      wordHits = wordGroups.filter((group) => group.some((w) => matchInText(text, w))).length;
      if (wordHits === 0) continue; // 入力語に一つもヒットしないものは除外
    }

    // --- 目的 ---
    // 既定はソフト（スコア加点）。purposeOnly が ON のときだけハードフィルタ化して、
    // 選んだ目的に合致しない補助金（≒利用者に無縁なもの）を画面から除外する。
    const overlap = input.purposes.filter((p) => (s.usePurpose || []).includes(p));
    if (input.purposeOnly && input.purposes.length && overlap.length === 0) continue;

    // --- ステージ（ソフト：本文にステージ語が含まれれば加点）---
    let stageHit = 0;
    if (stageWords.length) {
      const text = searchTextOf(s);
      stageHit = stageWords.some((w) => text.includes(normalize(w))) ? 1 : 0;
    }

    // スコア：フリーワード(×3) ＋ 目的(×2) ＋ ステージ(×1) ＋ 受付中(+0.5)
    const score = wordHits * 3 + overlap.length * 2 + stageHit + (open ? 0.5 : 0);

    results.push({
      s, matchedPurposes: overlap, wordHits, stageHit, score, daysLeft: dleft, open,
    });
  }

  // 並び替え：スコア desc → 受付中 → 締切が近い順
  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.open !== b.open) return a.open ? -1 : 1;
    const ad = a.daysLeft == null ? Infinity : (a.daysLeft < 0 ? Infinity : a.daysLeft);
    const bd = b.daysLeft == null ? Infinity : (b.daysLeft < 0 ? Infinity : b.daysLeft);
    return ad - bd;
  });

  return { results, eligibleCount };
}

// ====== 描画 ======
function deadlineBadge(r) {
  const d = r.daysLeft;
  if (r.s.reception === '無') return '<span class="badge badge-gray">申請受付：無</span>';
  if (d == null) return '<span class="badge badge-gray">締切：随時／未定</span>';
  if (d < 0) return '<span class="badge badge-gray">受付終了</span>';
  if (d <= 14) return `<span class="badge badge-red">締切まで残り${d}日</span>`;
  if (d <= 45) return `<span class="badge badge-orange">締切まで残り${d}日</span>`;
  return `<span class="badge badge-green">締切まで残り${d}日</span>`;
}

function kv(label, value) {
  return `<div class="kv"><dt>${esc(label)}</dt><dd>${value}</dd></div>`;
}

function renderCard(r, idx) {
  const s = r.s;
  const strong = (r.wordHits > 0) || (r.matchedPurposes && r.matchedPurposes.length > 0) || r.stageHit;
  const fit = strong
    ? '<span class="fit fit-high">★ あなたの条件にぴったり</span>'
    : '<span class="fit fit-mid">対象の可能性あり</span>';

  const purposeHtml = (s.usePurpose || []).map((p) =>
    r.matchedPurposes.includes(p) ? `<mark>${esc(p)}</mark>` : esc(p)
  ).join(' / ') || '—';

  const guides = (s.guidelineNames && s.guidelineNames.length)
    ? s.guidelineNames.map(esc).join('、')
    : '公式ページに掲載';

  const link = s.url
    ? `<a class="card-link" href="${esc(s.url)}" target="_blank" rel="noopener">📑 公募要領・詳細を見る（jGrants公式）→</a>`
    : '';

  return `
  <article class="result-card">
    <div class="card-head">
      <div class="card-rank">${idx + 1}</div>
      <div class="card-titlebox">
        <div class="card-badges">${fit} ${deadlineBadge(r)}</div>
        <h3 class="card-title">${highlight(s.title, RAW_WORDS)}</h3>
        ${s.catchPhrase ? `<p class="card-catch">${highlight(s.catchPhrase, RAW_WORDS)}</p>` : ''}
      </div>
    </div>

    ${s.summary ? `<p class="card-summary">${highlight(s.summary, RAW_WORDS)}</p>` : ''}

    <dl class="kv-grid">
      ${kv('補助上限額', `<strong class="amount">${yen(s.maxLimit)}</strong>`)}
      ${kv('補助率', esc(s.rate || '要問い合わせ'))}
      ${kv('対象地域', esc((s.area || []).join('、') || '—'))}
      ${kv('対象業種', esc(industryLabel(s.industry)))}
      ${kv('対象従業員数', esc(s.employees || '—'))}
      ${kv('募集期間', `${fmtDate(s.acceptanceStart)} 〜 ${fmtDate(s.acceptanceEnd)}`)}
      ${s.projectEnd ? kv('事業終了期限', fmtDate(s.projectEnd)) : ''}
      ${kv('利用目的', purposeHtml)}
      ${kv('申請受付', esc(s.reception || '—') + (s.multiple === true ? '（複数回申請可）' : ''))}
      ${s.granttype ? kv('類型', esc(s.granttype)) : ''}
      ${s.institution ? kv('制度名', esc(s.institution)) : ''}
      ${kv('公募要領', esc(guides))}
    </dl>
    ${link}
  </article>`;
}

function renderResults(results, input) {
  const resultsEl = $('#results');
  const noEl = $('#noResults');
  const listEl = $('#resultList');

  if (results.length === 0) {
    resultsEl.hidden = true;
    noEl.hidden = false;
    noEl.scrollIntoView({ behavior: 'smooth' });
    return;
  }

  noEl.hidden = true;
  resultsEl.hidden = false;

  const openCount = results.filter((r) => r.open).length;
  const shown = Math.min(results.length, MAX_DISPLAY);
  const more = results.length > MAX_DISPLAY
    ? `<span class="result-more">（関連度の高い上位${MAX_DISPLAY}件を表示）</span>` : '';
  $('#resultSummary').innerHTML =
    `<strong>${esc(input.pref)}・${esc(input.industry)}・従業員${esc(input.employees)}名</strong> の条件で、` +
    `<strong class="big">${results.length}件</strong> の補助金が対象になりそうです（うち受付中 ${openCount}件）。${more}`;

  listEl.innerHTML = results.slice(0, MAX_DISPLAY).map((r, i) => renderCard(r, i)).join('');
  resultsEl.scrollIntoView({ behavior: 'smooth' });
}

// ====== PDF出力 ======
async function generatePDF() {
  if (!lastResult || !lastResult.length) return;
  const overlay = $('#overlay');
  $('#overlayText').textContent = 'PDFを作成中…';
  overlay.hidden = false;

  try {
    const report = $('#report');
    report.innerHTML = buildReportHTML(lastResult, lastInput);

    // ライブラリ確認
    if (typeof html2canvas === 'undefined' || !window.jspdf) {
      throw new Error('PDFライブラリの読み込みに失敗しました。通信環境をご確認ください。');
    }

    const canvas = await html2canvas(report, { scale: 2, backgroundColor: '#ffffff', useCORS: true, windowWidth: 794 });
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageW = 210, pageH = 297;
    const imgW = pageW;
    const imgH = (canvas.height * imgW) / canvas.width;

    let heightLeft = imgH;
    let position = 0;
    const imgData = canvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(imgData, 'JPEG', 0, position, imgW, imgH);
    heightLeft -= pageH;
    while (heightLeft > 0) {
      position -= pageH;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, imgW, imgH);
      heightLeft -= pageH;
    }

    const today = new Date().toLocaleDateString('ja-JP', { timeZone: 'Asia/Tokyo' }).replace(/\//g, '');
    pdf.save(`補助金診断結果_${today}.pdf`);
    report.innerHTML = '';
  } catch (err) {
    alert('PDF作成でエラーが発生しました：' + err.message);
  } finally {
    overlay.hidden = true;
  }
}

function buildReportHTML(results, input) {
  const rows = results.map((r, i) => {
    const s = r.s;
    return `
    <div class="r-card">
      <div class="r-card-head">
        <span class="r-rank">${i + 1}</span>
        <h3>${esc(s.title)}</h3>
      </div>
      ${s.catchPhrase ? `<p class="r-catch">${esc(s.catchPhrase)}</p>` : ''}
      <table class="r-table">
        <tr><th>補助上限額</th><td>${yen(s.maxLimit)}</td><th>補助率</th><td>${esc(s.rate || '要問合せ')}</td></tr>
        <tr><th>対象地域</th><td>${esc((s.area || []).join('、') || '—')}</td><th>対象業種</th><td>${esc(industryLabel(s.industry))}</td></tr>
        <tr><th>対象従業員数</th><td>${esc(s.employees || '—')}</td><th>申請受付</th><td>${esc(s.reception || '—')}</td></tr>
        <tr><th>募集期間</th><td colspan="3">${fmtDate(s.acceptanceStart)} 〜 ${fmtDate(s.acceptanceEnd)}${s.projectEnd ? `（事業終了期限：${fmtDate(s.projectEnd)}）` : ''}</td></tr>
        <tr><th>利用目的</th><td colspan="3">${esc((s.usePurpose || []).join(' / ') || '—')}</td></tr>
        ${s.institution ? `<tr><th>制度名</th><td colspan="3">${esc(s.institution)}</td></tr>` : ''}
        <tr><th>公募要領</th><td colspan="3">${esc((s.guidelineNames || []).join('、') || '公式ページに掲載')}　${s.url ? esc(s.url) : ''}</td></tr>
      </table>
    </div>`;
  }).join('');

  return `
  <div class="r-wrap">
    <div class="r-header">
      <h1>補助金診断結果レポート</h1>
      <p class="r-brand">${esc(CONFIG.brand)}</p>
    </div>
    <div class="r-input">
      <strong>診断条件：</strong>
      所在地：${esc(input.pref)}／業種：${esc(input.industry)}／従業員数：${esc(input.employees)}名${input.orgType ? `／事業形態：${esc(input.orgType)}` : ''}${input.capital ? `／資本金：${esc(input.capital)}万円` : ''}${input.stage ? `／ステージ：${esc(STAGE_LABEL[input.stage] || '')}` : ''}<br>
      ${input.keyword ? `フリーワード：${esc(input.keyword)}<br>` : ''}
      目的：${esc(input.purposes.join('、') || '指定なし')}${input.purposeOnly && input.purposes.length ? '（目的で絞り込み）' : ''}${input.minAmount ? `／希望上限額：${yen(input.minAmount)}以上` : ''}
    </div>
    <p class="r-count">対象になりそうな補助金：<strong>${results.length}件</strong></p>
    ${rows}
    <div class="r-cta">
      <p><strong>${esc(CONFIG.contactNote)}</strong></p>
      ${CONFIG.lineUrl ? `<p>公式LINE：${esc(CONFIG.lineUrl)}</p>` : ''}
    </div>
    <p class="r-foot">出典：${esc(META.source || 'jGrants 補助金情報取得API')}／データ取得：${fmtDate(META.generatedAt)}　※実際の申請可否・要件は各公募要領をご確認ください。</p>
  </div>`;
}

// ====== 初期化 ======
function fillSelect(el, items, placeholder) {
  el.innerHTML = `<option value="">${placeholder}</option>` +
    items.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
}

function renderPurposeChips() {
  $('#purposeList').innerHTML = PURPOSES.map((p, i) => `
    <label class="chip">
      <input type="checkbox" name="purpose" value="${esc(p)}" />
      <span>${esc(p)}</span>
    </label>`).join('');

  // 目的を1つ以上選んだときだけ「目的で絞り込む」トグルを表示する
  const wrap = $('#purposeOnlyWrap');
  const sync = () => {
    const any = $$('input[name="purpose"]:checked').length > 0;
    wrap.hidden = !any;
    if (!any) $('#purposeOnly').checked = false;
  };
  $('#purposeList').addEventListener('change', sync);
  sync();
}

function applyConfig() {
  $('#footCopy').textContent = `© ${new Date().getFullYear()} ${CONFIG.brand}`;
  $('#footSource').textContent = `データ出典：${META.source || 'jGrants 補助金情報取得API（デジタル庁）'}／最終更新：${fmtDate(META.generatedAt)}（対象 ${SUBSIDIES.length}件）`;
  $('#dataNote').textContent = `最新の公募データ（${SUBSIDIES.length}件）をもとに診断します。`;
  $('#ctaNote').textContent = CONFIG.contactNote;
  if (CONFIG.lineUrl) {
    for (const id of ['lineBtn', 'lineBtnNo', 'headerLine']) {
      const el = document.getElementById(id);
      if (el) { el.href = CONFIG.lineUrl; el.hidden = false; }
    }
  }
}

async function init() {
  fillSelect($('#pref'), PREFECTURES, '選択してください');
  fillSelect($('#industry'), INDUSTRIES, '選択してください');
  renderPurposeChips();

  try {
    const [subRes, cfgRes] = await Promise.all([
      fetch('./data/subsidies.json', { cache: 'no-cache' }),
      fetch('./data/config.json', { cache: 'no-cache' }).catch(() => null),
    ]);
    const data = await subRes.json();
    SUBSIDIES = data.subsidies || [];
    META = { generatedAt: data.generatedAt, source: data.source };
    if (cfgRes && cfgRes.ok) CONFIG = { ...CONFIG, ...(await cfgRes.json()) };
  } catch (err) {
    console.error(err);
    $('#dataNote').textContent = '⚠ データの読み込みに失敗しました。時間をおいて再度お試しください。';
  }

  applyConfig();

  $('#diagnoseForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const pref = $('#pref').value;
    const industry = $('#industry').value;
    const employees = Number($('#employees').value);
    if (!pref || !industry || !($('#employees').value !== '' && employees >= 0)) {
      alert('所在地・業種・従業員数を入力してください。');
      return;
    }
    const purposes = $$('input[name="purpose"]:checked').map((c) => c.value);

    lastInput = {
      pref, industry, employees, purposes,
      capital: $('#capital').value ? Number($('#capital').value) : null,
      orgType: $('#orgType').value,
      stage: $('#stage').value,
      keyword: $('#keyword').value.trim(),
      minAmount: Number($('#minAmount').value) || 0,
      includeClosed: $('#includeClosed').checked,
      purposeOnly: $('#purposeOnly').checked,
    };
    // ハイライト対象は入力語＋類義語（例：「EC」で引くと本文の「販路開拓」も光る）
    const baseWords = lastInput.keyword.split(/[\s　,、]+/).filter((w) => w.length >= 2);
    RAW_WORDS = expandWords(baseWords.map(normalize));
    const { results } = diagnose(lastInput);
    lastResult = results.slice(0, MAX_DISPLAY); // PDFは表示分（上位）に合わせる
    renderResults(results, lastInput);
  });

  $('#resetBtn').addEventListener('click', () => {
    $('#results').hidden = true;
    $('#noResults').hidden = true;
  });

  $('#pdfBtn').addEventListener('click', generatePDF);
}

document.addEventListener('DOMContentLoaded', init);
