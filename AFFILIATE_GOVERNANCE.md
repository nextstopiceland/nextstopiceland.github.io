# Affiliate & Link Governance（全站合作追蹤與連結規範）

本文件為 **NEXT STOP: ICELAND** 及未來新建旅遊站點（如 NEXT STOP: NEW ZEALAND）的統一基準規範。

## 1. 追蹤與專案隔離原則
- **嚴格專案隔離**：每個國家／站點維護獨立的 `js/affiliate-governance.config.js`，禁止跨專案混用追蹤短鏈，亦不得殘留未追蹤的裸搜尋網址或禁用平台（如 `Skyscanner`）。
- **GetYourGuide 動態深連結**：
  - 公式：`https://www.getyourguide.com/s/?q=${encodeURIComponent(keyword)}&partner_id=OP5GPUI&utm_medium=online_publisher`
  - 若該行程已指定 `gygSpecificUrl`，優先使用專屬連結；否則一律透過 `buildGygSearchUrl(keyword)` 自動組裝。
  - 全站所有 HTML `<head>` 皆須嵌入 GetYourGuide Analytics：
    ```html
    <!-- GetYourGuide Analytics -->
    <script async defer src="https://widget.getyourguide.com/dist/pa.umd.production.min.js" data-gyg-partner-id="OP5GPUI"></script>
    ```
- **住宿連結無日期化**：所有飯店與住宿連結必須移除 `checkin`、`checkout`、`checkIn`、`checkOut`、`check_in`、`check_out` 等日期參數（可使用 `stripHotelDateParams(url)` 處理）。

## 2. 前台呈現與排版規範
- **排除商業／技術字眼**：前台可見文字不得出現 `分潤`、`聯盟行銷`、`返利`、`Travelpayouts`、`Cookie`、`查房價`、`查詢空房`。
- **排除文案詞彙與符號**：前台不得使用 `踩雷`、`避坑`、`指南`、`懶人包`、`攻略`、`手把手`、`終極`、`守則`、`切勿`、`務必`、`嚴禁`、`鐵則`、`鐵律`、`切忌`、`禁用`，以及任何箭頭或三角形符號（`↗`、`→`、`▶`、`▼` 等）。
- **唯一例外**：`指南針`（手機內建 App 名稱）、`禁行`／`禁止`（交通號誌與法規事實）屬專有名詞與事實敘述，不在此限。
- **視覺與連結規格**：
  - 全部按鈕、卡片與圖片維持零圓角（`rounded-none`）。
  - 所有外部連結一律加上 `target="_blank" rel="noopener noreferrer"` 與 `whitespace-nowrap inline-flex items-center shrink-0`。
  - 全站支援 `[ 繁中 | EN ]` 雙語即時切換。
