"""IELTS paraphrase cards drawn from the attached Cambridge chain CSVs.

A card is included only when its source row is 必背, or when it is 聽讀皆有
and the wording is a real paraphrase. Wrong pairs and OCR noise are dropped.
Reading cards come from the Reading files; Listening cards from the Listening files.
"""

from __future__ import annotations


def ex(label: str, text: str) -> dict:
    return {"label": label, "text": text}


def card(
    cid: str,
    section: str,
    both: bool,
    twin: str,
    pos: str,
    zh: str,
    members: list[str],
    examples: list[dict],
    swap: str,
    cheer: str = "",
) -> dict:
    return {
        "id": cid,
        "section": section,
        "both": both,
        "twin": twin,
        "pos": pos,
        "zh": zh,
        "members": members,
        "examples": examples,
        "swap": swap,
        "cheer": cheer,
    }


CHAINS: list[dict] = []

# --- Reading: 必背 phrases ---

CHAINS.append(card(
    "r-example", "reading", True, "", "片語", "例如",
    ["such as", "for example", "including", "for instance"],
    [
        ex("題目", "The course covers skills such as note-taking."),
        ex("文章", "Several study skills are taught, for example note-taking."),
        ex("文章", "The course teaches several skills, including note-taking."),
    ],
    "都在舉例。including 是「這些也算在內」，不是定義本身。",
    "看到例子，先別把它當成全部。",
))

CHAINS.append(card(
    "r-number", "reading", True, "", "片語", "許多、各種",
    ["a number of", "many", "numerous", "a variety of"],
    [
        ex("題目", "A number of species are at risk."),
        ex("文章", "Numerous species are under threat."),
        ex("文章", "The park protects a variety of rare plants."),
    ],
    "a number of 和 numerous 是「很多」；a variety of 偏「很多種」。diverse 不是這組。",
))

CHAINS.append(card(
    "r-able", "reading", True, "", "動詞", "能夠",
    ["be able to", "can", "be capable of", "have the ability to"],
    [
        ex("題目", "Young children are able to learn a new sound quickly."),
        ex("文章", "Young children can learn a new sound quickly."),
        ex("文章", "They are capable of learning a new sound in a few weeks."),
    ],
    "這組是「有能力」。managed to 和 succeeded in 是「做成了」，不要放進來。",
))

CHAINS.append(card(
    "r-lead", "reading", True, "", "動詞", "導致",
    ["lead to", "result in", "cause", "bring about"],
    [
        ex("題目", "What can lead to soil erosion?"),
        ex("文章", "Cutting down trees results in serious soil erosion."),
        ex("文章", "Heavy rain can bring about the loss of topsoil."),
    ],
    "都是「A 造成 B」。result from 方向相反。produced 太寬，不放進這組。",
))

CHAINS.append(card(
    "r-also", "reading", True, "", "片語", "還有、也",
    ["also", "as well", "as well as", "in addition to"],
    [
        ex("題目", "The fee covers lunch. It also covers the coach."),
        ex("文章", "The fee covers lunch as well as the coach."),
        ex("文章", "In addition to lunch, the fee covers the coach."),
    ],
    "as well as 和 in addition to 後面接名詞，是「加上」，不是比較級。",
))

CHAINS.append(card(
    "r-according", "reading", False, "", "片語", "根據",
    ["according to", "based on", "on the basis of"],
    [
        ex("題目", "According to the report, the river is cleaner."),
        ex("文章", "The claim is based on a ten-year survey of the river."),
    ],
    "都接資料或某人的說法。in line with 是「符合」，不是「根據」。",
))

CHAINS.append(card(
    "r-must", "reading", True, "", "動詞", "必須",
    ["have to", "must", "be required to", "need to"],
    [
        ex("題目", "Visitors have to show a ticket."),
        ex("文章", "Visitors are required to show a ticket at the gate."),
        ex("文章", "Visitors must show a ticket before they enter."),
    ],
    "肯定句裡都是「得做」。needn't 和 don't have to 才是「不必」。",
))

CHAINS.append(card(
    "r-addition", "reading", True, "", "副詞", "此外",
    ["in addition", "also", "besides"],
    [
        ex("題目", "The city is cheap. In addition, the streets are safe."),
        ex("文章", "The city is cheap. The streets are also safe."),
        ex("文章", "The city is cheap. Besides, the streets are safe."),
    ],
    "這三個用來再補一點。in addition to 才接名詞，文法不同。",
))

