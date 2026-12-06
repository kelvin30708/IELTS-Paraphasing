"""Generate compressed British English mp3s for every member, example and real Cambridge pair.

Re-encodes to mono 24 kHz, 48 kbps. Skips clips whose text and voice are unchanged.
"""

from __future__ import annotations

import asyncio
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "chains.json"
MANIFEST = ROOT / "audio" / "manifest.json"
CONCURRENCY = 8


def key(voice: str, text: str, rate: str) -> str:
    raw = f"{voice}\n{rate}\n{text}".encode()
    return hashlib.sha256(raw).hexdigest()[:16]


def jobs(payload: dict) -> list[dict]:
    found = []
    for chain in payload["chains"]:
        for member in chain["members"]:
            found.append(
                {
                    "text": member["text"],
                    "voice": member["voice"],
                    "audio": member["audio"],
                    "rate": "-8%",
                }
            )
        for example in chain["examples"]:
            found.append(
                {
                    "text": example["text"],
                    "voice": example["voice"],
                    "audio": example["audio"],
                    "rate": "-4%",
                }
            )
        for pair in chain.get("evidence", []):
            for side in ("q", "o"):
                clip = pair[side]
                found.append(
                    {
                        "text": clip["say"],
                        "voice": clip["voice"],
                        "audio": clip["audio"],
                        "rate": "-4%",
                    }
                )
    unique = {}
    for job in found:
        unique[job["audio"]] = job
    return list(unique.values())


def encode(raw: Path, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(raw),
            "-ac",
            "1",
            "-ar",
            "24000",
            "-b:a",
            "48k",
            str(dest),
        ],
        check=True,
        capture_output=True,
    )


async def synth(job: dict, sem: asyncio.Semaphore, manifest: dict) -> str:
    dest = ROOT / job["audio"]
    digest = key(job["voice"], job["text"], job["rate"])
    if dest.exists() and dest.stat().st_size > 400 and manifest.get(job["audio"]) == digest:
        return "skip"
    for old_path, old_digest in list(manifest.items()):
        if old_digest != digest or old_path == job["audio"]:
            continue
        src = ROOT / old_path
        if src.exists() and src.stat().st_size > 400:
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(src.read_bytes())
            manifest[job["audio"]] = digest
            return "reuse"
    async with sem:
        raw = dest.with_suffix(".raw.mp3")
        raw.parent.mkdir(parents=True, exist_ok=True)
        last_error = None
        for attempt in range(4):
            try:
                communicate = edge_tts.Communicate(job["text"], job["voice"], rate=job["rate"])
                await communicate.save(str(raw))
                if raw.stat().st_size < 400:
                    raise RuntimeError("tiny audio")
                await asyncio.to_thread(encode, raw, dest)
                raw.unlink(missing_ok=True)
                manifest[job["audio"]] = digest
                return "ok"
            except Exception as error:  # network blips from the free TTS endpoint
                last_error = error
                await asyncio.sleep(1.5 * (attempt + 1))
        raise RuntimeError(f"{job['audio']}: {last_error}")


async def main() -> None:
    payload = json.loads(DATA.read_text(encoding="utf-8"))
    work = jobs(payload)
    manifest = {}
    if MANIFEST.exists():
        manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    sem = asyncio.Semaphore(CONCURRENCY)
    done = 0
    made = 0

    async def run(job: dict) -> None:
        nonlocal done, made
        status = await synth(job, sem, manifest)
        done += 1
        if status == "ok":
            made += 1
        if done % 25 == 0 or done == len(work):
            print(f"{done}/{len(work)}  new {made}", flush=True)
            MANIFEST.parent.mkdir(parents=True, exist_ok=True)
            MANIFEST.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    await asyncio.gather(*(run(job) for job in work))
    MANIFEST.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    missing = [job["audio"] for job in work if not (ROOT / job["audio"]).exists()]
    if missing:
        print("missing", len(missing), file=sys.stderr)
        sys.exit(1)
    print(f"audio ready: {len(work)} clips, {made} generated")


if __name__ == "__main__":
    asyncio.run(main())
