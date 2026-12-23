"""python -I scripts/test_to_avif.py"""
import os
import subprocess
import sys
import tempfile
import unittest

from PIL import Image

SCRIPT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "to_avif.py")


def run(folder, names, *flags):
    os.makedirs(folder)
    for n in names:
        Image.new("RGB", (32, 18), "white").save(os.path.join(folder, n))
    subprocess.run([sys.executable, "-I", SCRIPT, folder, *flags], check=True, capture_output=True)
    return sorted(f for f in os.listdir(folder) if not f.endswith(".avif"))


class ToAvif(unittest.TestCase):
    names = ["bia.png", "x-cover-v2.png", "cover-mcp2.png", "discover.png", "so-do.png", "anh-chup.jpg"]

    def test_covers_stay_and_other_originals_are_staged_outside_media(self):
        with tempfile.TemporaryDirectory() as repo:
            media = os.path.join(repo, "media", "bai-thu")
            left = run(media, self.names)
            self.assertEqual(left, ["bia.png", "cover-mcp2.png", "x-cover-v2.png"])
            staged = sorted(os.listdir(os.path.join(repo, "_workspace", "qa", "bai-thu")))
            self.assertEqual(staged, ["anh-chup.jpg", "discover.png", "so-do.png"])
            self.assertEqual(len([f for f in os.listdir(media) if f.endswith(".avif")]), len(self.names))

    def test_keep_leaves_every_original_in_place(self):
        with tempfile.TemporaryDirectory() as repo:
            self.assertEqual(run(os.path.join(repo, "media", "bai-thu"), self.names, "--keep"), sorted(self.names))

    def test_originals_outside_a_media_folder_are_not_touched(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.assertEqual(run(os.path.join(tmp, "anh"), ["so-do.png"]), ["so-do.png"])


if __name__ == "__main__":
    unittest.main()