CHAINS.append(card(
    "r-find", "reading", True, "", "動詞", "發現、查明",
    ["find out", "discover", "work out", "identify"],
    [
        ex("題目", "The team set out to find out why the bees were dying."),
        ex("文章", "The team discovered why the bees were dying."),
        ex("文章", "They identified the chemical that was killing the bees."),
    ],
    "這裡的 learn 若出現，是「得知」，不是「學習」。identify 是「鎖定是哪一個」。",
))

CHAINS.append(card(
    "r-because", "reading", True, "", "片語", "因為（後接名詞）",
    ["because of", "due to", "as a result of"],
    [
        ex("題目", "The flight was delayed because of fog."),
        ex("文章", "The delay was due to thick fog over the airport."),
        ex("文章", "The flight was late as a result of the fog."),
    ],
    "三個都接名詞。because 才接子句。thanks to 多半是好事，不放進這組。",
))

CHAINS.append(card(
    "r-deal", "reading", True, "", "動詞", "處理",
    ["deal with", "cope with", "handle", "address"],
    [
        ex("題目", "The new manager can deal with difficult customers."),
        ex("文章", "She knows how to handle difficult customers."),
        ex("文章", "The report addresses the problem of late payments."),
    ],
    "都是「處理問題」。單獨的 manage 太寬，不一定是這組。",
))

CHAINS.append(card(
    "r-most", "reading", True, "", "限定詞", "大多數",
    ["most", "the majority of"],
    [
        ex("題目", "Most residents supported the plan."),
        ex("文章", "The majority of local people supported the plan."),
    ],
    "後面通常接複數名詞，動詞也用複數。",
))

CHAINS.append(card(
    "r-past", "reading", True, "", "片語", "過去",
    ["in the past", "previously", "at one time", "used to"],
    [
        ex("題目", "In the past, the town relied on fishing."),
        ex("文章", "The town previously relied on fishing."),
        ex("文章", "The town used to rely on fishing."),
    ],
    "used to 後面要接原形動詞。historically 是「從歷史上看」，不放進這組。",
))

CHAINS.append(card(
    "r-purpose", "reading", True, "", "片語", "為了",
    ["in order to", "so as to", "aiming to"],
    [
        ex("題目", "Trees were planted in order to cut noise."),
        ex("文章", "Trees were planted so as to reduce noise from the road."),
        ex("文章", "The council planted trees, aiming to cut the noise."),
    ],
    "in order to 和 so as to 接原形動詞。目的若是名詞，用 for。",
))

CHAINS.append(card(
    "r-tend", "reading", True, "", "片語", "通常會",
    ["tend to", "usually"],
    [
        ex("題目", "Older adults tend to sleep more lightly."),
        ex("文章", "Older adults usually sleep more lightly."),
    ],
    "tend to 接原形動詞。usually 是副詞，位置多半在動詞前。",
))

CHAINS.append(card(
    "r-think", "reading", True, "", "動詞", "考慮",
    ["think about", "consider", "weigh up"],
    [
        ex("題目", "The council will think about the new road."),
        ex("文章", "The council will consider the new road next month."),
        ex("文章", "Councillors will weigh up the costs and the benefits."),
    ],
    "這裡是「把一件事想清楚」。think about 不是「想起某個人」那種想念。",
))

CHAINS.append(card(
    "r-setup", "reading", True, "", "動詞", "建立",
    ["set up", "create"],
    [
        ex("題目", "The charity was set up in 1998."),
        ex("文章", "The charity was created in 1998."),
    ],
    "set up 是「成立」。start 太寬，開車、開始說話也用 start，所以不放進來。",
))

CHAINS.append(card(
    "r-occur", "reading", True, "", "動詞", "發生、舉行",
    ["take place", "happen", "occur", "be held"],
    [
        ex("題目", "Where do most earthquakes occur?"),
        ex("文章", "Most earthquakes take place along the edges of plates."),
        ex("文章", "The meeting will be held in the town hall."),
    ],
    "happen 和 occur 偏「發生」。be held 多半是安排好的活動。go on 是「繼續」，不是這組。",
))

CHAINS.append(card(
    "r-lot", "reading", True, "", "片語", "很多（不可數）",
    ["a lot of", "much", "a great deal of"],
    [
        ex("題目", "The project needs a lot of money."),
        ex("文章", "The project needs a great deal of money."),
        ex("文章", "There is not much money left for the project."),
    ],
    "接不可數名詞。much 多出現在否定句和疑問句。可數要用 many。",
))

