# 變更紀錄

## 第 4 輪設計：拿掉多數能換、配對遊戲、單字卡（2026-12-08）

- 卡片上 1,257 組通用的「這組多半能換…」「在這個意思上可以換…」「意思靠近，但不保證能原位互換…」說明不再顯示（資料保留，`app.js` 用通用句子清單判斷）。153 組針對該組詞的說明（同一詞族、易混淆、英式拼法）保留，改成 13px 灰色小字、左側 2px 直線（易混淆用紅棕色）。已會／再看按鈕上方間距改 12px。
- 頁首下方新增「清單 · 配對 · 單字卡」分頁，記住上次用的模式。配對和單字卡沿用目前的篩選（全部／閱讀／聽力、程度、關係、狀態），不顯示搜尋和開頭說明。
- 配對遊戲：每局 5 組詞，10 個格子（2×5），點兩個格子配對。配對成功時先點的變青、後點的變金，0.9 秒後變淡並加 ✓；配錯時兩個格子出現紅棕邊框並輕晃。沒有計時。狀態列顯示「配對 2/5 · 錯誤 1」。「進階」多加 2 個易混淆干擾格，點到會在下方顯示該組的易混淆說明 3 秒；結束時干擾格變虛線並標「易混淆」。若關係篩選是易混淆，顯示提示和「清除關係篩選」。結束畫面列出每組結果，附建議的已會／再看（一次成功建議已會，錯過建議再看，已會的不會被降級），按「儲存進度」才寫入；另有「再來一局」「單字卡看這幾組」「回到清單」。
- 單字卡：一條鏈的每個詞一面，依資料順序（such as → for example → including …），最後一面「結束」才顯示中文、完整詞鏈、劍橋原文（或示範句）和已會／再看／下一組。大字依長度 44／36／30px，上方有進度點和「第 3 / 7 面」。左右滑、點左右兩側、上一面／下一面按鈕、鍵盤 ← → 都能翻面，R 重播。可開關自動播放、回想（第 2 面起先遮住，點一下顯示），以及隨機／原順序。會記住看到哪一組哪一面。
- 兩種外觀、390px 和桌機都測過。

## 示範句與最後修整（2026-12-06）

- 沒有核對過原文的 1,143 張卡，原本的「自編例句」多半是 “The question uses the wording…” 這類說明句；改寫成真正的題目／文章示範句對：題目句用鏈上一個詞，文章句用另一個詞說同一件事（易混淆的卡則刻意示範陷阱），每句 10–22 字，換掉的詞以中性底線標示。共 1,140 張（必背 41、常見 187、進階 912）；3 張詞鏈本身是掃描殘字（rapa／suppo、aily／daily、radford／renton），不附例句。
- 標籤改為「示範句」，卡片上不再寫「不是劍橋原文」，說明集中在頁尾一次。示範句改用 15px 正文色、11px 標籤，不再淡化。
- 有核對原文的卡，中文旁標「劍橋 N 處」；範圍篩選顯示「有劍橋原文 267」。
- 「另 1 處原文 · 2 則疑似」改 13px 正文色、較深底線；「疑似」改成小膠囊標籤，不再佔「劍橋原文」的位置。
- 恢復 r-p-0001、l-p-0001 的 e.g.（含發音）。

## 原文逐句核對與柔化（2026-12-06）

- 把上一版自動配的劍橋句對（1,001 組不重複，另加 198 組候選）逐句人工核對：題目句和文章／錄音句必須在說同一件事，替換詞在該語境下真的是同義。放行 291 對（285 對核對無誤、6 對標疑似），其中 51 對修掉斷句、題號、換欄殘字，1 對改掛到正確的詞鏈（used to／in the past）；其餘 754 對（多半是詞對得上、句子講不同事）移除，不隱藏。
- 現在 1,410 組中有 267 組附逐句核對過的原文（必背 42/83、常見 83/270、進階 142/1057），每對在資料裡帶 `verified: true`；6 則把握較低的標「疑似」（`verified: false`），只以底線標示、排在核對過的後面。沒有可靠原文的卡一律顯示「自編例句」。
- 片語詞鏈改成原形：be capable of、conduct、produce、manage to…（128 處）。只有意思不同的形式（according to、based on、used to、regarding 等）保留；單字詞鏈未動。對應的發音檔同步更新，刪掉不再引用的 1,441 個舊音檔。
- 篩選面板選完就收起，捲出畫面也會自動收起；「聽讀皆有」「有劍橋原文」獨立成「範圍」一組。
- 柔化：題目／文章共用同一張紙色；「劍橋原文」改用一般文字色；播放鈕改成淡色無框；已會／再看改細邊框；詞鏈不再有點狀底線；深色頂列不透明、卡片左側不再有粗線；長句是否截斷改成實際量測，不會把標記截掉。

