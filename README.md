# 雅思同義替換手冊

給台灣考生的靜態手冊：閱讀 44 組、聽力 37 組，共 81 張卡片。卡片來自劍橋鏈結表裡標成必背的條目，並補上少數語意站得住的「聽讀皆有」。介面是繁體中文，例句是自寫的英式英語（不是劍橋原文），每組附英式發音。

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

閱讀區只用閱讀 CSV，聽力區只用聽力 CSV。四份檔裡「必背或聽讀皆有」合計兩百多列，其中很多是詞形或 OCR 誤配。v1 收全部清理後的必背（閱讀 39、聽力 32），再補 10 條語意清楚的「常見＋聽讀皆有」，一共 81 張卡。整條刪掉的誤配包括 europe = europeans、art = artists、called = name、first = started、languages = speech、collecting = collections。interest = increase、few = little 沒有收進來。同一條鏈若成員不全是同義，只留下真的能互換的詞。