CHAINS.append(card(
    "r-comeup", "reading", True, "", "動詞", "想出、提出",
    ["come up with", "think of", "propose"],
    [
        ex("題目", "The students came up with a cheaper design."),
        ex("文章", "The students thought of a cheaper design."),
        ex("文章", "They proposed a cheaper design to the tutor."),
    ],
    "都是「想出一個辦法」。invented 和 produced 不一定是想出來的，不放進這組。",
))

CHAINS.append(card(
    "r-refer", "reading", False, "", "動詞", "提到",
    ["refer to", "mention", "touch on"],
    [
        ex("題目", "The writer refers to an earlier study."),
        ex("文章", "The writer mentions an earlier study in paragraph two."),
        ex("文章", "She only touches on the cost, without giving figures."),
    ],
    "都是「講到」。cited 是「引用出處」，point to 常是「指向」，都不放進這組。",
))

CHAINS.append(card(
    "r-point", "reading", True, "", "動詞", "指出、表明",
    ["point out", "show", "indicate"],
    [
        ex("題目", "The writer points out that rents have risen."),
        ex("文章", "The figures show that rents have risen."),
        ex("文章", "The survey indicates a rise in rents."),
    ],
    "動詞對動詞。suggest 較弱，是「暗示」，不放進這組。",
))

CHAINS.append(card(
    "r-try", "reading", True, "", "動詞", "試圖",
    ["try to", "attempt to", "seek to"],
    [
        ex("題目", "The company will try to cut its waste."),
        ex("文章", "The company will attempt to cut its waste by a third."),
        ex("文章", "The firm seeks to cut waste, not just move it."),
    ],
    "三個都接 to + 原形。seek to 比較書面，意思仍是「想要做到」。",
))

CHAINS.append(card(
    "r-likely", "reading", True, "", "動詞", "很可能",
    ["be likely to", "tend to"],
    [
        ex("題目", "Small shops are likely to close in winter."),
        ex("文章", "Small shops tend to close in winter."),
    ],
    "be likely to 是「很可能」。be bound to 是「幾乎一定」，程度更重，不放進這組。",
))

CHAINS.append(card(
    "r-however", "reading", True, "", "副詞", "然而",
    ["however", "on the other hand", "by contrast"],
    [
        ex("題目", "The plan was risky. However, the council approved it."),
        ex("文章", "The first plan was cheap. The second, on the other hand, was safer."),
        ex("文章", "Coastal towns grew. Inland towns, by contrast, lost people."),
    ],
    "都在轉折。on the other hand 和 by contrast 通常要有兩邊可比較。",
))

CHAINS.append(card(
    "r-look", "reading", False, "", "動詞", "看起來像",
    ["look like", "resemble", "seem"],
    [
        ex("題目", "The new material looks like natural rubber."),
        ex("文章", "The new material resembles natural rubber."),
        ex("文章", "At first the material seemed as soft as rubber."),
    ],
    "resemble 直接加名詞，不說 resemble to。appeared 還有「出現」的意思，不放進這組。",
))

CHAINS.append(card(
    "r-allow", "reading", True, "", "動詞", "被允許",
    ["be allowed to", "may", "be entitled to"],
    [
        ex("題目", "Students are allowed to use a dictionary."),
        ex("文章", "Students may use a dictionary in the exam."),
        ex("文章", "Each candidate is entitled to one sheet of paper."),
    ],
    "may 在這裡是「可以」，不是「也許」。be entitled to 偏「有權利」。",
))

CHAINS.append(card(
    "r-work", "reading", False, "", "動詞", "致力於",
    ["work on", "concentrate on"],
    [
        ex("題目", "The team will work on a new vaccine."),
        ex("文章", "The team will concentrate on a new vaccine this year."),
    ],
    "都是「把力氣放在一件事上」。develop 是「開發」，不放進這組。",
))

CHAINS.append(card(
    "r-figure", "reading", True, "", "動詞", "弄清楚",
    ["work out", "figure out", "make sense of"],
    [
        ex("題目", "Readers must work out the real aim of the text."),
        ex("文章", "Readers have to figure out what the writer is really saying."),
        ex("文章", "It is hard to make sense of the last paragraph."),
    ],
    "三個都是「想通」。understand 太寬，單純「懂」不一定要費力推敲。",
))

