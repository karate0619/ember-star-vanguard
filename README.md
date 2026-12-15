# 燼星騎士團 Ember Star Vanguard（網頁版）

原創 2D 橫向卷軸動作 RPG，用 Godot 4 製作。這個 repo 放的是「網頁版」與「線上組隊伺服器」。

## 用手機玩

1. 手把用藍牙連上手機（Xbox / PS / 8BitDo / Switch Pro 都可以）
2. 手機打橫，打開 **https://karate0619.github.io/ember-star-vanguard/**
3. 先點一下畫面（瀏覽器要點過才有聲音），再按手把的 **Start** 加入
4. 遊戲裡暫停 → 系統 →「操作說明（圖示）」可以看按鍵

## 和朋友組隊（各用各的手機）

1. 標題畫面選「線上連線」→ 選存檔
2. 一個人按「建立房間」，畫面會出現 4 個字母的房間代碼
3. 朋友按「加入房間」，用十字鍵輸入代碼 →「連線」
4. 房主按「開始遊戲」

伺服器放在 Render 免費方案，沒人用時會睡著，當天第一次開房可能要等 30～60 秒。

## 內容

| 位置 | 內容 |
| --- | --- |
| `index.*` | Godot 匯出的網頁版（GitHub Pages 直接提供） |
| `server/relay.js` | 線上組隊中繼伺服器（Node.js + ws，只負責 4 碼房間與轉送訊息） |
| `render.yaml` | Render 部署設定 |

線上伺服器的位址寫在 `index.html` 的 `window.EMBER_RELAY`。
