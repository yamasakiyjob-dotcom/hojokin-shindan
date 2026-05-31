# 補助金診断ツール

自社情報（所在地・業種・従業員数・目的）を入力すると、JグランツのオープンデータをもとにＡ対象になりそうな補助金リストと、公募要領の重要項目（補助上限額・補助率・締切・対象者など）を表示します。診断結果はPDFで保存でき、公式LINEから相談につなげる導線を備えています。

- **構成**：静的サイト1枚（HTML/CSS/JS）＋ ビルド時にJグランツAPIからデータを焼き込み
- **データ出典**：jGrants 補助金情報取得API（デジタル庁・公開API／キー不要）

## ディレクトリ

```
hojokintool/
├─ .env                     設定（実値）※公開しない
├─ .env.example             設定テンプレート
├─ jgrants-api.yaml         JグランツAPIのOpenAPI仕様
├─ package.json
├─ scripts/
│  ├─ fetch-subsidies.mjs   APIから取得→public/data/subsidies.json に焼き込み
│  ├─ gen-config.mjs        .env→public/data/config.json を生成
│  └─ serve.mjs             ローカル確認用の簡易サーバ
└─ public/                  ← これが公開フォルダ（Vercelに上げるのはここ）
   ├─ index.html
   ├─ style.css
   ├─ app.js
   └─ data/
      ├─ subsidies.json     補助金データ（自動生成）
      └─ config.json        ブランド/LINE設定（自動生成）
```

## セットアップ

1. 設定ファイルを用意（初回のみ）
   ```powershell
   Copy-Item .env.example .env
   ```
   `.env` を開き、最低限つぎを自分の値に変更：
   - `LINE_URL` … 公式LINEの友だち追加URL（例 `https://lin.ee/xxxxxxx`）
   - `SITE_BRAND` … サイトに表示する屋号・会社名
   - `JGRANTS_KEYWORDS` … 取得したい補助金の検索キーワード（カンマ区切り）

2. データ取得＋設定生成（ビルド）
   ```powershell
   npm run build
   ```
   - `npm run fetch` … APIから補助金データを取得（ネットワーク通信あり）
   - `npm run config` … `.env`の値を`config.json`へ反映（LINE URL等を変えた時はこれだけでOK）

3. ローカルで確認
   ```powershell
   npm run dev
   ```
   → http://localhost:5173 を開く

## 公開（Vercel）

`public/` フォルダを静的サイトとして公開します。`/deploy` スキル、または Vercel CLI で `public` を指定してデプロイしてください。

## 更新運用

- 補助金は締切で入れ替わるため、**定期的に `npm run build` を実行**して `public/data/subsidies.json` を更新し、再デプロイしてください（例：週1回）。
- 取得範囲は `.env` の `JGRANTS_KEYWORDS` / `JGRANTS_MAX_PER_KEYWORD` / `JGRANTS_ACCEPTANCE` で調整できます。

## マッチングの考え方

- **対象要件（ハードフィルタ）**：対象地域（全国／地方／都道府県）・従業員数の上限・対象業種
- **関連度（ソフト）**：利用目的の一致数でおすすめ順を決定
- ※簡易判定です。最終的な申請可否・要件は各補助金の公募要領と事務局の判断によります。
