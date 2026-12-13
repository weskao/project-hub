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

> 已勾選僅代表素材及 HTML 概念原型完成，不代表 Vue、遠端 CI 或實機驗收完成。
