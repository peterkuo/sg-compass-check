# sg-compass-check 專案知識庫

## 🎯 願景、憲法與真人原話（神聖不可動）
- 專案為 **(A) 類硬法規／硬格式地區限定 App**（`data-region="SG"`），專注新加坡人力部（MOM）Employment Pass（EP）兩階段門檻與 COMPASS 40 分自檢。
- 遵守品味憲法（`TASTE.md`）：極簡明快、零廉價 emoji、等寬數字（`tabular-nums`）不抖動、首屏即用、單手按鈕 ≥ 44×44px、零外部 CDN、零上傳隱私底線。
- 雙導流配置：`#moreApps` 僅放「？」彈窗底部 `#feedback` 旁；主畫面結果區放 `#shareBtn` 分享結果摘要（R053）。

## 💡 給人看的技術真相與決策依據
- **Stage 1 與 Stage 2 分開判斷**：即使 COMPASS 總分 ≥ 40 分，若固定月薪未達年齡對應之 Stage 1 EP 起薪門檻（2025–2026 一般行業 S$5,600–S$10,700；金融業 S$6,200–S$11,800），仍無法申請 EP；固定月薪 ≥ S$22,500 則直接豁免 COMPASS 評分。
- **C1 基準插值與版本切換**：MOM 官方 C1 65th／90th 百分位會依 SSIC 細項與出生年微調，本工具以官方公開之 23、30、45 歲錨點線性插值，並於「？」彈窗提供 2025–2026 现行與 2027+ 預告時間表切換，兼顧主頁 80/20 克制與 HR 前瞻試算。
- **C5 SOL 與 C3 連動**：若申請人國籍占公司 PMET 比例 ≥ 33.3%，C5 緊缺職業清單加分依 MOM 規定由 +20 分折半為 +10 分；員工人數 < 25 名 PMET 的小型企業於 C3 與 C4 皆預設給予 10 分。

## ⭐ 核心決策與踩坑解法
- `locales.js` 的 `matchLanguage` 須特別處理 `zh-SG`／`zh-Hans` → `zh-CN`，而 `zh-TW`／`zh-HK`／`zh-Hant` 依 `(A)` 類 `[en, zh-CN]` 規範回退 `en`。
- `calculator-kit` 之 `lookup.exact` 會原樣回傳 JSON 欄位（字串），在輸出數值欄位（如 `c2`、`c3`、`c4`、`passThreshold`）須經 `math.add(..., { int: "0" })` 強制轉為 `BigInt`，以保證與 `calc.js` 數值型別一致。
- `calculator-kit` 換代維持既有 `sg-compass-check.state.v1` 與 `sg-compass-check.language` 儲存鍵；`calc.js` 保持零重複公式之薄轉接層，並將 `reviewDue` 黃條與 `LAW_META` 明確導出（`2027-01-01` 不因換代順延）。

## 📥 近期收件區
- 2027-01-01：`v004` 完成 A 軌 `calculator-kit` 同位取代（2,818 組三方對拍 0 差異、10/10 獨立 Oracle、7/7 R230、0 error / 0 warn、8/8 smoke、自評 94/100），完整保留 `origin/main` `v003` `#helpShareApp`（移除 `window.prompt`）與 `SG-COMPASS-CHECK-P2-001` 滑桿修正。
- 2026-12-27：Phase 2 `v001 · Beta` 初版建置完成並通過本機全數驗收，待 GH 發布員統一建倉與上線。
