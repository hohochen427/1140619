# CLAUDE.md — 官網客服知識頁維護規則

這個 repo 的目的：AI 在維護「官網客服知識頁」時，只編輯 `content/` 裡的知識內容，
版型規範看 `design/design-brief.md`，跑 `npm run build`（或 `node scripts/build.js`）
產生 `dist/` 靜態頁面。

## 檔案結構與職責

| 路徑 | 誰負責改 | 說明 |
|---|---|---|
| `content/*.md` | ✅ AI 主要編輯目標 | 每篇客服知識條目 |
| `content/categories.json` | ✅ 新增分類時編輯 | 分類清單與排序 |
| `design/design-brief.md`、`design/tokens.json` | ⚠️ 只在使用者明確要求改版型時編輯 | 版型/視覺規範 |
| `templates/*` | ⚠️ 只在使用者明確要求改版型結構時編輯 | HTML/CSS 樣板，用 `{{TOKEN_*}}` 佔位符 |
| `scripts/*` | ⚠️ 只在需要新增產生邏輯時編輯 | 產生器本體 |
| `dist/` | 🚫 絕對不要手動編輯 | build 產物，每次 `npm run build` 會整個重建、覆蓋 |

## 新增/修改一篇知識條目的標準流程

1. 在對應分類資料夾（`content/<category>/`）新增或編輯一個 `.md` 檔。
2. Frontmatter 必填欄位：`title`、`category`、`order`、`updated`（YYYY-MM-DD）、`tags`
   （逗號分隔）。缺任一欄位 `scripts/build.js` 會直接拋錯中止，這是刻意設計的防呆。
3. 內文第一段一定要是「一句話結論」，之後才展開步驟或說明。
4. 遇到沒有依據的政策/數字（退款天數、服務時間、保固期限等），**不要編造**，
   寫 `TODO：需補充依據`，並在回覆使用者時明確說明這段還缺真實資料來源。
5. 跑 `npm run build`，確認輸出沒有錯誤、`dist/` 有正確產生對應頁面。
6. 若新增了全新分類，記得同步更新 `content/categories.json`。

## 新增一個全新分類的流程

1. 在 `content/categories.json` 新增一筆 `{ "slug", "name", "order" }`。
2. 在 `content/` 底下新增對應 `slug` 的資料夾，裡面放至少一篇 `.md`。
3. 跑 `npm run build`；`scripts/build.js` 會自動依 `categories.json` 找對應資料夾產生分類頁與文章頁，不需要改 `scripts/build.js` 本身。

## 版型規則

- 一律遵守 `design/design-brief.md`。任何顏色、字級、間距只能引用
  `design/tokens.json` 裡已定義的值；要新增/調整視覺變數，改 `tokens.json`，
  不要在 `templates/*.html` 或產生出的 CSS 裡寫死數值。
- 不要引入額外前端框架或建置工具；本專案刻意維持零依賴、`node scripts/build.js`
  就能跑完。

## 內容語氣規則

- 繁體中文、客服口吻，直接給答案，避免行銷用語與誇大形容詞。
- 不捏造 `content/` 裡沒有依據的事實（政策、費用、時限、聯絡方式等）。
- 每次更新內容都要更新該篇的 `updated` 欄位為當天日期。

## 執行方式

```bash
npm run build      # 讀 content/ + design/tokens.json + templates/，輸出 dist/
```

沒有安裝任何 npm 套件，`npm install` 不是必要步驟（`node_modules` 不會存在也沒關係）。