CHAINS.append(card(
    "r-fact", "reading", False, "", "副詞", "事實上",
    ["actually", "in fact"],
    [
        ex("題目", "The island is actually larger than the map suggests."),
        ex("文章", "In fact, the island is larger than the map suggests."),
    ],
    "都用來修正一個看起來像真的說法。不是「現在、目前」。",
))

CHAINS.append(card(
    "r-examine", "reading", False, "", "動詞", "檢視",
    ["examine", "look at"],
    [
        ex("題目", "The study examines sleep in teenagers."),
        ex("文章", "The study looks at how teenagers sleep."),
    ],
    "這裡的 look at 是「檢視」，不是路上「看一眼」。",
))

CHAINS.append(card(
    "r-build", "reading", True, "", "動詞", "累積、增加",
    ["build up", "grow", "increase"],
    [
        ex("題目", "Pressure can build up inside the pipe."),
        ex("文章", "Pressure inside the pipe can increase over time."),
        ex("文章", "The pressure grows if the valve stays shut."),
    ],
    "都是「慢慢變多」。develop 是「發展」，不放進這組。",
))

# --- Reading: 必背 words ---

CHAINS.append(card(
    "r-research", "reading", False, "", "名詞", "研究",
    ["research", "studies", "investigations"],
    [
        ex("題目", "Recent research links air quality with health."),
        ex("文章", "Several studies have linked dirty air with illness."),
        ex("文章", "Later investigations found the same link between dirty air and illness."),
    ],
    "research 不可數，不加 s。academics 是「學者」，不是研究本身。",
    "不加 s 這件事，你記得住。",
))

CHAINS.append(card(
    "r-produce", "reading", True, "", "動詞", "製造",
    ["produce", "make", "manufacture", "production"],
    [
        ex("題目", "The factory produces bicycles."),
        ex("文章", "The factory makes about five hundred bicycles a week."),
        ex("文章", "Bicycle production at the plant has doubled."),
    ],
    "produce 和 make 是動詞。production 是名詞。farmed 只指農產，不放進這組。",
))

CHAINS.append(card(
    "r-areas", "reading", True, "", "名詞", "地區",
    ["areas", "regions"],
    [
        ex("題目", "Rain is heavy in the northern areas."),
        ex("文章", "Rainfall is heavy in the northern regions of the country."),
    ],
    "都是「地區」。area 有時只是「面積」，要看後面是不是地名。",
))

CHAINS.append(card(
    "r-jobs", "reading", True, "", "名詞", "工作、任務",
    ["jobs", "tasks"],
    [
        ex("題目", "Volunteers share the jobs on the farm."),
        ex("文章", "The daily tasks are shared by the volunteers."),
    ],
    "這裡是「一件件要做的事」。working 是動作，不是這兩個名詞。",
))

CHAINS.append(card(
    "r-goals", "reading", False, "", "名詞", "目標",
    ["goals", "aims", "objectives", "targets"],
    [
        ex("題目", "One goal of the course is fluency."),
        ex("文章", "One aim of the course is to help students speak more fluently."),
        ex("文章", "The main objective is a higher score, not a longer word list."),
    ],
    "四個都能當「目標」。target 有時是數字目標，有時只是靶子，看上下文。",
))

CHAINS.append(card(
    "r-learning", "reading", True, "", "名詞", "學習",
    ["learning", "study"],
    [
        ex("題目", "Language learning takes daily practice."),
        ex("文章", "The study of a language takes practice every day."),
    ],
    "這裡 study 是「研讀」這件事，不是「一間書房」，也不是複數 studies（多項研究）。",
))

CHAINS.append(card(
    "r-similar", "reading", False, "", "形容詞", "相似",
    ["similar", "like"],
    [
        ex("題目", "The new material is similar to natural rubber."),
        ex("文章", "The new material is like rubber, but it is stronger."),
    ],
    "similar 要加 to。名詞 similarity 不能直接放進形容詞的位置。",
))

# --- Reading: 常見 + 聽讀皆有，語意站得住 ---

CHAINS.append(card(
    "r-approx", "reading", True, "", "副詞", "大約",
    ["approximately", "around", "more or less"],
    [
        ex("題目", "The town has approximately 20,000 residents."),
        ex("文章", "Around 20,000 people live in the town."),
        ex("文章", "The population is 20,000, more or less."),
    ],
    "都在修飾數量。about a problem 才是「關於」。close to 在地圖題是「靠近」。",
))

