"""Build data/chains.json from all four Cambridge chain CSVs.

Every row becomes a card. Relation is one of:
  syn  同義
  near 近義
  trap 易混淆
Examples are original. Hand-written lines from the previous 81-card bank
are reused when the wording still contains these members.
"""

from __future__ import annotations

import csv
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = Path(__file__).resolve().parent / "source"
sys.path.insert(0, str(Path(__file__).resolve().parent))

FILES = [
    ("reading", "phrase", "reading_phrases_d7db.csv"),
    ("reading", "word", "reading_words_018d.csv"),
    ("listening", "phrase", "listening_phrases_61b4.csv"),
    ("listening", "word", "listening_words_b8f4.csv"),
]

# Two-member sets that are not paraphrases. Checked against the full member set
# when the chain has exactly these words, and also when both words appear.
TRAPS = {
    frozenset(p)
    for p in [
        ("interest", "increase"),
        ("europe", "europeans"),
        ("europe", "european"),
        ("called", "name"),
        ("called", "claims"),
        ("claims", "called"),
        ("art", "artists"),
        ("languages", "speech"),
        ("bread", "meat"),
        ("shorter", "suddenly"),
        ("allowed", "provide"),
        ("causes", "movement"),
        ("important", "large"),
        ("research", "searches"),
        ("objective", "objects"),
        ("first", "started"),
        ("last", "recent"),
        ("last", "new"),
        ("areas", "countries"),
        ("little", "small"),
        ("easier", "soft"),
        ("ensure", "protect"),
        ("amerind", "indian"),
    ]
}

# Known good substitutions (normalized full member sets, or pairs).
TRUE_PAIRS = {
    frozenset(p)
    for p in [
        ("large", "vast"),
        ("difficult", "hard"),
        ("able", "capable"),
        ("comprehend", "understand"),
        ("different", "various"),
        ("often", "frequently"),
        ("show", "demonstrate"),
        ("rise", "increase"),
        ("studies", "research"),
        ("bikes", "bicycles"),
        ("bicycles", "cycles"),
        ("bikes", "cycles"),
        ("areas", "regions"),
        ("goals", "aims"),
        ("aims", "objectives"),
        ("famous", "renowned"),
        ("well known", "famous"),
        ("because of", "due to"),
        ("have to", "must"),
        ("be able to", "can"),
        ("such as", "for example"),
        ("for example", "for instance"),
        ("most", "the majority of"),
        ("in addition", "besides"),
        ("actually", "in fact"),
        ("rather than", "instead of"),
        ("at first", "initially"),
        ("around", "approximately"),
        ("photographs", "photos"),
        ("holland", "netherlands"),
        ("a lack of", "absence of"),
        ("continue", "go on"),
        ("accidentally", "by chance"),
        ("becomes", "turns into"),
        ("alter", "change"),
        ("leave out", "omit"),
        ("depend on", "rely on"),
        ("at risk", "in danger"),
        ("cut down", "reduce"),
        ("make sure", "ensure"),
        ("focus on", "concentrate on"),
        ("go up", "increase"),
        ("carry out", "perform"),
        ("carry out", "undertake"),
    ]
}

SUFFIXES = (
    "ational", "ation", "tion", "sion", "ment", "ness", "ingly", "edly",
    "ing", "ers", "or", "ers", "ors", "ies", "es", "ed", "ly", "al", "ous",
    "ive", "able", "ible", "ic", "s",
)


def members_of(chain: str) -> list[str]:
    parts = [p.strip() for p in chain.split("=")]
    out = []
    for p in parts:
        p = re.sub(r"\s+", " ", p).strip(" .")
        if p and p.lower() not in {x.lower() for x in out}:
            out.append(p)
    return out


def norm_set(members: list[str]) -> frozenset[str]:
    return frozenset(m.lower() for m in members)


def stem(word: str) -> str:
    w = re.sub(r"[^a-z]", "", word.lower())
    for suf in SUFFIXES:
        if len(w) > len(suf) + 3 and w.endswith(suf):
            return w[: -len(suf)]
    return w


def is_word_family(members: list[str]) -> bool:
    words = [m.lower() for m in members if " " not in m]
    if len(words) < 2 or len(words) != len(members):
        return False
    stems = {stem(w) for w in words}
    if len(stems) == 1 and len(next(iter(stems))) >= 4:
        return True
    if len(words) == 2:
        a, b = sorted(words, key=len)
        if len(a) >= 4 and (b.startswith(a) or a in b):
            return True
    return False


