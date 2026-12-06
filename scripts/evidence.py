"""Attach real Cambridge sentence pairs ("evidence") to each chain in data/chains.json.

Inputs live outside the repo (the book texts are copyrighted and stay private):
  /workspace/ielts-paraphrase/*_paraphrase_C1-21.csv   pair rows with excerpts
  /workspace/ielts-analysis/*.txt                      full book text, used to repair cut excerpts
A pair is kept only when both words are members of the chain, the question side
contains the question word and the passage/transcript side contains the original word.
Each side is trimmed to the one sentence holding the word, at most 30 words.
"""

from __future__ import annotations

import collections
import csv
import hashlib
import json
import pickle
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "chains.json"
PARA = Path("/workspace/ielts-paraphrase")
BOOKS = Path("/workspace/ielts-analysis")
VOCAB = Path("/workspace/ielts-publish/work/vocab.pkl")
MAXW = 30

SRC = {"C19": "J19n.txt", "C18": "ocr/C18.txt", "C16": "ocr/C16.txt", "C15": "ocr/C15.txt",
       "C14": "ocr/C14.txt", "C9": "ocr/C9.txt", "C2": "C2r.txt"}
FILES = [("reading_paraphrase_C1-21.csv", "reading"), ("reading_phrase_paraphrase_C1-21.csv", "reading"),
         ("listening_paraphrase_C1-21.csv", "listening"), ("listening_phrase_paraphrase_C1-21.csv", "listening")]
SUFFIX = r"(?:s|es|d|ed|ing|er|ers|ly|'s|ies|ied)?"


def norm(text: str) -> str:
    text = unicodedata.normalize("NFKC", text)
    for a, b in [("\u2013", "-"), ("\u2014", "-"), ("\u2019", "'"), ("\u2018", "'"), ("\u201c", '"'),
                 ("\u201d", '"'), ("\u2022", "•"), ("\u2026", "...")]:
        text = text.replace(a, b)
    return text


GAP = re.compile(r"(?:\(\s*\d{1,2}\s*\)\s*)?(?:\b\d{1,2}\s*)?(?:[._…]\s?){3,}(?:\s*\(\s*\d{1,2}\s*\))?")


def flatten(text: str) -> str:
    text = norm(text)
    text = re.sub(r"-\n(?=[a-z])", "", text)
    text = re.sub(r"\s+", " ", text)
    text = GAP.sub(" ____ ", text)
    text = re.sub(r"\b0\d{2}\b", " ", text)  # listening answer markers like 036
    return re.sub(r" {2,}", " ", text)


def stem_token(token: str) -> str:
    t = token.lower().strip(".")
    for suf, rep in [("ies", "y"), ("ied", "y"), ("ing", ""), ("ers", ""), ("ed", ""), ("es", ""), ("er", ""),
                     ("ly", ""), ("s", ""), ("e", "")]:
        if t.endswith(suf) and len(t) - len(suf) >= 3:
            t = t[: len(t) - len(suf)] + rep
            break
    if len(t) > 3 and t[-1] == t[-2] and t[-1] not in "aeiou":
        t = t[:-1]
    return t


def stem(phrase: str) -> str:
    return " ".join(stem_token(t) for t in re.findall(r"[a-z0-9']+", phrase.lower()))


def word_pattern(word: str) -> re.Pattern:
    parts = []
    for token in re.findall(r"[a-z0-9']+", word.lower()):
        base = re.escape(token)
        alts = [base + SUFFIX]
        if token.endswith("e"):
            alts.append(re.escape(token[:-1]) + r"(?:ing|ed|er|ers)")
        if token.endswith("y"):
            alts.append(re.escape(token[:-1]) + r"(?:ies|ied|ier|ily)")
        if len(token) > 2 and token[-1] not in "aeiouwy" and token[-2] in "aeiou":
            alts.append(base + re.escape(token[-1]) + r"(?:ing|ed|er|ers)")
        parts.append("(?:" + "|".join(alts) + ")")
    return re.compile(r"(?<![A-Za-z])" + r"[\s-]+".join(parts) + r"(?![A-Za-z])", re.I)


def load_books() -> dict:
    books = {}
    for n in range(1, 22):
        code = f"C{n}"
        path = BOOKS / SRC.get(code, f"{code}.txt")
        if path.exists():
            books[code] = flatten(path.read_text(encoding="utf-8", errors="ignore"))
    return books


BOUND_L = re.compile(r'(?:[.!?]["\')]?\s+(?=["\'(]?[A-Z0-9])|•\s*|\?\s*)')


