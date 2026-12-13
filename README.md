# Wes Kao · Project Hub

個人作品的統一入口，以遊戲優先、個人檔案及其他作品分區呈現。這是私人原始碼儲存庫，不會自動公開部署。

## 畫面預覽

[桌面版（1440px）](docs/screenshots/desktop.webp) · [手機版（390px）](docs/screenshots/mobile.webp)

## 開發

Node.js 24+，使用 npm。常用指令可用 `make help` 查詢：

```bash
make dev          # 開發伺服器（預設 target，首次請先 npm ci）
make phone        # 開發伺服器開放區網，用手機測試
make test         # 單元測試（node --test）
make e2e          # Playwright 瀏覽器測試（首次：npx playwright install chromium）
make audit-ui     # UI 稽核：build 後檢查溢出、裁切、遮擋、重疊、<44px 觸控區（截圖存 ui-audit/）
node scripts/capture-implementation.mjs <dev-server-url>   # 重拍 docs/designs/ice-blue/implementation/ 截圖與影片
make build        # 型別檢查 + 產出 dist/
make preview      # 預覽 dist/
make check-links  # 檢查設定中的外部連結
make verify       # 完整關卡：必要時安裝 → 測試 → build → e2e
```

## 設定

可調整的內容都在 `src/config/*.ts`（連結、開關、分頁、作品、音訊），不必改元件：

| 檔案 | 內容 |
| --- | --- |
| `src/config/site.ts` | 網站資訊與功能開關 |
| `src/config/categories.ts` | 分頁；沒有可見作品的分頁自動隱藏 |
| `src/config/projects.ts` | 作品紀錄、連結與圖片路徑 |
| `src/config/audio.ts` | 背景音樂與音效 |

文字在 `src/i18n/locales/*.json`。新增或隱藏作品／分頁、調整音訊的步驟見 `.claude/skills/`（`hub-add-project`、`hub-audio`）。結構與規則見 [ARCHITECTURE.md](ARCHITECTURE.md) 及 [CLAUDE.md](CLAUDE.md)。

## 封面來源

全部使用使用者既有專案的素材，轉為本地 WebP，不依賴第三方圖床：

| 作品 | 原始 repository 內路徑 |
| --- | --- |
| Skyline Rush | [public/og-image.jpeg](https://github.com/weskao/skyline-rush/blob/main/public/og-image.jpeg) |
| Eclipse Survivors | [assets/og-cover.png](https://github.com/weskao/eclipse-survivors/blob/main/assets/og-cover.png) |
| 個人檔案 | [personal-website/public/og-image.jpg](https://github.com/weskao/personl_profile/blob/main/personal-website/public/og-image.jpg) |
| 選舉觀測站 | [docs/screenshots/desktop.jpeg](https://github.com/weskao/taiwan-election-2026-dashboard/blob/main/docs/screenshots/desktop.jpeg) |

## 部署

尚未部署。Vercel（`vercel.json`）與 GitHub Pages（手動 workflow `deploy-pages.yml`）都已備妥，但任一方式都會讓網站公開，需經擁有者決定。步驟與回滾見 [docs/deploy.md](docs/deploy.md)。

## CI

GitHub Actions CI 在推送 `develop`、`feature/**`、pull request 及手動觸發時執行；同一 ref 的舊執行會被取消，e2e 失敗時上傳 Playwright 報告。

## 作品版本

卡片顯示 GitHub 最新正式版，資料存於 `src/config/project-versions.json`。本機可用有權讀取來源 repo 的 GitHub CLI 執行 `npm run versions:sync`。查詢全部成功後才更新版本表。

`Refresh project versions` workflow 可手動觸發，並在進入預設分支後每日台北時間 07:27 檢查。請在 Project Hub 設定 Actions secret `PROJECT_RELEASES_TOKEN`，使用對私有來源 `eclipse-survivors`、`personl_profile` 有 **Contents: Read-only** 權限的 fine-grained token。只有版本有變更時才執行完整測試並提交版本表。
