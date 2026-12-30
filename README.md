# OS Notebook ｜ 互動式作業系統實驗室

**GitHub Pages**　[https://rainyu.dev/OS-Notebook/](https://rainyu.dev/OS-Notebook/) · [原始碼](https://github.com/RainYu0510/OS-Notebook)

用相同輸入比較不同資源分配策略，透過單步操作觀察每次決策的原因。所有模擬都在瀏覽器內完成。

![桌面上的晶片、掛鎖與記憶體分別通往三個實驗](docs/images/home.jpg)

## 在本機執行

使用 Node.js 22 和 npm，在專案根目錄執行以下指令，開啟終端機顯示的網址。

```sh
npm ci
npm run dev
```

每個頁面都可用上方的 CPU、同步、記憶體按鈕切換實驗，點左上角 OS Notebook 或「返回首頁」即可切換。修改輸入會重新計算。播放列可暫停、重播、拖曳及調整速度，焦點位於一般頁面時可按左右方向鍵單步操作。小螢幕上的寬表格可左右捲動。

## 三個實驗

往前一步時，紙片會沿著資料移動的方向飛行。CPU 的紙條會落在隊尾或完成章，執行緒的數字會在共享值和暫存器之間移動，記憶體的紅圈則標出本次存取位置。建議選 0.5× 或 1× 觀察。快轉會取消還沒結束的動畫，倒帶直接還原該步狀態。開啟系統的「減少動態效果」後仍可透過文字、圖示與歷史表核對結果。

### 01　CPU 排程（task1）

![RR 排程進行四步後的就緒佇列和甘特圖](docs/images/cpu.jpg)

輸入 1–10 個程序的到達時間、工時和 RR 時間片。以毫秒為單位，每一步代表一段執行或閒置。先猜下一個程序，再觀察甘特圖和執行後的就緒佇列。競賽表比較完整結果，星號標出最低平均等待時間。

- FCFS 依到達時間，非搶先式 SJF 從已到達的程序中選最短工時。相同工時依到達時間，再依輸入順序。
- RR 依序輪流執行。時間片結束時新到達者先入隊，尚未完成的原程序再回隊尾。
- 模型採單一 CPU，每個程序只有一段 CPU 工作，無 I/O 與切換成本。周轉時間為完成減到達，等待時間為周轉減工時，回應時間為首次執行減到達。使用率從時間 0 起算，切換只計連續執行不同程序的交界。短區塊保留最小顯示寬度，精確時間以刻度為準。

### 02　程序同步（task2）

![A 持有鎖並將暫存值加一，B 正在等待](docs/images/sync.jpg)

從共享值 0 開始，自由點選 A、B。每條執行緒依序讀取共享值到自己的暫存器（LOAD）、加一（ADD）、寫回（STORE）。切換 Mutex 後，從 LOAD 到 STORE 都受互斥鎖保護。被擋下的執行緒必須在解鎖後再操作。這是可重現的指令交錯模型。

- 挑戰目標是讓兩者都做完卻只得到 1。自由操作可倒帶改寫歷史。
- 選「循序範例」（AAABBB）或「交錯範例」（ABABAB）就會自動播放。黃色標記是下一個請求，綠色代表已走過的步驟。「補」表示重試被鎖擋下的請求。切換無鎖與 Mutex 會從頭重播同一範例，方便比較結果及原因。按「自由操作」可自行安排指令，「重新操作」會清空手動紀錄。
- 展開挑戰區可選擇所有合法交錯。以遞迴列舉保留各自指令次序的 20 條路徑，其中 18 條在無鎖時遺失一次更新。這個比例不代表真實發生機率。

### 03　頁面置換（task3）

![FIFO 第五步載入頁面 4，換出頁面 1](docs/images/memory.jpg)

輸入 1–60 個頁碼（0–99），以空格或逗號分隔，調整 1–10 個頁框。預測命中或缺頁，再用歷史表核對每一步的頁框內容。

- FIFO 看載入順序，命中不改變先後。LRU 每次存取都更新最近使用時間。OPT 利用已知的未來序列作為理論基準，平手取較小框號。
- 容量曲線的橫軸是頁框數，縱軸是缺頁次數（從 0 到序列長度）。載入 Belady 異常範例，觀察 FIFO 從 3 框增加至 4 框時的反常變化。

## 驗證紀錄

以下是本機自動測試的實測結果。CPU 前三組的到達時間皆為 0，工時依序為 5、3、2 ms。同步測試的每個字母代表一次操作請求。

| 實驗 | 參數 | 預期 | 實際 |
|---|---|---|---|
| CPU | FCFS | 平均等待 13/3 ms | 4.33 ms |
| CPU | SJF | 平均等待 7/3 ms | 2.33 ms |
| CPU | RR，時間片 2 | 平均等待 5 ms | 5 ms |
| CPU | FCFS 閒置範例，(到達, 工時) = (2,3)、(8,5)、(9,1) | 平均等待 4/3 ms，使用率 9/14 | 1.33 ms，64.29% |
| 同步 | 無鎖 AAABBB | 2 | 2 |
| 同步 | 無鎖 ABABAB | 1 | 1 |
| 同步 | Mutex ABABABBB | 2 | 2 |
| 置換 | FIFO，3 框，1 2 3 1 4 1 | 缺頁 5 | 5 |
| 置換 | LRU，3 框，1 2 3 1 4 1 | 缺頁 4 | 4 |
| 置換 | FIFO，3、4 框，1 2 3 4 1 2 5 1 2 3 4 5 | 缺頁 9、10 | 9、10 |

- `npm test` 執行 Vitest 核心測試，23 項通過。
- `npm run build` 執行 TypeScript 檢查與 Vite 建置。使用 `npm run preview` 預覽 dist。
- 建置後執行 `npx playwright install chromium` 和 `npm run test:e2e`。已安裝 Edge 的 PowerShell 可改用 `$env:BROWSER_CHANNEL='msedge'; npm run test:e2e`。本機 Edge 1280×800、375×800 兩組視窗測試通過，涵蓋導覽、參數錯誤、更換策略、交錯重播和缺頁統計。

### 重現操作畫面

執行 `npm run test:e2e` 會一併跑過 `tests/screenshots.spec.ts`，在減少動態效果的設定下將四張截圖輸出至 `test-results/`。本頁使用的圖片保存在 `docs/images/`。

## 發布

首次設定時，在 Settings → Pages 選擇 GitHub Actions。每次推送到 `main`，GitHub 都會自動執行 **Publish OS Lab**。測試與建置成功後，工作流程會將 `dist` 發布到 GitHub Pages。

如需重新發布，可在 Actions → Publish OS Lab 選擇 **Run workflow**，指定 `main` 後執行。部署完成後，請檢查三個實驗入口與返回首頁的連結。

## AI 協作與引用

首頁與章節的紙質剪貼素材使用 OpenAI 圖像生成工具製作，手繪線條使用 SVG。字型採用 Fontsource 的 Caveat 與芫荽 Iansui（SIL Open Font License）。另使用 OpenAI Codex 協助設計介面、撰寫 React 與 TypeScript 程式、建立測試、執行本機驗證和整理文件。AI 協作過程修正了排程測試的比較範圍，以及互斥鎖案例中未補足的寫回請求。上述自動化測試由 Codex 執行。

**個人修改與驗證紀錄**　尚未填寫。繳交前請依自己實際操作、手算核對與修改內容補充。

頁首互動設計參考 [Josh 的作品網站](https://webdesign.kernjosh.com/)，以自製 SVG 和動畫呈現旋轉星芒、跟隨游標的眼睛與散落的紙張。

規格依據為課程講義《OS 彈性學習 GitHub 創意模擬器》。演算法與介面依課程規格實作，未複製參考專案程式碼。使用 [React](https://react.dev/)、[Vite](https://vite.dev/)、[TypeScript](https://www.typescriptlang.org/)、[Lucide 圖示](https://lucide.dev/license)、[Vitest](https://vitest.dev/) 與 [Playwright](https://playwright.dev/)。套件版本與授權資訊見 package-lock.json。