## 劍橋原文與深色模式（2026-12-06）

- 829 / 1410 組附上劍橋 1–21 原文句對：題目一句、文章／錄音一句，標出處（書號、Test、篇章、題號），兩個替換詞以青（題目）／金（文章）連動標示。每組最多 2 對，第 2 對收在「另 1 處原文」。原文句也有英式發音。
- 句對規則：兩個詞都要在這張卡的詞鏈上，題目句真的含題目詞、原文句真的含原文詞；只取含詞的那一句，最多 30 字；掃描錯字多的句子丟掉。
- 沒有可核對原文的 581 組，改顯示虛線框、淡色的「自編例句」。
- 深色模式（warm sumi，不用純黑）：預設跟隨系統，右上角可切換 跟隨系統 → 淺色 → 深色，存在 localStorage（ielts-para-theme），載入時不閃白。
- 頂部改成一行（約 61px），點「已會」展開分區與程度進度；全部／閱讀／聽力改成分段按鈕，程度、關係、狀態收進「篩選」，已套用的篩選顯示成可移除的標籤；新增「有劍橋原文」篩選。
- 詞鏈不再每個字掛一個播放鈕，改成點單字播放。

## 初版

- 閱讀 40 組、聽力 40 組，共 80 張卡。其中 18 組聽讀皆有，兩區各一張、例句不同。
- 每張卡：詞鏈與簡短中文、2 到 3 句自寫英式例句、一行替換說明，有的再加一句短鼓勵。
- 詞鏈成員與例句都有英式語音（Sonia／Ryan），單聲道 48 kbps。
- 總進度與閱讀、聽力各自的進度條；已會／再看存在 localStorage。

## 第 1 輪（同義與中文）

- 例句補上原本只掛在詞鏈上、句子裡沒出現的字：decline、including、roughly、investigations、comparable to、nonetheless、thus、moreover、lots of、facing、reach、at once。
- 「水變暖」不再用 grew，避免和 grow＝增加攪在一起。
- prevent／stop 改成同一件事：洗手阻止感染擴散。
- drop 留在聽力例句，decline 留在閱讀例句。
- scarce 的中文改為「稀少、難以取得」。

## 第 2 輪（例句與英式拼字）

- 聽力「錄音」改成口語縮讀：I'm、you'll、we're、don't、it's。
- 閱讀例句維持完整形式，不用縮讀。
- roughly、investigations 等例句改成可以單獨讀懂。
- 保留英式拼法：summarising、centre、favour、organisation、cancelled、luggage、flat。
- 檢查過沒有 organize、color、canceled 這類美式拼法。

## 第 3 輪（精簡、語音、手機進度）

- 刪掉重複規則的鼓勵句，只留 12 句短的。
- 縮短較長的替換說明，一行說完陷阱。
- 頂端進度列改矮；閱讀／聽力兩條在窄螢幕並排時不把字擠出畫面。
- 篩選改成橫向滑動，少占直向空間。
- 在「未學／已會／再看」裡改狀態時只移走那張卡，頁面不跳回頂端。
- 358 個 mp3 都對得上卡片，長度正常，音檔合計約 6.4 MB。
- 手機換行時，等號跟下一個字綁在一起。跳到另一張卡時，進度列不會蓋住詞鏈。

## 第 4 輪（對上四份 CSV）

