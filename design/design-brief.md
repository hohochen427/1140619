# 客服知識中心 Design Brief

給負責產生/維護官網客服知識頁的人（或 AI）看的版型規範。所有版型參數的機器可讀版本在
`design/tokens.json`，`scripts/build.js` 會直接讀取該檔產生 CSS 變數 —— **改版型請改
`tokens.json`，不要在產生出來的 HTML/CSS 裡手改顏色或字級**。

## 1. 頁面類型

| 頁面 | 對應模板 | 內容來源 |
|---|---|---|
| 首頁 / 分類總覽 | `templates/index.html` | `content/categories.json` + 各分類下文章的 frontmatter |
| 分類頁 | `templates/category.html` | 該分類資料夾底下所有 `.md` |
| 文章頁（單一知識條目） | `templates/article.html` | 單一 `.md` 檔 |

## 2. 版面結構（三頁共用）

```
┌───────────────────────────────────────────┐
│ Header：站名 + 麵包屑                        │
├───────────────┬─────────────────────────────┤
│ Sidebar        │ Main content                │
│ （分類/文章導覽） │ - H1 標題                    │
│ 寬度＝           │ - 最後更新日期                │
│ tokens.layout.  │ - 內文（Markdown 轉出）        │
│ sidebarWidth    │ - 相關文章（同分類其他條目）    │
├───────────────┴─────────────────────────────┤
│ Footer：聯絡資訊 / 版權                        │
└───────────────────────────────────────────┘
```

- 容器最大寬度：`tokens.layout.maxWidth`，置中。
- 小於 `tokens.layout.breakpointMobile` 時 Sidebar 收合到 Main 上方（單欄）。
- 間距一律用 `tokens.layout.spacingUnit` 的倍數（8px 基準）。

## 3. 視覺規範

- 字體：`tokens.font.family`（Noto Sans TC 優先，中文閱讀優化）。
- 顏色只能用 `tokens.color.*`，不得新增未定義色票。
- 主色 `primary` 只用在：連結、目前選中的導覽項目、CTA 按鈕。
- 內文顏色固定 `text`，輔助說明文字（例如最後更新日期）用 `textMuted`。
- 卡片/區塊圓角統一 `layout.radius`。

## 4. 內容規則（給 AI 產生內容時遵守）

- 每篇知識條目一定要有 frontmatter：`title`、`category`、`order`、`updated`、`tags`。
- 語氣：繁體中文、客服口吻、直接給答案，避免行銷用語。
- 禁止捏造 `content/` 裡沒有依據的政策或數字（例如退款天數、保固期限）—— 找不到依據要標記
  `TODO：需補充依據` 而不是自己編。
- 每篇文章開頭第一段是「一句話結論」，方便使用者快速掃過。

## 5. 不允許的做法

- 不要手改 `dist/` 產生出來的 HTML（那是 build 產物，會被覆蓋）。
- 不要在 `templates/*.html` 裡寫死顏色/字級數值，一律用 `{{TOKEN_*}}` 佔位符，由
  `scripts/build.js` 注入。
- 不要引入額外的前端框架或建置工具（Webpack/Vite/React…）；本專案刻意維持零依賴、
  純 Node.js 腳本可跑。
