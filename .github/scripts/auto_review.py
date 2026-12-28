"""9.9.69 LOCKED automation loader: live robot = preview/robot/auto_review.py
(single canonical copy, so teaching can never again reach only one copy)."""
import pathlib, runpy, sys
_p = pathlib.Path(__file__).resolve().parents[2] / "preview/robot/auto_review.py"
sys.path.insert(0, str(_p.parent))
runpy.run_path(str(_p), run_name="__main__")