CHAINS.append(card(
    "r-require", "reading", True, "", "動詞", "需要",
    ["require", "need"],
    [
        ex("題目", "The process requires very little water."),
        ex("文章", "This method needs only a small amount of water."),
    ],
    "動詞對動詞。necessity 是名詞。need for 後面的結構不同，不放進這組。",
))

CHAINS.append(card(
    "r-rather", "reading", True, "", "片語", "而不是",
    ["rather than", "instead of", "as opposed to"],
    [
        ex("題目", "She chose to walk rather than take the bus."),
        ex("文章", "She walked instead of taking the bus."),
        ex("文章", "They chose wood as opposed to plastic."),
    ],
    "都是「選 A 不選 B」。rather than 後面常接動詞原形或 V-ing，兩種都看過。",
))

CHAINS.append(card(
    "r-affect", "reading", True, "", "動詞", "影響",
    ["affect", "influence", "have an effect on"],
    [
        ex("題目", "How does noise affect sleep?"),
        ex("文章", "Night-time noise has a strong effect on sleep quality."),
        ex("文章", "Traffic noise can influence how well people sleep."),
    ],
    "affect 是動詞。effect 是名詞，所以要說 have an effect on。",
    "這個詞性，看一次就留得住。",
))

CHAINS.append(card(
    "r-first", "reading", True, "l-first", "片語", "起初",
    ["at first", "initially"],
    [
        ex("題目", "At first, the soil was too poor for wheat."),
        ex("文章", "The soil was initially too poor for wheat."),
    ],
    "都是「一開始」。不是序數 first（第一個），也不是 started（開始做）。",
))

# --- Listening: 必背 phrases ---

CHAINS.append(card(
    "l-example", "listening", True, "", "片語", "例如",
    ["such as", "for example", "including", "for instance"],
    [
        ex("卷面", "The centre has facilities such as a café and a shop."),
        ex("錄音", "There's a café and a shop, for example."),
        ex("錄音", "The centre has several facilities, including a café and a shop."),
    ],
    "卷面 such as，錄音常改成 for example 或 including。舉例不是定義。",
))

CHAINS.append(card(
    "l-must", "listening", True, "", "動詞", "必須",
    ["have to", "must"],
    [
        ex("卷面", "Students must hand in the form by Friday."),
        ex("錄音", "You have to hand the form in by Friday."),
    ],
    "卷上 must，錄音多半說 have to。mustn't 是禁止，don't have to 是不必。",
    "這句錄音不會難倒你。",
))

CHAINS.append(card(
    "l-able", "listening", True, "", "動詞", "能夠",
    ["be able to", "can"],
    [
        ex("卷面", "Participants can borrow a bicycle."),
        ex("錄音", "You'll be able to borrow a bike for the day."),
    ],
    "現在或未來常可換。過去某一次真的做成，用 was able to，不只用 could。",
))

CHAINS.append(card(
    "l-lead", "listening", True, "", "動詞", "導致",
    ["lead to", "result in", "cause"],
    [
        ex("卷面", "Poor sleep can lead to poor concentration."),
        ex("錄音", "If you don't sleep well, it causes trouble with concentration."),
    ],
    "卷上 lead to，錄音常改說 cause。方向仍是原因在前，結果在後。",
))

CHAINS.append(card(
    "l-also", "listening", True, "", "片語", "還有、也",
    ["also", "as well", "as well as", "in addition to"],
    [
        ex("卷面", "The ticket covers the tour as well as lunch."),
        ex("錄音", "The ticket covers the tour, and lunch as well."),
        ex("錄音", "In addition to the tour, lunch is included."),
    ],
    "as well 多放句尾。as well as 和 in addition to 後面接要「加上」的東西。",
))

CHAINS.append(card(
    "l-number", "listening", True, "", "片語", "許多、各種",
    ["a number of", "many", "numerous", "various"],
    [
        ex("卷面", "A number of rooms have a lake view."),
        ex("錄音", "Many of the rooms look over the lake."),
        ex("錄音", "There are various rooms you can choose from."),
    ],
    "many 是「很多」。various 偏「各式各樣」。several 通常比 numerous 少，不放進這組。",
))

