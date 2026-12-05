# 雅思同義替換手冊

給台灣考生的靜態手冊：劍橋 1–21 對出來的鏈全部收進來。閱讀 914 組、聽力 496 組，共 1410 張卡，含必背、常見、進階。每張卡標成同義、近義或易混淆。介面是繁體中文，例句是自寫的英式英語（不是劍橋原文），每組附英式發音。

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

閱讀區用兩份閱讀 CSV（片語 147、單字 767），聽力區用兩份聽力 CSV（片語 113、單字 383），一列一張卡，不刪列。

- **同義**：可以換。片語表裡整理過的，以及英式／美式拼法。
- **近義**：方向接近，或只是同一詞族。詞性、搭配不一定相同。
- **易混淆**：看起來像一對，其實不能換（例如 interest / increase、europe / europeans、bread / meat）。表上的中文有時是錯的，以卡片說明為準。

程度可以篩必背、常見、進階。手機會先顯示 24 張，再按「再顯示」。進度條有全部、閱讀、聽力，以及三個程度。音檔約 82 MB，整個站約 83 MB。
