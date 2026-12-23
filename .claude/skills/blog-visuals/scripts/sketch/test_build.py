"""python -I scripts/sketch/test_build.py (needs Chrome or Edge)"""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build import draw  # noqa: E402


class Draw(unittest.TestCase):
    def test_reports_text_outside_the_frame(self):
        _, overflow = draw("text(1270,100,'Chữ tràn khung',40,{anchor:'start'});", 1280, 620, "sci")
        self.assertEqual(overflow, ["Chữ tràn khung"])

    def test_clean_figure_takes_the_theme_colours(self):
        svg, overflow = draw("text(640,100,'Vừa khung',40);", 1280, 620, "ocean")
        self.assertEqual(overflow, [])
        self.assertIn('fill="#f2fbfa"', svg)

    def test_draw_js_can_still_override_colours(self):
        svg, _ = draw("cfg({ink:'#123456'});text(640,100,'x',40);", 1280, 620, "ocean")
        self.assertIn('fill="#123456"', svg)


if __name__ == "__main__":
    unittest.main()