CHAINS.append(card(
    "l-setup", "listening", True, "", "動詞", "建立、創辦",
    ["set up", "establish", "create", "launch"],
    [
        ex("卷面", "The club was set up in 2010."),
        ex("錄音", "They established the club back in 2010."),
        ex("錄音", "A group of students launched it in 2010."),
    ],
    "set up 最口語。卷面常改成 establish、create 或 launch。",
))

CHAINS.append(card(
    "l-next", "listening", False, "", "介系詞", "在…旁邊",
    ["next to", "beside", "alongside"],
    [
        ex("卷面", "The café is next to the library."),
        ex("錄音", "The café is right beside the library."),
        ex("錄音", "There's a path alongside the library."),
    ],
    "三個都是旁邊。close to 只表示近，不一定貼著。neighbouring 是形容詞。",
))

CHAINS.append(card(
    "l-find", "listening", True, "", "動詞", "發現、查明",
    ["find out", "discover", "work out", "realise"],
    [
        ex("卷面", "Please find out what time the museum opens."),
        ex("錄音", "I discovered the opening time only this morning."),
        ex("錄音", "I didn't realise the museum opens at ten."),
    ],
    "find out 和 discover 是去查。realise 是自己突然明白。",
))

CHAINS.append(card(
    "l-now", "listening", True, "", "片語", "目前",
    ["at the moment", "currently", "now", "at present"],
    [
        ex("卷面", "All the rooms are currently full."),
        ex("錄音", "I'm afraid we're fully booked at the moment."),
        ex("錄音", "At present, every room is taken."),
    ],
    "櫃檯最常說 at the moment。today 是「今天」，these days 是「這陣子」，時間比較長。",
    "這句你聽力已經聽得懂。",
))

CHAINS.append(card(
    "l-famous", "listening", True, "", "形容詞", "著名",
    ["well known", "famous", "renowned"],
    [
        ex("卷面", "The town is well known for its pottery."),
        ex("錄音", "The town is famous for handmade pottery."),
    ],
    "三個都是「有名」。prominent 是「顯眼、重要」，不一定有名。",
))

CHAINS.append(card(
    "l-talk", "listening", False, "", "動詞", "談論",
    ["talk about", "discuss"],
    [
        ex("卷面", "In the next session we will discuss fees."),
        ex("錄音", "Next, we'll talk about the fees."),
    ],
    "錄音說 talk about，卷面常寫 discuss。deal with 在這裡不是「談論」。",
))

CHAINS.append(card(
    "l-lot", "listening", True, "", "片語", "很多（不可數）",
    ["a lot of", "much", "plenty of"],
    [
        ex("卷面", "There is a lot of parking near the hall."),
        ex("錄音", "There's plenty of parking behind the hall."),
        ex("錄音", "There isn't much parking on the street."),
    ],
    "肯定句用 a lot of 或 plenty of。much 多在否定句和疑問句。",
))

CHAINS.append(card(
    "l-focus", "listening", False, "", "動詞", "致力於",
    ["work on", "focus on", "concentrate on"],
    [
        ex("卷面", "This month the team will focus on the website."),
        ex("錄音", "This month we're going to work on the website."),
        ex("錄音", "We'll concentrate on the website and nothing else."),
    ],
    "三個都是「把時間花在」。improve 是「改善」，不是這組。",
))

CHAINS.append(card(
    "l-deal", "listening", True, "", "動詞", "處理",
    ["deal with", "cope with", "address"],
    [
        ex("卷面", "The course helps you deal with stress."),
        ex("錄音", "It shows you how to cope with stress at work."),
    ],
    "都是「應付問題」。treat 常是「治療」或「對待」，不放進這組。",
))

CHAINS.append(card(
    "l-most", "listening", True, "", "限定詞", "大多數",
    ["most", "the majority of"],
    [
        ex("卷面", "Most members prefer morning classes."),
        ex("錄音", "The majority of our members like morning classes."),
    ],
    "後面接複數。錄音說 most，卷面可能寫 the majority of。",
))

CHAINS.append(card(
    "l-according", "listening", False, "", "片語", "根據",
    ["according to", "based on"],
    [
        ex("卷面", "The figure is based on last year's survey."),
        ex("錄音", "According to last year's survey, that's the figure."),
    ],
    "都是「依某個來源」。drawn from 是「從裡面抽出」，不放進這組。",
))

