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
- [ ] 使用者最終確認 AI 新圖與原遊戲角色、車款一致性及可發布性。（六張封面延續原宣傳圖。Skyline Rush 封面的車頭及尾翼與現行車庫車款不同，Eclipse Survivors 封面人物的服裝及武器與現行角色不同；待確認素材方向及公開使用權。）

## Phase 2 — Vue 3 integration (TDD)
- [x] 擴充 catalog Project 型別與 image variants；未分類維持 Other，Games 永遠優先。
- [x] 先寫 responsive image source 和 catalog 行為測試，再串接本地素材。
- [x] 實作共用 ProjectCard，依 category 呈現沉浸式遊戲／緊湊作品卡片。
- [x] 採用 picture/source、適當 srcset/sizes 與 dimensions，保留語意、alt 及讀屏順序。
- [x] 套用 Ice Blue tokens、搜尋、filter、CTA、focus 與 hover；不使用 SVG 或新增不必要套件。
- [x] 實作背景浮水印、22 秒漂移光暈、滑鼠封面微縮放與膠囊按壓回饋；避免行動裝置 hover 位移，適用 prefers-reduced-motion。（按壓回饋套用於 HUD 切角按鈕，取代膠囊造型。）
- [x] 保留既有所有遊戲、個人檔案 v0.7.1 release、其他作品網址。
- [x] 支援 desktop、phone portrait、phone landscape、tablet、foldable open/cover 與 browser resize。
- [x] 支援安全區與可用 viewport-segment hinge 時的布局；不支援時使用一般 RWD。（Chrome 模擬已驗證瀏覽器提供的安全區、轉軸間距及觸控切換。）
- [x] 手機窄寬及旋轉時驗證 44px 目標、換行、無裁切與無橫向捲動。

## Phase 3 — Performance and acceptance
- [x] LCP 首屏圖策略、其他圖懶載入、固定尺寸避免 CLS、無重複下載。
- [x] 檢查打包大小及圖源實際請求；手機橫向依量測需要新增小尺寸寬圖 srcset。（量測結果：手機橫向 844 寬使用 desktop 圖，四張共 337 KB；未新增額外寬圖。）
- [x] 擴充 Playwright：七個 viewport、正確 currentSrc、互動與 overflow、鍵盤操作。
- [ ] Chrome、Safari/WebKit、Firefox 驗收；使用實機 iPhone、Android、摺疊手機與平板測試安全區及觸控。（Chrome、WebKit、Firefox 各通過七種 viewport 的版面與搜尋、分類操作檢查；實機待驗。）
- [ ] npm test、npm run build、npm run test:e2e 通過；手動執行 GitHub Actions CI。（本機 59 項單元測試、建置及 231 項 Chromium E2E 測試通過；已手動觸發遠端 `develop` CI，GitHub 因 Billing 限制未啟動 job。）
- [x] 擷取實際 Vue 畫面並與本次概念圖逐裝置比較。
- [x] 更新 README、版本與 CHANGELOG，維持 private repository；未經授權不部署。

## Phase 4 — Modern Ice Blue 實作補充（平行分流：core / audio / infra / icons）

### 設定檔與可維護性
- [x] 所有連結、開關、分頁、作品、音訊設定集中於 `src/config/*.ts`，元件內無寫死網址。
- [x] 作品、分頁、次要連結、功能皆有 `enabled` 開關；可顯示作品數為 0 的分頁整個隱藏。
- [x] `make check-links` 以未登入身分驗證所有啟用中的對外連結。（7 個連結皆回傳 HTTP 200。）
- [x] i18n（zh-TW、en）與語系切換；長標籤不破版。

### 視覺與動態
- [x] 漸層設計：深海軍藍至冰藍多層放射漸層與金屬高光。
- [x] 動態背景：約 22 秒環境光漂移、弧形光跡，僅使用 transform / opacity。
- [x] 浮水印：低透明度天際線與 WK 字母組合。
- [x] 科幻 HUD 風格分頁與按鈕（切角面板、冰藍邊光、選取狀態），全站介面風格一致。
- [x] 分頁與音訊圖示（點陣 WebP，缺圖時退回純文字）。
- [x] 游標與 hover：封面 1.045× 縮放、邊光與陰影轉場，僅限精確指標裝置。
- [x] 點擊動畫：0.96× 按壓回饋、無漣漪、無瀏覽器點按高亮。

### 音訊
- [x] 背景音樂（預設關閉、首次開啟才下載、頁面隱藏時暫停）與介面音效（合成），皆可由設定檔開關。（行為以單元與瀏覽器測試驗證；實際聽感見下方。）

### 響應式與無障礙
- [x] 七種參考 viewport 版面、中間寬度、超寬螢幕與 200% 縮放。（200% 縮放以 720×450、640×360 於 2x 像素密度驗證；超寬以 2560、3440 驗證，內容寬度上限 1296px。）
- [x] 摺疊裝置：viewport-segment 轉軸避讓，不支援時退回一般 RWD。（Chromium 回歸測試驗證直向轉軸兩側的欄位、橫向轉軸上方的可捲動版面，以及回到單一 viewport 時的 RWD。）
- [x] 無障礙：鍵盤操作、可見焦點、44px 觸控目標、prefers-reduced-motion。

### 效能
- [x] 效能量測：圖片實際請求、打包大小、合成層數量、背景分頁停止工作。（每種 viewport 4 張封面且僅一種尺寸；JS 56 KB gzip；合成層 16 個；CLS 0；音樂於頁面隱藏時暫停。）

### 交付
- [x] `make dev` / `make verify` 等指令介面；Vercel 與 GitHub Pages 部署準備（不實際部署）。
- [x] 專案 `CLAUDE.md`、`ARCHITECTURE.md`、`DESIGN.md` 與專案 skills。
- [x] 視覺比對：`docs/designs/ice-blue/implementation/` 實際截圖與 `comparison.html`，`plan.html` 加上連結。
- [ ] CI 驗證：工作分支的 GitHub Actions 通過。（手動執行 [#49155538939](https://github.com/weskao/project-hub/actions/runs/49155538939) 因 GitHub Billing 限制未啟動 job，仍待成功執行。）
- [x] 合併至 `develop` 並推送（不合併 `main`、不開 PR、不公開部署）。
- [ ] 實機驗收：iPhone、Android、摺疊手機、平板（無實機時維持未勾選）。
- [x] 對外連結：Eclipse Survivors 改用 Vercel 公開網站，移除 Eclipse Survivors repo 與 Personal Profile 舊版 release 的次要連結。`make check-links` 確認目前所有 7 個啟用中的連結皆可未登入存取。
- [ ] 音訊聽感驗收：背景音樂與介面音效實際播放的音量與風格。（已將混音輸出降低 1 dB。Chromium 相同音源前後比對，混音峰值約從 −5.9 降至 −6.9 dBFS，仍待主觀聽感驗收。）
- [x] 使用 `make audit-ui` 稽核 11 種寬度的溢出、裁切、遮擋與觸控目標。

> 本機已測試 Chromium、WebKit、Firefox 與 Chromium 轉軸模擬。遠端 CI、實機和主觀聽感驗收仍待完成。