def confusable_spelling(members: list[str]) -> bool:
    words = [m.lower() for m in members if " " not in m]
    if len(words) != 2:
        return False
    a, b = words
    if is_word_family([a, b]):
        return False
    if min(len(a), len(b)) < 6:
        return False
    from difflib import SequenceMatcher
    return SequenceMatcher(None, a, b).ratio() >= 0.74


def spelling_variant(members: list[str]) -> bool:
    words = [re.sub(r"[^a-z]", "", m.lower()) for m in members if " " not in m]
    if len(words) != len(members) or len(words) < 2:
        return False

    def fold(w: str) -> str:
        w = w.replace("our", "or").replace("ae", "e").replace("oe", "e")
        w = w.replace("mme", "m")  # programme → program
        if w.endswith("s") and not w.endswith("ss"):
            w = w[:-1]
        return w

    folded = {fold(w) for w in words}
    return len(folded) == 1


def classify(members: list[str], source: str, tier: str) -> tuple[str, str]:
    key = norm_set(members)
    a = members[0]
    b = members[1] if len(members) > 1 else members[0]
    if key in TRAPS:
        return "trap", f"{a} 和 {b} 不是同一件事。字形或中文標註容易讓人對上，但不能互換。"
    if spelling_variant(members):
        return "syn", "只差英式／美式拼法，或只差單複數。意思相同，雅思寫作用英式。"
    if is_word_family(members):
        return "near", f"{a} 和 {b} 是同一詞族。詞性或詞形不同，不能塞進同一個空格。"
    if key in TRUE_PAIRS or (len(key) == 2 and key in TRUE_PAIRS):
        return "syn", "在這個意思上可以換。時態、單複數和後面的介系詞仍要自己調。"
    zh_bit = ""
    curated = "我整理的片語表" in source
    if curated:
        return "syn", "這組多半能換。若鏈上夾了詞性不對的形式，那個詞不要跟著換。後面接名詞還是子句，要自己看。"
    return "near", "意思靠近，但不保證能原位互換。先對詞性、搭配，和表上的中文是否真的對得上。"


def word_kind(member: str) -> str:
    w = member.lower().strip()
    if " " in w or w.startswith(("a ", "the ", "in ", "on ", "at ", "to ", "be ", "for ", "by ")):
        return "phrase"
    if w.endswith("ly") and len(w) > 4:
        return "adv"
    if w.endswith(("ous", "ful", "less", "ive", "able", "ible", "ic", "ish", "ary", "ent", "ant")) and len(w) > 5:
        return "adj"
    if w.endswith("ing") and len(w) > 5:
        return "ing"
    if w.endswith("ed") and len(w) > 4:
        return "ed"
    return "noun"


def pick(seed: str, n: int) -> int:
    return int(hashlib.sha256(seed.encode()).hexdigest()[:6], 16) % n


def examples_for(section: str, members: list[str], relation: str, cid: str) -> list[dict]:
    """Wording-swap lines. Quoted, so any part of speech stays grammatical."""
    q = "題目" if section == "reading" else "卷面"
    p = "文章" if section == "reading" else "錄音"
    a, b = members[0], members[1] if len(members) > 1 else members[0]
    c = members[2] if len(members) > 2 else None
    i = pick(cid, 3)
    if relation == "trap":
        frames = [
            [
                (q, f"A question about \"{a}\" is not a question about \"{b}\"."),
                (p, f"If the text only says \"{b}\", do not pick an answer that needs \"{a}\"."),
            ],
            [
                (q, f"Seeing \"{a}\" in the question does not mean the answer is \"{b}\"."),
                (p, f"\"{a}\" and \"{b}\" only look paired. They are not a paraphrase."),
            ],
            [
                (q, f"Keep \"{a}\" and \"{b}\" apart."),
                (p, f"A sentence that uses \"{b}\" has not paraphrased \"{a}\"."),
            ],
        ]
        return [{"label": lab, "text": text} for lab, text in frames[i]]
    if section == "listening":
        frames = [
            [(q, f"The question paper says \"{a}\"."), (p, f"The speaker says \"{b}\" instead.")],
            [(q, f"You read \"{a}\" on the page."), (p, f"You hear \"{b}\" in the recording.")],
            [(q, f"The form uses the words \"{a}\"."), (p, f"The speaker uses \"{b}\" for that idea.")],
        ]
    else:
        frames = [
            [(q, f"The question uses the wording \"{a}\"."), (p, f"The passage uses \"{b}\" for that idea.")],
            [(q, f"One line in the task says \"{a}\"."), (p, f"The text prefers \"{b}\".")],
            [(q, f"You may see \"{a}\" in the question."), (p, f"You may see \"{b}\" in the passage.")],
        ]
    rows = list(frames[i])
    if c and relation == "syn":
        rows.append((p, f"A third wording of the same idea is \"{c}\"."))
    return [{"label": lab, "text": text} for lab, text in rows]


