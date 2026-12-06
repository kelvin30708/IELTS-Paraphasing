# 雅思同義替換手冊

給台灣考生的靜態手冊：劍橋 1–21 對出來的鏈全部收進來。閱讀 914 組、聽力 496 組，共 1410 張卡，含必背、常見、進階。每張卡標成同義、近義或易混淆。介面是繁體中文。有 267 組附上逐句核對過的劍橋原文（題目句和文章／錄音句各一句，標明書號、Test、篇章、題號，兩個替換詞以青／金標出）；另有 6 則「疑似」配對只以底線標示、排在後面；其餘 1,143 組找不到可靠的對應句，改附本站寫的「示範句」（一句題目、一句文章，各用鏈上不同的詞，不是劍橋原文）。每句附英式發音。可切換淺色／深色／跟隨系統。

進度（已會／再看）存在瀏覽器的 localStorage，沒有登入、沒有後端。

## 本機預覽

在專案根目錄：

```bash
python3 -m http.server 43123
```

打開 [http://127.0.0.1:43123](http://127.0.0.1:43123)。不要用檔案總管直接點 `index.html`，否則瀏覽器會擋住 `fetch`，手冊載入失敗。

重新產生例句資料與語音（需 Python、ffmpeg、`edge-tts`）：

```bash
python3 scripts/build_data.py
python3 scripts/evidence.py   # 從劍橋 CSV 與書本文字挑「候選」句對（書本檔案不在倉庫內）。注意：現在的 data/chains.json 已經人工逐句核對（每組帶 verified 旗標），重跑這支會覆蓋核對結果
python3 scripts/tts.py
```

語音是 `en-GB-SoniaNeural`（題目／卷面）和 `en-GB-RyanNeural`（鏈上的字、文章／錄音），壓成單聲道 24 kHz、48 kbps。

## 發布到 GitHub Pages

倉庫是 [kelvin30708/IELTS-Paraphasing](https://github.com/kelvin30708/IELTS-Paraphasing)（名稱就用這個拼法）。頁面、樣式、腳本和音檔都是相對路徑，所以網站在子路徑 `/IELTS-Paraphasing/` 下找得到檔案。根目錄有 `.nojekyll`。推上 `main` 後，`.github/workflows/pages.yml` 會用 GitHub Actions 部署。

公開網址：

**https://kelvin30708.github.io/IELTS-Paraphasing/**

1. 打開倉庫 **Settings → Pages → Build and deployment**，Source 選 **GitHub Actions**。
2. 到 **Actions**，確認 “Deploy GitHub Pages” 成功。若沒有自動跑，用 **Run workflow** 手動跑一次。
3. 完成後打開上面的網址。第一次大約要等一兩分鐘。大小寫要跟倉庫名一致。

## 範圍說明

閱讀區用兩份閱讀 CSV（片語 147、單字 767），聽力區用兩份聽力 CSV（片語 113、單字 383），一列一張卡，不刪列。

- **同義**：可以換。片語表裡整理過的，以及英式／美式拼法。
- **近義**：方向接近，或只是同一詞族。詞性、搭配不一定相同。
- **易混淆**：看起來像一對，其實不能換（例如 interest / increase、europe / europeans、bread / meat）。表上的中文有時是錯的，以卡片說明為準。

程度可以篩必背、常見、進階。手機會先顯示 24 張，再按「再顯示」。進度條有全部、閱讀、聽力，以及三個程度。音檔約 82 MB，整個站約 83 MB。
