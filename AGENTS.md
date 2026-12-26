# sg-compass-check 專案規範

- 本專案為新加坡 Employment Pass（EP）COMPASS 40 分自檢工具（**SG EP COMPASS Checker**／**新加坡 EP COMPASS 40 分自检**）。
- 預設繼承相鄰 `../webapp-kit` 的共用規範（見 `docs/WEBAPP-RULES.md` 備援快照）。
- **地區分類**：依 `webapp-kit/languages.md` 與 `publishing.md`，本專案屬 **(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼為 `SG`（Singapore），公開清單 `webApps` 標記 `data-region="SG"`。
- **語系政策**：依規格與 `webapp-kit/languages.md` Beta 期原則，產品內文 UI 支援 `[en, zh-CN]`（含 `zh-SG`／`zh-Hans` 自動對應簡體中文，其餘不支援首選語系回退 `en`）；`tools/directory-names.json` 須維持全 18 語系簡短名稱並註明新加坡適用地區；轉正（移除 `Beta`）前再依計畫補齊全 18 語系 UI。
- **雙導流按鈕與白名單**：`#moreApps` 固定指向 `https://peterkuo.github.io/webApps/`，僅放「？」說明頁底部 `#feedback` 旁；主畫面結果區放置 `#shareBtn` 分享結果摘要；`offline.html` 保留 `#moreApps` 與 `#feedback` 精確白名單。
- **法規與免責底線**：所有計算於本機瀏覽器完成，主畫面與「？」說明頁皆明確標示「僅供本機試算參考，非正式法律／稅務／移民意見」，正式資格認定以新加坡人力部（MOM）官方 myMOM Self-Assessment Tool (SAT) 為準。
- **版本狀態**：目前為 `v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。