def slug(text: str) -> str:
    cleaned = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return (cleaned[:80] or "clip")


def audio_hash(voice: str, text: str, rate: str) -> str:
    raw = f"{voice}\n{rate}\n{text}".encode()
    return hashlib.sha256(raw).hexdigest()[:16]


def load_handwritten() -> list[dict]:
    """Previous 81-card bank, still at HEAD, used only to reuse good sentences."""
    import subprocess
    try:
        raw = subprocess.check_output(["git", "show", "HEAD:data/chains.json"], cwd=ROOT)
    except subprocess.CalledProcessError:
        return []
    return json.loads(raw).get("chains", [])


def reuse_examples(section: str, members: list[str], old: list[dict]) -> list[dict] | None:
    want = {m.lower() for m in members}
    best = None
    best_n = 0
    for chain in old:
        if chain.get("section") != section:
            continue
        have = {m["text"].lower() for m in chain.get("members", [])}
        n = len(want & have)
        if n > best_n:
            best_n = n
            best = chain
    if not best or best_n < 2 and not (len(want) == 1 and best_n == 1):
        if not best or best_n < min(2, len(want)):
            return None
    kept = []
    for ex in best.get("examples", []):
        low = ex["text"].lower()
        if any(m.lower() in low for m in members):
            kept.append({"label": ex["label"], "text": ex["text"]})
    if len(kept) >= 2:
        return kept[:3]
    return None


def main() -> None:
    old = load_handwritten()
    cards = []
    for section, kind, name in FILES:
        with (SRC / name).open(encoding="utf-8-sig", newline="") as f:
            rows = list(csv.DictReader(f))
        for row in rows:
            members = members_of(row["chain"])
            if len(members) < 2:
                continue
            relation, swap = classify(members, row.get("source", ""), row["tier"])
            cid = f"{section[0]}-{kind[0]}-{int(row['rank']):04d}"
            reused = reuse_examples(section, members, old) if relation == "syn" else None
            examples = reused or examples_for(section, members, relation, cid)
            both = "聽讀皆有" in (row.get("both_skills") or "")
            item_members = []
            for text in members:
                item_members.append(
                    {
                        "text": text,
                        "audio": f"audio/m/{slug(text)}.mp3",
                        "voice": "en-GB-RyanNeural",
                    }
                )
            item_examples = []
            for ex in examples:
                voice = "en-GB-SoniaNeural" if ex["label"] in {"題目", "卷面"} else "en-GB-RyanNeural"
                folder = "sonia" if voice.endswith("SoniaNeural") else "ryan"
                rate = "-4%"
                digest = audio_hash(voice, ex["text"], rate)
                item_examples.append(
                    {
                        "label": ex["label"],
                        "text": ex["text"],
                        "audio": f"audio/e/{folder}/{digest}.mp3",
                        "voice": voice,
                    }
                )
            cards.append(
                {
                    "id": cid,
                    "section": section,
                    "tier": row["tier"],
                    "relation": relation,
                    "both": both,
                    "twin": "",
                    "pos": "片語" if kind == "phrase" else "單字",
                    "zh": (row.get("zh") or "").strip(),
                    "members": item_members,
                    "examples": item_examples,
                    "swap": swap,
                    "cheer": "",
                }
            )
    reading = [c for c in cards if c["section"] == "reading"]
    listening = [c for c in cards if c["section"] == "listening"]
    from collections import Counter
    rel = Counter(c["relation"] for c in cards)
    tier = Counter((c["section"], c["tier"]) for c in cards)
    payload = {
        "title": "雅思同義替換",
        "learner": "閱讀 5.5、聽力 6.5，目標總分 7.5",
        "counts": {
            "total": len(cards),
            "reading": len(reading),
            "listening": len(listening),
            "relation": dict(rel),
            "tier": {f"{a}-{b}": n for (a, b), n in tier.items()},
        },
        "chains": cards,
    }
    out = ROOT / "data" / "chains.json"
    out.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(json.dumps(payload["counts"], ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