def sentence_around(flat: str, start: int, end: int, question: bool) -> tuple[int, int]:
    """Return (s, e) bounds of the sentence holding flat[start:end]."""
    lo = max(0, start - 400)
    s = lo
    for m in BOUND_L.finditer(flat, lo, start + 3):
        if m.end() <= start:
            s = m.end()
    hi = min(len(flat), end + 400)
    e = hi
    m = re.compile(r'[.!?]["\')]?(?=\s|$)|\s•').search(flat, end, hi)
    if m:
        e = m.end() if not m.group().strip() == "•" else m.start()
    if question:
        # option or numbered item boundaries: " 12 What", " B The"
        sub = flat[s:start]
        for m2 in re.finditer(r"(?:^|\s)(?:\d{1,2}(?=\s+[A-Za-z])|[A-H](?=\s+(?:[A-Z]|[a-z]+\s)))\s+", sub):
            s = s + m2.start() + (1 if m2.group().startswith(" ") else 0)
        nxt = re.compile(r"\s(?:\d{1,2}\s+[A-Za-z]|[A-H]\s+(?:[A-Z][a-z]|[a-z]+\s)|____)").search(flat, end, e)
        if nxt:
            e = nxt.start()
    return s, e


def clean_text(text: str, question: bool) -> str:
    text = text.strip()
    text = re.sub(r"^(?:[A-Z]{2,}[A-Z ]*|[A-Z][a-z]+)\s*:\s*", "", text)  # speaker labels
    text = re.sub(r"\bQ\d{1,2}\b", "", text)
    if question:
        text = re.sub(r"^(?:\d{1,2}|[A-H])\s+(?=[A-Z])", "", text)
        text = re.sub(r"^[B-H][_\s]+(?=[A-Za-z])", "", text)
        text = re.sub(r"^•\s*", "", text)
    text = re.sub(r"\s+([,.;:!?])", r"\1", text)
    text = re.sub(r"(?:\s*____)+", " ____", text)
    text = re.sub(r"\b\d{1,2}\s*____", "____", text)
    text = re.sub(r"^\s*____\s+(?=[A-Z])", "", text)
    return re.sub(r"\s{2,}", " ", text).strip(" ,;:")


def split_items(text: str, pattern: re.Pattern) -> str | None:
    """Numbered lists like "18 the aim of ... 19 the way ..." keep only the item with the word."""
    marks = list(re.finditer(r"(?:^|(?<=\s))\d{1,2}\s+(?=[A-Za-z])", text))
    if not marks or (len(marks) == 1 and marks[0].start() > 0):
        return text
    m = pattern.search(text)
    if not m:
        return None
    start, end = 0, len(text)
    for mk in marks:
        if mk.start() <= m.start():
            start = mk.end()
        elif mk.start() >= m.end():
            end = mk.start()
            break
    piece = text[start:end].strip(" ,;:")
    lead = "…" if text.startswith("…") and start == 0 else ""
    tail = "…" if text.endswith("…") and end == len(text) and not piece.endswith("…") else ""
    return lead + piece + tail


