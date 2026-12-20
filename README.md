<p align="center">
  <img src="public/images/meta/icon-512.png" alt="作品總覽 / Project Hub App Icon" width="200" height="200" />
</p>

<h1 align="center">作品總覽｜Project Hub</h1>

<p align="center"><em><strong>在同一個入口玩遊戲、試工具，探索 Wes Kao 的個人作品。<br>Play browser games, try tools, and explore Wes Kao’s projects in one place.</strong></em></p>

<p align="center">
  <a href="https://project-hub-wes.vercel.app"><strong>開啟 Project Hub 線上版 · Open Project Hub</strong></a>
  · <a href="https://weskao.github.io/project-hub/"><strong>GitHub Pages</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/platform-Web%20%2F%20PWA-lightgrey" alt="Web / PWA">
  <img src="https://img.shields.io/badge/Vue-3-42b883?logo=vuedotjs&amp;logoColor=white" alt="Vue 3">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&amp;logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Vite-646CFF?logo=vite&amp;logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/languages-繁體中文%20%2F%20English-64748b" alt="繁體中文 / English">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-9ed7ff" alt="MIT License"></a>
</p>

<p align="center">
  <img src="public/images/meta/project-hub-og.jpg?v=2" alt="Project Hub 社群分享預覽，包含 Skyline Rush、Eclipse Survivors 的六位英雄和台灣選舉觀測站" width="800" />
</p>

---

Project Hub 是單頁作品入口，將瀏覽器遊戲、個人網站和其他專案放在一起。開啟作品前，可以先看封面、簡介和最新正式版號，再從卡片直接進入遊戲或網站。

## 收錄作品

