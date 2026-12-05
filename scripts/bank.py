"""Curated IELTS paraphrase chains for the v1 handout.

Scope: 必背-level swaps, plus chains that occur in both Reading and Listening.
Each chain is listed once per section (a shared chain has two cards).
Members are kept only when they can actually replace each other.
False friends such as claims/called, interest/increase, Europe/Europeans,
borrow/lend, few/little, and affect/effect are not paired as synonyms.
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


def pair(stem: str, pos: str, zh: str, members: list[str], reading: list, listening: list, rswap: str, lswap: str, rcheer: str = "", lcheer: str = "") -> list[dict]:
    return [
        card(f"r-{stem}", "reading", True, f"l-{stem}", pos, zh, members, reading, rswap, rcheer),
        card(f"l-{stem}", "listening", True, f"r-{stem}", pos, zh, members, listening, lswap, lcheer),
    ]


CHAINS: list[dict] = []

CHAINS += pair(
    "increase",
    "動詞",
    "增加、上升",
    ["increase", "rise", "grow"],
    [
        ex("題目", "The graph shows that car use increased after 1990."),
        ex("文章", "The proportion of journeys made by car rose after 1990."),
        ex("文章", "Car travel grew steadily over the following decade."),
    ],
    [
        ex("卷面", "The number of members increased last year."),
        ex("錄音", "Membership rose by about forty people last year."),
    ],
    "動詞對動詞。rise 的過去式是 rose，不是 rised。",
    "聽力數字後面常接 rose，不要只等 increased。",
    "圖表題的基本功，你對得起來。",
    "會員、價錢、人數，聽到 rose 就是變多。",
)

CHAINS += pair(
    "decrease",
    "動詞",
    "減少、下降",
    ["decrease", "fall", "drop", "decline"],
    [
        ex("題目", "Why did local fish numbers decrease?"),
        ex("文章", "Fish stocks fell as the water became warmer."),
        ex("文章", "Catches declined sharply within ten years."),
    ],
    [
        ex("卷面", "Ticket sales decreased in winter."),
        ex("錄音", "Fewer tickets were sold in winter. Sales dropped."),
    ],
    "動詞對動詞。fall 的過去式是 fell。decline 也可當名詞。",
    "錄音用 fell 或 dropped，卷面常寫 decreased。",
    "下降這組和上升是一對，一起記更快。",
)

CHAINS += pair(
    "lead",
    "動詞",
    "導致",
    ["lead to", "result in", "cause", "bring about"],
    [
        ex("題目", "What can lead to soil erosion?"),
        ex("文章", "Cutting down trees results in serious soil erosion."),
        ex("文章", "Heavy rain can bring about the loss of topsoil."),
    ],
    [
        ex("卷面", "Poor sleep can lead to poor concentration."),
        ex("錄音", "If you don't sleep well, it causes trouble with concentration."),
    ],
    "都是「A 造成 B」。result from 方向相反，不要放進這組。",
    "卷上 lead to，錄音常改說 cause。方向仍是原因在前。",
)

CHAINS += pair(
    "because",
    "片語",
    "因為（後接名詞）",
    ["because of", "due to", "owing to"],
    [
        ex("題目", "The flight was delayed because of fog."),
        ex("文章", "The delay was due to thick fog over the airport."),
    ],
    [
        ex("卷面", "The museum is closed because of repairs."),
        ex("錄音", "We're shut today owing to repair work."),
    ],
    "三個都接名詞。because 才接子句。thanks to 多半是好事。",
    "公告常用 owing to 或 due to，意思就是 because of。",
)

CHAINS += pair(
    "example",
    "片語",
    "例如、包含",
    ["such as", "for example", "including", "include"],
    [
        ex("題目", "The course covers skills such as note-taking."),
        ex("文章", "The skills covered include note-taking and summarising."),
        ex("文章", "Several study skills are taught, for example note-taking."),
    ],
    [
        ex("卷面", "Facilities include a café and a shop."),
        ex("錄音", "There are a few facilities, such as a café and a small shop."),
        ex("錄音", "The centre has several facilities, including a café and a shop."),
    ],
    "such as、including 接例子；include 是動詞，主詞是整體。",
    "卷面寫 include，錄音改成 such as，舉的是同一批東西。",
)

CHAINS += pair(
    "important",
    "形容詞",
    "重要的",
    ["important", "significant", "crucial"],
    [
        ex("題目", "Why is sleep important for memory?"),
        ex("文章", "Sleep plays a significant role in forming memories."),
        ex("文章", "Sleep is crucial to the formation of new memories."),
    ],
    [
        ex("卷面", "It is important to bring your passport."),
        ex("錄音", "Please bring your passport. It's crucial that you have it."),
    ],
    "字對字。crucial 比 important 更強，仍是「很重要」。",
    "卷面 important，口語可能加重說 crucial，還是同一件事。",
)

CHAINS += pair(
    "show",
    "動詞",
    "顯示、表明",
    ["show", "indicate", "demonstrate"],
    [
        ex("題目", "Studies show that walking improves mood."),
        ex("文章", "The research indicates that a daily walk lifts mood."),
        ex("文章", "The results demonstrate a link between walking and mood."),
    ],
    [
        ex("卷面", "The figures show a rise in visitors."),
        ex("錄音", "These numbers indicate that more people are visiting."),
    ],
    "動詞對動詞。suggest 較弱，是「暗示」，不放進這組。",
    "數字題裡 indicate 就是 show，不用想成「指示牌」。",
)

CHAINS += pair(
    "about",
    "副詞",
    "大約",
    ["approximately", "about", "around", "roughly"],
    [
        ex("題目", "The town has approximately 20,000 residents."),
        ex("文章", "Around 20,000 people live in the town."),
        ex("文章", "The population is roughly 20,000."),
    ],
    [
        ex("卷面", "The talk lasts approximately one hour."),
        ex("錄音", "The talk takes about an hour."),
    ],
    "都在修飾數量，不是「關於」。about a problem 才是「關於」。",
    "卷面寫 approximately，耳朵準備 about 或 around。",
)

CHAINS += pair(
    "require",
    "動詞",
    "需要",
    ["require", "need"],
    [
        ex("題目", "The process requires very little water."),
        ex("文章", "This method needs only a small amount of water."),
    ],
    [
        ex("卷面", "Visitors require a ticket."),
        ex("錄音", "You'll need a ticket to get in."),
    ],
    "動詞對動詞。demand 是「強行要求」，程度更重。",
    "卷面 require，錄音幾乎都說 need。",
)

CHAINS += pair(
    "provide",
    "動詞",
    "提供",
    ["provide", "supply", "offer"],
    [
        ex("題目", "The charity provides meals for children."),
        ex("文章", "The organisation supplies meals to local children."),
        ex("文章", "The group offers a free lunch to every child nearby."),
    ],
    [
        ex("卷面", "The hotel provides breakfast."),
        ex("錄音", "Breakfast is offered at no extra cost."),
    ],
    "動詞對動詞。offer 多一點「願意給」，服務和餐食上常可換。",
    "錄音說 offered，卷面可能印 provides。",
)

CHAINS += pair(
    "main",
    "形容詞",
    "主要的",
    ["main", "primary", "principal"],
    [
        ex("題目", "What is the main cause of the decline?"),
        ex("文章", "The primary reason for the fall is overfishing."),
        ex("文章", "Overfishing is the principal cause."),
    ],
    [
        ex("卷面", "Which entrance is the main one?"),
        ex("錄音", "The primary entrance is for visitors. Staff use the side door."),
    ],
    "principal 是「主要的」。principle 是「原則」，差一個字母。",
    "入口、原因、目的，main 和 primary 常互換。",
)

CHAINS += pair(
    "method",
    "名詞",
    "方法",
    ["method", "approach", "way"],
    [
        ex("題目", "Describe one method of storing rainwater."),
        ex("文章", "One approach is to keep rainwater in underground tanks."),
    ],
    [
        ex("卷面", "What is the best way to register?"),
        ex("錄音", "The easiest method is to register online."),
    ],
    "名詞對名詞。way 最口語，approach 較寬，method 較具體。",
    "卷面 way，錄音 method，問的是同一件事。",
)

CHAINS += pair(
    "affect",
    "動詞",
    "影響",
    ["affect", "influence", "have an effect on"],
    [
        ex("題目", "How does noise affect sleep?"),
        ex("文章", "Night-time noise has a strong effect on sleep quality."),
        ex("文章", "Traffic noise can influence how well people sleep."),
    ],
    [
        ex("卷面", "How will the building work affect residents?"),
        ex("錄音", "The construction will have an effect on people living nearby."),
    ],
    "affect 是動詞。effect 是名詞，所以要說 have an effect on。",
    "卷面一個動詞，錄音拆成 have an effect on。",
    "這個詞性陷阱，看一次就會留住。",
)

CHAINS += pair(
    "occur",
    "動詞",
    "發生、舉行",
    ["occur", "happen", "take place"],
    [
        ex("題目", "Where do most earthquakes occur?"),
        ex("文章", "Most earthquakes take place along the edges of plates."),
    ],
    [
        ex("卷面", "The festival will take place in June."),
        ex("錄音", "The festival happens every June in the old town."),
    ],
    "三者都可指事件發生。take place 也常用在已安排的活動。",
    "卷面 take place，錄音常說 happens。",
)

CHAINS += pair(
    "research",
    "名詞",
    "研究",
    ["research", "studies", "investigations"],
    [
        ex("題目", "Recent research links air quality with health."),
        ex("文章", "Several studies have linked dirty air with illness."),
        ex("文章", "Later investigations found the same link between dirty air and illness."),
    ],
    [
        ex("卷面", "The research was carried out in 2019."),
        ex("錄音", "We carried out the studies in 2019."),
    ],
    "research 不可數，不加 s。studies 是可數複數。",
    "同一份調查，卷面 research，錄音 studies。",
    "不加 s 這件事，你記得住。",
)

CHAINS += pair(
    "similar",
    "形容詞",
    "與…相似",
    ["similar to", "like", "comparable to"],
    [
        ex("題目", "The new material is similar to natural rubber."),
        ex("文章", "The new material is like rubber, but it is stronger."),
    ],
    [
        ex("卷面", "The second flat is similar to the first."),
        ex("錄音", "The second flat is very like the first, only a little smaller."),
        ex("錄音", "It's comparable to the first flat."),
    ],
    "都要接對象：similar to、like、comparable to。alike 不能這樣接。",
    "英式口語會說 very like，意思就是 similar to。",
)

CHAINS += pair(
    "reduce",
    "動詞",
    "降低、減少",
    ["reduce", "lower", "cut"],
    [
        ex("題目", "The scheme aims to reduce plastic waste."),
        ex("文章", "The scheme is designed to cut the amount of plastic thrown away."),
    ],
    [
        ex("卷面", "The club will reduce its fees."),
        ex("錄音", "We're going to lower the fees next term."),
    ],
    "都是讓數量變少，後面通常有受詞。",
    "費用、音量、數量，lower 就是 reduce。",
)

CHAINS += pair(
    "currently",
    "副詞",
    "目前",
    ["currently", "at present", "at the moment"],
    [
        ex("題目", "The library is currently closed."),
        ex("文章", "The library is closed at present while the roof is being repaired."),
    ],
    [
        ex("卷面", "All the rooms are currently full."),
        ex("錄音", "I'm afraid we're fully booked at the moment."),
    ],
    "都是「現在」。nowadays 是「如今這年代」，時間比較長。",
    "櫃檯最常說 at the moment。卷面印 currently。",
    "這句你聽力已經聽得懂。",
)

# --- Reading only ---

CHAINS.append(card(
    "r-although", "reading", False, "", "連接詞", "雖然（接子句）",
    ["although", "though", "even though"],
    [
        ex("題目", "Although the bridge was expensive, it saved time."),
        ex("文章", "The bridge cost a great deal, though it saved an hour a day."),
        ex("文章", "Even though the bridge was costly, journeys became shorter."),
    ],
    "三個都接完整子句。接名詞要用 despite，不能用 although。",
    "這組文法一穩，是非題少掉一個陷阱。",
))

CHAINS.append(card(
    "r-despite", "reading", False, "", "介系詞", "儘管（接名詞）",
    ["despite", "in spite of"],
    [
        ex("題目", "Despite the rain, the match continued."),
        ex("文章", "The match went on in spite of the heavy rain."),
    ],
    "後面直接接名詞或動名詞。沒有 despite of 這個說法。",
))

CHAINS.append(card(
    "r-however", "reading", False, "", "副詞", "然而",
    ["however", "nevertheless", "nonetheless"],
    [
        ex("題目", "The plan was risky. However, the council approved it."),
        ex("文章", "The plan was risky. Nevertheless, the council supported it."),
        ex("文章", "The plan was risky. Nonetheless, it went ahead."),
    ],
    "都是轉折副詞，通常另起一句。however 不等於 but 的位置。",
))

CHAINS.append(card(
    "r-therefore", "reading", False, "", "副詞", "因此",
    ["therefore", "consequently", "thus"],
    [
        ex("題目", "Demand grew, and therefore prices rose."),
        ex("文章", "Demand grew. Consequently, prices rose."),
        ex("文章", "Demand grew and thus prices rose."),
    ],
    "都表結果。therefore 是副詞，不要把它當成 because。",
))

CHAINS.append(card(
    "r-addition", "reading", False, "", "副詞", "此外",
    ["in addition", "furthermore", "moreover"],
    [
        ex("題目", "Rents are low. In addition, the streets are safe."),
        ex("文章", "Rents are low. Furthermore, the crime rate is low."),
        ex("文章", "Rents are low. Moreover, the streets are safe."),
    ],
    "這三個用來另起一個補充。in addition to 才接名詞。",
))

CHAINS.append(card(
    "r-purpose", "reading", False, "", "片語", "為了（接動詞）",
    ["in order to", "so as to"],
    [
        ex("題目", "Trees were planted in order to cut noise."),
        ex("文章", "Trees were planted so as to reduce noise from the road."),
    ],
    "後面接原形動詞。目的若是名詞，用 for，不用 in order to。",
))

CHAINS.append(card(
    "r-consist", "reading", False, "", "動詞", "由…組成",
    ["consist of", "be made up of", "be composed of"],
    [
        ex("題目", "The committee consists of twelve members."),
        ex("文章", "The committee is made up of twelve members."),
        ex("文章", "The group is composed of twelve people."),
    ],
    "consist of 沒有被動，不說 is consisted of。",
    "",
))

CHAINS.append(card(
    "r-number", "reading", False, "", "片語", "許多（可數）",
    ["a large number of", "numerous"],
    [
        ex("題目", "A large number of species are at risk."),
        ex("文章", "Numerous species are under threat."),
    ],
    "接可數複數，動詞用複數。the number of 則接單數動詞。",
))

CHAINS.append(card(
    "r-amount", "reading", False, "", "片語", "大量（不可數）",
    ["a great deal of", "a large amount of"],
    [
        ex("題目", "The project needs a great deal of money."),
        ex("文章", "A large amount of funding is required."),
    ],
    "接不可數名詞。可數的「很多」要用 a large number of。",
))

CHAINS.append(card(
    "r-few", "reading", False, "", "限定詞", "很少（可數，偏少）",
    ["few", "not many"],
    [
        ex("題目", "Few residents supported the plan."),
        ex("文章", "Not many local people were in favour of the plan."),
    ],
    "few 是「少到幾乎沒有」，語氣偏負。a few 是「有一些」，不要混進來。",
))

CHAINS.append(card(
    "r-little", "reading", False, "", "限定詞", "很少（不可數）",
    ["little", "not much"],
    [
        ex("題目", "There is little evidence for this claim."),
        ex("文章", "There is not much evidence to support this view."),
    ],
    "little 接不可數，意思是「幾乎沒有」，不是 small。few 才接可數。",
))

CHAINS.append(card(
    "r-sufficient", "reading", False, "", "形容詞", "足夠的",
    ["sufficient", "enough", "adequate"],
    [
        ex("題目", "Students do not get sufficient sleep."),
        ex("文章", "Many students do not get enough sleep."),
        ex("文章", "Students often do not get adequate sleep in term time."),
    ],
    "enough 可放名詞前。adequate 是「還過得去」，程度稍弱。",
))

CHAINS.append(card(
    "r-suggest", "reading", False, "", "動詞", "建議、提出",
    ["suggest", "propose", "put forward"],
    [
        ex("題目", "The writer suggests a new tax on plastic."),
        ex("文章", "The report proposes a charge on plastic bags."),
        ex("文章", "She puts forward the idea of a plastic tax."),
    ],
    "suggest 接 V-ing 或 that 子句，不接 to V。put forward 是片語動詞。",
    "",
))

CHAINS.append(card(
    "r-regard", "reading", False, "", "動詞", "把…視為",
    ["regard as", "consider", "view as"],
    [
        ex("題目", "Many people regard the bridge as a symbol of the city."),
        ex("文章", "Many people consider the bridge a symbol of the city."),
        ex("文章", "Residents view the bridge as a symbol of their city."),
    ],
    "regard 和 view 要加 as。consider 後面可以不加 as。",
))

CHAINS.append(card(
    "r-restrict", "reading", False, "", "動詞", "限制",
    ["restrict", "limit"],
    [
        ex("題目", "The law restricts water use in summer."),
        ex("文章", "The law limits how much water each household may use."),
    ],
    "動詞對動詞，都是「設上限」。limit 也常當名詞。",
))

CHAINS.append(card(
    "r-scarce", "reading", False, "", "形容詞", "稀少、難以取得",
    ["scarce", "in short supply", "hard to find"],
    [
        ex("題目", "Fresh water is scarce in the region."),
        ex("文章", "Clean water is in short supply across the region."),
        ex("文章", "In this region, clean water is hard to find."),
    ],
    "形容詞換成片語，都是「不夠、難取得」。rare 偏「不常見」，不一定是短缺。",
))

CHAINS.append(card(
    "r-abundant", "reading", False, "", "形容詞", "豐富、很多",
    ["abundant", "plentiful"],
    [
        ex("題目", "Fish were once abundant in the lake."),
        ex("文章", "Fish were once plentiful in the lake."),
    ],
    "都是「數量多」。不要看成 abandoned（被放棄的）。",
    "字形很像，意思完全不同。你分得開。",
))

CHAINS.append(card(
    "r-entirely", "reading", False, "", "副詞", "完全地",
    ["entirely", "completely", "wholly"],
    [
        ex("題目", "The island is entirely dependent on tourism."),
        ex("文章", "The island depends wholly on visitors."),
        ex("文章", "The island is completely dependent on tourism."),
    ],
    "副詞對副詞，只加強程度，不改變「依賴」這件事。",
))

CHAINS.append(card(
    "r-prior", "reading", False, "", "片語", "在…之前",
    ["prior to", "before"],
    [
        ex("題目", "Prior to the reform, most children worked on farms."),
        ex("文章", "Before the reform, farm work was common among children."),
    ],
    "prior to 較書面，後面接名詞或動名詞。before 還能接子句。",
))

CHAINS.append(card(
    "r-drawback", "reading", False, "", "名詞", "缺點",
    ["drawback", "disadvantage"],
    [
        ex("題目", "One drawback of the plan is its cost."),
        ex("文章", "The main disadvantage of the plan is the high cost."),
    ],
    "名詞對名詞。形容詞 disadvantageous 很少在文章裡這樣換。",
))

CHAINS.append(card(
    "r-contribute", "reading", False, "", "動詞", "促成（一部分原因）",
    ["contribute to", "play a part in"],
    [
        ex("題目", "Diet contributes to heart disease."),
        ex("文章", "Diet plays a part in the development of heart disease."),
    ],
    "都是「有一份貢獻」，不是唯一原因。lead to 的語氣更直接。",
))

CHAINS.append(card(
    "r-prevent", "reading", False, "", "動詞", "防止",
    ["prevent", "stop"],
    [
        ex("題目", "Washing hands can prevent the spread of infection."),
        ex("文章", "Washing hands can stop infection from spreading."),
    ],
    "prevent 和 stop 都可接 from + V-ing。prevent to do 是錯的。",
))

# --- Listening only ---

CHAINS.append(card(
    "l-have-to", "listening", False, "", "動詞", "必須",
    ["have to", "must", "need to"],
    [
        ex("卷面", "Students must hand in the form by Friday."),
        ex("錄音", "You have to hand the form in by Friday."),
        ex("錄音", "You'll need to hand it in by Friday."),
    ],
    "肯定句裡三者都是「得做」。mustn't 是禁止，don't have to 是不必。",
    "這句錄音不會難倒你。",
))

CHAINS.append(card(
    "l-able", "listening", False, "", "動詞", "能夠",
    ["can", "be able to"],
    [
        ex("卷面", "Participants can borrow a bicycle."),
        ex("錄音", "You'll be able to borrow a bike for the day."),
    ],
    "現在或未來常可換。過去某一次真的做成，用 was able to。",
))

CHAINS.append(card(
    "l-a-lot", "listening", False, "", "片語", "很多",
    ["a lot of", "plenty of", "lots of"],
    [
        ex("卷面", "There is a lot of parking near the hall."),
        ex("錄音", "There's plenty of parking behind the hall."),
        ex("錄音", "There are lots of parking spaces behind the hall."),
    ],
    "肯定句常用這三個。much 多出現在否定句和疑問句。",
))

CHAINS.append(card(
    "l-book", "listening", False, "", "動詞", "預訂",
    ["book", "reserve"],
    [
        ex("卷面", "Please book a place before Monday."),
        ex("錄音", "You'll need to reserve your place by Monday."),
    ],
    "這裡的 book 是動詞「預訂」，不是「書」。",
    "訂位就這兩個字。",
))

CHAINS.append(card(
    "l-next-to", "listening", False, "", "介系詞", "在…旁邊",
    ["next to", "beside", "by"],
    [
        ex("卷面", "The café is next to the library."),
        ex("錄音", "The café is right beside the library."),
        ex("錄音", "You'll see the café by the library door."),
    ],
    "三個都是位置。by Friday 則是「在星期五之前」，要看後面是不是地點。",
    "",
))

CHAINS.append(card(
    "l-opposite", "listening", False, "", "介系詞", "在…對面",
    ["opposite", "facing"],
    [
        ex("卷面", "The station is opposite the park."),
        ex("錄音", "You'll see the station facing the park, across the road."),
    ],
    "是正對面，不是旁邊。next to 和 opposite 要先分開。",
))

CHAINS.append(card(
    "l-contact", "listening", False, "", "動詞", "聯絡",
    ["contact", "get in touch with"],
    [
        ex("卷面", "Contact the office if you are late."),
        ex("錄音", "If you're running late, get in touch with the office."),
    ],
    "contact 直接加人，不加 with。get in touch 才要 with。",
))

CHAINS.append(card(
    "l-ensure", "listening", False, "", "動詞", "確保",
    ["ensure", "make sure"],
    [
        ex("卷面", "Please ensure that the door is locked."),
        ex("錄音", "Please make sure you lock the door when you leave."),
    ],
    "卷面偏 ensure，錄音偏 make sure。後面都是一件要確認的事。",
))

CHAINS.append(card(
    "l-children", "listening", False, "", "名詞", "小孩",
    ["children", "kids"],
    [
        ex("卷面", "The class is for children under eight."),
        ex("錄音", "It's for kids under eight."),
    ],
    "kids 是口語。卷面寫 children 時，錄音常說 kids，指同一群人。",
))

CHAINS.append(card(
    "l-bicycle", "listening", False, "", "名詞", "腳踏車",
    ["bicycle", "bike", "cycle"],
    [
        ex("卷面", "You may leave your bicycle by the gate."),
        ex("錄音", "You can leave your bike just by the gate."),
        ex("錄音", "There's space for about twenty cycles outside."),
    ],
    "英式口語常說 bike 或 cycle。一併聽單複數。",
    "這組在表格題很常見，你抓得到。",
))

CHAINS.append(card(
    "l-photo", "listening", False, "", "名詞", "照片",
    ["photograph", "photo"],
    [
        ex("卷面", "Visitors must not take photographs inside."),
        ex("錄音", "Please don't take photos once you're inside."),
    ],
    "photograph 和 photo 都是照片。picture 有時是圖畫，所以不放進這組。",
))

CHAINS.append(card(
    "l-per-week", "listening", False, "", "片語", "每週",
    ["per week", "a week"],
    [
        ex("卷面", "The rent is £90 per week."),
        ex("錄音", "The rent is ninety pounds a week."),
    ],
    "卷面寫 per week，錄音說 a week。數字和單位要一起聽。",
    "",
))

CHAINS.append(card(
    "l-free", "listening", False, "", "形容詞", "免費",
    ["free of charge", "free", "at no cost"],
    [
        ex("卷面", "Entry is free of charge for students."),
        ex("錄音", "Students can come in free."),
        ex("錄音", "Students get in at no cost."),
    ],
    "free of charge 才確定是免費。單獨的 free 也可能是「有空」。",
))

CHAINS.append(card(
    "l-near", "listening", False, "", "介系詞", "靠近",
    ["near", "close to", "not far from"],
    [
        ex("卷面", "The hostel is near the station."),
        ex("錄音", "The hostel is very close to the station."),
        ex("錄音", "It's not far from the railway station."),
    ],
    "near 直接接名詞。close 要加 to。nearby 不能再接一個地方。",
))

CHAINS.append(card(
    "l-help", "listening", False, "", "動詞", "幫助",
    ["help", "assist"],
    [
        ex("卷面", "Staff will assist you with your bags."),
        ex("錄音", "Our staff will help you with your luggage."),
    ],
    "卷面用較正式的 assist，錄音用 help。luggage 是英式「行李」。",
))

CHAINS.append(card(
    "l-arrive", "listening", False, "", "動詞", "抵達",
    ["arrive at", "get to", "reach"],
    [
        ex("卷面", "Please arrive at the dock by 8:15."),
        ex("錄音", "Please get to the dock by quarter past eight."),
        ex("錄音", "You should reach the dock by quarter past eight."),
    ],
    "小地方用 arrive at，城市用 arrive in。get to 和 reach 直接接地點。",
    "八點十五，你聽得懂。",
))

CHAINS.append(card(
    "l-depart", "listening", False, "", "動詞", "離開、出發",
    ["depart", "leave", "set off"],
    [
        ex("卷面", "The coach will depart at 9 a.m."),
        ex("錄音", "The coach leaves at nine."),
        ex("錄音", "We'll set off at nine in the morning."),
    ],
    "depart 多在卷面。set off 是動身，後面用 from 或 for。",
))

CHAINS.append(card(
    "l-collect", "listening", False, "", "動詞", "領取",
    ["collect", "pick up"],
    [
        ex("卷面", "Where do students collect their cards?"),
        ex("錄音", "You can pick the cards up from reception."),
    ],
    "pick up 的代名詞放中間：pick them up，不說 pick up them。",
))

CHAINS.append(card(
    "l-immediately", "listening", False, "", "副詞", "立刻",
    ["immediately", "straight away", "at once"],
    [
        ex("卷面", "Please report any damage immediately."),
        ex("錄音", "If something is damaged, tell us straight away."),
        ex("錄音", "Tell us at once if anything is damaged."),
    ],
    "straight away 是英式口語。卷面較常印 immediately。",
))

CHAINS.append(card(
    "l-advance", "listening", False, "", "片語", "事先",
    ["in advance", "beforehand", "ahead of time"],
    [
        ex("卷面", "Tickets must be bought in advance."),
        ex("錄音", "You need to buy your tickets beforehand."),
        ex("錄音", "Please buy tickets ahead of time. We don't sell them on the day."),
    ],
    "三個都是「先做，而不是當天」。in advance of 後面才接名詞。",
))

CHAINS.append(card(
    "l-cancel", "listening", False, "", "動詞", "取消",
    ["cancel", "call off"],
    [
        ex("卷面", "The trip will be cancelled if it rains."),
        ex("錄音", "If it rains, we'll call the trip off."),
    ],
    "英式過去式、過去分詞是 cancelled。call it off，代名詞放中間。",
    "",
))

CHAINS.append(card(
    "l-straight", "listening", False, "", "片語", "直走",
    ["go straight on", "carry straight on"],
    [
        ex("卷面", "Go straight on past the church."),
        ex("錄音", "Carry straight on past the church. The hall is on your left."),
    ],
    "straight on 是英式「直走」。左邊說 on your left。",
    "",
))


def validate() -> None:
    assert len(CHAINS) == 80, len(CHAINS)
    reading = [c for c in CHAINS if c["section"] == "reading"]
    listening = [c for c in CHAINS if c["section"] == "listening"]
    assert len(reading) == 40, len(reading)
    assert len(listening) == 40, len(listening)
    ids = [c["id"] for c in CHAINS]
    assert len(ids) == len(set(ids))
    both = [c for c in CHAINS if c["both"]]
    assert len(both) == 36, len(both)
    for c in CHAINS:
        assert 2 <= len(c["examples"]) <= 3, c["id"]
        assert 2 <= len(c["members"]) <= 4, c["id"]
        assert c["zh"] and c["swap"] and c["pos"]
        if c["both"]:
            assert c["twin"] in ids, c["id"]
        for member in c["members"]:
            assert member == member.strip() and member
        for item in c["examples"]:
            assert item["label"] in {"題目", "文章", "卷面", "錄音"}
            assert item["text"].endswith((".", "?"))
            if c["section"] == "reading":
                assert item["label"] in {"題目", "文章"}
            else:
                assert item["label"] in {"卷面", "錄音"}


if __name__ == "__main__":
    validate()
    print(f"{len(CHAINS)} chains ok")