CHAINS.append(card(
    "l-topic", "listening", True, "", "片語", "主題是",
    ["be about", "relate to"],
    [
        ex("卷面", "The talk will be about local history."),
        ex("錄音", "The talk relates to the history of the town."),
    ],
    "這裡是「內容關於」。不是 deal with 那種「處理問題」。",
))

CHAINS.append(card(
    "l-particular", "listening", True, "", "副詞", "尤其",
    ["in particular", "especially"],
    [
        ex("卷面", "I enjoyed the course, in particular the group work."),
        ex("錄音", "I liked the course, especially the group work."),
    ],
    "都是「特別是這一點」。mainly 是「主要地」，範圍更大。",
))

CHAINS.append(card(
    "l-ensure", "listening", True, "", "動詞", "確保",
    ["make sure", "ensure"],
    [
        ex("卷面", "Please ensure that the door is locked."),
        ex("錄音", "Please make sure you lock the door when you leave."),
    ],
    "卷面偏 ensure，錄音偏 make sure。check 只是「看一下」，程度較弱。",
))

CHAINS.append(card(
    "l-try", "listening", True, "", "動詞", "試圖",
    ["try to", "aim to", "attempt to"],
    [
        ex("卷面", "We aim to reply within one day."),
        ex("錄音", "We'll try to get back to you within a day."),
    ],
    "卷面 aim to 或 attempt to，錄音幾乎都說 try to。",
))

CHAINS.append(card(
    "l-rise", "listening", False, "", "動詞", "上升",
    ["go up", "rise", "increase", "grow"],
    [
        ex("卷面", "The number of members increased last year."),
        ex("錄音", "Membership rose by about forty people last year."),
        ex("錄音", "Numbers went up again in the summer."),
    ],
    "錄音常說 went up 或 rose。rise 的過去式是 rose，不是 rised。",
))

# --- Listening: 必背 words ---

CHAINS.append(card(
    "l-research", "listening", True, "", "名詞", "研究",
    ["research", "studies"],
    [
        ex("卷面", "The research was carried out in 2019."),
        ex("錄音", "We carried out the studies in 2019."),
    ],
    "同一份調查，卷面 research，錄音 studies。subjects 是「科目」，report 是「報告」。",
))

CHAINS.append(card(
    "l-bike", "listening", True, "", "名詞", "腳踏車",
    ["bikes", "bicycles", "cycles"],
    [
        ex("卷面", "You may leave your bicycle by the gate."),
        ex("錄音", "You can leave your bike just by the gate."),
        ex("錄音", "There's space for about twenty cycles outside."),
    ],
    "英式口語常說 bike 或 cycle。一併聽單複數。",
    "表格題很常見，你抓得到。",
))

CHAINS.append(card(
    "l-job", "listening", True, "", "名詞", "工作、任務",
    ["job", "task"],
    [
        ex("卷面", "The main task is to welcome guests."),
        ex("錄音", "Your main job is to welcome the guests."),
    ],
    "這裡是「要做的那件事」。working 是動作，不是這兩個名詞。",
))

CHAINS.append(card(
    "l-large", "listening", True, "", "形容詞", "大的",
    ["large", "vast"],
    [
        ex("卷面", "A large number of people use the path."),
        ex("錄音", "A vast number of people use that path in summer."),
    ],
    "都是「很大」。biggest 是最高級。great 常常是「很棒」，不是體積大。",
))

CHAINS.append(card(
    "l-carry", "listening", False, "", "動詞", "運送",
    ["carry", "transport"],
    [
        ex("卷面", "The boats transport visitors to the island."),
        ex("錄音", "The boats carry visitors over to the island."),
    ],
    "都是「把人或東西運過去」。不是 carry on（繼續）。",
))

CHAINS.append(card(
    "l-cost", "listening", False, "", "名詞", "費用、價格",
    ["cost", "price"],
    [
        ex("卷面", "The cost of a ticket is twelve pounds."),
        ex("錄音", "The price of a ticket is twelve pounds."),
    ],
    "買東西時兩個常互換。cost 還能指「代價」，price 多半是標價。",
))

CHAINS.append(card(
    "l-show", "listening", True, "", "動詞", "顯示",
    ["show", "display", "demonstrate"],
    [
        ex("卷面", "The figures show a rise in visitors."),
        ex("錄音", "These numbers demonstrate that more people are coming."),
        ex("錄音", "The results are displayed on the board by the door."),
    ],
    "show 和 demonstrate 是「表明」。display 是「展示出來」。prove 是「證明」，更強。",
))

