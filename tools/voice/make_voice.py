"""Makes the AI copy of a voice for the Learn Vietnamese app. Runs entirely on this Mac; nothing is uploaded.

  voice/env/bin/python tools/voice/make_voice.py [viet-voice-sample.json] [--out FILE] [--limit N]

In:  viet-voice-sample.json, saved from the app (Practice > Real voice > AI copy). Without a path, the newest one in Downloads.
Out: viet-ai-voice.json in Downloads, to add in the app on each device.

Finished sentences are kept in voice/cache, so a run that was stopped carries on where it left off.
Only use a recording of someone who has agreed to it.
"""
import argparse, base64, hashlib, json, re, subprocess, sys, tempfile, time, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DOWNLOADS = Path.home() / "Downloads"
RATE = 48000


def find_sample():
    found = sorted(DOWNLOADS.glob("viet-voice-sample*.json"), key=lambda p: p.stat().st_mtime)
    if not found:
        sys.exit("No voice sample in Downloads. In the app, open Practice > Real voice, record the sample and save the file.")
    return found[-1]


def spoken(text):
    """Text as the model should read it: one sentence, ending in punctuation, without dictionary marks."""
    t = unicodedata.normalize("NFC", text)
    t = re.sub(r"\(.*?\)", "", t).replace("·", ",").replace(";", ",").replace('"', "")
    t = re.sub(r"\s+", " ", t).strip(" ,")
    return t if t[-1:] in ".!?" else t + "."


def trim(x, np):
    """Cut silence off the ends and even out the volume. None if there's no speech in it."""
    x = np.asarray(x, dtype=np.float32).reshape(-1)
    hop = RATE // 100
    n = len(x) // hop
    if n < 12:
        return None
    rms = np.sqrt((x[: n * hop].reshape(n, hop) ** 2).mean(axis=1))
    if rms.max() < 0.004:
        return None
    loud = np.flatnonzero(rms > rms.max() * 0.05)
    x = x[max(0, loud[0] - 6) * hop : min(n, loud[-1] + 16) * hop].copy()
    x *= min(8.0, 0.89 / max(1e-6, float(np.abs(x).max())))
    fade = min(len(x) // 2, RATE // 100)
    x[:fade] *= np.linspace(0, 1, fade)
    x[-fade:] *= np.linspace(1, 0, fade)
    return x


def plausible(seconds, text):
    """Vietnamese runs at roughly 3 to 6 syllables a second. Far outside that, the model skipped or rambled."""
    n = len(text.split())
    return 0.11 * n <= seconds <= 0.75 * n + 1.6


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("sample", nargs="?", type=Path)
    ap.add_argument("--out", type=Path, default=DOWNLOADS / "viet-ai-voice.json")
    ap.add_argument("--limit", type=int, help="only the first N sentences, to hear how it sounds")
    a = ap.parse_args()

    path = a.sample or find_sample()
    job = json.loads(path.read_text(encoding="utf-8"))
    if job.get("kind") != "htv-voice-sample":
        sys.exit(f"{path.name} isn't a voice sample from the app.")
    ref = base64.b64decode(job["data"])
    phrases = [p for p in job["phrases"] if isinstance(p, str) and p.strip()][: a.limit]
    print(f"Voice sample: {path.name}\nSentences to make: {len(phrases)}")

    cache = ROOT / "voice" / "cache" / hashlib.sha256(ref).hexdigest()[:16]
    cache.mkdir(parents=True, exist_ok=True)
    clip = lambda text: cache / (hashlib.sha256(spoken(text).encode()).hexdigest()[:24] + ".m4a")
    todo = [p for p in phrases if not clip(p).exists()]
    odd = []

    if todo:
        import numpy as np
        import soundfile as sf
        from vieneu import Vieneu

        print("Loading the voice model (the first time, it downloads it)…", flush=True)
        tts = Vieneu(backend="onnx")
        with tempfile.TemporaryDirectory() as tmp:
            wav = Path(tmp) / "ref.wav"
            wav.write_bytes(ref)
            tts.add_voice("sample", str(wav))
            start = time.time()
            for i, p in enumerate(todo, 1):
                text, best = spoken(p), None
                for _ in range(3):  # the model is a little random: try again if a take comes out wrong
                    x = trim(tts.infer(text, voice="sample"), np)
                    if x is not None:
                        best = x
                        if plausible(len(x) / RATE, text):
                            break
                else:
                    odd.append(p)
                if best is None:
                    continue
                out = Path(tmp) / "clip.wav"
                sf.write(out, best, RATE)
                part = Path(tmp) / "clip.m4a"
                subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "48000", str(out), str(part)], check=True)
                part.replace(clip(p)) if part.stat().st_dev == cache.stat().st_dev else clip(p).write_bytes(part.read_bytes())
                if i % 10 == 0 or i == len(todo):
                    left = (time.time() - start) / i * (len(todo) - i)
                    print(f"  {i} of {len(todo)}  about {max(1, round(left / 60))} min left" if i < len(todo) else f"  {i} of {len(todo)}", flush=True)

    done = [p for p in phrases if clip(p).exists()]
    with open(a.out, "w", encoding="utf-8") as f:
        f.write(json.dumps({"kind": "htv-voice", "v": 1, "src": "ai"}) + "\n")
        for p in done:
            f.write(json.dumps({"text": p, "type": "audio/mp4", "data": base64.b64encode(clip(p).read_bytes()).decode()}, ensure_ascii=False) + "\n")
    print(f"\nDone: {len(done)} sentences in {a.out} ({a.out.stat().st_size / 1e6:.0f} MB)")
    if odd:
        print("These came out an unusual length, so listen to them: " + " / ".join(odd[:12]))
    print("In the app: Practice > Real voice > Add a voice file. Do that on each device.")


if __name__ == "__main__":
    main()
