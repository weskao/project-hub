# Project Hub · Ice Blue UI/UX Overhaul

設計文件：[plan.html](docs/designs/ice-blue/plan.html) · [互動構想原型](docs/designs/ice-blue/prototype.html) · [素材清單](docs/designs/ice-blue/asset-manifest.json)

## Phase 1 — Art direction and assets
- [x] 將主題配色由金色換為淺藍／深海軍藍。
- [x] 下載原始專案素材，記錄 GitHub 路徑及 blob SHA，保存個人檔案與選舉觀測站來源圖。
- [x] 產生 Skyline Rush 桌面 16:9、手機直向 4:5 新圖，平板採 4:3 專用取景。
- [x] 產生 Eclipse Survivors 桌面 16:9、手機直向 4:5 新圖，平板採 4:3 專用取景。
- [x] 個人檔案與選舉觀測站分別準備 desktop、tablet、mobile WebP，共 12 張，不使用 SVG。
- [x] 產出 desktop、tablet、mobile portrait、mobile landscape、foldable cover、foldable open 七種完整構想圖（含平板橫向）。
- [x] 重製 3 張立體裝置展示圖、2 張 hover / press 狀態圖，以真實瀏覽器畫面取代舊構想圖。
- [x] 淺藍漸層膠囊、柔和圓角、玻璃質感、浮水印、CSS 背景動態及 hover / press 原型。
- [x] 建立 HTML 設計計劃書及獨立互動原型，內嵌所有預覽與素材。
- [x] Chromium 原型驗證：七種 viewport 無橫向 overflow、圖片載入及正確來源、搜尋及分類行為。
- [ ] 使用者最終確認 AI 新圖與原遊戲角色、車款一致性及可發布性。

## Phase 2 — Vue 3 integration (TDD)
- [ ] 擴充 catalog Project 型別與 image variants；未分類維持 Other，Games 永遠優先。
- [ ] 先寫 responsive image source 和 catalog 行為測試，再串接本地素材。
- [ ] 實作共用 ProjectCard，依 category 呈現沉浸式遊戲／緊湊作品卡片。
- [ ] 採用 picture/source、適當 srcset/sizes 與 dimensions，保留語意、alt 及讀屏順序。
- [ ] 套用 Ice Blue tokens、搜尋、filter、CTA、focus 與 hover；不使用 SVG 或新增不必要套件。
- [ ] 實作背景浮水印、22 秒漂移光暈、滑鼠封面微縮放與膠囊按壓回饋；避免行動裝置 hover 位移，適用 prefers-reduced-motion。
- [ ] 保留既有所有遊戲、個人檔案 v0.7.1 release、其他作品網址。
- [ ] 支援 desktop、phone portrait、phone landscape、tablet、foldable open/cover 與 browser resize。
- [ ] 支援安全區與可用 viewport-segment hinge 時的布局；不支援時使用一般 RWD。
- [ ] 手機窄寬及旋轉時驗證 44px 目標、換行、無裁切與無橫向捲動。

## Phase 3 — Performance and acceptance
- [ ] LCP 首屏圖策略、其他圖懶載入、固定尺寸避免 CLS、無重複下載。
- [ ] 檢查打包大小及圖源實際請求；手機橫向依量測需要新增小尺寸寬圖 srcset。
- [ ] 擴充 Playwright：七個 viewport、正確 currentSrc、互動與 overflow、鍵盤操作。
- [ ] Chrome、Safari/WebKit、Firefox 驗收；使用實機 iPhone、Android、摺疊手機與平板測試安全區及觸控。
- [ ] npm test、npm run build、npm run test:e2e 通過；手動執行 GitHub Actions CI。
- [ ] 擷取實際 Vue 畫面並與本次概念圖逐裝置比較。
- [ ] 更新 README、版本與 CHANGELOG，維持 private repository；未經授權不部署。

## Phase 4 — Modern Ice Blue 實作補充（平行分流：core / audio / infra / icons）

### 設定檔與可維護性
- [ ] 所有連結、開關、分頁、作品、音訊設定集中於 `src/config/*.ts`，元件內無寫死網址。
- [ ] 作品、分頁、次要連結、功能皆有 `enabled` 開關；可顯示作品數為 0 的分頁整個隱藏。
- [ ] `make check-links` 以未登入身分驗證所有啟用中的對外連結。
- [ ] i18n（zh-TW、en）與語系切換；長標籤不破版。

### 視覺與動態
- [ ] 漸層設計：深海軍藍至冰藍多層放射漸層與金屬高光。
- [ ] 動態背景：約 22 秒環境光漂移、弧形光跡，僅使用 transform / opacity。
- [ ] 浮水印：低透明度天際線與 WK 字母組合。
- [ ] 科幻 HUD 風格分頁與按鈕（切角面板、冰藍邊光、選取狀態），全站介面風格一致。
- [ ] 分頁與音訊圖示（點陣 WebP，缺圖時退回純文字）。
- [ ] 游標與 hover：封面 1.045× 縮放、邊光與陰影轉場，僅限精確指標裝置。
- [ ] 點擊動畫：0.96× 按壓回饋、無漣漪、無瀏覽器點按高亮。

### 音訊
- [ ] 背景音樂（預設關閉、首次開啟才下載、頁面隱藏時暫停）與介面音效（合成），皆可由設定檔開關。

### 響應式與無障礙
- [ ] 七種參考 viewport 版面、中間寬度、超寬螢幕與 200% 縮放。
- [ ] 摺疊裝置：viewport-segment 轉軸避讓，不支援時退回一般 RWD。
- [ ] 無障礙：鍵盤操作、可見焦點、44px 觸控目標、prefers-reduced-motion。

### 效能
- [ ] 效能量測：圖片實際請求、打包大小、合成層數量、背景分頁停止工作。

### 交付
- [ ] `make dev` / `make verify` 等指令介面；Vercel 與 GitHub Pages 部署準備（不實際部署）。
- [ ] 專案 `CLAUDE.md`、`ARCHITECTURE.md`、`DESIGN.md` 與專案 skills。
- [ ] 視覺比對：`docs/designs/ice-blue/implementation/` 實際截圖與 `comparison.html`，`plan.html` 加上連結。
- [ ] CI 驗證：工作分支的 GitHub Actions 通過。
- [ ] 合併至 `develop` 並推送（不合併 `main`、不開 PR、不公開部署）。
- [ ] 實機驗收：iPhone、Android、摺疊手機、平板（無實機時維持未勾選）。

> 已勾選僅代表素材及 HTML 概念原型完成，不代表 Vue、遠端 CI 或實機驗收完成。
