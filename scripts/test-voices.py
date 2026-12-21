# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["numpy==2.5.5", "soundfile==0.14.0"]
# ///
"""Exercise production scheduling without downloading or running a model."""

import json
import runpy
import subprocess
import unittest
from graphlib import CycleError
from pathlib import Path
from tempfile import TemporaryDirectory

from voices import LANGUAGES, ROOT, plan


class Takes(unittest.TestCase):
    def setUp(self):
        root = TemporaryDirectory()
        self.addCleanup(root.cleanup)
        self.output = Path(root.name) / "preview"
        self.approved = Path(root.name) / "approved"
        self.rows = {
            # Deliberately put the last scene first.
            "call": {"speaker": "host", "ru": "Алло?"},
            "broadcast": {"speaker": "host", "ru": "89,9", "spoken": {"ru": "Восемьдесят девять и девять."}},
            "name": {"speaker": "host", "ru": "Это Ника."},
            "reply": {"speaker": "driver", "ru": "Я у причала."},
        }
        self.refs = {"call": "broadcast", "broadcast": "name"}

    def profile(self, rows, cast, lang, name):
        for key in rows:
            options = {"voices": None, "texts": [rows[key][lang]]}
            if key in self.refs:
                options["reference"] = self.refs[key]
            yield [key], options, {key: {}}

    def jobs(self, *ids):
        return [
            (mode, job[1][0], job[2].get("reference"))
            for mode, job in plan(self.rows, {}, "ru", set(ids), self.output, self.approved, self.profile)
        ]

    def test_orders_a_chain_and_uses_the_rendered_transcript(self):
        self.assertEqual(self.jobs("broadcast", "call", "name"), [
            ("design", "name", None),
            ("base", "broadcast", (self.output / "ru/name.mp3", "Это Ника.")),
            ("base", "call", (self.output / "ru/broadcast.mp3", "Восемьдесят девять и девять.")),
        ])

    def test_pickup_prefers_the_approved_clip_over_a_stale_experiment(self):
        for folder in (self.output, self.approved):
            (folder / "ru").mkdir(parents=True)
            (folder / "ru/broadcast.mp3").touch()
        self.assertEqual(self.jobs("call")[0][2][0], self.approved / "ru/broadcast.mp3")
        # A newly requested take in this same session takes precedence.
        self.assertEqual(self.jobs("name", "broadcast", "call")[-1][2][0], self.output / "ru/broadcast.mp3")

    def test_cannot_borrow_a_voice_or_a_language(self):
        (self.approved / "en").mkdir(parents=True)
        (self.approved / "en/broadcast.mp3").touch()
        with self.assertRaisesRegex(ValueError, "Render the reference"):
            self.jobs("call")
        for key in ("reply", "call", "unknown"):
            self.refs["call"] = key
            with self.assertRaisesRegex(ValueError, "Invalid reference"):
                self.jobs("call", "reply")

    def test_rejects_cycles_before_rendering(self):
        self.refs["name"] = "call"
        with self.assertRaises(CycleError):
            self.jobs(*self.rows)

    def test_full_dead_air_cast(self):
        data = json.loads(subprocess.check_output(
            ["node", "scripts/voice-lines.mjs", "dead-air", "--json"], cwd=ROOT
        ))
        rows = {r["id"]: r for r in data["takes"]}
        profile = runpy.run_path(str(ROOT / "scripts/dead-air-voices.py"))["sessions"]
        for lang in LANGUAGES:
            seen = set()
            tasks = plan(rows, data["cast"], lang, set(rows), self.output, None, profile)
            for mode, (_, _, options, _, selected) in tasks:
                if mode == "base":
                    path, transcript = options["reference"]
                    self.assertEqual(path.parent, self.output / lang)
                    self.assertIn(path.stem, seen)
                    self.assertTrue(transcript.strip())
                self.assertFalse(seen.intersection(selected))
                seen.update(selected)
            self.assertEqual(seen, rows.keys())


if __name__ == "__main__":
    unittest.main()