CHAINS.append(card(
    "l-produce", "listening", True, "", "詞性轉換", "製造",
    ["produce", "production"],
    [
        ex("卷面", "Local production of cheese has fallen."),
        ex("錄音", "They produce less cheese locally than before."),
    ],
    "produce 是動詞，production 是名詞。位置不同，意思仍是「生產」。",
))

CHAINS.append(card(
    "l-create", "listening", False, "", "動詞", "製造、做出",
    ["create", "produce"],
    [
        ex("卷面", "The workshop creates about thirty pots a week."),
        ex("錄音", "They produce about thirty pots every week."),
    ],
    "在「做出物品」時可換。create 也可指「創立」，produce 比較像產出。",
))

CHAINS.append(card(
    "l-result", "listening", True, "", "名詞", "結果",
    ["result", "consequence", "effect"],
    [
        ex("卷面", "One result of the ban was cleaner air."),
        ex("錄音", "A consequence of the ban was cleaner air in the centre."),
        ex("錄音", "The effect was cleaner air in the town centre."),
    ],
    "三個都是名詞「結果」。leads 是動詞，而且還有「鉛」的意思，不放進這組。",
))

# --- Listening: 常見 + 聽讀皆有 ---

CHAINS.append(card(
    "l-because", "listening", True, "", "片語", "因為",
    ["because of", "due to"],
    [
        ex("卷面", "The museum is closed because of repairs."),
        ex("錄音", "We're shut today due to repair work."),
    ],
    "兩個都接名詞。because 才接子句。",
))

CHAINS.append(card(
    "l-approx", "listening", True, "", "副詞", "大約",
    ["around", "approximately"],
    [
        ex("卷面", "The talk lasts approximately one hour."),
        ex("錄音", "The talk takes around an hour."),
    ],
    "卷面寫 approximately，耳朵準備 around。這裡不是「在附近」。",
))

CHAINS.append(card(
    "l-hard", "listening", True, "", "形容詞", "困難",
    ["difficult", "hard"],
    [
        ex("卷面", "Many learners find the first week difficult."),
        ex("錄音", "The first week is hard for a lot of people."),
    ],
    "hard 在這裡是「難」，不是「堅硬」。harder 是比較級，程度不一樣。",
))

CHAINS.append(card(
    "l-photo", "listening", True, "", "名詞", "照片",
    ["photographs", "photos"],
    [
        ex("卷面", "Visitors must not take photographs inside."),
        ex("錄音", "Please don't take photos once you're inside."),
    ],
    "兩個都是照片。picture 有時是圖畫，所以不放進這組。",
))

CHAINS.append(card(
    "l-first", "listening", True, "r-first", "片語", "起初",
    ["at first", "initially"],
    [
        ex("卷面", "At first, the room will feel cold."),
        ex("錄音", "The room feels cold initially, then it warms up."),
    ],
    "都是「一開始的時候」。不是 first floor，也不是 started。",
))


def validate() -> None:
    ids = [c["id"] for c in CHAINS]
    assert len(ids) == len(set(ids)), "duplicate id"
    reading = [c for c in CHAINS if c["section"] == "reading"]
    listening = [c for c in CHAINS if c["section"] == "listening"]
    assert reading and listening
    for c in CHAINS:
        assert 2 <= len(c["examples"]) <= 3, c["id"]
        assert 2 <= len(c["members"]) <= 4, c["id"]
        assert c["zh"] and c["swap"] and c["pos"]
        if c["twin"]:
            assert c["twin"] in ids, c["id"]
        blob = " ".join(e["text"].lower() for e in c["examples"])
        for item in c["examples"]:
            assert item["label"] in {"題目", "文章", "卷面", "錄音"}
            assert item["text"].endswith((".", "?"))
            if c["section"] == "reading":
                assert item["label"] in {"題目", "文章"}
                assert "'" not in item["text"], c["id"]
            else:
                assert item["label"] in {"卷面", "錄音"}
        # every member's first word, or a close form, should appear somewhere
        # not enforced: inflections and word-class swaps are intentional
        assert blob
    print(
        f"{len(CHAINS)} chains  reading {len(reading)}  listening {len(listening)}  "
        f"聽讀皆有 {sum(c['both'] for c in CHAINS)}"
    )


if __name__ == "__main__":
    validate()
