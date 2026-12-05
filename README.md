# 雅思同義替換手冊

給台灣考生的靜態手冊：閱讀 40 組、聽力 40 組，共 80 張卡片。範圍是必背，加上聽力和閱讀都會出現的替換。介面是繁體中文，例句是自寫的英式英語（不是劍橋原文），每組附英式發音。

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
python3 scripts/tts.py
```

語音是 `en-GB-SoniaNeural`（題目／卷面）和 `en-GB-RyanNeural`（鏈上的字、文章／錄音），壓成單聲道 24 kHz、48 kbps。

## 發布到 GitHub Pages

帳號 **kelvin30708**。路徑都是相對的，網站可以放在 `https://kelvin30708.github.io/<repo>/`，音檔不會指到網域根目錄。根目錄有 `.nojekyll`。推上 `main` 後，`.github/workflows/pages.yml` 會用 GitHub Actions 部署。

建議網址（倉庫名用 `ielts-paraphrase`）：

**https://kelvin30708.github.io/ielts-paraphrase/**

若倉庫用別的名字，把最後一段換成那個名字。若倉庫就叫 `kelvin30708.github.io`，網址則是 `https://kelvin30708.github.io/`，相對路徑仍然適用。

1. 用 GitHub 帳號 kelvin30708 建一個 **Public** 倉庫，名稱例如 `ielts-paraphrase`。
2. 在本機把 `main` 推上去：

   ```bash
   git remote add github https://github.com/kelvin30708/ielts-paraphrase.git
   git push -u github main
   ```

3. 打開倉庫 **Settings → Pages → Build and deployment**，Source 選 **GitHub Actions**。
4. 到 **Actions**，確認 “Deploy GitHub Pages” 成功。若沒有自動跑，用 **Run workflow** 手動跑一次。
5. 完成後打開 `https://kelvin30708.github.io/ielts-paraphrase/`。第一次大約要等一兩分鐘。

## 範圍說明

這份 v1 收 80 組：閱讀 40、聽力 40。其中 18 組聽讀都會出現，所以兩區各有一張卡、例句不同。上傳的四份 CSV 在建置環境裡不在磁碟上，因此這 80 組是按「必背＋聽讀皆有」這個範圍另選的，不是那四份檔的逐列篩選結果。明顯的假同義（例如 claims = called、interest = increase、Europe = Europeans，以及 borrow/lend、few/little、affect/effect）沒有配成一組。
