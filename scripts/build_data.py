"""Write data/chains.json with relative audio paths."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from bank import CHAINS, validate

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "chains.json"

SONIA_LABELS = {"題目", "卷面"}


def slug(text: str) -> str:
    cleaned = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return cleaned[:80] or "clip"


def decorate(chain: dict) -> dict:
    item = dict(chain)
    item["members"] = [
        {
            "text": text,
            "audio": f"audio/m/{slug(text)}.mp3",
            "voice": "en-GB-RyanNeural",
        }
        for text in chain["members"]
    ]
    examples = []
    for index, example in enumerate(chain["examples"]):
        voice = "en-GB-SoniaNeural" if example["label"] in SONIA_LABELS else "en-GB-RyanNeural"
        folder = "sonia" if voice.endswith("SoniaNeural") else "ryan"
        examples.append(
            {
                **example,
                "audio": f"audio/e/{folder}/{chain['id']}-{index}.mp3",
                "voice": voice,
            }
        )
    item["examples"] = examples
    return item


def main() -> None:
    validate()
    chains = [decorate(chain) for chain in CHAINS]
    reading = sum(1 for chain in chains if chain["section"] == "reading")
    listening = sum(1 for chain in chains if chain["section"] == "listening")
    payload = {
        "title": "雅思同義替換",
        "learner": "閱讀 5.5、聽力 6.5，目標總分 7.5",
        "counts": {"total": len(chains), "reading": reading, "listening": listening},
        "chains": chains,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {OUT} ({len(chains)} chains)")


if __name__ == "__main__":
    main()