| 作品 | 內容 |
| --- | --- |
| [Skyline Rush](https://skyline-rush-prod.vercel.app/) | 3D 瀏覽器競速遊戲 |
| [Eclipse Survivors](https://eclipse-survivors.vercel.app/) | 瀏覽器生存動作遊戲 |
| [Wes Kao 個人網站](https://weskao-profile.vercel.app/) | 個人介紹與作品集 |
| [選舉觀測站](https://weskao.github.io/taiwan-election-2026-dashboard/) | 台灣地方選舉結果與候選人資料 |

## 介面預覽

### 繁體中文

<p align="center">
  <a href="docs/screenshots/desktop.webp?v=2"><img src="docs/screenshots/desktop.webp?v=2" alt="繁體中文桌面版，橫向並排顯示遊戲卡片" width="72%"></a>
  <a href="docs/screenshots/mobile.webp?v=2"><img src="docs/screenshots/mobile.webp?v=2" alt="繁體中文手機版，搜尋 Eclipse 後顯示新版 Eclipse Survivors 直式封面" width="22%"></a>
</p>

### English

<p align="center">
  <a href="docs/screenshots/desktop-en.webp?v=2"><img src="docs/screenshots/desktop-en.webp?v=2" alt="English desktop overview with Games, Profile, and Other sections" width="72%"></a>
  <a href="docs/screenshots/mobile-en.webp?v=2"><img src="docs/screenshots/mobile-en.webp?v=2" alt="English mobile view filtered to Eclipse Survivors, showing its new portrait cover" width="22%"></a>
</p>

截圖由 Playwright Chromium 擷取本機的正式建置預覽。桌面圖呈現 1440px 寬的完整頁面，手機圖呈現 390px 寬的 Eclipse 搜尋結果與直式封面。點擊圖片可查看原尺寸。

## 功能

- **分類與搜尋**｜以遊戲、個人檔案與其他作品瀏覽，依目前語言搜尋作品名稱、說明或標籤。沒有可見作品的分類會自動隱藏。
- **雙語介面**｜預設為繁體中文，可從頁首切換 English。瀏覽器會記住語言選擇。
- **響應式版面**｜遊戲使用大幅封面，個人檔案與其他作品使用緊湊版卡片。封面會依裝置視窗選用桌面、平板或手機的本機 WebP。
- **操作與音訊**｜支援鍵盤操作、可見焦點和系統減少動態效果偏好。背景音樂與介面音效可在頁首分別開關。

## UI 設計

Ice Blue 介面以深海軍藍為底，用冰藍描邊、切角和半透明面板呈現遊戲 HUD 的視覺風格。選中分頁以亮邊和暖色底線標示，遊戲卡片保留更大的封面空間。色彩、字體、間距和動態規則見 [設計規範](DESIGN.md)。

### 響應式封面規則 / Responsive artwork

- 個人檔案、儀表板等以原圖為準的精簡卡片，使用共用 `ProjectArtwork` 保持原比例與完整內容；圖片比例與畫框不符時，以接近原圖邊緣的共用底色 `--art-matte` 填滿整個畫框，不拉伸、裁掉內容或另外生成圖片。
- Use the same artwork rule on desktop, tablet, phones and foldables in either orientation. Keep the existing responsive WebP variants and check both horizontal and vertical padding when adding an asset. Immersive game covers may still use `cover` with their device-specific framing.

## 本機開發

使用 Vue 3、TypeScript、Vite、Vue I18n 與原生 CSS。需要 Node.js 24 和 npm。

```bash
npm ci
npm run dev
```

要執行完整驗證，先安裝 Playwright Chromium，再執行測試與建置。

```bash
npx playwright install chromium
make verify
```

| 指令 | 用途 |
| --- | --- |
| `make phone` | 開放開發伺服器讓區網內的手機測試 |
| `make build` / `make preview` | 產生並預覽 `dist/` |
| `make check-links` | 檢查設定中的外部連結 |
| `make audit-ui` | 檢查溢出、裁切、重疊與觸控目標，結果存於 `ui-audit/` |
| `make help` | 列出其他指令 |

## 維護作品與設定

| 位置 | 內容 |
| --- | --- |
| `src/config/site.ts` | 品牌、GitHub 連結、語言與功能開關 |
| `src/config/categories.ts` | 分類、排序和卡片版型 |
| `src/config/projects.ts` | 作品、標籤、外部連結和各裝置封面 |
| `src/config/audio.ts` | 背景音樂及介面音效 |
| `src/i18n/locales/*.json` | 繁體中文與英文文案 |

新增作品時，在作品設定新增一筆紀錄、在兩份語系補上文案，並將各尺寸的 WebP 放進 `public/images/`。設定中的素材路徑使用 `images/…` 這類相對路徑，以便網站在子路徑下正確載入。結構和元件分工見 [專案架構](ARCHITECTURE.md)。

作品卡片的版本來自 `src/config/project-versions.json`。具備來源儲存庫讀取權限的 GitHub CLI 可執行 `npm run versions:sync`，全部查詢成功後才會寫入版本表。`Refresh project versions` workflow 可手動執行，也會從預設分支排程於台北時間 07:27 檢查，私有來源的讀取權限由 Actions secret `PROJECT_RELEASES_TOKEN` 提供。

## CI 與部署

GitHub Actions 會在 `main`、`develop`、`feature/**` 的推送和 pull request 上執行單元測試、建置與瀏覽器測試。從 `main` 執行 `$release` 會透過版本標籤發布到 GitHub Pages 和 Vercel。手動執行發布工作流程時可選擇其中一個平台。CI 失敗與部署結果會透過 Telegram 通知。設定與回滾步驟見 [部署指南](docs/deploy.md)。

## 授權與素材

Project Hub 的程式碼採用 [MIT License](LICENSE)。遊戲封面以原專案的宣傳圖為參考，個人檔案與選舉觀測站則沿用原專案的圖像。封面皆以本機 WebP 提供，所附字型的授權檔位於 `src/styles/fonts/`。

| 作品 | 原始素材 |
| --- | --- |
| Skyline Rush | [競速封面](https://github.com/weskao/skyline-rush/blob/main/public/og-image.jpeg) |
| Eclipse Survivors | [遊戲封面](https://github.com/weskao/eclipse-survivors/blob/main/assets/og-cover.png) |
| 個人檔案 | [個人網站封面](https://github.com/weskao/personl_profile/blob/main/personal-website/public/og-image.jpg) |
| 選舉觀測站 | [桌面版截圖](https://github.com/weskao/taiwan-election-2026-dashboard/blob/main/docs/screenshots/desktop.jpeg) |
