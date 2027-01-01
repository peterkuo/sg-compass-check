# sg-compass-check 接手紀錄

## 專案定位與地區標記
- **產品名稱**：SG EP COMPASS Checker（新加坡 EP COMPASS 40 分自检）
- **Slug**：`sg-compass-check`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`SG`**（公開清單 `webApps` 標記 `data-region="SG"`）。
- **語系政策**：依規格與 `webapp-kit/languages.md` Beta 期原則，產品內文 UI 支援 `[en, zh-CN]`（`zh-SG`／`zh-Hans` 對應簡體中文，其餘不支援首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並註明新加坡適用地區。
- **目前版本**：`v002 · Beta`（`version.js` 為 `v002`，頁首純文字低調顯示 `v002 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 已執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並產出零 CDN 單檔 `offline.html`。
- `offline.html` 僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs sg-compass-check --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs sg-compass-check
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機 Git**：已建立獨立儲存庫並於 `main` 分支完成乾淨提交。
- **遠端發布狀態**：**待 GH 發布員統一建倉、推送 `main`、啟用 GitHub Pages（`https://peterkuo.github.io/sg-compass-check/`）並投遞 `directory-queue`（標註 `data-region="SG"` 與 `Beta` 標籤）**。
- **Local 測試清單**：已透過 `catalog.mjs --add sg-compass-check "SG EP COMPASS Checker"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：PASS（19/19 通過，含 Stage 1、COMPASS C1–C6、C5 折半規則、S$22,500 豁免、`[en, zh-CN]` 語系回退、18 語 `directory-names.json`、雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs sg-compass-check --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs sg-compass-check`（含 `concurrency-gate.mjs` 槽位保護）：PASS（5/5 gates：clean load、corrupt localStorage self-heal、desktop + mobile + landscape 0 overflow/occlusion、offline `file://` liveness、rapid clicks）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／移民意見」。
- 模型依據：新加坡人力部（MOM）2025–2026（及 2027+ 預告）Employment Pass 第一階段年齡起薪門檻、COMPASS C1 行业／年齡 65th／90th 百分位基準、C2–C4 基礎項、C5 SOL 緊缺職業清單（含國籍 ≥ 33.3% 折半規則）、C6 SEP 加分與 S$22,500 COMPASS 豁免門檻。

## 已知限制與下一步
- MOM 官方 C1 細部基準會隨 SSIC 行業細碼與出生年而微調，本工具採官方公開關鍵年齡錨點線性插值供快速自檢。
- 待「**GH 發布員**」依單線排隊完成建倉、推送、Pages 啟用與公開清單收錄；日後轉正（移除 `Beta`）前補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T19:43:10.619Z
- **GitHub 儲存庫**：https://github.com/peterkuo/sg-compass-check（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/sg-compass-check/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs sg-compass-check --sync --queue` 投遞至 `webApps` 待合批收錄。

## Wave 3 底線修繕紀錄（v002）
- 補齊全域 `[hidden] { display: none !important }`（R105/R143）與 `#toast:not(:popover-open):not(.show) { display: none }`（R098/R154）。
- 英文 `c4P50` / `c4Lt20` 由 `%ile` 改為 `pct`，避免誤觸 `%i` 佔位符比對規則。
- 升版 `v002`、重建 `offline.html` 並封存 `history/v001.html`；`verify.mjs` 19/19 PASS、`stability-lint` 0 error（5 warn）、`stability-smoke` 8/8 PASS。

## v004 A 軌 `calculator-kit` 同位取代完成紀錄（2027-01-01）
- **Git 基底整合**：已將本機 `docs/LAW-SPEC.md` 提交安全 rebase 至 `origin/main`（`a771e56`, `v003`），完整保留遠端 `#helpShareApp`（「？」彈窗分享本應用，並將 `window.prompt()` 備援改為剪貼簿／`execCommand`＋Toast）與本機 `SG-COMPASS-CHECK-P2-001` 滑桿視窗修正（`syncAmountRange` `35000 → 34900` 不跳回 `24900`），同時將 `#language` 移入「？」彈窗以保持 R203 極簡頁首。
- **同位取代與描述檔**：依 `docs/LAW-SPEC.md`（R0-VERIFIED）撰寫 `tools/calculator-kit/descriptor.json` 與獨立 `tools/oracles/index.json`（10 組獨立 Oracle 案例＋7 項 R230 探針），以 `calculator-kit` 編譯產出 16 份單倉自含產物（`calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/calculator-kit.lock.json`、`tools/batch-profile.json`、`tools/batch-probes.mjs` 等）。`calc.js` 改為薄相容轉接層，所有運算委託 `CalculatorKit.createCalculatorEngine(CalculatorDescriptor)`，零重複公式。
- **法規與範圍保真**：保留 `2025-2026` 與 `2027+` 兩組半開區間 `ruleSets`（`sg-ep-compass-2025-2026`／`sg-ep-compass-2027-plus`）、6 大行業 C1 錨點線性插值、C5 SOL 折半與 S$22,500 豁免；依 `LAW-SPEC.md` 將輸入範圍放寬至月薪 `S$0..50,000`、年齡 `18..70` 並於非法輸入時即時撤回輸出（`—`）與停用 `#shareBtn`。保留 `LAW_META.reviewDue = "2027-01-01"` 不順延，達期限後於結果區底部顯示非阻斷黃條警示。
- **狀態遷移與回退**：保留既有 `sg-compass-check.state.v1` 與 `sg-compass-check.language` 儲存鍵無損續用，並於 `calc.js` 提供 `transformV1ToV2`／`validateStateV2`／`projectV2ToV1` 雙向無損回退演練（通過 `differential.test.mjs`）。
- **Parity Matrix 摘要**：Stage 1／Stage 2／C1（6 行業×2 時程）／C2–C6／豁免／滑桿視窗／雙導流／`#helpShareApp`／`[en, zh-CN]` 皆 `preserved`；輸入範圍 `0..50,000`／`18..70` 與非法撤回、`LAW_META`＋`reviewDue` 非阻斷黃條、移除 `window.prompt` 標記 `improved`。
- **驗收結果（`v004`）**：
  - `check-law-spec.mjs sg-compass-check --require-r0-verified`：PASS（`R0-VERIFIED`）
  - `node --test tools/verify.mjs tools/differential.test.mjs`：PASS（23/23，含 **2,818 組三方對拍** 0 未決差異、10/10 獨立 Oracle、突變／單調性／回退／滑桿回歸）
  - `verify-calc-app.mjs sg-compass-check --require-law-spec --smoke`：PASS（10 Oracles、7 R230 checks、位元級編譯一致、0 error / 0 warn、8/8 `stability-smoke`）
  - 桌機 `1280×800` 與手機 `390×844` CDP 實機截圖與互動檢查：`overflow: false`、`tinyControls: []`、`35000 → 34900`、非法 `-5` 撤回並恢復 `9500 → 60`、`zh-CN` 手機零溢位；評審團 2.1 自評 **94/100（0 P0 / 0 P1）**。
