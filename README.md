# 1140619

官網客服知識頁產生器：AI 依照 `content/` 內容與 `design/design-brief.md` 版型規範，
遵守 `CLAUDE.md` 規則，產生/更新靜態頁面。

## 快速開始

```bash
npm run build      # 讀 content/ + design/tokens.json + templates/，輸出到 dist/
```

- 新增/修改知識條目：編輯 `content/<分類>/*.md`（frontmatter 規則見 `CLAUDE.md`）。
- 調整版型：改 `design/tokens.json`（顏色、字級、間距等），細節見 `design/design-brief.md`。
- 產生結果在 `dist/`（build 產物，不進版控，不要手改）。

沒有安裝任何 npm 套件，純 Node.js 內建模組即可執行。
