#!/usr/bin/env python3
"""Renders Mafia's narrator clips with Kokoro (Apache-2.0 neural TTS).

Browser speech synthesis sounds robotic on most devices, so the narrator plays
these pre-rendered clips instead. Clips never contain player names (those stay
on screen), so a fixed set covers every game. Clip ids must match CLIPS in
mafia/src/narrator.ts; tests/mafia-voice.test.ts checks both sides.

Setup (outside the repo):
  uv venv /tmp/tts/.venv && uv pip install -p /tmp/tts/.venv kokoro-onnx soundfile numpy
  curl -L -o /tmp/tts/kokoro.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
  curl -L -o /tmp/tts/voices.bin  https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
Run:
  /tmp/tts/.venv/bin/python scripts/mafia-voice.py /tmp/tts
Encoding uses macOS afconvert (AAC in .m4a plays in every modern browser).
"""
import os
import subprocess
import sys
import tempfile

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

VOICE = "af_heart"
SPEED = 0.94
PAUSE = 0.38  # seconds between sentences

CLIPS = {
    "night-first": [
        "Welcome to Mafia.",
        "Look at your role, and keep it to yourself.",
        "Night falls. Everyone, close your eyes.",
        "Mafia, choose your target.",
        "Doctor, choose someone to protect.",
        "Detective, choose someone to investigate.",
    ],
    "night": [
        "Night falls once more. Close your eyes.",
        "Mafia, Doctor, and Detective, make your choices.",
    ],
    "morning-death": ["Morning comes.", "The Mafia struck in the night, and one of you did not wake up."],
    "morning-saved": ["Morning comes.", "The Mafia struck in the night, but the Doctor got there first.", "Everyone survived."],
    "morning-quiet": ["Morning comes.", "It was a quiet night. Nobody was attacked."],
    "discuss": ["Now, talk it over. Who among you is lying?"],
    "vote": ["Time to vote.", "Choose who you think is Mafia, or skip."],
    "lynch": ["The votes are in. The town has made its choice."],
    "novote": ["The votes are in.", "The town could not agree, so nobody leaves today."],
    "role-mafia": ["They were Mafia."],
    "role-doctor": ["They were the Doctor."],
    "role-detective": ["They were the Detective."],
    "role-villager": ["They were a Villager."],
    "town-wins": ["The town wins.", "Every member of the Mafia is gone."],
    "mafia-wins": ["The Mafia wins.", "They now outnumber the town."],
}


def trim(samples: np.ndarray, threshold: float = 0.004) -> np.ndarray:
    loud = np.where(np.abs(samples) > threshold)[0]
    if not len(loud):
        return samples
    return samples[max(0, loud[0] - 600): loud[-1] + 2400]


def main() -> None:
    models = sys.argv[1] if len(sys.argv) > 1 else "/tmp/tts"
    out = os.path.join(os.path.dirname(__file__), "..", "mafia", "voice")
    os.makedirs(out, exist_ok=True)
    kokoro = Kokoro(os.path.join(models, "kokoro.onnx"), os.path.join(models, "voices.bin"))
    for clip, sentences in CLIPS.items():
        parts = []
        rate = 24000
        for sentence in sentences:
            samples, rate = kokoro.create(sentence, voice=VOICE, speed=SPEED, lang="en-us")
            parts.append(trim(samples))
            parts.append(np.zeros(int(rate * PAUSE), dtype=np.float32))
        audio = np.concatenate(parts[:-1])
        fade = int(rate * 0.02)
        audio[-fade:] *= np.linspace(1, 0, fade)
        with tempfile.NamedTemporaryFile(suffix=".wav") as wav:
            sf.write(wav.name, audio, rate)
            subprocess.run(
                ["afconvert", "-f", "m4af", "-d", "aac", "-b", "48000", "-c", "1", wav.name, os.path.join(out, f"{clip}.m4a")],
                check=True,
            )
        print(f"{clip}: {len(audio) / rate:.1f}s")


if __name__ == "__main__":
    main()