四份表裡「必背或聽讀皆有」共 263 列。整表都收會遠超過約 80 組，而且大量是詞形誤配。這一輪改為：閱讀只用閱讀檔、聽力只用聽力檔；必背先清理再全收，另補 10 條語意站得住的「常見＋聽讀皆有」。現在是閱讀 44、聽力 37，共 81 張卡。

整條從 CSV 刪掉、沒有做卡的必背誤配：

- 閱讀：europe = europeans、art = artists、new = recent、collecting = collections、buildings = construction、languages = speech、environment = environmental、accept = agree with、consisting of = include = contains
- 聽力：called = name、first = started、theater = theatres

從上一版手冊拿掉的鏈（CSV 裡不是必背，或成員並非同義）：

- 閱讀：decrease = fall、important = significant、provide = supply、main = primary、method = approach、reduce = lower、although = though、despite = in spite of、therefore = consequently、consist of = be made up of、few = not many、little = not much、sufficient = enough、suggest = propose、regard as = consider、restrict = limit、scarce、abundant、entirely、prior to、drawback、contribute to、prevent = stop、currently = at present
- 聽力：decrease、provide、main、method、similar、reduce、book = reserve、opposite = facing、contact、children = kids、per week、free of charge、near = close to、help = assist、arrive = get to、depart = set off、collect = pick up、immediately = straight away、in advance、cancel = call off、go straight on

上一版的 increase = rise 沒有整條刪掉：聽力改收 CSV 必背的 go up = rise = increase = grow，閱讀改收 build up = grow = increase。

這一輪新增的鏈：

- 閱讀：be able to = can、also = as well as、according to = based on、have to = must、find out = discover、deal with = handle、most = the majority of、in the past = previously、tend to = usually、think about = consider、set up = create、a lot of = a great deal of、come up with = propose、refer to = mention、try to = attempt to、be likely to = tend to、look like = resemble、be allowed to = may、work on = concentrate on、work out = figure out、actually = in fact、examine = look at、areas = regions、jobs = tasks、goals = aims、learning = study、rather than = instead of、at first = initially
- 聽力：be able to = can、also = as well as、a number of = many、set up = establish、next to = beside、find out = discover、at the moment = currently、well known = famous、talk about = discuss、a lot of = plenty of、work on = focus on、deal with = cope with、most = the majority of、according to = based on、be about = relate to、in particular = especially、try to = aim to、bikes = bicycles、job = task、large = vast、carry = transport、cost = price、produce = production、create = produce、result = consequence、because of = due to、around = approximately、difficult = hard、at first = initially

保留但依 CSV 改過成員的：such as、lead to、because of、in addition、in order to、take place、a number of、however、research、similar、require、affect、show、make sure、photographs。音檔只重做新句子和新詞，沒改的句子沿用原本的 mp3。

## 第 5 輪（常見／進階例句）

抽查常見和進階後，單字被放進「collected data on prefer」這種句子，動詞、形容詞都不通。全部改成引用原詞的對照句（題目說「A」，文章說「B」），任何詞性都通。片語表整理過的鏈標成同義，並註明鏈上若夾了詞性不對的形式就不要跟著換。自動對出來的單字預設近義，不假裝是完全同義。

## 第 6 輪（關係標籤）

抽查進階時，remain / retain、handwriting / writing 被字形相似度誤標成易混淆。改為：只有明確的假同義才標易混淆（interest / increase、europe / europeans、bread / meat、shorter / suddenly、called / name、first / started、easier / soft、amerind / indian 等）。同一詞族或一個詞包含另一個詞，標近義。programme / programs、neighbourhoods / neighbourhoods 這類只差英美拼法或單複數，標同義。

## 第 7 輪（大量卡片的速度與語音）

1410 張卡先顯示 24 張，其餘按「再顯示」。篩選有程度（必背／常見／進階）、關係（同義／近義／易混淆）、搜尋。進度條有全部、閱讀、聽力，以及三個程度，重新整理後仍在。4830 個 mp3 都在，單聲道 48 kbps。音檔約 82 MB，整個站約 83 MB。
