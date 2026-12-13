# Wes Kao · Project Hub

個人作品的統一入口，以遊戲優先、個人檔案及其他作品分區呈現。這是私人原始碼儲存庫，不會自動公開部署。

## 畫面預覽

[桌面版（1440px）](docs/screenshots/desktop.webp) · [手機版（390px）](docs/screenshots/mobile.webp)

## 開發

Node.js 24+，使用 npm。

```bash
npm ci
npm run dev
npm test
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

`npm run build` 產出 `dist/`，可部署至靜態網站服務（Vite 使用相對路徑）。GitHub Pages 的私人 repository 支援取決於 GitHub 帳號方案，部署後的網站可見性和 repository 可見性是兩回事；請先確認是否要公開網站。

## 新增作品

編輯 `src/catalog.ts` 的 `projects`，新增唯一 ID、分類、名稱、摘要、封面、連結及標籤。分類排序為 games → profile → other；未指定或未知分類自動歸入 other。將專案封面放入 `public/images/`，使用 960 × 540 WebP。圖片保持原始比例並填入一致的畫布，避免裁掉封面文字。

## 封面來源

全部使用使用者既有專案的素材，轉為本地 WebP，不依賴第三方圖床：

| 作品 | 原始 repository 內路徑 |
| --- | --- |
| Skyline Rush | [public/og-image.jpeg](https://github.com/weskao/skyline-rush/blob/main/public/og-image.jpeg) |
| Eclipse Survivors | [assets/og-cover.png](https://github.com/weskao/eclipse-survivors/blob/main/assets/og-cover.png) |
| 個人檔案 | [personal-website/public/og-image.jpg](https://github.com/weskao/personl_profile/blob/main/personal-website/public/og-image.jpg) |
| 選舉觀測站 | [docs/screenshots/desktop.jpeg](https://github.com/weskao/taiwan-election-2026-dashboard/blob/main/docs/screenshots/desktop.jpeg) |

## 驗收

分類排序、未知分類、大小寫無關搜尋、空結果、連結、圖片和 320 / 390 / 768 / 1440px 響應式版面。

GitHub Actions CI 提供手動執行，避免私人 repo 自動消耗 Actions 額度。