def trim_words(text: str, pattern: re.Pattern) -> str | None:
    m = pattern.search(text)
    if not m:
        return None
    words = list(re.finditer(r"\S+", text))
    if len(words) <= MAXW:
        return text
    hit = next(i for i, w in enumerate(words) if w.end() > m.start())
    a = max(0, min(hit - MAXW // 2, len(words) - MAXW))
    b = a + MAXW
    out = text[words[a].start(): words[b - 1].end()]
    out = out.strip(" ,;:")
    if a > 0:
        out = "…" + out
    if b < len(words):
        out = out + "…"
    return out


class Checker:
    def __init__(self, books: dict):
        self.vocab = pickle.loads(VOCAB.read_bytes())
        self.vocab |= {"were", "was", "is", "are", "am", "been", "has", "had", "does", "did"}
        counts = collections.Counter()
        cased = collections.Counter()
        for flat in books.values():
            for w in re.findall(r"[A-Za-z]+", flat):
                counts[w.lower()] += 1
                cased[w] += 1
        self.counts = counts
        self.cased = cased

    def known(self, low: str) -> bool:
        if low in self.vocab:
            return self.counts[low] >= 2 or len(low) > 3
        if self.counts[low] >= 3:
            # glued OCR words like "ofthe", "insteadof"
            for cut in range(2, len(low) - 1):
                a, b = low[:cut], low[cut:]
                if a in self.vocab and b in self.vocab and self.counts[a] > 200 and self.counts[b] > 200:
                    return False
            return True
        return False

    def bad_tokens(self, text: str) -> int:
        bad = 0
        if re.search(r"[^\x20-\x7e…]", text):
            bad += 1
        if re.search(r"\d{2,}\s+(?:Reading|Listening|Test|Writing|Speaking)\b", text):
            bad += 1
        if len(re.findall(r"\b[A-Z]{2,}\b", text)) >= 3:
            bad += 1
        if re.search(r"[a-z,] \d{1,3} [A-Z][a-z]", text):
            bad += 1  # page numbers glued into prose
        if re.search(r"(?<!_)_(?!_)", text):
            bad += 1
        if re.search(r"[~«»|\\^{}<>¢°=]", text):
            bad += 1
        if re.search(r"(?<!\b[a-z])(?<!etc)\.\s+[a-z]", text):
            bad += 1
        prev = ""
        for m in re.finditer(r"[A-Za-z][A-Za-z'-]*|[^\sA-Za-z]", text):
            tok = m.group()
            if not tok[0].isalpha():
                prev = tok
                continue
            tok = re.sub(r"n't$|'(?:s|re|ve|ll|d|m)$", "", tok)
            if tok.lower() == "can" or not tok:
                prev = tok or prev
                continue
            if tok[0].isupper():
                low = tok.lower()
                if not tok.isupper() and prev and prev[0].isalpha() and prev[0].islower() and self.cased[low] > 5 * max(1, self.cased[tok]) and self.cased[low] > 50:
                    bad += 1  # two-column interleave like "the great Consider"
                if len(tok) > 1 and not tok[1:].islower() and not tok.isupper():
                    bad += 1
                prev = tok
                continue
            for part in [p for p in re.split(r"[-']", tok.lower()) if p]:
                if not self.known(part):
                    bad += 1
            prev = tok
        return bad


def locate(flat: str, excerpt: str) -> int:
    ex = flatten(excerpt).strip(" •")
    if not ex:
        return -1
    for size in (70, 45, 28):
        key = ex[:size]
        if len(key) < 15:
            continue
        pos = flat.find(key)
        if pos >= 0:
            return pos
    tail = ex[-40:]
    if len(tail) >= 20:
        pos = flat.find(tail)
        if pos >= 0:
            return max(0, pos - (len(ex) - 40))
    return -1


def gap_numbers(text: str, qrange: str) -> str:
    """Question numbers printed in a gap (OCR dropped the dots) become ____."""
    nums = [int(n) for n in re.findall(r"\d+", qrange)]
    if not nums:
        return text
    lo, hi = min(nums), max(nums)
    def swap(m):
        n = int(m.group(1))
        return " ____ " if lo <= n <= hi else m.group(0)
    out = re.sub(r"(?<=[A-Za-z',]) (\d{1,2}) (?=[A-Za-z])", swap, text)
    out = re.sub(r"(?<=[A-Za-z]) (\d{1,2})(?=[.,;]?$|[.,;] )", swap, out)
    return re.sub(r"\s{2,}", " ", out)


def side(books: dict, book: str, excerpt: str, word: str, question: bool, checker: Checker, qrange: str = ""):
    pattern = word_pattern(word)
    flat = books.get(book)
    text = None
    if flat:
        pos = locate(flat, excerpt)
        if pos >= 0:
            ex_len = len(flatten(excerpt))
            m = pattern.search(flat, pos, pos + ex_len + 30)
            if m:
                s, e = sentence_around(flat, m.start(), m.end(), question)
                text = clean_text(flat[s:e], question)
                if re.match(r" [a-z]", flat[e:e + 2]) and not text.endswith("____"):
                    text = text.rstrip(" ,;:") + "…"
                if not pattern.search(text):
                    text = None
    if text is None:
        raw = clean_text(flatten(excerpt), question)
        m = pattern.search(raw)
        if not m:
            return None
        # cut to the sentence containing the word, inside the excerpt only
        s = 0
        for b in BOUND_L.finditer(raw, 0, m.start() + 3):
            if b.end() <= m.start():
                s = b.end()
        e2 = re.compile(r"[.!?](?=\s|$)").search(raw, m.end())
        piece = raw[s: e2.end() if e2 else len(raw)]
        if not e2:
            words = piece.split()
            if words and re.search(r"[A-Za-z]$", words[-1]) and words[-1].lower().strip("'") not in checker.vocab:
                words = words[:-1]  # cut mid-word
            piece = " ".join(words)
            if not pattern.search(piece):
                return None
            piece = piece.rstrip(" ,;:") + "…"
        if s > 0 or (piece[:1].islower() and not question):
            piece = "…" + piece
        text = piece
    if question:
        text = re.sub(r"^(?:e|o|®|¢|°)\s+(?=\S)", "", text)
        text = gap_numbers(text, qrange)
        text = split_items(text, pattern)
    text = trim_words(text, pattern) if text else None
    if not text or len(text.split()) < 3:
        return None
    m = pattern.search(text)
    if not m:
        return None
    return {"text": text, "hl": [m.start(), m.end()], "bad": checker.bad_tokens(text)}


def conf_rank(conf: str) -> int:
    if conf.startswith("high"):
        return 3
    if "位置未確認" in conf:
        return 1
    if conf.startswith("medium"):
        return 2
    return 0


def whole(text: str) -> int:
    """1 for a complete, gap-free sentence, so readers see clean examples first."""
    return int(text[:1].isupper() and text[-1:] in ".?!\"'" and "____" not in text and "…" not in text)


def label(row: dict) -> str:
    book = row["book"].lstrip("C")
    skill = "Reading" if row["sec"] == "reading" else "Listening"
    q = row["question_no"].replace("-", "–")
    return f"Cambridge {book} · {row['test']} · {skill} {row['section']} · Q{q}"


def tts_key(voice: str, text: str, rate: str) -> str:
    return hashlib.sha256(f"{voice}\n{rate}\n{text}".encode()).hexdigest()[:16]


def speakable(text: str) -> str:
    text = text.replace("____", "blank").replace("…", " ")
    return re.sub(r"\s{2,}", " ", text).strip()


def main() -> None:
    payload = json.loads(DATA.read_text(encoding="utf-8"))
    chains = payload["chains"]
    index = collections.defaultdict(set)
    for i, chain in enumerate(chains):
        for member in chain["members"]:
            index[(chain["section"], stem(member["text"]))].add(i)
            index[(chain["section"], member["text"].lower())].add(i)
    books = load_books()
    checker = Checker(books)
    rows = []
    for name, sec in FILES:
        with open(PARA / name, encoding="utf-8-sig") as handle:
            for row in csv.DictReader(handle):
                row["sec"] = sec
                rows.append(row)
    candidates = collections.defaultdict(list)
    stats = collections.Counter()
    seen = set()
    for row in rows:
        qw, ow = row["question_wording"].strip(), row["original_wording"].strip()
        if not qw or not ow or qw.lower() == ow.lower():
            continue
        a = index.get((row["sec"], qw.lower()), set()) | index.get((row["sec"], stem(qw)), set())
        b = index.get((row["sec"], ow.lower()), set()) | index.get((row["sec"], stem(ow)), set())
        targets = a & b
        if not targets:
            stats["no_chain"] += 1
            continue
        q = side(books, row["book"], row["question_excerpt"], qw, True, checker, row["question_no"])
        o = side(books, row["book"], row["original_excerpt"], ow, False, checker)
        if not q or not o:
            stats["no_text"] += 1
            continue
        if q["bad"] + o["bad"] > 0:
            stats["ocr_noise"] += 1
            continue
        if q["text"].strip("…").lower() == o["text"].strip("…").lower():
            continue
        stats["kept"] += 1
        for t in targets:
            sig = (t, q["text"], o["text"])
            if sig in seen:
                continue
            seen.add(sig)
            candidates[t].append((row, q, o))
    voiced = 0
    for i, chain in enumerate(chains):
        picked = []
        ranked = sorted(candidates.get(i, []), key=lambda c: (-(2 * conf_rank(c[0]["confidence"]) + whole(c[1]["text"]) + whole(c[2]["text"])),
                        len(c[1]["text"].split()) + len(c[2]["text"].split()) > 50,
                        -int(c[0]["book"].lstrip("C")), c[0]["test"]))
        used_pairs, used_src = set(), set()
        for row, q, o in ranked:
            pair = (row["question_wording"].lower(), row["original_wording"].lower())
            src = label(row)
            if (pair in used_pairs or src in used_src) and len(ranked) > 2:
                continue
            used_pairs.add(pair)
            used_src.add(src)
            items = {}
            for key, part, voice, folder in [("q", q, "en-GB-SoniaNeural", "sonia"), ("o", o, "en-GB-RyanNeural", "ryan")]:
                say = speakable(part["text"])
                items[key] = {"text": part["text"], "hl": part["hl"], "say": say,
                              "audio": f"audio/r/{folder}/{tts_key(voice, say, '-4%')}.mp3", "voice": voice}
            picked.append({"src": src, "pair": [row["question_wording"], row["original_wording"]],
                           "conf": conf_rank(row["confidence"]), **items})
            if len(picked) == 2:
                break
        if picked:
            chain["evidence"] = picked
            voiced += 1
        else:
            chain.pop("evidence", None)
    payload["counts"]["evidence"] = voiced
    DATA.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    by_tier = collections.Counter(c["tier"] for c in chains if c.get("evidence"))
    tiers = collections.Counter(c["tier"] for c in chains)
    print(dict(stats))
    print(f"chains with real pairs: {voiced}/{len(chains)}; only 自編: {len(chains) - voiced}")
    print({t: f"{by_tier[t]}/{tiers[t]}" for t in tiers})


if __name__ == "__main__":
    sys.exit(main())
