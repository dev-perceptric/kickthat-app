"""Records the sessions in src/data/audioScripts.json with Kokoro, a free voice model that runs on this computer.

  pip install kokoro-onnx soundfile
  python scripts/make-audio.py <folder with kokoro-v1.0.onnx and voices-v1.0.bin> [session ...]

It needs ffmpeg too. Each line is [words, seconds of quiet after it]. It writes one m4a per session, with soft waves
under the voice, and the start time of every line to src/data/audioCues.json, so the app can show the words.
"""
import json, subprocess, sys
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
RATE = 24000
LEAD_IN, TAIL = 2.5, 6.0
VOICE, SPEED = "af_heart", 0.84

models = Path(sys.argv[1])
scripts = json.loads((ROOT / "src/data/audioScripts.json").read_text())
wanted = sys.argv[2:] or list(scripts)
kokoro = Kokoro(str(models / "kokoro-v1.0.onnx"), str(models / "voices-v1.0.bin"))


def level(sound: np.ndarray, target: float) -> np.ndarray:
    return sound * (target / max(np.sqrt(np.mean(sound**2)), 1e-9))


def waves(length: int) -> np.ndarray:
    """Soft surf: low, rounded noise that swells about every eleven seconds."""
    noise = np.random.default_rng(7).standard_normal(length)
    spectrum = np.fft.rfft(noise)
    hertz = np.fft.rfftfreq(length, 1 / RATE)
    spectrum *= 1 / np.sqrt(1 + (hertz / 350) ** 2) ** 1.5 * (hertz > 40)
    time = np.arange(length) / RATE
    swell = 0.55 + 0.45 * np.sin(2 * np.pi * time / 11 + 0.6 * np.sin(2 * np.pi * time / 37)) ** 3
    return level(np.fft.irfft(spectrum, length), 1) * swell


def record(name: str) -> list[float]:
    parts, cues, at = [np.zeros(int(LEAD_IN * RATE))], [], LEAD_IN
    for words, pause in scripts[name]:
        voice, rate = kokoro.create(words, voice=VOICE, speed=SPEED, lang="en-us")
        assert rate == RATE
        cues.append(round(at, 1))
        parts += [level(voice, 0.07), np.zeros(int(pause * RATE))]
        at += len(voice) / RATE + pause
    parts.append(np.zeros(int(TAIL * RATE)))
    voice = np.concatenate(parts)
    mix = voice + waves(len(voice)) * (0.011 if name != "sleep" else 0.014)
    fade = np.minimum(1, np.arange(len(mix)) / (2 * RATE)) * np.minimum(1, np.arange(len(mix))[::-1] / (TAIL * RATE))
    sound = np.clip(mix * fade, -0.98, 0.98).astype("<f4").tobytes()
    out = ROOT / f"assets/audio/{name}.m4a"
    out.parent.mkdir(parents=True, exist_ok=True)
    command = ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-20:TP=-2:LRA=11",
               "-ar", "44100", "-c:a", "aac", "-b:a", "56k", "-movflags", "+faststart", str(out)]
    subprocess.run(command, input=sound, check=True)
    print(name, f"{len(mix) / RATE / 60:.1f} min", f"{out.stat().st_size / 1e6:.1f} MB", flush=True)
    return [*cues, round(len(mix) / RATE, 1)]


cue_file = ROOT / "src/data/audioCues.json"
cues = json.loads(cue_file.read_text()) if cue_file.exists() else {}
for name in wanted:
    cues[name] = record(name)
cue_file.write_text(json.dumps({key: cues[key] for key in scripts if key in cues}, indent=1) + "\n")
