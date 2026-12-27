# 香港職涯探索卡｜逐項評分及圖像配對測試指引

本分支的離線版可用 Node.js 24 執行 `npm ci` 和 `npm run build:singlefile` 建置。開啟 `dist-single/index.html`，並保留整個資料夾。

## 逐項評分

- 在網址後加上 `?view=quiz&stage=adult&lang=tc`。預設為逐項評分，每個興趣方向五題，共 30 題。每題由 1「很不喜歡」至 7「很喜歡」。4「一般」會計入平均分，略過的活動則不計。
- 以 `?sample=creative&format=ratings&stage=adult&chapter=report&lang=tc` 查看示範報告。打開 R 實務型可核對五項活動的評分。修改其中一題，確認其餘五個方向的分數不變。
- 完整報告在六項興趣下方按相似度排列全部 923 張插畫職業卡。翻卡後仍可看到百分比和排名。選「每頁 24 張」查看各頁，或選「首 6 張」查看最接近的六個職業。卡庫、收藏、對比和職業詳情應顯示相同數字。若有足夠資料計算相似度，選擇同分角色不會改變百分比。
- 報告中的另一種作答方式會在新分頁開啟。保留原有分頁以比較結果，重新載入會清除答案。

## 圖像配對（混合版 2）

- 在網址後加上 `?view=quiz&format=pairs&lang=tc`，或在開始前選「圖像配對」。
- 在網址後加上 `?sample=oneSide&chapter=report&lang=tc`，查看大多選同一邊的示範。
- 按「重溫故事」。第一、二、六頁及完整報告都有戴黃帽的探索嚮導。報告會說明原因，並提供探索建議。嚮導沒有興趣代碼，職業例子不分排名。
- 把 `oneSide` 改為 `varied`，查看 RSC「可靠同行者」的暫定角色、插圖及六項分數。喜好隨情境而變，興趣相似度排名暫供參考。
- 試用 `mixed` 和 `creative`。兩者均可自行比較同分活動，選擇前後的相似度和排名應保持不變。用 `?sample=mixed&chapter=report&lang=tc#similarity-list` 可直接查看示範報告的第一張職業卡。用 `nearby` 比較 ASR 和 ASI，確認預覽不會改寫主結果。
- 以 `?sample=applied&chapter=report&lang=tc` 核對「現實策略家」。切換中英文，故事第二頁及完整報告應顯示同一個角色。
- 在「角色圖鑑」比較 AER 和 EAR 的角色及例子。在「認識 RIASEC」查看六項興趣的介紹。

[查看完整測試指引](docs/hybrid-checks.md)。回報問題時請附裝置及重現步驟，毋須提供學生資料。
