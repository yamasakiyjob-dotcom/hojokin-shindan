# 公開と「毎朝9時の自動更新」セットアップ手順

この手順で、(1) サイトをVercelで公開し、(2) 毎朝9時(JST)に補助金データが自動で最新化されるようにします。

仕組み：
```
毎朝9時(JST) → GitHub Actions が Vercel の Deploy Hook を叩く
            → Vercel が再ビルド（npm run build = JグランツAPIから最新取得→JSON生成）
            → 最新データでサイト再公開
```

---

## 前提

- GitHub アカウント
- Vercel アカウント（GitHubでログイン可）

## STEP 1. GitHub にリポジトリを作成してコードを上げる

このフォルダ（`hojokintool`）をGitHubの新規リポジトリにpushします。
※ `.env` は `.gitignore` 済みなので**アップロードされません**（LINE URL等の設定値はVercel側に登録します）。

```powershell
cd c:\Users\yamas\00_AI\hojokintool
git init
git add .
git commit -m "初回コミット：補助金診断ツール"
# GitHubで空のリポジトリを作成し、表示されるURLを使って:
git remote add origin https://github.com/＜ユーザー名＞/＜リポジトリ名＞.git
git branch -M main
git push -u origin main
```

## STEP 2. Vercel にインポート

1. https://vercel.com → 「Add New… → Project」
2. STEP 1 のGitHubリポジトリを選択して Import
3. 設定は `vercel.json` が自動で効くので基本そのまま。念のため確認：
   - **Build Command**: `npm run build`
   - **Output Directory**: `public`
   - Framework Preset: Other
4. **Environment Variables** に以下を登録（`.env` の中身と同じ値）：

   | Name | Value（例） |
   |---|---|
   | `LINE_URL` | `https://line.me/R/ti/p/@977pcxbq` |
   | `SITE_BRAND` | あなたの屋号・会社名 |
   | `CONTACT_NOTE` | 診断結果のPDFを保存し、公式LINEから送ってください。… |
   | `JGRANTS_KEYWORDS` | （`.env`の値をコピペ） |
   | `JGRANTS_ACCEPTANCE` | `1` |
   | `JGRANTS_MAX_PER_KEYWORD` | `80` |

5. 「Deploy」を押す → ビルド中にAPIから取得（数分）→ 公開URLが発行されます 🎉

## STEP 3. Vercel トークンを発行

1. https://vercel.com/account/tokens を開く
2. 「Create Token」→ 名前（例 `github-actions`）・スコープ（Full / 該当チーム）・有効期限（No Expiration 推奨）
3. 生成された **トークン文字列をコピー**（この画面でしか見られないので注意）

## STEP 4. GitHub にトークンを登録

1. GitHubリポジトリ → **Settings → Secrets and variables → Actions → New repository secret**
2. Name: `VERCEL_TOKEN` / Secret: STEP 3 でコピーしたトークン
3. 保存

これで完了です。`.github/workflows/daily-update.yml` が毎朝9時(JST)に自動実行され、
JグランツAPIから最新取得→Vercel本番デプロイまで自動で回ります。
（org/project ID はワークフローに直書き済み・機密ではありません）

---

## 動作確認・手動更新

- **今すぐ手動で更新したい時**：GitHubリポジトリ → **Actions → 「Daily data refresh」→ Run workflow**（＝手動の「最新情報を取得」ボタン代わり）
- うまく動かない時は Actions のログと、Vercel の Deployments のログを確認

## 設定を変えたい時

- **LINE URL・屋号を変更**：Vercel の Environment Variables を編集 → 「Redeploy」
- **取得キーワード・件数を変更**：同上（`JGRANTS_KEYWORDS` 等を編集）→ Redeploy
- ローカルで試す時は `.env` を編集して `npm run build && npm run dev`

## 補足：自動更新だけ先に止めたい

`.github/workflows/daily-update.yml` の `schedule` 行を消す（または GitHub Actions をDisable）すれば、手動更新のみになります。
